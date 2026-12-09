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
 * - A 401 (no valid login) clears the session and sends the user to the login page, as Request's error handler
 *   does for 2.9's InvalidAccessTokenException.
 *
 * @param {Object} request
 * @param {string} request.url
 * @param {string} [request.method] GET by default
 * @param {Object} [request.params] query parameters
 * @param {Object|FormData} [request.data] the body, for POST, PUT and PATCH
 * @param {Object} [request.headers]
 * @param {boolean} [request.useCache] reuse the answer to the same call by the same user for CACHE_TIME_MS
 * @param {boolean} [request.auth] send the login token; true by default
 * @returns {Promise<Object>} the response body
 */

window.Digit = window.Digit || {};
window.Digit = { ...window.Digit, RequestCache: window.Digit.RequestCache || {} };

/** How long a cached answer (useCache) is reused. */
const CACHE_TIME_MS = 5 * 60 * 1000;

const isEmpty = (value) => value === undefined || value === null || value === "";

const asQuery = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([name, value]) => {
    (Array.isArray(value) ? value : [value]).filter((item) => !isEmpty(item)).forEach((item) => query.append(name, String(item)));
  });
  return query;
};

/** The login is missing or no longer valid: clear the session and open the login page, coming back here after. */
const sendToLogin = () => {
  const isEmployee = window.location.pathname.split("/").includes("employee");
  localStorage.clear();
  sessionStorage.clear();
  window.location.href =
    (isEmployee ? `/${window?.contextPath}/employee/user/login` : `/${window?.contextPath}/citizen/login`) +
    `?from=${encodeURIComponent(window.location.pathname + window.location.search)}`;
};

export const Digit3Request = async ({ url, method = "GET", params = {}, data, headers = {}, useCache = false, auth = true }) => {
  const verb = String(method).toUpperCase();
  const query = asQuery(params);
  const user = window?.Digit?.UserService?.getUser?.();
  // The answer depends on who asks: DIGIT 3.0 takes the user and the tenant from the login token.
  const key = `DIGIT3.${user?.info?.uuid || "anonymous"}.${verb}.${url}.${query.toString()}`;
  const cached = useCache ? window.Digit.RequestCache[key] : undefined;
  if (cached && Date.now() - cached.at < CACHE_TIME_MS) {
    return cached.answer;
  }

  const token = auth ? user?.access_token : null;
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
      window.Digit.RequestCache[key] = { answer, at: Date.now() };
    }
    return answer;
  } catch (error) {
    if (Array.isArray(error?.response?.data)) {
      error.response.data = { Errors: error.response.data };
    }
    if (auth && error?.response?.status === 401) {
      sendToLogin();
    }
    throw error;
  }
};
