import Axios from "axios";

/**
 * Sends a call to a DIGIT 3.0 service.
 *
 * Request (./Request.js) prepares a call the DIGIT 2.9 way: RequestInfo in the body, a `_` timestamp and, in
 * single-instance mode, a tenantId parameter. DIGIT 3.0 services take none of these. They read the user and the
 * tenant from the login token, and MDMS reads every parameter it does not know as a filter. So calls to DIGIT 3.0
 * routes go through this function, and Request stays as it is for 2.9 routes.
 *
 * - The login token is sent as `Authorization: Bearer`.
 * - params are sent as given; a list is sent as one parameter per item; an empty value is left out.
 * - A DIGIT 3.0 error list (`[{ code, message }]`) is given as `{ Errors: [...] }`, which is where callers of
 *   Request already look.
 *
 * @param {Object} request
 * @param {string} request.url
 * @param {string} [request.method] GET by default
 * @param {Object} [request.params] query parameters
 * @param {Object|FormData} [request.data] the body, for POST, PUT and PATCH
 * @param {Object} [request.headers]
 * @param {boolean} [request.useCache] keep the answer for the page's lifetime and reuse it for the same call
 * @param {boolean} [request.auth] send the login token; true by default
 * @returns {Promise<Object>} the response body
 */

window.Digit = window.Digit || {};
window.Digit = { ...window.Digit, RequestCache: window.Digit.RequestCache || {} };

const isEmpty = (value) => value === undefined || value === null || value === "";

const asQuery = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([name, value]) => {
    (Array.isArray(value) ? value : [value]).filter((item) => !isEmpty(item)).forEach((item) => query.append(name, String(item)));
  });
  return query;
};

export const Digit3Request = async ({ url, method = "GET", params = {}, data, headers = {}, useCache = false, auth = true }) => {
  const verb = String(method).toUpperCase();
  const query = asQuery(params);
  const key = `DIGIT3.${verb}.${url}.${query.toString()}`;
  if (useCache && window.Digit.RequestCache[key]) {
    return window.Digit.RequestCache[key];
  }

  const token = auth ? window?.Digit?.UserService?.getUser?.()?.access_token : null;
  try {
    const response = await Axios({
      method: verb,
      url,
      params: query,
      ...(verb === "GET" ? {} : { data }),
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
    });
    const answer = response?.data || {};
    if (useCache && Object.keys(answer).length !== 0) {
      window.Digit.RequestCache[key] = answer;
    }
    return answer;
  } catch (error) {
    if (Array.isArray(error?.response?.data)) {
      error.response.data = { Errors: error.response.data };
    }
    throw error;
  }
};
