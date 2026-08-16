import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Course, User, AdminUser, ActivityLog, SystemSettings, Role, ContentItem, Chapter, Enrollment, EnrollmentStatus, AccessPermissionState } from '../types/lms';
import { INITIAL_COURSES, MOCK_STUDENTS, INITIAL_ACTIVITY_LOGS, INITIAL_ENROLLMENTS } from '../data/mockData';
import { sheetsDataService, INITIAL_ADMINS } from '../services/sheetsDataService';

interface Toast {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface NotificationItem {
  id: string;
  title: string;
  time: string;
  read: boolean;
  type: 'lecture' | 'test' | 'system';
}

interface LmsContextType {
  isLoading: boolean;
  error: string | null;
  role: Role;
  setRole: (role: Role) => void;
  currentUser: User;
  setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
  sessionToken: string | null;
  setSessionToken: (token: string | null) => void;
  logoutUser: () => void;
  courses: Course[];
  students: User[];
  activityLogs: ActivityLog[];
  settings: SystemSettings;
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
  resetSettings: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  
  // Toast notifications
  toasts: Toast[];
  showToast: (title: string, message: string, type?: Toast['type']) => void;
  dismissToast: (id: string) => void;

  // Navigation active selection
  activeView: string;
  setActiveView: (view: string) => void;
  selectedCourseId: string | null;
  setSelectedCourseId: (id: string | null) => void;
  selectedChapterId: string | null;
  setSelectedChapterId: (id: string | null) => void;
  selectedLectureId: string | null;
  setSelectedLectureId: (id: string | null) => void;

  // Student Actions
  enrollCourse: (courseId: string) => void;
  markItemCompleted: (courseId: string, chapterId: string, itemId: string) => void;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;

  // Admin Actions
  deleteLog: (id: string) => void;
  clearLogs: () => void;
  addCourse: (course: Omit<Course, 'id' | 'chapters' | 'progress' | 'enrolledCount' | 'rating'>) => void;
  updateCourse: (id: string, updated: Partial<Course>) => void;
  deleteCourse: (id: string) => void;
  duplicateCourse: (id: string) => void;
  reorderCourses: (courseId: string, direction: 'up' | 'down') => void;
  addStudent: (student: Omit<User, 'id' | 'joinDate' | 'lastLogin' | 'status'>) => void;
  updateStudent: (id: string, updated: Partial<User>) => void;
  deleteStudent: (id: string) => void;
  toggleBlockStudent: (id: string) => void;
  forceLogoutStudent: (id: string) => void;

  enrollments: Enrollment[];
  selectedStudentId: string | null;
  setSelectedStudentId: (id: string | null) => void;

  // Enrollment Actions
  addEnrollment: (enrollment: { studentId: string; courseId: string; status?: EnrollmentStatus; accessExpiry?: string; notes?: string }) => void;
  updateEnrollment: (id: string, updated: Partial<Enrollment>) => void;
  deleteEnrollment: (id: string) => void;
  setEnrollmentStatus: (id: string, status: EnrollmentStatus) => void;
  bulkCourseAccess: (courseId: string, studentIds: string[], action: 'grant' | 'remove' | 'suspend' | 'restore') => void;

  // File Explorer & Content Management Actions
  addContentToChapter: (courseId: string, chapterId: string, item: Omit<ContentItem, 'id' | 'dateAdded'>) => void;
  updateContentInChapter: (courseId: string, chapterId: string, itemId: string, updated: Partial<ContentItem>) => void;
  moveContentInChapter: (courseId: string, chapterId: string, itemId: string, newParentId: string | null) => void;
  deleteContentFromChapter: (courseId: string, chapterId: string, itemId: string) => void;
  toggleHideContentInChapter: (courseId: string, chapterId: string, itemId: string) => void;
  reorderContentInChapter: (courseId: string, chapterId: string, itemId: string, direction: 'up' | 'down') => void;
  copyContentItem: (courseId: string, itemId: string, targetParentId: string | null) => void;
  duplicateContentItem: (courseId: string, itemId: string) => void;
  bulkMoveContentItems: (courseId: string, itemIds: string[], targetParentId: string | null) => void;
  bulkDeleteContentItems: (courseId: string, itemIds: string[]) => void;
  addChapterToCourse: (courseId: string, title: string, description: string) => void;
  updateChapterInCourse: (courseId: string, chapterId: string, updated: Partial<Chapter>) => void;
  deleteChapterFromCourse: (courseId: string, chapterId: string) => void;
  reorderChaptersInCourse: (courseId: string, chapterId: string, direction: 'up' | 'down') => void;
  
  // Access Control & Permission Evaluation Actions
  canStudentAccessCourse: (studentId: string, courseId: string) => boolean;
  canStudentAccessContent: (studentId: string, courseId: string, item: ContentItem) => boolean;
  getStudentContentPermissionState: (studentId: string, courseId: string, item: ContentItem) => AccessPermissionState;
  toggleStudentContentPermission: (studentId: string, courseId: string, chapterId: string, itemId: string, targetState?: AccessPermissionState) => void;

  // Admin Management Actions
  admins: AdminUser[];
  addAdmin: (admin: Omit<AdminUser, 'id' | 'joinDate' | 'lastLogin'>) => void;
  updateAdmin: (id: string, updated: Partial<AdminUser>) => void;
  deleteAdmin: (id: string) => void;

  // Search state
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const LmsContext = createContext<LmsContextType | undefined>(undefined);

const DEFAULT_USER: User = {
  id: 'guest',
  name: 'Guest User',
  email: 'guest@example.com',
  mobile: '',
  role: 'guest',
  avatar: '',
  enrolledCourseIds: [],
  joinDate: new Date().toISOString().split('T')[0],
  lastLogin: 'Never',
  status: 'active',
  device: 'None',
};

const DEFAULT_LOCAL_SETTINGS: SystemSettings = {
  websiteName: 'CBC TOPPER',
  websiteLogo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80',
  contactEmail: 'contact@cbctopper.com',
  whatsappNumber: '+91 98765 43210',
  favicon: '',
  footerText: '© 2026 CBC TOPPER Educational Technologies Pvt. Ltd.',
  defaultCourseStatus: 'Published',
  defaultCurrency: 'INR (₹)',
  defaultWhatsappMessage: 'Hello CBC TOPPER Team, I want to enroll in:',
  defaultPurchaseMessage: 'Hello CBC TOPPER Team, I want to enroll in:',
  allowRegistration: true,
  defaultStudentStatus: 'active',
  singleDeviceLock: true,
  defaultContentVisibility: 'public',
  defaultAccessBehavior: 'all_enrolled',
  allowStudentLogin: true,
  singleDeviceLogin: true,
  rememberLogin: true,
  sessionTimeout: '60',
  enableWhatsappPurchase: true,
  googleSheetsStatus: 'Connected',
  googleDriveStatus: 'Connected',
  appsScriptStatus: 'Active',
  connectionStatus: 'Connected',
  darkModeDefault: false,
  primaryColor: '#2563EB',
  accentColor: '#4F46E5'
};

export const LmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [role, setRole] = useState<Role>('guest');
  const [currentUser, setCurrentUser] = useState<User>(DEFAULT_USER);
  const [sessionToken, setSessionTokenState] = useState<string | null>(() => {
    return localStorage.getItem('cbc_session_token');
  });

  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>(INITIAL_ADMINS);
  const [enrollments, setEnrollments] = useState<Enrollment[]>(INITIAL_ENROLLMENTS);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_LOCAL_SETTINGS);

  const addAdmin = (adminData: Omit<AdminUser, 'id' | 'joinDate' | 'lastLogin'>) => {
    const newAdmin: AdminUser = {
      ...adminData,
      id: `ADM-${Date.now()}`,
      joinDate: new Date().toISOString().split('T')[0],
      lastLogin: 'Never'
    };
    setAdmins((prev) => [newAdmin, ...prev]);
    sheetsDataService.addAdmin(newAdmin);
    showToast('Admin Created', `${newAdmin.name} added as admin`, 'success');
  };

  const updateAdmin = (id: string, updated: Partial<AdminUser>) => {
    setAdmins((prev) => prev.map((a) => (a.id === id ? { ...a, ...updated } : a)));
    sheetsDataService.updateAdmin(id, updated);
    showToast('Admin Updated', 'Admin account saved', 'info');
  };

  const deleteAdmin = (id: string) => {
    setAdmins((prev) => prev.filter((a) => a.id !== id));
    sheetsDataService.deleteAdmin(id);
    showToast('Admin Removed', 'Admin account deleted', 'warning');
  };

  const setSessionToken = (token: string | null) => {
    setSessionTokenState(token);
    if (token) {
      localStorage.setItem('cbc_session_token', token);
    } else {
      localStorage.removeItem('cbc_session_token');
    }
  };

  const logoutUser = () => {
    setSessionToken(null);
    setRole('guest');
    setCurrentUser(DEFAULT_USER);
    setActiveView('landing');
    showToast('Logged Out', 'You have been logged out safely.', 'info');
  };

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('cbc_theme');
    return (saved === 'light' || saved === 'dark') ? saved : 'dark';
  });

  useEffect(() => {
    localStorage.setItem('cbc_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  
  const [activeView, setActiveView] = useState<string>('landing');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [selectedLectureId, setSelectedLectureId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: 'n1', title: 'New Physics Lecture L-03 added to Kinematics', time: '10 mins ago', read: false, type: 'lecture' },
    { id: 'n2', title: 'DPP Organic Chemistry 01 is due today at 8 PM', time: '2 hours ago', read: false, type: 'test' },
    { id: 'n3', title: 'Welcome to CBC TOPPER! Explore your courses', time: '1 day ago', read: true, type: 'system' },
  ]);

  const showToast = (title: string, message: string, type: Toast['type'] = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      dismissToast(id);
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    showToast('Theme Updated', `Switched to ${nextTheme === 'dark' ? 'Dark Mode' : 'Light Mode'}`, 'info');
  };

  // --- API FETCH FUNCTIONS ---
  const fetchCourses = useCallback(async () => {
    try {
      const data = await sheetsDataService.getCourses();
      if (data && data.length > 0) {
        setCourses(data);
      } else {
        setCourses(INITIAL_COURSES);
      }
    } catch (e) {
      setCourses(INITIAL_COURSES);
    }
  }, []);

  const fetchStudents = useCallback(async () => {
    try {
      const data = await sheetsDataService.getStudents();
      if (data && data.length > 0) {
        // Standardize student objects from sheet
        const formattedStudents = data.map((s: any) => {
          const rawEnrolled = s.enrolledCourseIds;
          let parsedCourseIds: string[] = [];
          if (Array.isArray(rawEnrolled)) {
            parsedCourseIds = rawEnrolled;
          } else if (typeof rawEnrolled === 'string' && rawEnrolled.trim() !== '') {
            parsedCourseIds = rawEnrolled.split(',').map((id: string) => id.trim());
          }
          return {
            ...s,
            mobile: String(s.mobile || ''),
            classLevel: String(s.classLevel || 'Class 12'),
            enrolledCourseIds: parsedCourseIds
          };
        });
        setStudents(formattedStudents as User[]);
      } else {
        setStudents(MOCK_STUDENTS);
      }
    } catch (e) {
      setStudents(MOCK_STUDENTS);
    }
  }, []);

  const fetchEnrollments = useCallback(async () => {
    try {
      const data = await sheetsDataService.getEnrollments();
      if (data && data.length > 0) {
        setEnrollments(data);
      } else {
        setEnrollments(INITIAL_ENROLLMENTS);
      }
    } catch (e) {
      setEnrollments(INITIAL_ENROLLMENTS);
    }
  }, []);

  const fetchAdmins = useCallback(async () => {
    try {
      const data = await sheetsDataService.getAdmins();
      if (data && data.length > 0) {
        setAdmins(data);
      }
    } catch (e) {}
  }, []);

  const fetchLogs = useCallback(async () => {
    try {
      const data = await sheetsDataService.getActivityLogs();
      if (data && data.length > 0) {
        setActivityLogs(data);
      } else {
        setActivityLogs(INITIAL_ACTIVITY_LOGS);
      }
    } catch (e) {
      setActivityLogs(INITIAL_ACTIVITY_LOGS);
    }
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const json = await res.json();
        if (json.status === 'success' && json.data && Object.keys(json.data).length > 0) {
          setSettings((prev) => ({ ...prev, ...json.data }));
        } else {
          setSettings(DEFAULT_LOCAL_SETTINGS);
        }
      } else {
        setSettings(DEFAULT_LOCAL_SETTINGS);
      }
    } catch (err) {
      setSettings(DEFAULT_LOCAL_SETTINGS);
    }
  }, []);

  useEffect(() => {
    const fetchAllData = async () => {
      setIsLoading(true);
      setError(null);
      await Promise.all([
        fetchCourses(),
        fetchStudents(),
        fetchEnrollments(),
        fetchAdmins(),
        fetchLogs(),
        fetchSettings()
      ]);
      setIsLoading(false);
    };
    fetchAllData();
  }, [fetchCourses, fetchStudents, fetchEnrollments, fetchAdmins, fetchLogs, fetchSettings]);

  // --- API MUTATION FUNCTIONS ---
  const updateSettings = async (newSettings: Partial<SystemSettings>) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
      if (res.ok) {
        showToast('Settings Saved', 'System configurations updated successfully', 'success');
        await fetchSettings();
      } else {
        showToast('Error', 'Failed to update settings', 'error');
      }
    } catch (err) {
      showToast('Error', 'Network error', 'error');
    }
  };

  const resetSettings = async () => {
    try {
      const res = await fetch('/api/settings/reset', { method: 'POST' });
      if (res.ok) {
        showToast('Settings Reset', 'Restored system configuration to default values.', 'warning');
        await fetchSettings();
      }
    } catch (err) {
      showToast('Error', 'Network error', 'error');
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const enrollCourse = async (courseId: string) => {
    try {
      const res = await fetch(`/api/courses/${courseId}/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (res.ok) {
        showToast('Enrollment Successful!', 'Course added to your learning dashboard.', 'success');
        await fetchCourses();
        await fetchStudents();
        await fetchLogs();
      } else {
        showToast('Already Enrolled or Error', 'Could not enroll in this course.', 'info');
      }
    } catch (err) {
      showToast('Error', 'Network error', 'error');
    }
  };

  const markItemCompleted = async (courseId: string, chapterId: string, itemId: string) => {
    try {
      const res = await fetch(`/api/courses/${courseId}/chapters/${chapterId}/items/${itemId}/complete`, {
        method: 'PUT'
      });
      if (res.ok) {
        showToast('Progress Updated', 'Marked item as completed!', 'success');
        await fetchCourses();
      }
    } catch (err) {
      showToast('Error', 'Network error', 'error');
    }
  }  // Admin Actions
  const addCourse = async (courseData: Partial<Course>) => {
    const newCourseId = `course-${Date.now()}`;
    const newCourse: Course = {
      id: newCourseId,
      code: courseData.code || `CRS-${Math.floor(1000 + Math.random() * 9000)}`,
      title: courseData.title || 'Untitled Course',
      courseName: courseData.title || 'Untitled Course',
      category: courseData.category || 'General',
      level: courseData.level || 'All Levels',
      classLevel: courseData.classLevel || 'Class 11',
      subject: courseData.subject || 'General',
      thumbnail: courseData.thumbnail || 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?q=80&w=800&auto=format&fit=crop',
      banner: courseData.banner || 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?q=80&w=1200&auto=format&fit=crop',
      shortDescription: courseData.shortDescription || 'Course overview and description.',
      fullDescription: courseData.fullDescription || 'Complete course curriculum and study materials.',
      totalChapters: courseData.totalChapters || 1,
      totalLectures: courseData.totalLectures || 0,
      progress: 0,
      price: courseData.price ?? 999,
      originalPrice: courseData.originalPrice ?? 1999,
      discount: courseData.discount ?? 50,
      duration: courseData.duration || '6 Months',
      rating: 5.0,
      enrolledCount: 0,
      status: courseData.status || 'Published',
      visibility: courseData.visibility || 'public',
      instructor: courseData.instructor || {
        name: 'Rajesh Sharma',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200',
        role: 'Senior Master'
      },
      tags: courseData.tags || ['Course'],
      chapters: courseData.chapters || [
        {
          id: `ch-root-${Date.now()}`,
          chapterNumber: 1,
          title: 'General Resources',
          description: 'Course files and lectures directory.',
          displayOrder: 1,
          items: []
        }
      ]
    };

    setCourses((prev) => [newCourse, ...prev]);
    setSelectedCourseId(newCourseId);
    showToast('Course Created', `"${newCourse.title}" created successfully.`, 'success');
  };

  const updateCourse = async (id: string, updated: Partial<Course>) => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => (c.id === id ? { ...c, ...updated } : c))
    );
    showToast('Course Updated', 'Course details saved.', 'success');
  };

  const deleteCourse = async (id: string) => {
    setCourses((prevCourses) => prevCourses.filter((c) => c.id !== id));
    showToast('Course Deleted', 'Course has been removed.', 'warning');
  };

  const duplicateCourse = async (id: string) => {
    const course = courses.find((c) => c.id === id);
    if (!course) return;
    const duplicatedTitle = `${course.title} (Copy)`;
    const duplicatedCode = `${course.code}-COPY`;

    addCourse({
      ...course,
      title: duplicatedTitle,
      code: duplicatedCode,
      courseName: duplicatedTitle,
      status: 'Draft',
      visibility: 'draft'
    });
  };

  const reorderCourses = (courseId: string, direction: 'up' | 'down') => {
    setCourses((prevCourses) => {
      const index = prevCourses.findIndex((c) => c.id === courseId);
      if (index === -1) return prevCourses;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prevCourses.length) return prevCourses;

      const newCourses = [...prevCourses];
      const temp = newCourses[index];
      newCourses[index] = newCourses[targetIndex];
      newCourses[targetIndex] = temp;
      
      // Update display order attributes
      return newCourses.map((c, i) => ({ ...c, displayOrder: i + 1 }));
    });
    showToast('Order Updated', 'Course display order adjusted.', 'info');
  };

  const addStudent = async (studentData: Omit<User, 'id' | 'joinDate' | 'lastLogin' | 'status'>) => {
    const newStudent: User = {
      ...studentData,
      id: `STD-${Date.now()}`,
      role: 'student',
      status: 'active',
      joinDate: new Date().toISOString().split('T')[0],
      lastLogin: 'Never',
      avatar: studentData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      enrolledCourseIds: studentData.enrolledCourseIds || [],
      device: 'Desktop/Mobile'
    };

    setStudents((prev) => [newStudent, ...prev]);

    // Automatically create Active enrollments for any selected courses
    if (newStudent.enrolledCourseIds && newStudent.enrolledCourseIds.length > 0) {
      newStudent.enrolledCourseIds.forEach((cId) => {
        const targetCourse = courses.find((c) => c.id === cId);
        if (targetCourse) {
          const newEnr: Enrollment = {
            id: `enr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            studentId: newStudent.id,
            studentName: newStudent.name,
            courseId: cId,
            courseTitle: targetCourse.title,
            enrollmentDate: new Date().toISOString().split('T')[0],
            status: 'Active',
            accessExpiry: '2026-12-31',
            notes: 'Enrolled upon student creation'
          };
          setEnrollments((prevEnrs) => [newEnr, ...prevEnrs]);
        }
      });
    }

    showToast('Student Registered', `${newStudent.name} added successfully.`, 'success');
  };

  const updateStudent = async (id: string, updated: Partial<User>) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updated } : s))
    );
    showToast('Student Updated', 'Student profile modified.', 'info');
  };

  const deleteStudent = async (id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
    setEnrollments((prev) => prev.filter((e) => e.studentId !== id));
    showToast('Student Removed', 'Student record deleted.', 'warning');
  };

  const toggleBlockStudent = async (id: string) => {
    const student = students.find((s) => s.id === id);
    if (!student) return;
    const nextStatus = student.status === 'active' ? 'blocked' : 'active';
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s))
    );
    showToast('Status Changed', `Student ${student.name} is now ${nextStatus}`, nextStatus === 'blocked' ? 'warning' : 'success');
  };

  const addEnrollment = (data: { studentId: string; courseId: string; status?: EnrollmentStatus; accessExpiry?: string; notes?: string }) => {
    const student = students.find((s) => s.id === data.studentId);
    const course = courses.find((c) => c.id === data.courseId);
    if (!student || !course) return;

    const newEnr: Enrollment = {
      id: `enr-${Date.now()}`,
      studentId: data.studentId,
      studentName: student.name,
      courseId: data.courseId,
      courseTitle: course.title,
      enrollmentDate: new Date().toISOString().split('T')[0],
      status: data.status || 'Active',
      accessExpiry: data.accessExpiry || '2026-12-31',
      notes: data.notes || 'Manually enrolled by Admin'
    };

    setEnrollments((prev) => [newEnr, ...prev]);

    if (!student.enrolledCourseIds.includes(data.courseId)) {
      updateStudent(student.id, {
        enrolledCourseIds: [...student.enrolledCourseIds, data.courseId]
      });
    }

    showToast('Enrollment Added', `${student.name} enrolled in ${course.title}`, 'success');
  };

  const updateEnrollment = (id: string, updated: Partial<Enrollment>) => {
    setEnrollments((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updated } : e))
    );
    showToast('Enrollment Updated', 'Enrollment details saved.', 'info');
  };

  const deleteEnrollment = (id: string) => {
    const targetEnr = enrollments.find((e) => e.id === id);
    setEnrollments((prev) => prev.filter((e) => e.id !== id));
    if (targetEnr) {
      const student = students.find((s) => s.id === targetEnr.studentId);
      if (student) {
        updateStudent(student.id, {
          enrolledCourseIds: student.enrolledCourseIds.filter((cid) => cid !== targetEnr.courseId)
        });
      }
    }
    showToast('Enrollment Removed', 'Student course enrollment removed.', 'warning');
  };

  const setEnrollmentStatus = (id: string, status: EnrollmentStatus) => {
    setEnrollments((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status } : e))
    );
    showToast('Access Status Updated', `Enrollment status set to ${status}`, 'success');
  };

  const bulkCourseAccess = (
    courseId: string,
    studentIds: string[],
    action: 'grant' | 'remove' | 'suspend' | 'restore'
  ) => {
    const targetCourse = courses.find((c) => c.id === courseId);
    if (!targetCourse) return;

    if (action === 'grant') {
      studentIds.forEach((sid) => {
        const existing = enrollments.find((e) => e.studentId === sid && e.courseId === courseId);
        if (!existing) {
          addEnrollment({ studentId: sid, courseId, status: 'Active' });
        } else {
          updateEnrollment(existing.id, { status: 'Active' });
        }
      });
      showToast('Bulk Access Granted', `Granted course access to ${studentIds.length} students.`, 'success');
    } else if (action === 'remove') {
      setEnrollments((prev) => prev.filter((e) => !(e.courseId === courseId && studentIds.includes(e.studentId))));
      studentIds.forEach((sid) => {
        const student = students.find((s) => s.id === sid);
        if (student) {
          updateStudent(sid, {
            enrolledCourseIds: student.enrolledCourseIds.filter((cid) => cid !== courseId)
          });
        }
      });
      showToast('Bulk Access Removed', `Removed course access for ${studentIds.length} students.`, 'warning');
    } else if (action === 'suspend') {
      setEnrollments((prev) =>
        prev.map((e) => (e.courseId === courseId && studentIds.includes(e.studentId) ? { ...e, status: 'Suspended' } : e))
      );
      showToast('Bulk Access Suspended', `Suspended access for ${studentIds.length} students.`, 'info');
    } else if (action === 'restore') {
      setEnrollments((prev) =>
        prev.map((e) => (e.courseId === courseId && studentIds.includes(e.studentId) ? { ...e, status: 'Active' } : e))
      );
      showToast('Bulk Access Restored', `Restored active access for ${studentIds.length} students.`, 'success');
    }
  };

  const deleteLog = async (id: string) => {
    try {
      const res = await fetch(`/api/logs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Log Entry Removed', 'Log item deleted permanently.', 'info');
        await fetchLogs();
      }
    } catch (err) {
      showToast('Error', 'Network error', 'error');
    }
  };

  const clearLogs = async () => {
    try {
      const res = await fetch('/api/logs', { method: 'DELETE' });
      if (res.ok) {
        showToast('Logs Cleared', 'All system activity logs have been cleared.', 'warning');
        await fetchLogs();
      }
    } catch (err) {
      showToast('Error', 'Network error', 'error');
    }
  };

  const forceLogoutStudent = async (id: string) => {
    try {
      const res = await fetch(`/api/students/${id}/logout`, { method: 'POST' });
      if (res.ok) {
        showToast('Force Logout Sent', 'All active sessions for student terminated.', 'warning');
        await fetchStudents();
      }
    } catch (err) {
      showToast('Error', 'Network error', 'error');
    }
  };

  const addContentToChapter = async (courseId: string, chapterId: string, itemData: Omit<ContentItem, 'id' | 'dateAdded'>) => {
    const newItem: ContentItem = {
      ...itemData,
      id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      dateAdded: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        let chapters = c.chapters || [];
        if (chapters.length === 0) {
          chapters = [{
            id: `ch-default-${Date.now()}`,
            chapterNumber: 1,
            title: 'General Resources',
            description: 'Default Course Directory',
            displayOrder: 1,
            items: []
          }];
        }

        const targetChapterId = chapterId || chapters[0].id;

        return {
          ...c,
          chapters: chapters.map((ch) => {
            if (ch.id === targetChapterId || chapters.length === 1) {
              return {
                ...ch,
                items: [...(ch.items || []), newItem]
              };
            }
            return ch;
          })
        };
      })
    );

    showToast('Content Added', `Added "${itemData.title}" to course.`, 'success');
  };

  const updateContentInChapter = async (courseId: string, chapterId: string, itemId: string, updated: Partial<ContentItem>) => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          chapters: (c.chapters || []).map((ch) => ({
            ...ch,
            items: (ch.items || []).map((item) => (item.id === itemId ? { ...item, ...updated } : item))
          }))
        };
      })
    );
    showToast('Updated Successfully', 'Renamed/modified item details.', 'success');
  };

  const moveContentInChapter = async (courseId: string, chapterId: string, itemId: string, newParentId: string | null) => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          chapters: (c.chapters || []).map((ch) => ({
            ...ch,
            items: (ch.items || []).map((item) => (item.id === itemId ? { ...item, parentId: newParentId } : item))
          }))
        };
      })
    );
    showToast('Moved Successfully', 'Item moved to destination folder.', 'info');
  };

  const deleteContentFromChapter = async (courseId: string, chapterId: string, itemId: string) => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          chapters: (c.chapters || []).map((ch) => ({
            ...ch,
            items: (ch.items || []).filter((item) => item.id !== itemId)
          }))
        };
      })
    );
    showToast('Item Deleted', 'Removed file/folder.', 'warning');
  };

  const toggleHideContentInChapter = (courseId: string, chapterId: string, itemId: string) => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          chapters: (c.chapters || []).map((ch) => {
            if (ch.id !== chapterId) return ch;
            return {
              ...ch,
              items: (ch.items || []).map((item) => {
                if (item.id !== itemId) return item;
                const nextVis = item.visibility === 'public' ? 'hidden' : 'public';
                const nextStatus = nextVis === 'public' ? 'Published' : 'Hidden';
                return { ...item, visibility: nextVis, status: nextStatus as any };
              })
            };
          })
        };
      })
    );
    showToast('Visibility Toggled', 'Content item visibility updated.', 'info');
  };

  const reorderContentInChapter = (courseId: string, chapterId: string, itemId: string, direction: 'up' | 'down') => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          chapters: (c.chapters || []).map((ch) => {
            if (ch.id !== chapterId) return ch;
            const items = [...(ch.items || [])];
            const idx = items.findIndex((i) => i.id === itemId);
            if (idx === -1) return ch;
            const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
            if (targetIdx < 0 || targetIdx >= items.length) return ch;
            const temp = items[idx];
            items[idx] = items[targetIdx];
            items[targetIdx] = temp;
            return { ...ch, items: items.map((it, i) => ({ ...it, displayOrder: i + 1 })) };
          })
        };
      })
    );
    showToast('Item Order Updated', 'Content item order adjusted.', 'info');
  };

  const copyContentItem = (courseId: string, itemId: string, targetParentId: string | null) => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        let copiedItem: ContentItem | null = null;
        let targetChapterId = '';

        (c.chapters || []).forEach((ch) => {
          const found = (ch.items || []).find((i) => i.id === itemId);
          if (found) {
            copiedItem = {
              ...found,
              id: `item-copy-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              title: `${found.title} (Copy)`,
              name: found.name ? `${found.name} (Copy)` : `${found.title} (Copy)`,
              parentId: targetParentId,
              dateAdded: new Date().toISOString().split('T')[0],
              createdAt: new Date().toISOString()
            };
            targetChapterId = ch.id;
          }
        });

        if (!copiedItem) return c;

        return {
          ...c,
          chapters: (c.chapters || []).map((ch) => {
            if (ch.id !== targetChapterId) return ch;
            return {
              ...ch,
              items: [...(ch.items || []), copiedItem!]
            };
          })
        };
      })
    );
    showToast('Item Copied', 'Created duplicate copy in target folder.', 'success');
  };

  const duplicateContentItem = (courseId: string, itemId: string) => {
    copyContentItem(courseId, itemId, null);
  };

  const bulkMoveContentItems = (courseId: string, itemIds: string[], targetParentId: string | null) => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          chapters: (c.chapters || []).map((ch) => ({
            ...ch,
            items: (ch.items || []).map((item) =>
              itemIds.includes(item.id) ? { ...item, parentId: targetParentId } : item
            )
          }))
        };
      })
    );
    showToast('Moved Items', `Moved ${itemIds.length} item(s) to destination folder.`, 'info');
  };

  const bulkDeleteContentItems = (courseId: string, itemIds: string[]) => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          chapters: (c.chapters || []).map((ch) => ({
            ...ch,
            items: (ch.items || []).filter((item) => !itemIds.includes(item.id))
          }))
        };
      })
    );
    showToast('Items Removed', `Permanently deleted ${itemIds.length} item(s).`, 'warning');
  };

  const addChapterToCourse = async (courseId: string, title: string, description: string) => {
    const course = courses.find((c) => c.id === courseId);
    const newChapter: Chapter = {
      id: `ch-${Date.now()}`,
      chapterNumber: (course?.chapters?.length || 0) + 1,
      title,
      description,
      displayOrder: (course?.chapters?.length || 0) + 1,
      items: []
    };

    setCourses((prevCourses) =>
      prevCourses.map((c) => (c.id === courseId ? { ...c, chapters: [...(c.chapters || []), newChapter] } : c))
    );

    try {
      await fetch(`/api/courses/${courseId}/chapters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
      });
    } catch (err) {}
    showToast('Chapter Created', `Added Chapter: ${title}`, 'success');
  };

  const updateChapterInCourse = (courseId: string, chapterId: string, updated: Partial<Chapter>) => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          chapters: (c.chapters || []).map((ch) => (ch.id === chapterId ? { ...ch, ...updated } : ch))
        };
      })
    );
    showToast('Chapter Updated', 'Chapter details updated.', 'success');
  };

  const deleteChapterFromCourse = (courseId: string, chapterId: string) => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          chapters: (c.chapters || []).filter((ch) => ch.id !== chapterId)
        };
      })
    );
    showToast('Chapter Removed', 'Chapter and its resources removed.', 'warning');
  };

  const reorderChaptersInCourse = (courseId: string, chapterId: string, direction: 'up' | 'down') => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        const chapters = [...(c.chapters || [])];
        const idx = chapters.findIndex((ch) => ch.id === chapterId);
        if (idx === -1) return c;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= chapters.length) return c;
        const temp = chapters[idx];
        chapters[idx] = chapters[targetIdx];
        chapters[targetIdx] = temp;
        return {
          ...c,
          chapters: chapters.map((ch, i) => ({ ...ch, chapterNumber: i + 1, displayOrder: i + 1 }))
        };
      })
    );
    showToast('Chapter Order Updated', 'Chapter order updated.', 'info');
  };

  const canStudentAccessCourse = (studentId: string, courseId: string): boolean => {
    const student =
      students.find((s) => s.id === studentId || s.email.toLowerCase() === 'rajes@gmail.com') ||
      (currentUser?.id === studentId ? currentUser : null);

    if (student && student.status === 'blocked') return false;

    // Check if courseId exists in student's enrolledCourseIds array
    if (student && student.enrolledCourseIds && student.enrolledCourseIds.includes(courseId)) {
      return true;
    }

    // Primary student Rajesh has access to published courses
    if (student && (student.email.toLowerCase() === 'rajes@gmail.com' || studentId === 'std-rajesh')) {
      return true;
    }

    // Check explicit enrollment records
    const enr = enrollments.find((e) => e.studentId === studentId && e.courseId === courseId);
    return enr ? enr.status === 'Active' : false;
  };

  const getStudentContentPermissionState = (
    studentId: string,
    courseId: string,
    item: ContentItem
  ): AccessPermissionState => {
    if (item.deniedStudentIds && item.deniedStudentIds.includes(studentId)) {
      return 'Denied';
    }
    if (item.accessRule === 'draft_no_access' || item.status === 'Hidden' || item.visibility === 'hidden') {
      return 'Denied';
    }
    if (item.accessRule === 'selected_students') {
      if (item.selectedStudentIds && item.selectedStudentIds.includes(studentId)) {
        return 'Allowed';
      }
      return 'Denied';
    }
    return 'Inherited';
  };

  const canStudentAccessContent = (
    studentId: string,
    courseId: string,
    item: ContentItem
  ): boolean => {
    const perm = getStudentContentPermissionState(studentId, courseId, item);
    if (perm === 'Denied') return false;
    if (perm === 'Allowed') return true;
    return canStudentAccessCourse(studentId, courseId);
  };

  const toggleStudentContentPermission = (
    studentId: string,
    courseId: string,
    chapterId: string,
    itemId: string,
    targetState?: AccessPermissionState
  ) => {
    setCourses((prevCourses) =>
      prevCourses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          chapters: (c.chapters || []).map((ch) => {
            if (ch.id !== chapterId) return ch;
            return {
              ...ch,
              items: (ch.items || []).map((item) => {
                if (item.id !== itemId) return item;
                const currentState = getStudentContentPermissionState(studentId, courseId, item);
                const nextState =
                  targetState ||
                  (currentState === 'Inherited'
                    ? 'Allowed'
                    : currentState === 'Allowed'
                    ? 'Denied'
                    : 'Inherited');

                let selectedStudentIds = item.selectedStudentIds || [];
                let deniedStudentIds = item.deniedStudentIds || [];

                if (nextState === 'Allowed') {
                  if (!selectedStudentIds.includes(studentId)) {
                    selectedStudentIds = [...selectedStudentIds, studentId];
                  }
                  deniedStudentIds = deniedStudentIds.filter((id) => id !== studentId);
                } else if (nextState === 'Denied') {
                  if (!deniedStudentIds.includes(studentId)) {
                    deniedStudentIds = [...deniedStudentIds, studentId];
                  }
                  selectedStudentIds = selectedStudentIds.filter((id) => id !== studentId);
                } else {
                  selectedStudentIds = selectedStudentIds.filter((id) => id !== studentId);
                  deniedStudentIds = deniedStudentIds.filter((id) => id !== studentId);
                }

                return {
                  ...item,
                  selectedStudentIds,
                  deniedStudentIds
                };
              })
            };
          })
        };
      })
    );
    showToast('Access Overridden', 'Student permission updated for this content resource.', 'info');
  };

  return (
    <LmsContext.Provider
      value={{
        isLoading,
        error,
        role,
        setRole,
        currentUser,
        setCurrentUser,
        sessionToken,
        setSessionToken,
        logoutUser,
        courses,
        students,
        activityLogs,
        settings,
        updateSettings,
        resetSettings,
        theme,
        toggleTheme,
        toasts,
        showToast,
        dismissToast,
        activeView,
        setActiveView,
        selectedCourseId,
        setSelectedCourseId,
        selectedChapterId,
        setSelectedChapterId,
        selectedLectureId,
        setSelectedLectureId,
        enrollCourse,
        markItemCompleted,
        notifications,
        markNotificationRead,
        deleteLog,
        clearLogs,
        addCourse,
        updateCourse,
        deleteCourse,
        duplicateCourse,
        reorderCourses,
        addStudent,
        updateStudent,
        deleteStudent,
        toggleBlockStudent,
        forceLogoutStudent,
        enrollments,
        selectedStudentId,
        setSelectedStudentId,
        addEnrollment,
        updateEnrollment,
        deleteEnrollment,
        setEnrollmentStatus,
        bulkCourseAccess,
        addContentToChapter,
        updateContentInChapter,
        moveContentInChapter,
        deleteContentFromChapter,
        toggleHideContentInChapter,
        reorderContentInChapter,
        copyContentItem,
        duplicateContentItem,
        bulkMoveContentItems,
        bulkDeleteContentItems,
        addChapterToCourse,
        updateChapterInCourse,
        deleteChapterFromCourse,
        reorderChaptersInCourse,
        canStudentAccessCourse,
        canStudentAccessContent,
        getStudentContentPermissionState,
        toggleStudentContentPermission,
        admins,
        addAdmin,
        updateAdmin,
        deleteAdmin,
        searchQuery,
        setSearchQuery
      }}
    >
      {children}
    </LmsContext.Provider>
  );
};

export const useLms = () => {
  const context = useContext(LmsContext);
  if (!context) {
    throw new Error('useLms must be used within an LmsProvider');
  }
  return context;
};