/**
 * ============================================================================
 * CBC TOPPER LMS - Content Management Module (Content.gs)
 * ============================================================================
 * Manages course content metadata, folder hierarchy tree generation, and
 * student content access authorization based on active course enrollments.
 */

/**
 * Converts a 2D sheet range array (headers + data rows) into an array of objects.
 * Maps header strings to lowercase trimmed keys.
 * 
 * @param {Array<Array<*>>} values - 2D array from sheet range.
 * @return {Array<Object>} Array of objects with mapped header keys and 1-based _rowIndex.
 */
function parseContentSheetRows(values) {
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
 * Normalizes a content row object to a standard JS content data structure.
 * 
 * Database Schema (Content Sheet):
 * content_id, course_id, parent_id, name, type, drive_id, mime_type,
 * file_size, duration, display_order, visibility, status, created_at, updated_at
 * 
 * @param {Object} item - Raw row object from Content sheet.
 * @return {Object} Formatted content item object.
 */
function formatContentItem(item) {
  var displayOrderNum = parseInt(item.display_order, 10);
  if (isNaN(displayOrderNum)) displayOrderNum = 9999;

  return {
    content_id: sanitizeString(item.content_id),
    course_id: sanitizeString(item.course_id),
    parent_id: sanitizeString(item.parent_id),
    name: sanitizeString(item.name || item.title),
    type: sanitizeString(item.type).toLowerCase(),
    drive_id: sanitizeString(item.drive_id),
    mime_type: sanitizeString(item.mime_type),
    file_size: item.file_size !== undefined && item.file_size !== "" ? Number(item.file_size) : 0,
    duration: sanitizeString(item.duration),
    display_order: displayOrderNum,
    visibility: sanitizeString(item.visibility).toLowerCase(),
    status: sanitizeString(item.status),
    created_at: sanitizeString(item.created_at),
    updated_at: sanitizeString(item.updated_at)
  };
}

/**
 * Checks if a given user has an active enrollment in a specified course.
 * 
 * @param {string} userId - User ID to check.
 * @param {string} courseId - Course ID to check.
 * @return {boolean} True if student has active enrollment, false otherwise.
 */
function verifyUserCourseAccess(userId, courseId) {
  var cleanUser = sanitizeString(userId);
  var cleanCourse = sanitizeString(courseId);

  if (isEmpty(cleanUser) || isEmpty(cleanCourse)) return false;

  try {
    var ss = getDbSpreadsheet();
    var scSheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.STUDENT_COURSES) ? CONFIG.SHEETS.STUDENT_COURSES : "Student_Courses";
    var scSheet = ss.getSheetByName(scSheetName);

    if (!scSheet) return false;

    var rows = parseContentSheetRows(scSheet.getDataRange().getValues());
    var activeScStatus = (CONFIG && CONFIG.STUDENT_COURSE_STATUS && CONFIG.STUDENT_COURSE_STATUS.ACTIVE) ? CONFIG.STUDENT_COURSE_STATUS.ACTIVE : "Active";

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var scUser = sanitizeString(row.user_id || row.student_id);
      var scCourse = sanitizeString(row.course_id);
      var scStatus = sanitizeString(row.status);

      if (scUser === cleanUser && scCourse === cleanCourse && scStatus === activeScStatus) {
        return true;
      }
    }
  } catch (e) {
    // Access check error fallback
  }
  return false;
}

/**
 * Retrieves all Active and visible content items for a specific course.
 * Results are sorted in ascending order by display_order.
 * 
 * @param {string|Object} courseIdOrData - Course ID string or payload object containing course_id.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with course content list.
 */
function getCourseContent(courseIdOrData) {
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
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.CONTENT) ? CONFIG.SHEETS.CONTENT : "Content";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse("Content database table (" + sheetName + ") not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var values = sheet.getDataRange().getValues();
    var allRows = parseContentSheetRows(values);

    var activeStatus = (CONFIG && CONFIG.COURSE_STATUS && CONFIG.COURSE_STATUS.ACTIVE) ? CONFIG.COURSE_STATUS.ACTIVE : "Active";
    var visibleSetting = (CONFIG && CONFIG.VISIBILITY && CONFIG.VISIBILITY.VISIBLE) ? CONFIG.VISIBILITY.VISIBLE : "visible";

    var contentList = [];

    for (var i = 0; i < allRows.length; i++) {
      var row = allRows[i];
      var rowCourseId = sanitizeString(row.course_id);
      var rowStatus = sanitizeString(row.status);
      var rowVisibility = sanitizeString(row.visibility).toLowerCase();

      if (rowCourseId === courseId && rowStatus === activeStatus && rowVisibility === visibleSetting) {
        contentList.push(formatContentItem(row));
      }
    }

    contentList.sort(function(a, b) {
      return a.display_order - b.display_order;
    });

    return successResponse(contentList, "Course content fetched successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to fetch course content: " + err.message, errCode);
  }
}

/**
 * Retrieves complete metadata for a single content item by its content_id.
 * 
 * @param {string|Object} contentIdOrData - Content ID string or payload object containing content_id.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with content details.
 */
function getContentById(contentIdOrData) {
  try {
    var contentId = "";
    if (typeof contentIdOrData === "object" && contentIdOrData !== null) {
      contentId = sanitizeString(contentIdOrData.content_id || contentIdOrData.id);
    } else {
      contentId = sanitizeString(contentIdOrData);
    }

    if (isEmpty(contentId)) {
      return errorResponse("content_id parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var ss = getDbSpreadsheet();
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.CONTENT) ? CONFIG.SHEETS.CONTENT : "Content";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse("Content database table not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var values = sheet.getDataRange().getValues();
    var allRows = parseContentSheetRows(values);

    var targetItem = null;
    for (var i = 0; i < allRows.length; i++) {
      if (sanitizeString(allRows[i].content_id) === contentId) {
        targetItem = allRows[i];
        break;
      }
    }

    if (!targetItem) {
      return errorResponse("Content item with ID '" + contentId + "' not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    return successResponse(formatContentItem(targetItem), "Content metadata fetched successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to fetch content details: " + err.message, errCode);
  }
}

/**
 * Builds a hierarchical folder tree structure for a course's active & visible content using parent_id.
 * Folders contain child items nested inside a 'children' array.
 * 
 * @param {string|Object} courseIdOrData - Course ID string or payload object containing course_id.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with hierarchical content tree.
 */
function getContentTree(courseIdOrData) {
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
    var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.CONTENT) ? CONFIG.SHEETS.CONTENT : "Content";
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse("Content database table not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var values = sheet.getDataRange().getValues();
    var allRows = parseContentSheetRows(values);

    var activeStatus = (CONFIG && CONFIG.COURSE_STATUS && CONFIG.COURSE_STATUS.ACTIVE) ? CONFIG.COURSE_STATUS.ACTIVE : "Active";
    var visibleSetting = (CONFIG && CONFIG.VISIBILITY && CONFIG.VISIBILITY.VISIBLE) ? CONFIG.VISIBILITY.VISIBLE : "visible";

    var itemsMap = {};
    var rootItems = [];

    // Filter and format items
    for (var i = 0; i < allRows.length; i++) {
      var row = allRows[i];
      var rowCourseId = sanitizeString(row.course_id);
      var rowStatus = sanitizeString(row.status);
      var rowVisibility = sanitizeString(row.visibility).toLowerCase();

      if (rowCourseId === courseId && rowStatus === activeStatus && rowVisibility === visibleSetting) {
        var formatted = formatContentItem(row);
        formatted.children = [];
        itemsMap[formatted.content_id] = formatted;
      }
    }

    // Build hierarchy using parent_id
    for (var id in itemsMap) {
      var item = itemsMap[id];
      var parentId = item.parent_id;

      if (!isEmpty(parentId) && itemsMap[parentId]) {
        itemsMap[parentId].children.push(item);
      } else {
        rootItems.push(item);
      }
    }

    // Recursive sort function for children array
    function sortTreeNodes(nodes) {
      nodes.sort(function(a, b) {
        return a.display_order - b.display_order;
      });
      for (var k = 0; k < nodes.length; k++) {
        if (nodes[k].children && nodes[k].children.length > 0) {
          sortTreeNodes(nodes[k].children);
        }
      }
    }

    sortTreeNodes(rootItems);

    return successResponse(rootItems, "Content tree hierarchy built successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to build content tree: " + err.message, errCode);
  }
}

/**
 * Returns protected course content ONLY if the student has an active course enrollment.
 * Guests and non-enrolled users are denied access.
 * 
 * @param {string|Object} userIdOrData - User ID string or payload object containing user_id and course_id.
 * @param {string} [courseIdParam] - Course ID parameter if first arg is userId string.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with accessible content or error.
 */
function getAccessibleContent(userIdOrData, courseIdParam) {
  try {
    var userId = "";
    var courseId = "";

    if (typeof userIdOrData === "object" && userIdOrData !== null) {
      userId = sanitizeString(userIdOrData.user_id || userIdOrData.student_id);
      courseId = sanitizeString(userIdOrData.course_id);
    } else {
      userId = sanitizeString(userIdOrData);
      courseId = sanitizeString(courseIdParam);
    }

    if (isEmpty(userId)) {
      return errorResponse("user_id parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }
    if (isEmpty(courseId)) {
      return errorResponse("course_id parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    // Verify student course ownership / active enrollment
    var hasAccess = verifyUserCourseAccess(userId, courseId);
    if (!hasAccess) {
      return errorResponse("Access denied. You do not have an active enrollment in this course.", CONFIG.HTTP_STATUS.FORBIDDEN);
    }

    // Fetch and return course content tree for authorized student
    return getContentTree(courseId);

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to fetch accessible content: " + err.message, errCode);
  }
}
