import { Course, User, ActivityLog, SystemSettings, Enrollment } from '../types/lms';

export const INITIAL_COURSES: Course[] = [];

export const MOCK_STUDENTS: User[] = [];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [];

export const INITIAL_ENROLLMENTS: Enrollment[] = [];

export const DEFAULT_SETTINGS: SystemSettings = {
  // 1. Website
  websiteName: 'CBC TOPPER',
  websiteLogo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80',
  contactEmail: 'contact@cbctopper.com',
  whatsappNumber: '+91 98765 43210',
  favicon: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=32&auto=format&fit=crop&q=80',
  footerText: '© 2026 CBC TOPPER Educational Technologies Pvt. Ltd. All Rights Reserved.',

  // 2. Course Settings
  defaultCourseStatus: 'Published',
  defaultCurrency: 'INR (₹)',
  defaultWhatsappMessage: 'Hello CBC TOPPER Team, I want to enroll in the course:',
  defaultPurchaseMessage: 'Hello CBC TOPPER Team, I want to enroll in the course:',

  // 3. Student Settings
  allowRegistration: true,
  defaultStudentStatus: 'active',
  singleDeviceLock: true,

  // 4. Content Settings
  defaultContentVisibility: 'public',
  defaultAccessBehavior: 'all_enrolled',

  // Authentication
  allowStudentLogin: true,
  singleDeviceLogin: true,
  rememberLogin: true,
  sessionTimeout: '30 mins',
  enableWhatsappPurchase: true,

  // 4. Google Integration
  googleSheetsStatus: 'Connected',
  googleDriveStatus: 'Connected',
  appsScriptStatus: 'Active',
  connectionStatus: 'Connected',
  googleDriveFolder: 'CBC_TOPPER_LMS_ASSETS_2026',
  googleSheetsId: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',

  // 5. Appearance
  darkModeDefault: false,
  primaryColor: '#2563EB',
  accentColor: '#4F46E5',

  // Metadata
  logoText: 'CBC TOPPER',
  themeMode: 'light',
  adminAccounts: [
    { email: 'admin@admin.com', name: 'Rajesh Sharma (Admin)', role: 'Super Admin' }
  ],
  googleDriveConnected: true,
  googleSheetsConnected: true
};
