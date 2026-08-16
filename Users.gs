/**
 * ============================================================================
 * CBC TOPPER LMS - Users Backend Module (Users.gs)
 * ============================================================================
 * Manages user profile lookups, student directory listings, status updates,
 * profile modifications, user existence checks, and new student registration
 * with sequential ID generation (ST001, ST002...).
 */

/**
 * Converts a 2D sheet range array (headers + data rows) into an array of objects.
 * Maps header row strings to lowercase trimmed keys and includes 1-based _rowIndex.
 * 
 * @param {Array<Array<*>>} values - 2D array from sheet range.
 * @return {Array<Object>} Array of objects with mapped header keys and 1-based _rowIndex.
 */
function parseUsersSheetRows(values) {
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
 * Formats a raw user row object into a clean, standardized user profile object.
 * Does not expose internal metadata or raw row pointers.
 * 
 * Database Schema (Users Sheet):
 * user_id, name, email, mobile, role, status, last_login, created_at
 * 
 * @param {Object} rawUser - Raw user row object from sheet.
 * @return {Object} Clean user profile object.
 */
function formatUserProfile(rawUser) {
  if (!rawUser) return null;

  return {
    user_id: sanitizeString(rawUser.user_id),
    name: sanitizeString(rawUser.name),
    email: sanitizeString(rawUser.email),
    mobile: sanitizeString(rawUser.mobile),
    role: sanitizeString(rawUser.role),
    status: sanitizeString(rawUser.status),
    last_login: sanitizeString(rawUser.last_login),
    created_at: sanitizeString(rawUser.created_at)
  };
}

/**
 * Generates the next sequential Student ID (e.g. ST001, ST002, ST003)
 * by scanning existing Student IDs in the Users sheet.
 * 
 * @return {string} Next sequential Student ID string (e.g. "ST001").
 */
function generateNextStudentId() {
  var prefix = "ST";
  var maxNum = 0;

  try {
    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.USERS) ? CONFIG.SHEETS.USERS : "Users";
    var sheet = ss.getSheetByName(sheetName);

    if (sheet) {
      var values = sheet.getDataRange().getValues();
      var rows = parseUsersSheetRows(values);

      for (var i = 0; i < rows.length; i++) {
        var uid = sanitizeString(rows[i].user_id).toUpperCase();
        if (uid.indexOf(prefix) === 0) {
          var numStr = uid.substring(prefix.length);
          var parsedNum = parseInt(numStr, 10);
          if (!isNaN(parsedNum) && parsedNum > maxNum) {
            maxNum = parsedNum;
          }
        }
      }
    }
  } catch (e) {
    // Fall back if sheet scan encounters error
  }

  var nextNum = maxNum + 1;
  var paddedNum = ("000" + nextNum).slice(-3); // e.g. 1 -> "001", 12 -> "012"
  return prefix + paddedNum;
}

/**
 * Checks whether a user with the given email or mobile number already exists.
 * Functionally usable both as an internal helper and as an API call.
 * 
 * @param {string|Object} emailOrData - Email string or payload object containing email and mobile.
 * @param {string} [mobileParam] - Mobile number parameter if first argument is string email.
 * @return {boolean|GoogleAppsScript.Content.TextOutput} True/False or JSON response object.
 */
function isUserExists(emailOrData, mobileParam) {
  var email = "";
  var mobile = "";
  var isApiCall = false;

  if (typeof emailOrData === "object" && emailOrData !== null) {
    email = sanitizeString(emailOrData.email);
    mobile = sanitizeString(emailOrData.mobile);
    isApiCall = true;
  } else {
    email = sanitizeString(emailOrData);
    mobile = sanitizeString(mobileParam);
  }

  var cleanEmail = email.toLowerCase();
  var cleanMobile = mobile;

  var exists = false;
  var matchedField = "";

  if (!isEmpty(cleanEmail) || !isEmpty(cleanMobile)) {
    try {
      var ss = getDbSpreadsheet();
      var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.USERS) ? CONFIG.SHEETS.USERS : "Users";
      var sheet = ss.getSheetByName(sheetName);

      if (sheet) {
        var rows = parseUsersSheetRows(sheet.getDataRange().getValues());

        for (var i = 0; i < rows.length; i++) {
          var rowEmail = sanitizeString(rows[i].email).toLowerCase();
          var rowMobile = sanitizeString(rows[i].mobile);

          if (!isEmpty(cleanEmail) && rowEmail === cleanEmail) {
            exists = true;
            matchedField = "email";
            break;
          }
          if (!isEmpty(cleanMobile) && rowMobile === cleanMobile) {
            exists = true;
            matchedField = "mobile";
            break;
          }
        }
      }
    } catch (e) {
      // Error handling
    }
  }

  if (isApiCall) {
    return successResponse({
      exists: exists,
      matched_field: matchedField
    }, exists ? "User exists in database." : "User does not exist.");
  }

  return exists;
}

/**
 * Retrieves a user profile by their unique user_id.
 * Excludes sensitive internal sheet mechanics from response.
 * 
 * @param {string|Object} userIdOrData - User ID string or payload object containing user_id.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with user profile.
 */
function getUserById(userIdOrData) {
  try {
    var userId = "";
    if (typeof userIdOrData === "object" && userIdOrData !== null) {
      userId = sanitizeString(userIdOrData.user_id || userIdOrData.id);
    } else {
      userId = sanitizeString(userIdOrData);
    }

    if (isEmpty(userId)) {
      return errorResponse("user_id parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.USERS) ? CONFIG.SHEETS.USERS : "Users";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse("Users database table not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var rows = parseUsersSheetRows(sheet.getDataRange().getValues());
    var foundUser = null;

    for (var i = 0; i < rows.length; i++) {
      if (sanitizeString(rows[i].user_id) === userId) {
        foundUser = rows[i];
        break;
      }
    }

    if (!foundUser) {
      return errorResponse("User with ID '" + userId + "' was not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    return successResponse(formatUserProfile(foundUser), "User profile fetched successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to fetch user by ID: " + err.message, errCode);
  }
}

/**
 * Retrieves a user profile by their email address.
 * 
 * @param {string|Object} emailOrData - Email string or payload object containing email.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with user profile.
 */
function getUserByEmail(emailOrData) {
  try {
    var email = "";
    if (typeof emailOrData === "object" && emailOrData !== null) {
      email = sanitizeString(emailOrData.email);
    } else {
      email = sanitizeString(emailOrData);
    }

    if (isEmpty(email)) {
      return errorResponse("email parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var cleanEmail = email.toLowerCase();
    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.USERS) ? CONFIG.SHEETS.USERS : "Users";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse("Users database table not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var rows = parseUsersSheetRows(sheet.getDataRange().getValues());
    var foundUser = null;

    for (var i = 0; i < rows.length; i++) {
      if (sanitizeString(rows[i].email).toLowerCase() === cleanEmail) {
        foundUser = rows[i];
        break;
      }
    }

    if (!foundUser) {
      return errorResponse("User with email '" + email + "' was not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    return successResponse(formatUserProfile(foundUser), "User profile fetched successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to fetch user by email: " + err.message, errCode);
  }
}

/**
 * Retrieves all registered users with role = Student.
 * By default, excludes blocked users unless includeBlocked is set to true.
 * 
 * @param {boolean|Object} includeBlockedOrData - Boolean flag or object with include_blocked property.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with student list.
 */
function getAllStudents(includeBlockedOrData) {
  try {
    var includeBlocked = false;

    if (typeof includeBlockedOrData === "object" && includeBlockedOrData !== null) {
      includeBlocked = Boolean(includeBlockedOrData.include_blocked || includeBlockedOrData.includeBlocked);
    } else {
      includeBlocked = Boolean(includeBlockedOrData);
    }

    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.USERS) ? CONFIG.SHEETS.USERS : "Users";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse("Users database table not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var rows = parseUsersSheetRows(sheet.getDataRange().getValues());
    var studentRole = (CONFIG && CONFIG.ROLES && CONFIG.ROLES.STUDENT) ? CONFIG.ROLES.STUDENT.toLowerCase() : "student";
    var blockedStatus = (CONFIG && CONFIG.USER_STATUS && CONFIG.USER_STATUS.BLOCKED) ? CONFIG.USER_STATUS.BLOCKED : "Blocked";

    var students = [];

    for (var i = 0; i < rows.length; i++) {
      var user = rows[i];
      var role = sanitizeString(user.role).toLowerCase();
      var status = sanitizeString(user.status);

      if (role === studentRole) {
        if (includeBlocked || status !== blockedStatus) {
          students.push(formatUserProfile(user));
        }
      }
    }

    return successResponse(students, "All student accounts fetched successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to fetch student list: " + err.message, errCode);
  }
}

/**
 * Updates a user's account status.
 * Allowed status values: "Active" or "Blocked" (validated via CONFIG.USER_STATUS).
 * 
 * @param {string|Object} userIdOrData - User ID string or payload object with user_id and status.
 * @param {string} [statusParam] - Desired new status string ("Active" or "Blocked").
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with updated user profile.
 */
function updateUserStatus(userIdOrData, statusParam) {
  try {
    var userId = "";
    var newStatus = "";

    if (typeof userIdOrData === "object" && userIdOrData !== null) {
      userId = sanitizeString(userIdOrData.user_id || userIdOrData.id);
      newStatus = sanitizeString(userIdOrData.status || statusParam);
    } else {
      userId = sanitizeString(userIdOrData);
      newStatus = sanitizeString(statusParam);
    }

    if (isEmpty(userId)) {
      return errorResponse("user_id parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }
    if (isEmpty(newStatus)) {
      return errorResponse("status parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var activeStatus = (CONFIG && CONFIG.USER_STATUS && CONFIG.USER_STATUS.ACTIVE) ? CONFIG.USER_STATUS.ACTIVE : "Active";
    var blockedStatus = (CONFIG && CONFIG.USER_STATUS && CONFIG.USER_STATUS.BLOCKED) ? CONFIG.USER_STATUS.BLOCKED : "Blocked";

    // Normalize status string to allowed values
    if (newStatus.toLowerCase() === activeStatus.toLowerCase()) {
      newStatus = activeStatus;
    } else if (newStatus.toLowerCase() === blockedStatus.toLowerCase()) {
      newStatus = blockedStatus;
    } else {
      return errorResponse("Invalid status value provided. Allowed values are: '" + activeStatus + "' or '" + blockedStatus + "'.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.USERS) ? CONFIG.SHEETS.USERS : "Users";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse("Users database table not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var values = sheet.getDataRange().getValues();
    if (values.length < 2) {
      return errorResponse("Users database table is empty.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var headers = values[0].map(function(h) { return String(h).trim().toLowerCase(); });
    var idIdx = headers.indexOf("user_id");
    var statusIdx = headers.indexOf("status");

    if (idIdx === -1 || statusIdx === -1) {
      return errorResponse("Required column headers missing in Users sheet.", CONFIG.HTTP_STATUS.INTERNAL_ERROR);
    }

    var targetRowIndex = -1;
    for (var i = 1; i < values.length; i++) {
      if (sanitizeString(values[i][idIdx]) === userId) {
        targetRowIndex = i + 1; // 1-based row index
        break;
      }
    }

    if (targetRowIndex === -1) {
      return errorResponse("User with ID '" + userId + "' not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    // Write updated status cell
    sheet.getRange(targetRowIndex, statusIdx + 1).setValue(newStatus);

    return getUserById(userId);

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to update user status: " + err.message, errCode);
  }
}

/**
 * Updates editable profile fields for a user (name, mobile).
 * Strictly forbids updating user_id, email, role, or created_at.
 * 
 * @param {string|Object} userIdOrData - User ID or payload object with user_id, name, and mobile.
 * @param {Object} [dataParam] - Data object containing name and/or mobile if first arg is userId.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with updated user profile.
 */
function updateUserProfile(userIdOrData, dataParam) {
  try {
    var userId = "";
    var updateData = {};

    if (typeof userIdOrData === "object" && userIdOrData !== null) {
      userId = sanitizeString(userIdOrData.user_id || userIdOrData.id);
      updateData = userIdOrData;
    } else {
      userId = sanitizeString(userIdOrData);
      updateData = dataParam || {};
    }

    if (isEmpty(userId)) {
      return errorResponse("user_id parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.USERS) ? CONFIG.SHEETS.USERS : "Users";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse("Users database table not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var values = sheet.getDataRange().getValues();
    if (values.length < 2) {
      return errorResponse("Users database table is empty.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var headers = values[0].map(function(h) { return String(h).trim().toLowerCase(); });
    var idIdx = headers.indexOf("user_id");
    var nameIdx = headers.indexOf("name");
    var mobileIdx = headers.indexOf("mobile");

    if (idIdx === -1) {
      return errorResponse("user_id header missing in Users sheet.", CONFIG.HTTP_STATUS.INTERNAL_ERROR);
    }

    var targetRowIndex = -1;
    for (var i = 1; i < values.length; i++) {
      if (sanitizeString(values[i][idIdx]) === userId) {
        targetRowIndex = i + 1;
        break;
      }
    }

    if (targetRowIndex === -1) {
      return errorResponse("User with ID '" + userId + "' not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    // Apply allowed field updates only (name, mobile)
    if (updateData.name !== undefined && nameIdx !== -1) {
      sheet.getRange(targetRowIndex, nameIdx + 1).setValue(sanitizeString(updateData.name));
    }
    if (updateData.mobile !== undefined && mobileIdx !== -1) {
      sheet.getRange(targetRowIndex, mobileIdx + 1).setValue(sanitizeString(updateData.mobile));
    }

    return getUserById(userId);

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to update user profile: " + err.message, errCode);
  }
}

/**
 * Creates a new Student user account in the database.
 * Generates sequential Student ID (e.g. ST001, ST002...),
 * sets role = Student, status = Active, and created_at = current timestamp.
 * 
 * Database Schema (Users Sheet):
 * user_id, name, email, mobile, role, status, last_login, created_at
 * 
 * @param {Object} data - Payload containing name, email, and mobile.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with created user profile.
 */
function createUser(data) {
  try {
    var payload = data || {};
    var name = sanitizeString(payload.name);
    var email = sanitizeString(payload.email).toLowerCase();
    var mobile = sanitizeString(payload.mobile);

    var missing = validateRequiredFields({ email: email, name: name }, ["email", "name"]);
    if (missing.length > 0) {
      return errorResponse("Missing required parameter(s) for user creation: " + missing.join(", "), CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    // Check if user already exists by email or mobile
    if (isUserExists(email, mobile) === true) {
      return errorResponse("A user with this email address or mobile number already exists.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.USERS) ? CONFIG.SHEETS.USERS : "Users";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse("Users database table not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var newStudentId = generateNextStudentId();
    var defaultRole = (CONFIG && CONFIG.ROLES && CONFIG.ROLES.STUDENT) ? CONFIG.ROLES.STUDENT : "student";
    var defaultStatus = (CONFIG && CONFIG.USER_STATUS && CONFIG.USER_STATUS.ACTIVE) ? CONFIG.USER_STATUS.ACTIVE : "Active";
    var createdAt = getCurrentTimestamp();

    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function(h) {
      return String(h).trim().toLowerCase();
    });

    // Build row array dynamically mapped to header order
    var newRow = [];
    for (var i = 0; i < headers.length; i++) {
      var h = headers[i];
      if (h === "user_id") newRow.push(newStudentId);
      else if (h === "name") newRow.push(name);
      else if (h === "email") newRow.push(email);
      else if (h === "mobile") newRow.push(mobile);
      else if (h === "role") newRow.push(defaultRole);
      else if (h === "status") newRow.push(defaultStatus);
      else if (h === "last_login") newRow.push("");
      else if (h === "created_at") newRow.push(createdAt);
      else newRow.push("");
    }

    sheet.appendRow(newRow);

    var createdProfile = {
      user_id: newStudentId,
      name: name,
      email: email,
      mobile: mobile,
      role: defaultRole,
      status: defaultStatus,
      last_login: "",
      created_at: createdAt
    };

    return successResponse(createdProfile, "Student account created successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to create user account: " + err.message, errCode);
  }
}
