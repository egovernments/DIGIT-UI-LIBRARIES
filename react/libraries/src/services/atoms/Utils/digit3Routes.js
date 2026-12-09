import Urls from "../urls";
import { searchMdmsV3 } from "../../elements/MDMSV3";

/**
 * 2.9 routes answered on DIGIT 3.0.
 *
 * Modules write 2.9 routes into their calls (for example url: "/mdms-v2/v2/_search"). Those routes do not exist
 * on DIGIT 3.0. When the app is on DIGIT 3.0 (see ./platform.js), Request asks digit3Route first: for a route listed
 * here it sends the DIGIT 3.0 request and gives the answer back in the 2.9 shape, so the call site stays as it is.
 * A route that is not listed here is sent unchanged.
 *
 * On DIGIT 3.0 the tenant and the user come from the login token, so tenantId and RequestInfo are not sent.
 *
 * | 2.9                                          | DIGIT 3.0                                   |
 * | POST /{mdms}/v1/_search                      | GET /mdms-v2/v2?schemaCode=, one per master |
 * | POST /{mdms}/v2/_search                      | GET /mdms-v2/v2                             |
 * | POST /{mdms}/v2/_create/{schemaCode}         | POST /mdms-v2/v2                            |
 * | POST /{mdms}/v2/_update/{schemaCode}         | PUT /mdms-v2/v2                             |
 * | POST /{mdms}/schema/v1/_search               | GET /mdms-v2/v1/schema                      |
 * | POST /{mdms}/schema/v1/_create               | POST /mdms-v2/v1/schema                     |
 * | POST /localization/messages/v1/_search       | GET /localization/v3/messages, one per module |
 * | POST /localization/messages/v1/_upsert       | PUT /localization/v3/messages/upsert        |
 */

/** The most records DIGIT 3.0 gives in one call. */
const PAGE_SIZE = 1000;

/** Parameters of a 2.9 call that DIGIT 3.0 must not get: it reads an unknown parameter as a filter. */
const DROPPED_PARAMS = ["tenantId", "_"];

const isEmpty = (value) => value === undefined || value === null || value === "";

/** Query parameters as a list of [name, value]; a list value becomes one entry per item. */
const asEntries = (values = {}) =>
  Object.entries(values).flatMap(([name, value]) =>
    Array.isArray(value) ? value.filter((item) => !isEmpty(item)).map((item) => [name, item]) : isEmpty(value) ? [] : [[name, value]]
  );

const asQuery = (entries) => {
  const query = new URLSearchParams();
  entries.forEach(([name, value]) => query.append(name, String(value)));
  return query;
};

/** DIGIT 3.0 answers an error as a bare list; 2.9 callers read error.response.data.Errors. */
const withErrorShape = async (call) => {
  try {
    return await call();
  } catch (error) {
    if (Array.isArray(error?.response?.data)) {
      error.response.data = { Errors: error.response.data };
    }
    throw error;
  }
};

const get = (send, url, entries) =>
  send({ method: "GET", url, params: asQuery(entries), useCache: false, setTimeParam: false, setTenantParam: false });

/**
 * A 2.9 search with limit and offset, as DIGIT 3.0 GETs of at most PAGE_SIZE records each.
 * Without a limit the service's own default applies.
 */
const pagedGet = async (send, url, entries, { limit, offset = 0 }, listName) => {
  const wanted = isEmpty(limit) ? undefined : Number(limit);
  const records = [];
  let totalCount;
  let from = Number(offset) || 0;
  for (;;) {
    const size = wanted === undefined ? undefined : Math.min(PAGE_SIZE, wanted - records.length);
    const answer = await get(send, url, [...entries, ...asEntries({ limit: size, offset: from })]);
    const page = answer?.[listName] || [];
    records.push(...page);
    from += page.length;
    totalCount = answer?.totalCount;
    if (wanted === undefined || records.length >= wanted || page.length < size) {
      return { ...answer, [listName]: records, ...(totalCount === undefined ? {} : { totalCount }) };
    }
  }
};

const mdmsRecords = (Mdms, schemaCode) => (Array.isArray(Mdms) ? Mdms : [Mdms]).filter(Boolean).map((record) => ({ schemaCode, ...record, tenantId: undefined }));

const ROUTES = [
  {
    // MDMS 2.9 search by module and master
    path: /^\/[^/]+\/v1\/_search$/,
    when: ({ data }) => Boolean(data?.MdmsCriteria?.moduleDetails),
    answer: ({ data }) => searchMdmsV3(data.MdmsCriteria),
  },
  {
    // MDMS v2 search by schema code
    path: /^\/[^/]+\/v2\/_search$/,
    when: ({ data }) => Boolean(data?.MdmsCriteria),
    answer: ({ data, send }) => {
      const { schemaCode, uniqueIdentifiers, ids, isActive, filters, limit, offset } = data.MdmsCriteria;
      const entries = asEntries({ schemaCode, uniqueIdentifiers, ids, isActive, ...(filters || {}) }).filter(([name]) => name !== "undefined");
      return pagedGet(send, Urls.MDMS_V3, entries, { limit, offset }, "mdms");
    },
  },
  {
    // MDMS v2 create and update of one master's records
    path: /^\/[^/]+\/v2\/_(create|update)\/([^/]+)$/,
    when: ({ data }) => Boolean(data?.Mdms),
    answer: ({ data, match, send }) =>
      send({
        method: match[1] === "create" ? "POST" : "PUT",
        url: Urls.MDMS_V3,
        data: { Mdms: mdmsRecords(data.Mdms, decodeURIComponent(match[2])) },
        noRequestInfo: true,
        useCache: false,
        setTimeParam: false,
        setTenantParam: false,
      }),
  },
  {
    // MDMS schema search: DIGIT 3.0 takes one code per call
    path: /^\/[^/]+\/schema\/v1\/_search$/,
    when: ({ data }) => Boolean(data?.SchemaDefCriteria),
    answer: async ({ data, send }) => {
      const { codes, limit, offset } = data.SchemaDefCriteria;
      if (Array.isArray(codes) && codes.length > 0) {
        const answers = await Promise.all(codes.map((code) => get(send, Urls.MDMS_SCHEMA_V3, [["code", code]])));
        return { ...answers[0], SchemaDefinitions: answers.flatMap((answer) => answer?.SchemaDefinitions || []) };
      }
      return pagedGet(send, Urls.MDMS_SCHEMA_V3, [], { limit, offset }, "SchemaDefinitions");
    },
  },
  {
    path: /^\/[^/]+\/schema\/v1\/_create$/,
    when: ({ data }) => Boolean(data?.SchemaDefinition),
    answer: ({ data, send }) =>
      send({
        method: "POST",
        url: Urls.MDMS_SCHEMA_V3,
        data: { SchemaDefinition: { ...data.SchemaDefinition, tenantId: undefined } },
        noRequestInfo: true,
        useCache: false,
        setTimeParam: false,
        setTenantParam: false,
      }),
  },
  {
    // Localization search: DIGIT 3.0 takes one module per call
    path: /^\/localization\/messages\/v1\/_search$/,
    when: () => true,
    answer: async ({ params, send }) => {
      const { module, ...others } = params;
      const modules = String(module || "").split(",").map((name) => name.trim()).filter(Boolean);
      const calls = modules.length > 0 ? modules.map((name) => asEntries({ module: name, ...others })) : [asEntries(others)];
      const answers = await Promise.all(calls.map((entries) => get(send, Urls.localizationV3, entries)));
      return { ...answers[0], messages: answers.flatMap((answer) => answer?.messages || []) };
    },
  },
  {
    path: /^\/localization\/messages\/v1\/_upsert$/,
    when: ({ data }) => Array.isArray(data?.messages),
    answer: ({ data, send }) =>
      send({
        method: "PUT",
        url: `${Urls.localizationV3}/upsert`,
        data: { messages: data.messages },
        useCache: false,
        setTimeParam: false,
        setTenantParam: false,
      }),
  },
];

/**
 * @param {Object} request { method, url, data, params } as given to Request
 * @param {Function} send Request itself, for the DIGIT 3.0 calls
 * @returns {Promise|null} the answer in the 2.9 shape, or null when the route is not a translated one
 */
export const digit3Route = ({ method = "POST", url = "", data = {}, params = {} }, send) => {
  if (String(method).toUpperCase() !== "POST" || typeof url !== "string") return null;
  const [path, query = ""] = url.split("?");
  for (const route of ROUTES) {
    const match = route.path.exec(path);
    if (!match) continue;
    const allParams = { ...Object.fromEntries(new URLSearchParams(query)), ...(params || {}) };
    DROPPED_PARAMS.forEach((name) => delete allParams[name]);
    const request = { data: data || {}, params: allParams, match, send };
    if (!route.when(request)) continue;
    return withErrorShape(() => route.answer(request));
  }
  return null;
};
