/**
 * ============================================================================
 * CBC TOPPER LMS - File Upload & Google Drive Module (Upload.gs)
 * ============================================================================
 * Handles Google Drive file uploads from Base64 payloads, course and content
 * folder structure creation, soft file deletion (trashing), and Drive file metadata
 * retrieval. Does not modify Google Sheets data.
 */

/**
 * Validates whether a file MIME type or filename extension matches allowed
 * content types configured in Config.gs CONTENT_TYPES.
 * 
 * @param {string} mimeType - The MIME type string of the file.
 * @param {string} fileName - The name of the file including extension.
 * @return {boolean} True if MIME type/extension is allowed, false otherwise.
 */
function isAllowedFileType(mimeType, fileName) {
  var cleanMime = sanitizeString(mimeType).toLowerCase();
  var cleanName = sanitizeString(fileName).toLowerCase();
  var ext = cleanName.indexOf(".") !== -1 ? cleanName.substring(cleanName.lastIndexOf(".") + 1) : "";

  // Common allowed MIME types mapped to CONFIG.CONTENT_TYPES
  var allowedMimes = [
    "application/pdf",
    "image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml",
    "video/mp4", "video/webm", "video/ogg", "video/avi", "video/quicktime", "video/x-matroska",
    "audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg", "audio/m4a", "audio/aac",
    "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.google-apps.document",
    "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation", "application/vnd.google-apps.presentation",
    "application/zip", "application/x-zip-compressed", "application/x-rar-compressed", "application/x-7z-compressed",
    "text/html", "text/plain", "application/json"
  ];

  var allowedExtensions = [
    "pdf", "jpg", "jpeg", "png", "gif", "webp", "svg",
    "mp4", "webm", "ogg", "avi", "mov", "mkv",
    "mp3", "wav", "m4a", "aac",
    "doc", "docx", "ppt", "pptx",
    "zip", "rar", "7z",
    "html", "htm", "txt", "json"
  ];

  if (!isEmpty(cleanMime) && allowedMimes.indexOf(cleanMime) !== -1) {
    return true;
  }

  if (!isEmpty(ext) && allowedExtensions.indexOf(ext) !== -1) {
    return true;
  }

  return false;
}

/**
 * Accepts a Base64 encoded file payload, validates its MIME type and size,
 * and uploads the file to the configured Google Drive storage folder.
 * 
 * @param {Object} fileData - Payload object containing file_base64, file_name, mime_type, and optional folder_id.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with uploaded file details.
 */
function uploadFile(fileData) {
  try {
    var payload = fileData || {};
    var base64Str = payload.file_base64 || payload.base64 || payload.file_data || payload.content || payload.data;
    var fileName = sanitizeString(payload.file_name || payload.filename || payload.name);
    var mimeType = sanitizeString(payload.mime_type || payload.mimetype || payload.type);
    var targetFolderId = sanitizeString(payload.folder_id || payload.parent_folder_id);

    var missing = validateRequiredFields({ file_base64: base64Str, file_name: fileName }, ["file_base64", "file_name"]);
    if (missing.length > 0) {
      return errorResponse("Missing required parameter(s) for upload: " + missing.join(", "), CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    // Default MIME type if empty
    if (isEmpty(mimeType)) {
      mimeType = "application/octet-stream";
    }

    // Validate allowed file type against Config.gs CONTENT_TYPES
    if (!isAllowedFileType(mimeType, fileName)) {
      return errorResponse("Unsupported or disallowed file type for file: " + fileName, CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    // Strip Base64 header prefix if present (e.g. data:image/png;base64,...)
    var cleanBase64 = String(base64Str);
    if (cleanBase64.indexOf("base64,") !== -1) {
      cleanBase64 = cleanBase64.split("base64,")[1];
    }
    cleanBase64 = cleanBase64.trim();

    var decodedBytes;
    try {
      decodedBytes = Utilities.base64Decode(cleanBase64);
    } catch (e) {
      return errorResponse("Invalid Base64 string encoding provided for upload.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    // Validate maximum upload file size against Config.gs (default: 50MB)
    var maxMb = (CONFIG && CONFIG.MAX_UPLOAD_SIZE_MB) ? CONFIG.MAX_UPLOAD_SIZE_MB : 50;
    var maxSizeBytes = maxMb * 1024 * 1024;
    if (decodedBytes.length > maxSizeBytes) {
      return errorResponse("File size exceeds the maximum allowed limit of " + maxMb + " MB.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    // Resolve target Google Drive folder
    var targetFolder;
    if (!isEmpty(targetFolderId)) {
      try {
        targetFolder = DriveApp.getFolderById(targetFolderId);
      } catch (fErr) {
        targetFolder = getStorageRootFolder();
      }
    } else {
      targetFolder = getStorageRootFolder();
    }

    // Create file in Drive
    var blob = Utilities.newBlob(decodedBytes, mimeType, fileName);
    var createdFile = targetFolder.createFile(blob);

    var result = {
      drive_id: createdFile.getId(),
      file_name: createdFile.getName(),
      mime_type: createdFile.getMimeType(),
      file_size: createdFile.getSize(),
      drive_url: createdFile.getUrl()
    };

    return successResponse(result, "File uploaded successfully to Google Drive.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to upload file: " + err.message, errCode);
  }
}

/**
 * Creates a dedicated folder for a course in Google Drive if it does not already exist.
 * Folder naming convention: COURSE_<course_code>_<course_name>
 * 
 * @param {string|Object} courseIdOrData - Course ID string or object containing course_id, course_code, course_name.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with created/existing folder details.
 */
function createCourseFolder(courseIdOrData) {
  try {
    var courseId = "";
    var courseCode = "";
    var courseName = "";

    if (typeof courseIdOrData === "object" && courseIdOrData !== null) {
      courseId = sanitizeString(courseIdOrData.course_id || courseIdOrData.id);
      courseCode = sanitizeString(courseIdOrData.course_code);
      courseName = sanitizeString(courseIdOrData.course_name);
    } else {
      courseId = sanitizeString(courseIdOrData);
    }

    if (isEmpty(courseId)) {
      return errorResponse("course_id parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    // Lookup course details from Courses sheet if code/name not supplied directly
    if (isEmpty(courseCode) || isEmpty(courseName)) {
      try {
        var ss = getDbSpreadsheet();
        var sheetName = (CONFIG && CONFIG.SHEETS && CONFIG.SHEETS.COURSES) ? CONFIG.SHEETS.COURSES : "Courses";
        var sheet = ss.getSheetByName(sheetName);

        if (sheet) {
          var values = sheet.getDataRange().getValues();
          if (values.length >= 2) {
            var headers = values[0].map(function(h) { return String(h).trim().toLowerCase(); });
            var idIdx = headers.indexOf("course_id");
            var codeIdx = headers.indexOf("course_code");
            var nameIdx = headers.indexOf("course_name");

            for (var i = 1; i < values.length; i++) {
              var row = values[i];
              var rowCId = idIdx !== -1 ? sanitizeString(row[idIdx]) : "";
              if (rowCId === courseId) {
                if (isEmpty(courseCode) && codeIdx !== -1) courseCode = sanitizeString(row[codeIdx]);
                if (isEmpty(courseName) && nameIdx !== -1) courseName = sanitizeString(row[nameIdx]);
                break;
              }
            }
          }
        }
      } catch (sheetErr) {
        // Fall back gracefully if sheet lookup fails
      }
    }

    // Construct folder name format: COURSE_<course_code>_<course_name>
    var folderName = "COURSE_";
    if (!isEmpty(courseCode)) {
      folderName += courseCode;
    } else {
      folderName += courseId;
    }
    if (!isEmpty(courseName)) {
      folderName += "_" + courseName;
    }

    // Sanitize folder name for filesystem compatibility
    folderName = folderName.replace(/[\/\\:\*\?"<>\|]/g, "_");

    var rootFolder = getStorageRootFolder();
    var existingFolders = rootFolder.getFoldersByName(folderName);

    if (existingFolders.hasNext()) {
      var existing = existingFolders.next();
      return successResponse({
        folder_id: existing.getId(),
        folder_name: existing.getName(),
        course_id: courseId,
        drive_url: existing.getUrl(),
        created: false
      }, "Course folder already exists.");
    }

    var newFolder = rootFolder.createFolder(folderName);

    return successResponse({
      folder_id: newFolder.getId(),
      folder_name: newFolder.getName(),
      course_id: courseId,
      drive_url: newFolder.getUrl(),
      created: true
    }, "Course folder created successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to create course folder: " + err.message, errCode);
  }
}

/**
 * Creates a subfolder inside a specified parent course folder.
 * 
 * @param {string|Object} parentFolderIdOrData - Parent folder ID string or object with parent_folder_id and folder_name.
 * @param {string} [folderNameParam] - Name of the subfolder to create.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with subfolder details.
 */
function createContentFolder(parentFolderIdOrData, folderNameParam) {
  try {
    var parentId = "";
    var fName = "";

    if (typeof parentFolderIdOrData === "object" && parentFolderIdOrData !== null) {
      parentId = sanitizeString(parentFolderIdOrData.parent_folder_id || parentFolderIdOrData.parent_id || parentFolderIdOrData.folder_id);
      fName = sanitizeString(parentFolderIdOrData.folder_name || parentFolderIdOrData.name || folderNameParam);
    } else {
      parentId = sanitizeString(parentFolderIdOrData);
      fName = sanitizeString(folderNameParam);
    }

    if (isEmpty(fName)) {
      return errorResponse("Folder name is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var parentFolder;
    if (isEmpty(parentId)) {
      parentFolder = getStorageRootFolder();
      parentId = parentFolder.getId();
    } else {
      try {
        parentFolder = DriveApp.getFolderById(parentId);
      } catch (e) {
        return errorResponse("Parent Drive folder with ID '" + parentId + "' not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
      }
    }

    var existingFolders = parentFolder.getFoldersByName(fName);
    if (existingFolders.hasNext()) {
      var existing = existingFolders.next();
      return successResponse({
        folder_id: existing.getId(),
        folder_name: existing.getName(),
        parent_folder_id: parentId,
        drive_url: existing.getUrl(),
        created: false
      }, "Content subfolder already exists.");
    }

    var newFolder = parentFolder.createFolder(fName);

    return successResponse({
      folder_id: newFolder.getId(),
      folder_name: newFolder.getName(),
      parent_folder_id: parentId,
      drive_url: newFolder.getUrl(),
      created: true
    }, "Content subfolder created successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to create content folder: " + err.message, errCode);
  }
}

/**
 * Soft deletes a Google Drive file by moving it to the Google Drive Trash.
 * 
 * @param {string|Object} driveIdOrData - Google Drive file ID string or object containing drive_id.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with deletion confirmation.
 */
function deleteFile(driveIdOrData) {
  try {
    var driveId = "";
    if (typeof driveIdOrData === "object" && driveIdOrData !== null) {
      driveId = sanitizeString(driveIdOrData.drive_id || driveIdOrData.file_id || driveIdOrData.id);
    } else {
      driveId = sanitizeString(driveIdOrData);
    }

    if (isEmpty(driveId)) {
      return errorResponse("drive_id parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var file;
    try {
      file = DriveApp.getFileById(driveId);
    } catch (e) {
      return errorResponse("File with Drive ID '" + driveId + "' not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    file.setTrashed(true);

    return successResponse({
      drive_id: driveId,
      file_name: file.getName(),
      trashed: true
    }, "File moved to Google Drive trash successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to delete file: " + err.message, errCode);
  }
}

/**
 * Retrieves metadata for a specific file stored in Google Drive.
 * 
 * @param {string|Object} driveIdOrData - Google Drive file ID string or object containing drive_id.
 * @return {GoogleAppsScript.Content.TextOutput} Standardized JSON response with file metadata.
 */
function getDriveFileInfo(driveIdOrData) {
  try {
    var driveId = "";
    if (typeof driveIdOrData === "object" && driveIdOrData !== null) {
      driveId = sanitizeString(driveIdOrData.drive_id || driveIdOrData.file_id || driveIdOrData.id);
    } else {
      driveId = sanitizeString(driveIdOrData);
    }

    if (isEmpty(driveId)) {
      return errorResponse("drive_id parameter is required.", CONFIG.HTTP_STATUS.BAD_REQUEST);
    }

    var file;
    try {
      file = DriveApp.getFileById(driveId);
    } catch (e) {
      return errorResponse("File with Drive ID '" + driveId + "' not found.", CONFIG.HTTP_STATUS.NOT_FOUND);
    }

    var fileInfo = {
      drive_id: file.getId(),
      file_name: file.getName(),
      mime_type: file.getMimeType(),
      file_size: file.getSize(),
      created_date: Utilities.formatDate(file.getDateCreated(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss"),
      updated_date: Utilities.formatDate(file.getLastUpdated(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss"),
      drive_url: file.getUrl()
    };

    return successResponse(fileInfo, "Drive file information retrieved successfully.");

  } catch (err) {
    var errCode = (CONFIG && CONFIG.HTTP_STATUS) ? CONFIG.HTTP_STATUS.INTERNAL_ERROR : 500;
    return errorResponse("Failed to retrieve Drive file information: " + err.message, errCode);
  }
}
