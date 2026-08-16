/**
 * ============================================================================
 * CBC TOPPER LMS - Courses Backend Module (Courses.gs)
 * ============================================================================
 * Handles course catalog retrieval, full course details, student course enrollments,
 * and course access action checks (BUY via WhatsApp for guests vs LEARN for enrolled students).
 */

/**
 * Converts a 2D sheet range array (headers + data rows) into an array of objects.
 * Maps header strings to lowercase trimmed keys and includes 1-based _rowIndex.
 * 
 * @param {Array<Array<*>>} values - 2D array from sheet range.
 * @return {Array<Object>} Array of objects with mapped header keys.
 */
function parseSheetRows(values) {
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
 * Reads key-value pairs from the Settings sheet.
 * 
 * @return {Object} Dictionary of settings keys and values.
 */
function getSettingsMap() {
  var settingsMap = {};
  try {
    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.SETTINGS) ? CONFIG.SHEETS.SETTINGS : "Settings";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) return settingsMap;

    var values = sheet.getDataRange().getValues();
    if (values.length < 2) return settingsMap;

    var headers = values[0].map(function(h) { return String(h).trim().toLowerCase(); });
    var keyIdx = headers.indexOf("key");
    if (keyIdx === -1) keyIdx = headers.indexOf("setting_key");
    var valIdx = headers.indexOf("value");
    if (valIdx === -1) valIdx = headers.indexOf("setting_value");

    if (keyIdx !== -1 && valIdx !== -1) {
      for (var i = 1; i < values.length; i++) {
        var k = sanitizeString(values[i][keyIdx]);
        var v = sanitizeString(values[i][valIdx]);
        if (!isEmpty(k)) {
          settingsMap[k.toLowerCase()] = v;
        }
      }
    }
  } catch (e) {
    // Return empty map on error
  }
  return settingsMap;
}

/**
 * Retrieves all public courses that have status "Active".
 * Returns results sorted in ascending order by display_order.
 * Hidden courses are strictly excluded.
 * 
 * Database Schema (Courses Sheet):
 * course_id, course_code, course_name, description, thumbnail_drive_id, price,
 * total_chapters, category, instructor, display_order, status, created_at, updated_at
 * 
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with public courses.
 */
function getPublicCourses() {
  try {
    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.COURSES) ? CONFIG.SHEETS.COURSES : "Courses";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse("Courses database table (" + sheetName + ") not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var values = sheet.getDataRange().getValues();
    var allCourses = parseSheetRows(values);

    var activeStatus = (CONFIG && CONFIG.COURSE_STATUS && CONFIG.COURSE_STATUS.ACTIVE) ? CONFIG.COURSE_STATUS.ACTIVE : "Active";
    var publicCourses = [];

    for (var i = 0; i < allCourses.length; i++) {
      var course = allCourses[i];
      var status = sanitizeString(course.status);

      if (status === activeStatus) {
        var displayOrderNum = parseInt(course.display_order, 10);
        if (isNaN(displayOrderNum)) {
          displayOrderNum = 9999;
        }

        publicCourses.push({
          course_id: sanitizeString(course.course_id),
          course_code: sanitizeString(course.course_code),
          course_name: sanitizeString(course.course_name),
          description: sanitizeString(course.description),
          thumbnail_drive_id: sanitizeString(course.thumbnail_drive_id),
          price: course.price !== undefined && course.price !== "" ? Number(course.price) : 0,
          total_chapters: course.total_chapters !== undefined && course.total_chapters !== "" ? Number(course.total_chapters) : 0,
          category: sanitizeString(course.category),
          instructor: sanitizeString(course.instructor),
          display_order: displayOrderNum,
          status: status,
          created_at: sanitizeString(course.created_at),
          updated_at: sanitizeString(course.updated_at)
        });
      }
    }

    // Sort public active courses by display_order ASC
    publicCourses.sort(function(a, b) {
      return a.display_order - b.display_order;
    });

    return successResponse(publicCourses, "Public active courses fetched successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to fetch public courses: " + err.message, errCode);
  }
}

/**
 * Retrieves full details for a specific course by its course_id.
 * 
 * @param {string|Object} courseIdOrData - Course ID string or payload object containing course_id.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with full course details.
 */
function getCourseById(courseIdOrData) {
  try {
    var courseId = "";
    if (typeof courseIdOrData === "object" && courseIdOrData !== null) {
      courseId = sanitizeString(courseIdOrData.course_id || courseIdOrData.id);
    } else {
      courseId = sanitizeString(courseIdOrData);
    }

    if (isEmpty(courseId)) {
      return errorResponse("course_id parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.COURSES) ? CONFIG.SHEETS.COURSES : "Courses";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse("Courses database table not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var values = sheet.getDataRange().getValues();
    var allCourses = parseSheetRows(values);

    var foundCourse = null;
    for (var i = 0; i < allCourses.length; i++) {
      var item = allCourses[i];
      if (sanitizeString(item.course_id) === courseId) {
        foundCourse = item;
        break;
      }
    }

    if (!foundCourse) {
      return errorResponse("Course with ID '" + courseId + "' not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var displayOrderNum = parseInt(foundCourse.display_order, 10);
    if (isNaN(displayOrderNum)) displayOrderNum = 9999;

    var courseDetails = {
      course_id: sanitizeString(foundCourse.course_id),
      course_code: sanitizeString(foundCourse.course_code),
      course_name: sanitizeString(foundCourse.course_name),
      description: sanitizeString(foundCourse.description),
      thumbnail_drive_id: sanitizeString(foundCourse.thumbnail_drive_id),
      price: foundCourse.price !== undefined && foundCourse.price !== "" ? Number(foundCourse.price) : 0,
      total_chapters: foundCourse.total_chapters !== undefined && foundCourse.total_chapters !== "" ? Number(foundCourse.total_chapters) : 0,
      category: sanitizeString(foundCourse.category),
      instructor: sanitizeString(foundCourse.instructor),
      display_order: displayOrderNum,
      status: sanitizeString(foundCourse.status),
      created_at: sanitizeString(foundCourse.created_at),
      updated_at: sanitizeString(foundCourse.updated_at)
    };

    return successResponse(courseDetails, "Course details fetched successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to fetch course details: " + err.message, errCode);
  }
}

/**
 * Retrieves all Active purchased courses for a specific user from the Student_Courses table.
 * Includes course progress information.
 * 
 * Database Schema (Student_Courses Sheet):
 * user_id, course_id, purchased_date, status, progress, assigned_by, expires_at, created_at, updated_at
 * 
 * @param {string|Object} userIdOrData - User ID string or payload object containing user_id or student_id.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with enrolled active courses.
 */
function getStudentCourses(userIdOrData) {
  try {
    var userId = "";
    if (typeof userIdOrData === "object" && userIdOrData !== null) {
      userId = sanitizeString(userIdOrData.user_id || userIdOrData.student_id);
    } else {
      userId = sanitizeString(userIdOrData);
    }

    if (isEmpty(userId)) {
      return errorResponse("user_id parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var ss = getDbSpreadsheet();
    var scSheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.STUDENT_COURSES) ? CONFIG.SHEETS.STUDENT_COURSES : "Student_Courses";
    var courseSheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.COURSES) ? CONFIG.SHEETS.COURSES : "Courses";

    var scSheet = ss.getSheetByName(scSheetName);
    var courseSheet = ss.getSheetByName(courseSheetName);

    if (!scSheet || !courseSheet) {
      return errorResponse("Required database tables not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var scRows = parseSheetRows(scSheet.getDataRange().getValues());
    var courseRows = parseSheetRows(courseSheet.getDataRange().getValues());

    // Map course details by course_id
    var courseMap = {};
    for (var i = 0; i < courseRows.length; i++) {
      var c = courseRows[i];
      var cId = sanitizeString(c.course_id);
      if (!isEmpty(cId)) {
        courseMap[cId] = c;
      }
    }

    var activeScStatus = (CONFIG && CONFIG.STUDENT_COURSE_STATUS && CONFIG.STUDENT_COURSE_STATUS.ACTIVE) ? CONFIG.STUDENT_COURSE_STATUS.ACTIVE : "Active";
    var activePurchasedCourses = [];

    for (var j = 0; j < scRows.length; j++) {
      var sc = scRows[j];
      var scUserId = sanitizeString(sc.user_id || sc.student_id);
      var scCourseId = sanitizeString(sc.course_id);
      var scStatus = sanitizeString(sc.status);

      if (scUserId === userId && scStatus === activeScStatus) {
        var course = courseMap[scCourseId] || {};

        var rawProgress = sc.progress;
        var progressVal = (rawProgress !== undefined && rawProgress !== "") ? Number(rawProgress) : 0;
        if (isNaN(progressVal)) progressVal = 0;

        activePurchasedCourses.push({
          user_id: scUserId,
          course_id: scCourseId,
          purchased_date: sanitizeString(sc.purchased_date),
          status: scStatus,
          progress: progressVal,
          assigned_by: sanitizeString(sc.assigned_by),
          expires_at: sanitizeString(sc.expires_at),
          created_at: sanitizeString(sc.created_at),
          updated_at: sanitizeString(sc.updated_at),
          course: {
            course_id: scCourseId,
            course_code: sanitizeString(course.course_code),
            course_name: sanitizeString(course.course_name),
            description: sanitizeString(course.description),
            thumbnail_drive_id: sanitizeString(course.thumbnail_drive_id),
            total_chapters: course.total_chapters !== undefined && course.total_chapters !== "" ? Number(course.total_chapters) : 0,
            category: sanitizeString(course.category),
            instructor: sanitizeString(course.instructor)
          }
        });
      }
    }

    return successResponse(activePurchasedCourses, "Active student purchased courses fetched successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to fetch student courses: " + err.message, errCode);
  }
}

/**
 * Determines the eligible course action for a user:
 * - If guest or unenrolled: returns action = "BUY", button = "Buy Now", and WhatsApp URL generated using Settings.
 * - If enrolled with Active status: returns action = "LEARN", button = "Continue Learning", and current progress.
 * - Hidden courses are strictly hidden from guests / non-enrolled users.
 * 
 * @param {string|Object} courseIdOrData - Course ID string or object with course_id and optional user_id.
 * @param {string} [userId] - Optional user_id parameter.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with course action details.
 */
function getCourseAction(courseIdOrData, userId) {
  try {
    var cId = "";
    var uId = "";

    if (typeof courseIdOrData === "object" && courseIdOrData !== null) {
      cId = sanitizeString(courseIdOrData.course_id || courseIdOrData.id);
      uId = sanitizeString(courseIdOrData.user_id || courseIdOrData.student_id || userId);
    } else {
      cId = sanitizeString(courseIdOrData);
      uId = sanitizeString(userId);
    }

    if (isEmpty(cId)) {
      return errorResponse("course_id parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var ss = getDbSpreadsheet();
    var courseSheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.COURSES) ? CONFIG.SHEETS.COURSES : "Courses";
    var courseSheet = ss.getSheetByName(courseSheetName);

    if (!courseSheet) {
      return errorResponse("Courses database table not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var courseRows = parseSheetRows(courseSheet.getDataRange().getValues());
    var targetCourse = null;

    for (var i = 0; i < courseRows.length; i++) {
      if (sanitizeString(courseRows[i].course_id) === cId) {
        targetCourse = courseRows[i];
        break;
      }
    }

    if (!targetCourse) {
      return errorResponse("Course with ID '" + cId + "' not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var courseStatus = sanitizeString(targetCourse.status);
    var activeCourseStatus = (CONFIG && CONFIG.COURSE_STATUS && CONFIG.COURSE_STATUS.ACTIVE) ? CONFIG.COURSE_STATUS.ACTIVE : "Active";
    var hiddenCourseStatus = (CONFIG && CONFIG.COURSE_STATUS && CONFIG.COURSE_STATUS.HIDDEN) ? CONFIG.COURSE_STATUS.HIDDEN : "Hidden";

    // Check enrollment status if user_id is provided
    var isEnrolled = false;
    var enrolledProgress = 0;

    if (!isEmpty(uId)) {
      var scSheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.STUDENT_COURSES) ? CONFIG.SHEETS.STUDENT_COURSES : "Student_Courses";
      var scSheet = ss.getSheetByName(scSheetName);

      if (scSheet) {
        var scRows = parseSheetRows(scSheet.getDataRange().getValues());
        var activeScStatus = (CONFIG && CONFIG.STUDENT_COURSE_STATUS && CONFIG.STUDENT_COURSE_STATUS.ACTIVE) ? CONFIG.STUDENT_COURSE_STATUS.ACTIVE : "Active";

        for (var j = 0; j < scRows.length; j++) {
          var sc = scRows[j];
          var matchUser = sanitizeString(sc.user_id || sc.student_id);
          var matchCourse = sanitizeString(sc.course_id);
          var scStatus = sanitizeString(sc.status);

          if (matchUser === uId && matchCourse === cId && scStatus === activeScStatus) {
            isEnrolled = true;
            var rawProg = sc.progress;
            enrolledProgress = (rawProg !== undefined && rawProg !== "") ? Number(rawProg) : 0;
            if (isNaN(enrolledProgress)) enrolledProgress = 0;
            break;
          }
        }
      }
    }

    // Case 1: Student is enrolled with Active purchase
    if (isEnrolled) {
      return successResponse({
        course_id: cId,
        action: "LEARN",
        button: "Continue Learning",
        progress: enrolledProgress,
        is_enrolled: true,
        course_name: sanitizeString(targetCourse.course_name)
      }, "User is enrolled in this course.");
    }

    // Case 2: Guest / Non-enrolled user accessing a Hidden course -> Do not expose
    if (courseStatus === hiddenCourseStatus || courseStatus !== activeCourseStatus) {
      return errorResponse("This course is currently unavailable.", CONFIG.HTTP_STATUS.FORBIDDEN);
    }

    // Case 3: Guest / Non-enrolled user accessing an Active course -> BUY action with WhatsApp URL generated from Settings
    var settingsMap = getSettingsMap();
    var phone = settingsMap["whatsapp_number"] || settingsMap["whatsapp"] || settingsMap["support_phone"] || settingsMap["phone"] || "";
    phone = phone.replace(/[^0-9]/g, "");

    var courseName = sanitizeString(targetCourse.course_name);
    var priceVal = targetCourse.price !== undefined && targetCourse.price !== "" ? Number(targetCourse.price) : 0;
    var messageText = "Hello, I want to purchase the course: " + courseName + " (ID: " + cId + ", Price: ₹" + priceVal + ")";
    
    var whatsappUrl = "https://wa.me/" + (phone ? phone : "") + "?text=" + encodeURIComponent(messageText);

    return successResponse({
      course_id: cId,
      action: "BUY",
      button: "Buy Now",
      whatsapp_url: whatsappUrl,
      price: priceVal,
      is_enrolled: false,
      course_name: courseName
    }, "Course purchase option available.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to determine course action: " + err.message, errCode);
  }
}
