import {
  User,
  Course,
  Enrollment,
  ContentItem,
  AdminUser,
  Announcement,
  ActivityLog,
  AccessPermissionState
} from '../types/lms';
import {
  MOCK_STUDENTS,
  INITIAL_COURSES,
  INITIAL_ENROLLMENTS,
  INITIAL_ACTIVITY_LOGS
} from '../data/mockData';

export const GOOGLE_SHEETS_WEB_APP_URL =
  (import.meta as any).env?.VITE_GAS_WEBAPP_URL ||
  'https://script.google.com/macros/s/AKfycbzk9_ryUz1CEu4amfldelC6mqkMdqQsib5DVomsoe0vfRPjOiQUQQPBOgVLf1rGOlNg/exec';

export interface SheetsContentAccessRecord {
  id: string;
  contentId: string;
  studentId: string;
  permissionState: AccessPermissionState;
}

export const INITIAL_ADMINS: AdminUser[] = [
  {
    id: 'ADM-101',
    name: 'Rajesh Sharma (Admin)',
    email: 'admin@admin.com',
    password: 'admin',
    role: 'Super Admin',
    status: 'Active',
    lastLogin: '2026-08-16 00:15',
    joinDate: '2025-01-01'
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [];

class SheetsDataService {
  private webAppUrl: string = GOOGLE_SHEETS_WEB_APP_URL;
  private students: User[] = MOCK_STUDENTS;
  private courses: Course[] = INITIAL_COURSES;
  private enrollments: Enrollment[] = INITIAL_ENROLLMENTS;
  private admins: AdminUser[] = INITIAL_ADMINS;
  private announcements: Announcement[] = INITIAL_ANNOUNCEMENTS;
  private logs: ActivityLog[] = INITIAL_ACTIVITY_LOGS;

  /**
   * Helper: Fetch rows from Google Sheets API Web App with 2.5s Fast Timeout
   */
  private async fetchFromSheets<T>(sheetName: string, timeoutMs = 2500): Promise<T[] | null> {
    if (!this.webAppUrl) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(`${this.webAppUrl}?action=${encodeURIComponent(sheetName)}`, {
        method: 'GET',
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!response.ok) return null;
      const resData = await response.json();
      if (resData.status === 'success' && Array.isArray(resData.data)) {
        return resData.data as T[];
      }
      return null;
    } catch (err) {
      clearTimeout(timer);
      return null;
    }
  }

  /**
   * Helper: Post payload to Google Sheets API Web App
   */
  private async postToSheets(sheetName: string, action: 'add' | 'update' | 'delete', data: any): Promise<boolean> {
    if (!this.webAppUrl) return false;
    try {
      await fetch(this.webAppUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sheet: sheetName, action, data })
      });
      return true;
    } catch (err) {
      console.warn(`[Google Sheets API] Post failed for sheet "${sheetName}":`, err);
      return false;
    }
  }

  /**
   * Record User/Admin Login to Activity_Logs and update lastLogin in Google Sheets
   */
  async recordLogin(user: { id: string; name: string; email: string }, role: 'admin' | 'student'): Promise<void> {
    try {
      let ipAddress = '127.0.0.1';
      try {
        const ipRes = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(1500) });
        if (ipRes.ok) {
          const ipData = await ipRes.json();
          if (ipData.ip) ipAddress = ipData.ip;
        }
      } catch (e) {}

      const timestamp = new Date().toLocaleString();
      const deviceInfo = navigator.userAgent ? navigator.userAgent.split(')')[0] + ')' : 'Desktop Client';

      // 1. Add Log Entry to Activity_Logs Sheet Tab
      const logEntry: Omit<ActivityLog, 'id'> = {
        userId: user.id || 'N/A',
        userName: user.name || (role === 'admin' ? 'Administrator' : 'Student'),
        userEmail: user.email,
        userRole: role === 'admin' ? 'Super Admin' : 'Student',
        action: `${role === 'admin' ? 'Admin' : 'Student'} Logged In`,
        actionCategory: 'Login',
        timestamp,
        ipAddress,
        deviceInfo,
        status: 'success',
        details: `Successfully authenticated into ${role === 'admin' ? '9144admin Gateway' : 'Student Portal'} [IP: ${ipAddress}]`
      };

      this.addActivityLog(logEntry);

      // 2. Update lastLogin in Students or Admins Sheet Tab
      if (role === 'admin') {
        this.postToSheets('Admins', 'update', { id: user.id, lastLogin: timestamp });
      } else {
        this.postToSheets('Students', 'update', { id: user.id, lastLogin: timestamp });
      }
    } catch (err) {
      console.warn('[Google Sheets] Error recording login audit log:', err);
    }
  }

  // 1. STUDENTS TAB CRUD
  async getStudents(): Promise<User[]> {
    const remoteData = await this.fetchFromSheets<User>('Students');
    if (remoteData && remoteData.length > 0) {
      this.students = remoteData;
    }
    return [...this.students];
  }
  async addStudent(student: Omit<User, 'id'>): Promise<User> {
    const newStudent: User = { ...student, id: `STD-${Date.now()}` };
    this.students.unshift(newStudent);
    this.postToSheets('Students', 'add', newStudent);
    return newStudent;
  }
  async updateStudent(id: string, updated: Partial<User>): Promise<User | null> {
    const index = this.students.findIndex((s) => s.id === id);
    if (index === -1) return null;
    this.students[index] = { ...this.students[index], ...updated };
    this.postToSheets('Students', 'update', this.students[index]);
    return this.students[index];
  }
  async deleteStudent(id: string): Promise<boolean> {
    this.students = this.students.filter((s) => s.id !== id);
    this.postToSheets('Students', 'delete', { id });
    return true;
  }

  // 2. COURSES TAB CRUD
  async getCourses(): Promise<Course[]> {
    const remoteData = await this.fetchFromSheets<Course>('Courses');
    if (remoteData && remoteData.length > 0) {
      this.courses = remoteData;
    }
    return [...this.courses];
  }
  async addCourse(course: Omit<Course, 'id'>): Promise<Course> {
    const newCourse: Course = { ...course, id: `CRS-${Date.now()}` };
    this.courses.unshift(newCourse);
    this.postToSheets('Courses', 'add', newCourse);
    return newCourse;
  }
  async updateCourse(id: string, updated: Partial<Course>): Promise<Course | null> {
    const index = this.courses.findIndex((c) => c.id === id);
    if (index === -1) return null;
    this.courses[index] = { ...this.courses[index], ...updated };
    this.postToSheets('Courses', 'update', this.courses[index]);
    return this.courses[index];
  }
  async deleteCourse(id: string): Promise<boolean> {
    this.courses = this.courses.filter((c) => c.id !== id);
    this.postToSheets('Courses', 'delete', { id });
    return true;
  }

  // 3. ENROLLMENTS TAB CRUD
  async getEnrollments(): Promise<Enrollment[]> {
    const remoteData = await this.fetchFromSheets<Enrollment>('Enrollments');
    if (remoteData && remoteData.length > 0) {
      this.enrollments = remoteData;
    }
    return [...this.enrollments];
  }
  async addEnrollment(enr: Omit<Enrollment, 'id'>): Promise<Enrollment> {
    const newEnr: Enrollment = { ...enr, id: `ENR-${Date.now()}` };
    this.enrollments.unshift(newEnr);
    this.postToSheets('Enrollments', 'add', newEnr);
    return newEnr;
  }
  async updateEnrollment(id: string, updated: Partial<Enrollment>): Promise<Enrollment | null> {
    const index = this.enrollments.findIndex((e) => e.id === id);
    if (index === -1) return null;
    this.enrollments[index] = { ...this.enrollments[index], ...updated };
    this.postToSheets('Enrollments', 'update', this.enrollments[index]);
    return this.enrollments[index];
  }
  async deleteEnrollment(id: string): Promise<boolean> {
    this.enrollments = this.enrollments.filter((e) => e.id !== id);
    this.postToSheets('Enrollments', 'delete', { id });
    return true;
  }

  // 4. ADMINS TAB CRUD
  async getAdmins(): Promise<AdminUser[]> {
    const remoteData = await this.fetchFromSheets<AdminUser>('Admins');
    if (remoteData && remoteData.length > 0) {
      this.admins = remoteData;
    }
    return [...this.admins];
  }
  async addAdmin(admin: Omit<AdminUser, 'id'>): Promise<AdminUser> {
    const newAdmin: AdminUser = { ...admin, id: `ADM-${Date.now()}` };
    this.admins.unshift(newAdmin);
    this.postToSheets('Admins', 'add', newAdmin);
    return newAdmin;
  }
  async updateAdmin(id: string, updated: Partial<AdminUser>): Promise<AdminUser | null> {
    const index = this.admins.findIndex((a) => a.id === id);
    if (index === -1) return null;
    this.admins[index] = { ...this.admins[index], ...updated };
    this.postToSheets('Admins', 'update', this.admins[index]);
    return this.admins[index];
  }
  async deleteAdmin(id: string): Promise<boolean> {
    this.admins = this.admins.filter((a) => a.id !== id);
    this.postToSheets('Admins', 'delete', { id });
    return true;
  }

  // 5. ANNOUNCEMENTS TAB CRUD
  async getAnnouncements(): Promise<Announcement[]> {
    const remoteData = await this.fetchFromSheets<Announcement>('Announcements');
    if (remoteData && remoteData.length > 0) {
      this.announcements = remoteData;
    }
    return [...this.announcements];
  }
  async addAnnouncement(anc: Omit<Announcement, 'id'>): Promise<Announcement> {
    const newAnc: Announcement = { ...anc, id: `ANC-${Date.now()}` };
    this.announcements.unshift(newAnc);
    this.postToSheets('Announcements', 'add', newAnc);
    return newAnc;
  }
  async updateAnnouncement(id: string, updated: Partial<Announcement>): Promise<Announcement | null> {
    const index = this.announcements.findIndex((a) => a.id === id);
    if (index === -1) return null;
    this.announcements[index] = { ...this.announcements[index], ...updated };
    this.postToSheets('Announcements', 'update', this.announcements[index]);
    return this.announcements[index];
  }
  async deleteAnnouncement(id: string): Promise<boolean> {
    this.announcements = this.announcements.filter((a) => a.id !== id);
    this.postToSheets('Announcements', 'delete', { id });
    return true;
  }

  // 6. ACTIVITY LOGS TAB CRUD
  async getActivityLogs(): Promise<ActivityLog[]> {
    const remoteData = await this.fetchFromSheets<ActivityLog>('Activity_Logs');
    if (remoteData && remoteData.length > 0) {
      this.logs = remoteData;
    }
    return [...this.logs];
  }
  async addActivityLog(log: Omit<ActivityLog, 'id'>): Promise<ActivityLog> {
    const newLog: ActivityLog = { ...log, id: `LOG-${Date.now()}` };
    this.logs.unshift(newLog);
    this.postToSheets('Activity_Logs', 'add', newLog);
    return newLog;
  }
}

export const sheetsDataService = new SheetsDataService();
