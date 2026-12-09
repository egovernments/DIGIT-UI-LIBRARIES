import Urls from "../atoms/urls";
import { Digit3Request } from "../atoms/Utils/Digit3Request";

/**
 * MDMS reads on DIGIT 3.0.
 *
 * 2.9 took one POST with a list of modules and masters and answered { MdmsRes: { module: { master: [...] } } }.
 * DIGIT 3.0 has one read: GET /mdms-v2/v2?schemaCode=module.master, one master per call. It is read here in pages of
 * 100 records (the service allows 1000 at most). Every query parameter it does not know is read as a filter on the record's data.
 * The tenant comes from the login token, so the tenantId of the criteria is not sent.
 *
 * searchMdmsV3 takes the 2.9 criteria and gives the 2.9 answer, so callers keep their shape.
 */

// Records per request. 100 unless the caller asks for more; the service allows up to 1000.
const PAGE_SIZE = 100;
export const MAX_PAGE_SIZE = 1000;

/** Query parameters the search itself reads. A data field with one of these names cannot be a query filter. */
const RESERVED_PARAMS = ["schemaCode", "limit", "offset", "isActive", "uniqueIdentifiers", "ids"];

const CONDITION = /^\(?\s*@\.([A-Za-z0-9_.-]+)\s*(===|==|!==|!=)\s*(?:'([^']*)'|"([^"]*)"|(true|false|null|-?\d+(?:\.\d+)?))\s*\)?$/;

/**
 * Reads a 2.9 JSONPath filter such as [?(@.active==true)] or [?(@.module=='HCM' && @.type=='x')].
 * Supported: == and != against a string, number, boolean or null, joined by && or by || (not both).
 */
export const parseMdmsFilter = (filter) => {
  if (!filter || !String(filter).trim()) return { joiner: "&&", conditions: [] };
  const body = /^\s*\$?\.?\*?\[\?\((.*)\)\]\s*$/.exec(filter)?.[1];
  const hasAnd = body?.includes("&&");
  const hasOr = body?.includes("||");
  if (body === undefined || (hasAnd && hasOr)) {
    throw new Error(`MDMS filter not supported on DIGIT 3.0: ${filter}`);
  }
  const joiner = hasOr ? "||" : "&&";
  const conditions = body.split(joiner).map((part) => {
    const match = CONDITION.exec(part.trim());
    if (!match) throw new Error(`MDMS filter not supported on DIGIT 3.0: ${filter}`);
    const value = match[3] !== undefined ? match[3] : match[4] !== undefined ? match[4] : JSON.parse(match[5]);
    return { field: match[1], equal: !match[2].startsWith("!"), value };
  });
  return { joiner, conditions };
};

const valueAt = (record, field) => field.split(".").reduce((value, key) => (value === null || value === undefined ? undefined : value[key]), record);

const matches = (record, { joiner, conditions }) => {
  const test = ({ field, equal, value }) => (valueAt(record, field) === value) === equal;
  return joiner === "||" ? conditions.some(test) : conditions.every(test);
};

/** A filter the search can apply itself: equalities on top-level fields, all of which must hold. */
const asQueryParams = ({ joiner, conditions }) => {
  const plain = conditions.every(({ field, equal, value }) => equal && value !== null && !field.includes(".") && !RESERVED_PARAMS.includes(field));
  if (!plain || (joiner === "||" && conditions.length > 1)) return null;
  return conditions.reduce((params, { field, value }) => ({ ...params, [field]: String(value) }), {});
};

/**
 * All active records of one master, as stored (the data of each record).
 *
 * @param {string} schemaCode module.master
 * @param {string} [filter] a 2.9 JSONPath filter. A plain equality goes to the search as a query parameter;
 * anything else supported is applied here, on the full master.
 */
export const readMasterV3 = async (schemaCode, filter, { pageSize = PAGE_SIZE } = {}) => {
  const parsed = parseMdmsFilter(filter);
  const queryParams = asQueryParams(parsed);
  const records = [];
  let offset = 0;
  for (;;) {
    const response = await Digit3Request({
      url: Urls.MDMS_V3,
      params: { schemaCode, limit: pageSize, offset, isActive: true, ...(queryParams || {}) },
      useCache: true,
    });
    const page = response?.mdms || [];
    records.push(...page.map((record) => record.data));
    offset += page.length;
    if (page.length < pageSize || offset >= (response?.totalCount || 0)) break;
  }
  return queryParams ? records : records.filter((record) => matches(record, parsed));
};

/**
 * The 2.9 search on DIGIT 3.0.
 *
 * @param {Object} MdmsCriteria { moduleDetails: [{ moduleName, masterDetails: [{ name, filter }] }] }
 * @returns {Object} { MdmsRes: { [moduleName]: { [masterName]: [...] } } }. As on 2.9, a master without records
 * is left out.
 */
export const searchMdmsV3 = async (MdmsCriteria = {}) => {
  const wanted = (MdmsCriteria.moduleDetails || []).flatMap((moduleDetail) =>
    (moduleDetail.masterDetails || []).map((masterDetail) => ({ moduleName: moduleDetail.moduleName, ...masterDetail }))
  );
  const answers = await Promise.all(wanted.map(({ moduleName, name, filter }) => readMasterV3(`${moduleName}.${name}`, filter)));
  const MdmsRes = {};
  wanted.forEach(({ moduleName, name }, index) => {
    if (answers[index].length === 0) return;
    MdmsRes[moduleName] = { ...(MdmsRes[moduleName] || {}), [name]: answers[index] };
  });
  return { MdmsRes };
};
