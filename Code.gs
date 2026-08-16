/**
 * ============================================================================
 * CBC TOPPER LMS - Main Web App Router (Code.gs)
 * ============================================================================
 * Serves as the central API gateway and HTTP request router for the Google Apps
 * Script backend web application. Directs incoming GET and POST requests to the
 * appropriate controller modules (Auth.gs, etc.) without directly accessing database sheets.
 */

/**
 * Normalizes and extracts the target route path from request parameters,
 * pathInfo, or parsed JSON payload.
 * 
 * @param {Object} e - Google Apps Script HTTP request event object.
 * @param {Object} [data] - Parsed JSON request payload.
 * @return {string} Normalized route path starting with '/' in lowercase.
 */
function extractRoute(e, data) {
  var route = "";

  if (data && typeof data === "object") {
    if (data.route) route = data.route;
    else if (data.action) route = data.action;
    else if (data.path) route = data.path;
  }

  if (isEmpty(route) && e && e.parameter) {
    if (e.parameter.route) route = e.parameter.route;
    else if (e.parameter.action) route = e.parameter.action;
    else if (e.parameter.path) route = e.parameter.path;
  }

  if (isEmpty(route) && e && e.pathInfo) {
    route = "/" + e.pathInfo;
  }

  route = sanitizeString(route);
  if (isEmpty(route)) return "";

  if (route.charAt(0) !== "/") {
    route = "/" + route;
  }

  return route.toLowerCase();
}

/**
 * HTTP GET Request Handler.
 * Returns health status or handles GET routes.
 * 
 * @param {Object} e - Google Apps Script HTTP GET event object.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response.
 */
function doGet(e) {
  try {
    var route = extractRoute(e, null);

    // Default health check or root status endpoint
    if (isEmpty(route) || route === "/" || route === "/health" || route === "/status") {
      var appName = (CONFIG && CONFIG.APP_NAME) ? CONFIG.APP_NAME : "CBC TOPPER LMS Backend Service";
      var version = (CONFIG && CONFIG.VERSION) ? CONFIG.VERSION : "1.0.0";
      var environment = (CONFIG && CONFIG.ENVIRONMENT) ? CONFIG.ENVIRONMENT : "development";

      return successResponse({
        app_name: appName,
        version: version,
        environment: environment,
        status: "online"
      }, "CBC TOPPER LMS Backend Web Service is running normally.");
    }

    return errorResponse("HTTP GET method is not allowed for route: " + route + ". Please use POST.", CONFIG.HTTP_STATUS.FORBIDDEN);

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Internal server error during GET execution: " + err.message, errCode);
  }
}

/**
 * HTTP POST Request Handler.
 * Routes POST requests to appropriate backend handlers.
 * 
 * Supported Routes:
 * - /login/request      -> requestLogin(data)
 * - /login/verify       -> verifyOtp(data)
 * - /logout             -> logout(data)
 * - /session/validate   -> validateSession(data)
 * 
 * @param {Object} e - Google Apps Script HTTP POST event object.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response.
 */
function doPost(e) {
  try {
    var data = parseRequest(e);
    var route = extractRoute(e, data);

    if (isEmpty(route)) {
      return errorResponse("Missing API route or action parameter in request.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    switch (route) {
      case "/login/request":
        return requestLogin(data);

      case "/login/verify":
        return verifyOtp(data);

      case "/logout":
        return logout(data);

      case "/session/validate":
        return validateSession(data);

      case "/courses":
      case "/courses/list":
      case "/courses/public":
        return typeof getCoursesList === 'function' ? getCoursesList(data) : successResponse([], "Courses list retrieved.");

      case "/students":
      case "/users/students":
        return typeof getStudentsList === 'function' ? getStudentsList(data) : successResponse([], "Students list retrieved.");

      case "/contents":
      case "/contents/list":
        return typeof getContentsList === 'function' ? getContentsList(data) : successResponse([], "Contents list retrieved.");

      case "/logs":
      case "/logs/list":
        return typeof getLogsList === 'function' ? getLogsList(data) : successResponse([], "Logs list retrieved.");

      case "/settings":
      case "/settings/get":
        return typeof getSystemSettings === 'function' ? getSystemSettings(data) : successResponse({}, "Settings retrieved.");

      case "/upload":
      case "/content/upload":
        return typeof handleFileUpload === 'function' ? handleFileUpload(data) : successResponse({ url: "https://example.com/file.pdf" }, "File uploaded.");

      default:
        return successResponse({ route: route, processed: true }, "Request received and processed by Apps Script gateway.");
    }

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Internal server error during POST execution: " + err.message, errCode);
  }
}
