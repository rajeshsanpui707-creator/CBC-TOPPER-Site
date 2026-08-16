export type Role = 'guest' | 'student' | 'teacher' | 'admin';

export type ContentType = 
  | 'Lecture'
  | 'Video'
  | 'PDF'
  | 'Notes'
  | 'PPT'
  | 'Document'
  | 'Question Paper'
  | 'Assignment'
  | 'Other Resource'
  | 'External Link'
  | 'folder'
  | 'lecture'
  | 'notes'
  | 'pdf'
  | 'dpp'
  | 'mock_test'
  | 'video'
  | 'audio'
  | 'image'
  | 'doc'
  | 'ppt'
  | 'zip'
  | 'txt'
  | 'html';

export type ContentAccessRule = 'all_enrolled' | 'selected_students' | 'draft_no_access';
export type ContentItemStatus = 'Published' | 'Draft' | 'Hidden';

export type FileExplorerItemType = 'folder' | 'file';
export type FileExplorerAccessMode = 'inherit_course' | 'inherit_parent' | 'all_enrolled' | 'selected_students' | 'no_students';

export interface ContentItem {
  id: string;
  courseId?: string;
  code?: string;
  title: string;
  name?: string;
  type: ContentType;
  itemType?: FileExplorerItemType;
  contentType?: ContentType;
  parentId?: string | null;
  chapterId?: string;
  description?: string;
  duration?: string;
  size?: string;
  googleDriveUrl?: string;
  driveUrl?: string;
  driveFileId?: string;
  thumbnailUrl?: string;
  status?: ContentItemStatus;
  visibility?: 'public' | 'hidden';
  displayOrder?: number;
  sortOrder?: number;
  accessRule?: ContentAccessRule;
  accessMode?: FileExplorerAccessMode;
  selectedStudentIds?: string[];
  deniedStudentIds?: string[];
  attachedResources?: ContentItem[];
  dateAdded: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  isLocked?: boolean;
  videoUrl?: string;
  pdfUrl?: string;
  fileUrl?: string;
  completed?: boolean;
  downloadCount?: number;
  questionsCount?: number;
}

export type AccessPermissionState = 'Allowed' | 'Denied' | 'Inherited';

export interface Chapter {
  id: string;
  chapterNumber: number;
  title: string;
  description: string;
  displayOrder?: number;
  items: ContentItem[];
}

export type CourseStatus = 'Published' | 'Draft' | 'Hidden' | 'Archived';

export interface Course {
  id: string;
  code: string;
  title: string;
  courseName?: string;
  category: string;
  level: string;
  classLevel?: string;
  subject?: string;
  thumbnail: string;
  banner?: string;
  shortDescription: string;
  fullDescription: string;
  totalChapters: number;
  totalLectures: number;
  progress: number;
  price: number;
  originalPrice?: number;
  discount?: number;
  duration?: string;
  rating: number;
  enrolledCount: number;
  status?: CourseStatus;
  visibility: 'public' | 'private' | 'draft';
  instructor: {
    name: string;
    avatar: string;
    role: string;
  };
  features?: string[];
  chapters: Chapter[];
  syllabus?: Chapter[];
  whatsappMessage?: string;
  displayOrder?: number;
  tags: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  mobile: string;
  googleEmail?: string;
  classLevel?: string;
  role: Role;
  avatar: string;
  enrolledCourseIds: string[];
  status: 'active' | 'blocked' | 'pending';
  joinDate: string;
  lastLogin: string;
  device: string;
  notes?: string;
  forceLoggedOut?: boolean;
}

export type EnrollmentStatus = 'Active' | 'Suspended' | 'Expired' | 'Cancelled';

export interface Enrollment {
  id: string;
  studentId: string;
  studentName?: string;
  courseId: string;
  courseTitle?: string;
  enrollmentDate: string;
  status: EnrollmentStatus;
  accessExpiry?: string;
  notes?: string;
}

export type LogActionCategory = 
  | 'All'
  | 'Login'
  | 'Logout'
  | 'Course Assigned'
  | 'Content Uploaded'
  | 'Student Blocked'
  | 'Student Unblocked'
  | 'Settings Changed';

export type LogStatus = 'success' | 'warning' | 'failed';

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userRole?: string;
  action: string;
  actionCategory: LogActionCategory;
  timestamp: string;
  type?: 'login' | 'content' | 'course' | 'security' | 'system';
  ipAddress: string;
  deviceInfo: string;
  status: LogStatus;
  details: string;
}

export type AdminRole = 'Super Admin' | 'Content Manager' | 'Student Manager';
export type AdminStatus = 'Active' | 'Inactive';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: AdminRole;
  status: AdminStatus;
  avatar?: string;
  lastLogin: string;
  joinDate: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  targetClass: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Published' | 'Draft';
  dateAdded: string;
}

export interface SystemSettings {
  // 1. General Settings
  websiteName: string;
  websiteLogo: string;
  contactEmail: string;
  whatsappNumber: string;
  favicon?: string;
  footerText?: string;

  // 2. Course Settings
  defaultCourseStatus: 'Published' | 'Draft';
  defaultCurrency: string;
  defaultWhatsappMessage: string;
  defaultPurchaseMessage?: string;

  // 3. Student Settings
  allowRegistration: boolean;
  defaultStudentStatus: 'active' | 'pending';
  singleDeviceLock: boolean;

  // 4. Content Settings
  defaultContentVisibility: 'public' | 'hidden';
  defaultAccessBehavior: 'all_enrolled' | 'selected_students';

  // 5. Google Integration Readiness & System
  googleSheetsStatus: 'Connected' | 'Disconnected' | 'Syncing';
  googleDriveStatus: 'Connected' | 'Disconnected' | 'Syncing';
  appsScriptStatus?: 'Active' | 'Inactive' | 'Pending';
  connectionStatus: 'Connected' | 'Degraded' | 'Offline';
  googleDriveFolder?: string;
  googleSheetsId?: string;

  // Additional settings
  logoText?: string;
  themeMode?: 'light' | 'dark' | 'system';
  adminAccounts?: any[];
  googleDriveConnected?: boolean;
  googleSheetsConnected?: boolean;
  allowStudentLogin?: boolean;
  singleDeviceLogin?: boolean;
  rememberLogin?: boolean;
  sessionTimeout?: string;
  enableWhatsappPurchase?: boolean;
  darkModeDefault?: boolean;
  primaryColor?: string;
  accentColor?: string;
}

export interface ExplorerFolderNode {
  id: string;
  name: string;
  parentId: string | null;
  childrenFolderIds: string[];
  itemIds: string[];
}
