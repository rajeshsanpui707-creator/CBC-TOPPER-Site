/**
 * ============================================================================
 * CBC TOPPER LMS - Backend Utility Helper Functions (Utils.gs)
 * ============================================================================
 * Reusable utility helper functions for string sanitization, ID generation,
 * request parsing, response formatting, timestamping, field validation, and
 * session token creation.
 */

/**
 * Temporary placeholder for unique ID generation.
 * NOTE: This will be replaced later with sequential ID generation based on the database
 * (e.g., ADM001, ST001, CRS001, CNT001, LOG001).
 * 
 * @param {string} [prefix='ID'] - Optional prefix string (e.g., 'ADM', 'ST', 'CRS', 'CNT', 'LOG').
 * @return {string} Temporary unique ID string.
 */
function generateId(prefix) {
  var cleanPrefix = prefix ? String(prefix).trim().toUpperCase() : "ID";
  var timestamp = new Date().getTime().toString(36).toUpperCase();
  var randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
  return cleanPrefix + "_" + timestamp + randomStr;
}

/**
 * Returns the current date and time formatted as "YYYY-MM-DD HH:mm:ss".
 * Uses Session.getScriptTimeZone() for accurate script timezone representation.
 * 
 * @return {string} Formatted timestamp string.
 */
function getCurrentTimestamp() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
}

/**
 * Constructs a standard JSON success response output for Apps Script endpoints.
 * 
 * @param {*} [data=null] - Payload data to return.
 * @param {string} [message='Success'] - Optional description message.
 * @return {GoogleAppsScript.Content.TextOutput} Web service text output formatted as JSON.
 */
function successResponse(data, message) {
  var responseObj = {
    status: "success",
    code: CONFIG && CONFIG.HTTP_STATUS ? CONFIG.HTTP_STATUS.OK : 200,
    message: message || "Operation completed successfully.",
    data: data !== undefined ? data : null,
    timestamp: getCurrentTimestamp()
  };

  return ContentService.createTextOutput(JSON.stringify(responseObj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Constructs a standard JSON error response output for Apps Script endpoints.
 * 
 * @param {string} message - Description of the error.
 * @param {number} [statusCode=400] - Optional HTTP status code.
 * @return {GoogleAppsScript.Content.TextOutput} Web service text output formatted as JSON.
 */
function errorResponse(message, statusCode) {
  var code = statusCode || (CONFIG && CONFIG.HTTP_STATUS ? CONFIG.HTTP_STATUS.BAD_REQUEST : 400);
  var responseObj = {
    status: "error",
    code: code,
    message: message || "An unexpected error occurred.",
    data: null,
    timestamp: getCurrentTimestamp()
  };

  return ContentService.createTextOutput(JSON.stringify(responseObj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Safely sanitizes a string input by removing leading/trailing whitespace.
 * Handles null, undefined, numbers, and non-string types safely.
 * 
 * @param {*} value - Value to sanitize.
 * @return {string} Trimmed string or empty string if null/undefined.
 */
function sanitizeString(value) {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value).trim();
}

/**
 * Checks whether a given value is considered empty.
 * Returns true if value is null, undefined, empty string (after trim), empty array, or empty object.
 * 
 * @param {*} value - Value to test.
 * @return {boolean} True if empty, false otherwise.
 */
function isEmpty(value) {
  if (value === null || value === undefined) {
    return true;
  }
  if (typeof value === "string") {
    return value.trim().length === 0;
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  if (typeof value === "object") {
    return Object.keys(value).length === 0;
  }
  return false;
}

/**
 * Safely parses the JSON body payload from an HTTP POST request event object (e).
 * 
 * @param {Object} e - Google Apps Script HTTP request event object.
 * @return {Object} Parsed JavaScript object, or empty object if invalid/missing.
 */
function parseRequest(e) {
  if (!e || !e.postData || !e.postData.contents) {
    return {};
  }
  try {
    return JSON.parse(e.postData.contents);
  } catch (err) {
    return {};
  }
}

/**
 * Validates whether all required keys are present and non-empty in the data object.
 * 
 * @param {Object} data - Input data object to validate.
 * @param {string[]} fields - Array of required field names.
 * @return {string[]} Array of missing or empty field names. Returns empty array if all valid.
 */
function validateRequiredFields(data, fields) {
  var missingFields = [];
  if (!data || typeof data !== "object") {
    return fields ? fields.slice() : [];
  }
  if (!Array.isArray(fields)) {
    return [];
  }

  for (var i = 0; i < fields.length; i++) {
    var field = fields[i];
    if (!(field in data) || isEmpty(data[field])) {
      missingFields.push(field);
    }
  }

  return missingFields;
}

/**
 * Generates a cryptographically random session token string.
 * 
 * @return {string} Random 36-character UUID token.
 */
function generateSessionToken() {
  return Utilities.getUuid();
}

/**
 * Safely extracts client IP address from request parameters or event headers if available.
 * 
 * @param {Object} e - Apps Script request event object.
 * @return {string} Client IP address or "Unknown".
 */
function getClientIp(e) {
  if (!e) return "Unknown";
  if (e.parameter && e.parameter.ip) {
    return sanitizeString(e.parameter.ip);
  }
  if (e.headers) {
    if (e.headers["X-Forwarded-For"]) {
      return sanitizeString(e.headers["X-Forwarded-For"].split(",")[0]);
    }
    if (e.headers["User-IP"]) {
      return sanitizeString(e.headers["User-IP"]);
    }
  }
  return "Unknown";
}

/**
 * Extracts browser and user agent device details from request parameters or event headers if available.
 * 
 * @param {Object} e - Apps Script request event object.
 * @return {string} User agent string or "Unknown".
 */
function getUserAgent(e) {
  if (!e) return "Unknown";
  if (e.parameter && e.parameter.userAgent) {
    return sanitizeString(e.parameter.userAgent);
  }
  if (e.headers && e.headers["User-Agent"]) {
    return sanitizeString(e.headers["User-Agent"]);
  }
  return "Unknown";
}
