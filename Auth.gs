/**
 * ============================================================================
 * CBC TOPPER LMS - Backend Authentication Module (Auth.gs)
 * ============================================================================
 * Handles user login requests, temporary OTP generation/verification via
 * CacheService, session token creation with single-device enforcement,
 * session validation, and logout.
 */

/**
 * Generates a normalized SHA-256 hash string for cache keys from an identifier.
 * 
 * @param {string} identifier - Input identifier string (email, mobile, user_id).
 * @return {string} SHA-256 hex string.
 */
function normalizeIdentifierHash(identifier) {
  var clean = sanitizeString(identifier).toLowerCase();
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, clean, Utilities.Charset.UTF_8);
  var hash = "";
  for (var i = 0; i < bytes.length; i++) {
    var byteVal = bytes[i];
    if (byteVal < 0) byteVal += 256;
    var byteHex = byteVal.toString(16);
    if (byteHex.length === 1) byteHex = "0" + byteHex;
    hash += byteHex;
  }
  return hash;
}

/**
 * Generates a 6-digit numeric OTP string strictly between 100000 and 999999.
 * 
 * @return {string} 6-digit numeric OTP string.
 */
function generateNumericOtp() {
  var min = 100000;
  var max = 999999;
  return Math.floor(min + Math.random() * (max - min + 1)).toString();
}

/**
 * Searches the Users sheet for a user matching the provided email or mobile identifier.
 * If both email and mobile are supplied, enforces that both fields match the user row.
 * 
 * @param {string} identifier - User email or mobile number.
 * @param {string} [mobileParam] - Optional mobile number if identifier is email.
 * @return {Object|null} User record object with row index, or null if not found.
 */
function findUserByIdentifier(identifier, mobileParam) {
  var cleanEmail = "";
  var cleanMobile = "";

  var strId = sanitizeString(identifier);
  var strMob = sanitizeString(mobileParam);

  if (strId.indexOf("@") !== -1) {
    cleanEmail = strId.toLowerCase();
    if (!isEmpty(strMob)) cleanMobile = strMob.replace(/\D/g, "");
  } else {
    cleanMobile = strId.replace(/\D/g, "");
    if (!isEmpty(strMob)) {
      if (strMob.indexOf("@") !== -1) cleanEmail = strMob.toLowerCase();
      else cleanMobile = strMob.replace(/\D/g, "");
    }
  }

  if (isEmpty(cleanEmail) && isEmpty(cleanMobile)) return null;

  var ss = getDbSpreadsheet();
  var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.USERS) ? CONFIG.SHEETS.USERS : "Users";
  var sheet = ss.getSheetByName(sheetName);
  
  if (!sheet) {
    throw new Error("Users database sheet (" + sheetName + ") not found.");
  }

  var data = sheet.getDataRange().getValues();
  if (data.length < 2) return null;

  var headers = data[0].map(function(h) { return String(h).trim().toLowerCase(); });
  var emailIdx = headers.indexOf("email");
  var mobileIdx = headers.indexOf("mobile");

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var rowEmail = emailIdx !== -1 ? sanitizeString(row[emailIdx]).toLowerCase() : "";
    var rowMobile = mobileIdx !== -1 ? sanitizeString(row[mobileIdx]).replace(/\D/g, "") : "";

    var emailMatches = !isEmpty(cleanEmail) && rowEmail === cleanEmail;
    var mobileMatches = !isEmpty(cleanMobile) && rowMobile === cleanMobile;

    // Strict rule: If both cleanEmail and cleanMobile are provided, both MUST match
    if (!isEmpty(cleanEmail) && !isEmpty(cleanMobile)) {
      if (emailMatches && mobileMatches) {
        var userObj = {};
        for (var j = 0; j < headers.length; j++) {
          userObj[headers[j]] = row[j];
        }
        userObj._rowIndex = i + 1; // 1-based row index in Google Sheet
        return userObj;
      }
    } else if (emailMatches || mobileMatches) {
      var userObj = {};
      for (var j = 0; j < headers.length; j++) {
        userObj[headers[j]] = row[j];
      }
      userObj._rowIndex = i + 1; // 1-based row index in Google Sheet
      return userObj;
    }
  }

  return null;
}

/**
 * Updates the last_login timestamp for a user in the Users sheet.
 * 
 * @param {number} rowIndex - Row index of the user in the sheet.
 */
function updateUserLastLogin(rowIndex) {
  if (!rowIndex || rowIndex < 2) return;

  var ss = getDbSpreadsheet();
  var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.USERS) ? CONFIG.SHEETS.USERS : "Users";
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;

  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function(h) {
    return String(h).trim().toLowerCase();
  });

  var lastLoginIdx = headers.indexOf("last_login");
  if (lastLoginIdx !== -1) {
    sheet.getRange(rowIndex, lastLoginIdx + 1).setValue(getCurrentTimestamp());
  }
}

/**
 * Step 1: Initiates user login by requesting an OTP.
 * Enforces 60-second request cooldown, validates user status is Active,
 * generates a 6-digit OTP (100000-999999), and stores it in CacheService.
 * 
 * @param {Object} data - Payload object containing email, mobile, or identifier.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response.
 */
function requestLogin(data) {
  var payload = data || {};
  var email = sanitizeString(payload.email);
  var mobile = sanitizeString(payload.mobile);
  var identifier = sanitizeString(email || mobile || payload.identifier);

  if (isEmpty(email) && isEmpty(mobile) && isEmpty(identifier)) {
    return errorResponse("Mobile number or email address is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
  }

  var idHash = normalizeIdentifierHash(identifier);
  var cache = CacheService.getScriptCache();
  
  // Enforce 60-second OTP request cooldown
  var cooldownKey = "OTP_COOLDOWN_" + idHash;
  if (cache.get(cooldownKey)) {
    return errorResponse("Please wait 60 seconds before requesting another OTP.", CONFIG.HTTP_STATUS.BAD_REQUEST);
  }

  var user = findUserByIdentifier(email || identifier, mobile);
  if (!user) {
    logError("AUTH", "Failed OTP request: User record not found for " + identifier);
    return errorResponse("User record not found with the provided Mobile Number and Email Address.", CONFIG.HTTP_STATUS.NOT_FOUND);
  }

  // Allow login only when user status is "Active"
  var activeStatus = (CONFIG && CONFIG.USER_STATUS && CONFIG.USER_STATUS.ACTIVE) ? CONFIG.USER_STATUS.ACTIVE : "Active";
  if (!user.status || String(user.status).trim().toLowerCase() !== activeStatus.toLowerCase()) {
    logError("AUTH", "Blocked login attempt for inactive user ID: " + (user.user_id || user.email));
    return errorResponse("Your account is not active. Please contact system administrator.", CONFIG.HTTP_STATUS.FORBIDDEN);
  }

  var otpExpirationMinutes = (CONFIG && CONFIG.SECURITY && CONFIG.SECURITY.OTP_EXPIRATION_MINUTES) ? CONFIG.SECURITY.OTP_EXPIRATION_MINUTES : 10;
  var otp = generateNumericOtp();
  var cacheKey = "OTP_" + idHash;

  cache.put(cacheKey, otp, otpExpirationMinutes * 60);
  cache.put(cooldownKey, "true", 60); // 60-second cooldown

  logOtpRequest(identifier);

  var responseData = {
    identifier: identifier,
    expires_in_minutes: otpExpirationMinutes
  };

  return successResponse(responseData, "OTP generated successfully and sent.");
}

/**
 * Step 2: Verifies submitted OTP, enforces single-device login by invalidating previous session,
 * creates a timestamped session token, stores session in CacheService, and updates user last_login.
 * 
 * @param {Object} data - Payload containing email/mobile/identifier and otp.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with session credentials.
 */
function verifyOtp(data) {
  var payload = data || {};
  var email = sanitizeString(payload.email);
  var mobile = sanitizeString(payload.mobile);
  var identifier = sanitizeString(payload.identifier || email || mobile);
  var userOtp = sanitizeString(payload.otp);

  var missingFields = validateRequiredFields({ identifier: identifier, otp: userOtp }, ["identifier", "otp"]);
  if (missingFields.length > 0) {
    return errorResponse("Missing required parameters: " + missingFields.join(", "), CONFIG.HTTP_STATUS.BAD_REQUEST);
  }

  var idHash = normalizeIdentifierHash(identifier);
  var cacheKey = "OTP_" + idHash;
  var cache = CacheService.getScriptCache();
  var cachedOtp = cache.get(cacheKey);

  if (!cachedOtp) {
    logError("AUTH", "Failed OTP verification (expired/missing) for " + identifier);
    return errorResponse("OTP has expired or is invalid. Please request a new OTP.", CONFIG.HTTP_STATUS.UNAUTHORIZED);
  }

  if (cachedOtp !== userOtp) {
    logError("AUTH", "Failed OTP verification (code mismatch) for " + identifier);
    return errorResponse("Invalid OTP code provided. Please check and try again.", CONFIG.HTTP_STATUS.UNAUTHORIZED);
  }

  // Clear OTP from cache after successful verification
  cache.remove(cacheKey);

  var user = findUserByIdentifier(email || identifier, mobile);
  if (!user) {
    return errorResponse("User record not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
  }

  // Allow login only when user status is "Active"
  var activeStatus = (CONFIG && CONFIG.USER_STATUS && CONFIG.USER_STATUS.ACTIVE) ? CONFIG.USER_STATUS.ACTIVE : "Active";
  if (!user.status || String(user.status).trim().toLowerCase() !== activeStatus.toLowerCase()) {
    logError("AUTH", "Blocked OTP verify attempt for inactive user ID: " + (user.user_id || user.email));
    return errorResponse("Your account is not active. Please contact support.", CONFIG.HTTP_STATUS.FORBIDDEN);
  }

  var userId = user.user_id || user.id || identifier;
  var userHash = normalizeIdentifierHash(userId);
  var userSessionKey = "USER_SESSION_" + userHash;

  // Single-device login: Invalidate previous session if present
  var previousSessionToken = cache.get(userSessionKey);
  if (previousSessionToken) {
    cache.remove("SESSION_" + previousSessionToken);
    logError("AUTH", "Previous active session invalidated for single-device login: " + userId);
  }

  // Generate unique session token by appending current timestamp
  var sessionToken = generateSessionToken() + "_" + new Date().getTime();
  var sessionTimeoutMinutes = (CONFIG && CONFIG.SECURITY && CONFIG.SECURITY.SESSION_TIMEOUT_MINUTES) ? CONFIG.SECURITY.SESSION_TIMEOUT_MINUTES : 60;
  
  var userInfo = {
    user_id: userId,
    name: user.name || "",
    email: user.email || "",
    mobile: user.mobile || "",
    role: user.role || "",
    status: user.status || "",
    created_at: user.created_at || ""
  };

  var sessionKey = "SESSION_" + sessionToken;
  cache.put(sessionKey, JSON.stringify(userInfo), sessionTimeoutMinutes * 60);
  cache.put(userSessionKey, sessionToken, sessionTimeoutMinutes * 60);

  // Update last_login timestamp in Users sheet
  updateUserLastLogin(user._rowIndex);

  logOtpVerification(user);
  logLogin(user);

  return successResponse({
    user_id: userInfo.user_id,
    name: userInfo.name,
    role: userInfo.role,
    session_token: sessionToken,
    user: userInfo
  }, "Login verified successfully.");
}

/**
 * Invalidates the active user session token in CacheService.
 * 
 * @param {string|Object} sessionToken - Active session token string or payload object containing sessionToken.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON success response.
 */
function logout(sessionToken) {
  var token = typeof sessionToken === "object" ? (sessionToken.sessionToken || sessionToken.session_token) : sessionToken;
  token = sanitizeString(token);

  if (!isEmpty(token)) {
    var cache = CacheService.getScriptCache();
    var sessionKey = "SESSION_" + token;
    var sessionDataStr = cache.get(sessionKey);

    if (sessionDataStr) {
      try {
        var userInfo = JSON.parse(sessionDataStr);
        if (userInfo && userInfo.user_id) {
          var userHash = normalizeIdentifierHash(userInfo.user_id);
          cache.remove("USER_SESSION_" + userHash);
        }
      } catch (e) {
        // Ignore parse error
      }
    }

    cache.remove(sessionKey);
    // TODO: Log logout event via Logs.gs
  }

  return successResponse(null, "User logged out successfully.");
}

/**
 * Validates whether a given session token is active and returns associated user session details.
 * 
 * @param {string|Object} sessionToken - Active session token string or payload object containing sessionToken.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with user session info or error.
 */
function validateSession(sessionToken) {
  var token = typeof sessionToken === "object" ? (sessionToken.sessionToken || sessionToken.session_token) : sessionToken;
  token = sanitizeString(token);

  if (isEmpty(token)) {
    return errorResponse("Session token is required.", CONFIG.HTTP_STATUS.UNAUTHORIZED);
  }

  var cache = CacheService.getScriptCache();
  var sessionKey = "SESSION_" + token;
  var sessionDataStr = cache.get(sessionKey);

  if (!sessionDataStr) {
    // TODO: Log invalid/expired session check attempt via Logs.gs
    return errorResponse("Session has expired or is invalid.", CONFIG.HTTP_STATUS.UNAUTHORIZED);
  }

  var userInfo = null;
  try {
    userInfo = JSON.parse(sessionDataStr);
  } catch (err) {
    return errorResponse("Corrupted session data.", CONFIG.HTTP_STATUS.UNAUTHORIZED);
  }

  // TODO: Log successful session validation via Logs.gs

  return successResponse({
    valid: true,
    user: userInfo
  }, "Session token is valid.");
}
