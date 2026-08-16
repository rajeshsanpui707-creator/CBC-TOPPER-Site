/**
 * ============================================================================
 * CBC TOPPER LMS - Backend Configuration Module (Config.gs)
 * ============================================================================
 * Central configuration settings for Google Apps Script execution context,
 * Google Sheets database IDs, Drive root folder mappings, security keys,
 * role permissions, status constants, and API response codes.
 */

// Global Configuration Object
var CONFIG = {
  // System Metadata
  APP_NAME: "CBC TOPPER LMS Backend Service",
  VERSION: "1.0.0",
  ENVIRONMENT: "development", // 'development' or 'production'

  // Google Sheets Database Configuration
  // Note: Replace SPREADSHEET_ID with your active Google Sheets Database ID
  SPREADSHEET_ID: "",

  // Google Drive Storage Configuration
  // Note: Replace DRIVE_ROOT_FOLDER_ID with the Google Drive Folder ID for uploaded content
  DRIVE_ROOT_FOLDER_ID: "",

  // Sheet Names Mapping (Corresponds to database schema)
  SHEETS: {
    USERS: "Users",
    COURSES: "Courses",
    STUDENT_COURSES: "Student_Courses",
    CONTENT: "Content",
    LOGS: "Logs",
    SETTINGS: "Settings"
  },

  // Security & Authentication Settings (OTP Based Authentication)
  SECURITY: {
    SESSION_TIMEOUT_MINUTES: 60,
    OTP_EXPIRATION_MINUTES: 10,
    OTP_LENGTH: 6
  },

  // Role Definitions
  ROLES: {
    ADMIN: "admin",
    STUDENT: "student",
    GUEST: "guest"
  },

  // User Account Statuses
  USER_STATUS: {
    ACTIVE: "Active",
    BLOCKED: "Blocked"
  },

  // Course Statuses
  COURSE_STATUS: {
    ACTIVE: "Active",
    HIDDEN: "Hidden"
  },

  // Enrollment Statuses for Student Courses
  STUDENT_COURSE_STATUS: {
    ACTIVE: "Active",
    EXPIRED: "Expired",
    REVOKED: "Revoked"
  },

  // Course & Lesson Content Types
  CONTENT_TYPES: {
    FOLDER: "folder",
    VIDEO: "video",
    AUDIO: "audio",
    PDF: "pdf",
    IMAGE: "image",
    DOC: "doc",
    PPT: "ppt",
    ZIP: "zip",
    HTML: "html",
    TXT: "txt",
    TEST: "test"
  },

  // Content Visibility Settings
  VISIBILITY: {
    VISIBLE: "visible",
    HIDDEN: "hidden"
  },

  // Theme Constants
  THEME: {
    LIGHT: "light",
    DARK: "dark"
  },

  // Response Status Codes
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_ERROR: 500
  },

  // Pagination & Search Defaults
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 100
  }
};

/**
 * Returns active Spreadsheet instance connected to the configured SPREADSHEET_ID.
 * Falls back to active bound spreadsheet if SPREADSHEET_ID is not provided.
 * @return {GoogleAppsScript.Spreadsheet.Spreadsheet}
 */
function getDbSpreadsheet() {
  if (CONFIG.SPREADSHEET_ID && CONFIG.SPREADSHEET_ID.trim() !== "") {
    return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Returns active Google Drive root folder for media and document uploads.
 * Throws an error if DRIVE_ROOT_FOLDER_ID is empty or unconfigured.
 * @return {GoogleAppsScript.Drive.Folder}
 */
function getStorageRootFolder() {
  if (!CONFIG.DRIVE_ROOT_FOLDER_ID || CONFIG.DRIVE_ROOT_FOLDER_ID.trim() === "") {
    throw new Error("CONFIG.DRIVE_ROOT_FOLDER_ID is not configured. Please set a valid Google Drive Folder ID.");
  }
  return DriveApp.getFolderById(CONFIG.DRIVE_ROOT_FOLDER_ID);
}
