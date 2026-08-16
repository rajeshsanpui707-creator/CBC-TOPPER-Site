/**
 * ============================================================================
 * CBC TOPPER LMS - System Logging Module (Logs.gs)
 * ============================================================================
 * Handles activity logging, audit trail creation, user authentication events,
 * administrative actions, content uploads, course assignments, and system error logs.
 * All entries are stored in the Logs sheet table with sequential IDs (LOG001, LOG002...).
 */

/**
 * Converts a 2D sheet range array (headers + data rows) into an array of objects.
 * Maps header row strings to lowercase trimmed keys.
 * 
 * @param {Array<Array<*>>} values - 2D array from sheet range.
 * @return {Array<Object>} Array of objects with mapped header keys and 1-based _rowIndex.
 */
function parseLogsSheetRows(values) {
  if (!values || values.length < 2) return [];

  var headers = values[0].map(function(h) {
    return String(h).trim().toLowerCase();
  });

  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    var rowObj = {};
    for (var j = 0; j < headers.length; j++) {
      rowObj[headers[j]] = row[j];
    }
    rowObj._rowIndex = i + 1;
    rows.push(rowObj);
  }

  return rows;
}

/**
 * Generates the next sequential Log ID (e.g. LOG001, LOG002, LOG003...)
 * by scanning existing Log IDs in the Logs sheet.
 * 
 * @return {string} Next sequential Log ID string.
 */
function generateNextLogId() {
  var prefix = "LOG";
  var maxNum = 0;

  try {
    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.LOGS) ? CONFIG.SHEETS.LOGS : "Logs";
    var sheet = ss.getSheetByName(sheetName);

    if (sheet) {
      var values = sheet.getDataRange().getValues();
      var rows = parseLogsSheetRows(values);

      for (var i = 0; i < rows.length; i++) {
        var lid = sanitizeString(rows[i].log_id).toUpperCase();
        if (lid.indexOf(prefix) === 0) {
          var numStr = lid.substring(prefix.length);
          var parsedNum = parseInt(numStr, 10);
          if (!isNaN(parsedNum) && parsedNum > maxNum) {
            maxNum = parsedNum;
          }
        }
      }
    }
  } catch (e) {
    // Fallback if sheet scan fails
  }

  var nextNum = maxNum + 1;
  var paddedNum = ("000" + nextNum).slice(-3); // e.g. 1 -> "001", 12 -> "012"
  return prefix + paddedNum;
}

/**
 * Core function: Creates a new log entry in the Logs database sheet.
 * 
 * Database Schema (Logs Sheet):
 * log_id, user_id, action, module, details, ip_address, user_agent, created_at
 * 
 * @param {Object} data - Payload object containing user_id, action, module, details, ip_address, user_agent, and optional event object 'e'.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with created log details.
 */
function createLog(data) {
  try {
    var payload = data || {};
    var userId = sanitizeString(payload.user_id || payload.userId || "SYSTEM");
    var action = sanitizeString(payload.action || "GENERAL").toUpperCase();
    var module = sanitizeString(payload.module || "SYSTEM").toUpperCase();

    var rawDetails = payload.details;
    var detailsStr = "";
    if (typeof rawDetails === "object" && rawDetails !== null) {
      try {
        detailsStr = JSON.stringify(rawDetails);
      } catch (jsonErr) {
        detailsStr = String(rawDetails);
      }
    } else {
      detailsStr = sanitizeString(rawDetails);
    }

    var requestEvent = payload.e || null;
    var ipAddress = sanitizeString(payload.ip_address || payload.ipAddress || (requestEvent ? getClientIp(requestEvent) : "Unknown"));
    var userAgent = sanitizeString(payload.user_agent || payload.userAgent || (requestEvent ? getUserAgent(requestEvent) : "Unknown"));
    var createdAt = getCurrentTimestamp();

    var nextLogId = generateNextLogId();

    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.LOGS) ? CONFIG.SHEETS.LOGS : "Logs";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse("Logs database table (" + sheetName + ") not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function(h) {
      return String(h).trim().toLowerCase();
    });

    var newRow = [];
    for (var i = 0; i < headers.length; i++) {
      var h = headers[i];
      if (h === "log_id") newRow.push(nextLogId);
      else if (h === "user_id") newRow.push(userId);
      else if (h === "action") newRow.push(action);
      else if (h === "module") newRow.push(module);
      else if (h === "details") newRow.push(detailsStr);
      else if (h === "ip_address") newRow.push(ipAddress);
      else if (h === "user_agent") newRow.push(userAgent);
      else if (h === "created_at") newRow.push(createdAt);
      else newRow.push("");
    }

    sheet.appendRow(newRow);

    var createdLog = {
      log_id: nextLogId,
      user_id: userId,
      action: action,
      module: module,
      details: detailsStr,
      ip_address: ipAddress,
      user_agent: userAgent,
      created_at: createdAt
    };

    return successResponse(createdLog, "Log record created successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to create log entry: " + err.message, errCode);
  }
}

/**
 * Helper: Logs a user login event.
 * 
 * @param {Object|string} user - User object containing user_id or user_id string.
 * @param {Object} [e] - Optional request event object.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response.
 */
function logLogin(user, e) {
  var uId = typeof user === "object" && user !== null ? (user.user_id || user.id || user.email) : user;
  return createLog({
    user_id: uId,
    action: "LOGIN",
    module: "AUTH",
    details: "User logged in successfully.",
    e: e
  });
}

/**
 * Helper: Logs a user logout event.
 * 
 * @param {Object|string} user - User object containing user_id or user_id string.
 * @param {Object} [e] - Optional request event object.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response.
 */
function logLogout(user, e) {
  var uId = typeof user === "object" && user !== null ? (user.user_id || user.id || user.email) : user;
  return createLog({
    user_id: uId,
    action: "LOGOUT",
    module: "AUTH",
    details: "User logged out.",
    e: e
  });
}

/**
 * Helper: Logs an OTP request event.
 * 
 * @param {string} identifier - User email, mobile, or identifier string.
 * @param {Object} [e] - Optional request event object.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response.
 */
function logOtpRequest(identifier, e) {
  return createLog({
    user_id: identifier,
    action: "OTP_REQUEST",
    module: "AUTH",
    details: "OTP code requested for identifier: " + identifier,
    e: e
  });
}

/**
 * Helper: Logs a successful OTP verification event.
 * 
 * @param {Object|string} user - User object containing user_id or user_id string.
 * @param {Object} [e] - Optional request event object.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response.
 */
function logOtpVerification(user, e) {
  var uId = typeof user === "object" && user !== null ? (user.user_id || user.id || user.email) : user;
  return createLog({
    user_id: uId,
    action: "OTP_VERIFY",
    module: "AUTH",
    details: "OTP code verified successfully.",
    e: e
  });
}

/**
 * Helper: Logs a course assignment or enrollment event.
 * 
 * @param {string} userId - User/Student ID.
 * @param {string} courseId - Course ID.
 * @param {Object} [e] - Optional request event object.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response.
 */
function logCourseAssignment(userId, courseId, e) {
  return createLog({
    user_id: userId,
    action: "COURSE_ASSIGNMENT",
    module: "COURSES",
    details: "Course ID '" + courseId + "' assigned or enrolled for user ID '" + userId + "'.",
    e: e
  });
}

/**
 * Helper: Logs a content upload event.
 * 
 * @param {string} userId - User or Admin ID performing the upload.
 * @param {string} contentId - Content ID or Drive file ID.
 * @param {Object} [e] - Optional request event object.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response.
 */
function logContentUpload(userId, contentId, e) {
  return createLog({
    user_id: userId,
    action: "CONTENT_UPLOAD",
    module: "CONTENT",
    details: "New content item or file uploaded: " + contentId,
    e: e
  });
}

/**
 * Helper: Logs an administrative action event.
 * 
 * @param {string} adminId - Admin User ID.
 * @param {string} action - Action description (e.g. "UPDATE_USER_STATUS").
 * @param {*} details - Action details string or object.
 * @param {Object} [e] - Optional request event object.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response.
 */
function logAdminAction(adminId, action, details, e) {
  return createLog({
    user_id: adminId,
    action: action || "ADMIN_ACTION",
    module: "ADMIN",
    details: details,
    e: e
  });
}

/**
 * Helper: Logs a system or runtime error event.
 * 
 * @param {string} module - Module where the error occurred (e.g. "AUTH", "COURSES").
 * @param {*} error - Error object, stack trace, or error message string.
 * @param {Object} [e] - Optional request event object.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response.
 */
function logError(module, error, e) {
  var errMessage = "";
  if (typeof error === "object" && error !== null) {
    errMessage = error.stack || error.message || JSON.stringify(error);
  } else {
    errMessage = String(error || "Unknown system error");
  }

  return createLog({
    user_id: "SYSTEM",
    action: "ERROR",
    module: module || "SYSTEM",
    details: errMessage,
    e: e
  });
}
