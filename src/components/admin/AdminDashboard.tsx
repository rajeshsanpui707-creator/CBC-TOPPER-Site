import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  Users,
  BookOpen,
  FolderTree,
  UserCheck,
  Plus,
  Clock,
  UserPlus,
  BookPlus,
  Upload,
  X,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  Sparkles,
  Layers,
  ShieldAlert,
  ChevronRight,
  Zap,
  Check,
  Eye,
  Calendar
} from 'lucide-react';
import { CardStaggerContainer, AnimatedCard } from '../common/PageWrapper';
import { motion, AnimatePresence } from 'motion/react';
import { Course, User } from '../../types/lms';

export const AdminDashboard: React.FC = () => {
  const {
    students,
    courses,
    activityLogs,
    addStudent,
    addCourse,
    addContentToChapter,
    enrollCourse,
    setActiveView,
    setSelectedCourseId,
    showToast
  } = useLms();

  // Modals state
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [isUploadContentOpen, setIsUploadContentOpen] = useState(false);
  const [isManageEnrollmentsOpen, setIsManageEnrollmentsOpen] = useState(false);

  // Form states for Add Student
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentMobile, setStudentMobile] = useState('');
  const [studentCourseId, setStudentCourseId] = useState(courses[0]?.id || '');

  // Form states for Add Course
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [courseClass, setCourseClass] = useState('Class 12');
  const [courseSubject, setCourseSubject] = useState('Physics');
  const [coursePrice, setCoursePrice] = useState('2999');
  const [courseDescription, setCourseDescription] = useState('');

  // Form states for Upload Content
  const [selectedCourseForContent, setSelectedCourseForContent] = useState(courses[0]?.id || '');
  const [selectedChapterForContent, setSelectedChapterForContent] = useState(courses[0]?.chapters?.[0]?.id || '');
  const [contentTitle, setContentTitle] = useState('');
  const [contentType, setContentType] = useState<'lecture' | 'notes' | 'dpp' | 'mock_test'>('lecture');
  const [contentDuration, setContentDuration] = useState('25:00');

  // Manage Enrollments Modal state
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [enrollCourseId, setEnrollCourseId] = useState(courses[0]?.id || '');

  // Metrics calculation (PART 1 Requirement 1)
  const totalStudents = students.length;
  const totalCourses = courses.length;
  const activeCoursesCount = courses.filter((c) => (c.status === 'Published' || c.visibility === 'public')).length;
  const totalEnrollments = students.reduce((acc, s) => acc + (s.enrolledCourseIds || []).length, 0);
  const totalContent = courses.reduce(
    (acc, c) => acc + (c.chapters || []).reduce((chAcc, ch) => chAcc + (ch.items || []).length, 0),
    0
  );

  // Recently Added Lists
  const recentlyAddedStudents = [...students]
    .sort((a, b) => new Date(b.joinDate || '').getTime() - new Date(a.joinDate || '').getTime())
    .slice(0, 5);

  const recentlyAddedCourses = [...courses].slice(0, 5);

  // Recent activity: Show only the latest 5 activities
  const recentActivities = activityLogs.slice(0, 5);

  // Quick Action Handlers
  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName || !studentEmail) return;
    addStudent({
      name: studentName,
      email: studentEmail,
      mobile: studentMobile || '+91 98765 43210',
      role: 'student',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
      enrolledCourseIds: studentCourseId ? [studentCourseId] : [],
      device: 'Chrome on Windows 11'
    });
    setStudentName('');
    setStudentEmail('');
    setStudentMobile('');
    setIsAddStudentOpen(false);
  };

  const handleAddCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle || !courseCode) return;
    addCourse({
      title: courseTitle,
      code: courseCode.toUpperCase(),
      category: courseClass,
      level: `${courseClass} & Competitive`,
      classLevel: courseClass,
      subject: courseSubject,
      status: 'Published',
      thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop',
      shortDescription: courseDescription || 'Comprehensive curriculum with video lectures, notes, and tests.',
      fullDescription: courseDescription || 'Full course curriculum covering theory, solved examples, notes and tests.',
      totalChapters: 4,
      totalLectures: 12,
      price: Number(coursePrice) || 2999,
      visibility: 'public',
      instructor: {
        name: 'CBC Master Faculty',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
        role: 'Senior Subject Expert'
      },
      tags: [courseClass, courseSubject, 'CBC TOPPER']
    });
    setCourseTitle('');
    setCourseCode('');
    setCourseDescription('');
    setIsAddCourseOpen(false);
  };

  const handleUploadContentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentTitle) return;
    addContentToChapter(selectedCourseForContent, selectedChapterForContent, {
      title: contentTitle,
      type: contentType,
      duration: contentType === 'lecture' ? contentDuration : undefined,
      description: `Uploaded ${contentType} for student practice.`,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
    });
    setContentTitle('');
    setIsUploadContentOpen(false);
  };

  const handleQuickEnrollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !enrollCourseId) return;
    enrollCourse(enrollCourseId);
    showToast('Enrollment Updated', 'Student successfully enrolled in target course.', 'success');
    setIsManageEnrollmentsOpen(false);
  };

  const selectedCourseObj = courses.find((c) => c.id === selectedCourseForContent) || courses[0];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 font-sans">
      
      {/* Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal">
            Control panel for managing students, courses, content, and platform operations.
          </p>
        </div>

        {/* Top Header Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsAddStudentOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 active:scale-[0.98] text-white font-bold text-xs shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Add Student</span>
          </button>

          <button
            onClick={() => setIsAddCourseOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-[0.98] text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer border border-slate-200/80 dark:border-slate-700"
          >
            <BookPlus className="w-4 h-4 text-[#2563EB]" />
            <span>+ Add Course</span>
          </button>

          <button
            onClick={() => setIsUploadContentOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-[0.98] text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer border border-slate-200/80 dark:border-slate-700"
          >
            <Upload className="w-4 h-4 text-[#2563EB]" />
            <span>+ Upload Content</span>
          </button>
        </div>
      </div>

      {/* 5 Key Metrics Cards Grid */}
      <CardStaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Card 1: Total Students */}
        <AnimatedCard className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Total Students
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {totalStudents}
            </h2>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Registered learners
            </p>
          </div>
        </AnimatedCard>

        {/* Card 2: Total Courses */}
        <AnimatedCard className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Total Courses
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {totalCourses}
            </h2>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Course offerings
            </p>
          </div>
        </AnimatedCard>

        {/* Card 3: Active Courses */}
        <AnimatedCard className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Active Courses
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {activeCoursesCount}
            </h2>
            <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              Published & live
            </p>
          </div>
        </AnimatedCard>

        {/* Card 4: Total Enrollments */}
        <AnimatedCard className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Total Enrollments
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {totalEnrollments}
            </h2>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Active subscriptions
            </p>
          </div>
        </AnimatedCard>

        {/* Card 5: Total Content / Resources */}
        <AnimatedCard className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Total Resources
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <FolderTree className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {totalContent}
            </h2>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Lectures, DPPs & Notes
            </p>
          </div>
        </AnimatedCard>

      </CardStaggerContainer>

      {/* Main Grid Section: Recently Added Students & Courses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recently Added Students */}
        <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#2563EB]" />
                <span>Recently Added Students</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest student accounts created on the platform.
              </p>
            </div>
            <button
              onClick={() => setActiveView('admin-students')}
              className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {recentlyAddedStudents.map((st) => (
              <div
                key={st.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <img
                    src={st.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop'}
                    alt={st.name}
                    className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-extrabold text-xs text-slate-900 dark:text-white truncate">
                      {st.name}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">{st.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 text-right">
                  <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded-md">
                    {(st.enrolledCourseIds || []).length} Course(s)
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    st.status === 'active'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                      : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                  }`}>
                    {st.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recently Added Courses */}
        <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Recently Added Courses</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest course offerings published or drafted.
              </p>
            </div>
            <button
              onClick={() => setActiveView('admin-courses')}
              className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {recentlyAddedCourses.map((c) => (
              <div
                key={c.id}
                onClick={() => {
                  setSelectedCourseId(c.id);
                  setActiveView('admin-course-details');
                }}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <img
                    src={c.thumbnail}
                    alt={c.title}
                    className="w-10 h-10 rounded-lg object-cover ring-1 ring-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-extrabold text-xs text-slate-900 dark:text-white truncate">
                      {c.title}
                    </p>
                    <p className="text-[11px] text-slate-400">{c.code} • {c.category}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 text-right">
                  <span className="text-xs font-black text-slate-900 dark:text-white">
                    ₹{c.price}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    (c.status === 'Published' || c.visibility === 'public')
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
                  }`}>
                    {c.status || (c.visibility === 'public' ? 'Published' : 'Draft')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Lower Section: Recent Activity Timeline & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Recent Activity (Latest 5 activities) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-0.5">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#2563EB]" />
                <span>Recent Activity Feed</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real-time admin audit trail and platform events.
              </p>
            </div>

            <button
              onClick={() => setActiveView('admin-logs')}
              className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All Logs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recentActivities.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-all hover:translate-x-0.5"
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {log.action}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      By <span className="font-semibold text-slate-700 dark:text-slate-300">{log.userName}</span>
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] font-semibold text-slate-400 block">
                    {log.timestamp}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-700 text-[10px] font-bold text-slate-600 dark:text-slate-300 capitalize inline-block mt-0.5">
                    {log.type || 'system'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-5">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
              Quick Actions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Administrative shortcuts & actions.
            </p>
          </div>

          <div className="space-y-3">
            
            {/* Action 1: Add Student */}
            <button
              onClick={() => setIsAddStudentOpen(true)}
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-slate-200/80 dark:border-slate-700/80 text-left transition-all hover:translate-x-0.5 active:scale-[0.99] group cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center shrink-0">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-white group-hover:text-[#2563EB]">
                    + Add Student
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Register student account
                  </p>
                </div>
              </div>
              <Plus className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB]" />
            </button>

            {/* Action 2: Add Course */}
            <button
              onClick={() => setIsAddCourseOpen(true)}
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-slate-200/80 dark:border-slate-700/80 text-left transition-all hover:translate-x-0.5 active:scale-[0.99] group cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <BookPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600">
                    + Add Course
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Create new course offering
                  </p>
                </div>
              </div>
              <Plus className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
            </button>

            {/* Action 3: Add Content */}
            <button
              onClick={() => setIsUploadContentOpen(true)}
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-amber-50 dark:hover:bg-amber-950/40 border border-slate-200/80 dark:border-slate-700/80 text-left transition-all hover:translate-x-0.5 active:scale-[0.99] group cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-white group-hover:text-amber-600">
                    + Add Content
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Add lectures, notes & tests
                  </p>
                </div>
              </div>
              <Plus className="w-4 h-4 text-slate-400 group-hover:text-amber-600" />
            </button>

            {/* Action 4: Manage Enrollments */}
            <button
              onClick={() => setIsManageEnrollmentsOpen(true)}
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-purple-50 dark:hover:bg-purple-950/40 border border-slate-200/80 dark:border-slate-700/80 text-left transition-all hover:translate-x-0.5 active:scale-[0.99] group cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-white group-hover:text-purple-600">
                    ⚡ Manage Enrollments
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Assign student course access
                  </p>
                </div>
              </div>
              <Plus className="w-4 h-4 text-slate-400 group-hover:text-purple-600" />
            </button>

          </div>
        </div>

      </div>

      {/* Quick Action Modals */}
      <AnimatePresence>
        
        {/* Modal 1: Add Student */}
        {isAddStudentOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-[#2563EB]" />
                  <span>Add New Student</span>
                </h3>
                <button
                  onClick={() => setIsAddStudentOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddStudentSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rajesh Sharma"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. rajesh@cbctopper.com"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. +91 98765 43210"
                    value={studentMobile}
                    onChange={(e) => setStudentMobile(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Enroll in Initial Course
                  </label>
                  <select
                    value={studentCourseId}
                    onChange={(e) => setStudentCourseId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} - {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsAddStudentOpen(false)}
                    className="px-4 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold shadow-xs cursor-pointer"
                  >
                    Create Student
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* Modal 2: Add Course */}
        {isAddCourseOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-lg w-full p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <BookPlus className="w-5 h-5 text-indigo-600" />
                  <span>Create New Course</span>
                </h3>
                <button
                  onClick={() => setIsAddCourseOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddCourseSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Course Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Class 12 Nutrition & Biochemistry"
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                      Course Code
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. NUT-1201"
                      value={courseCode}
                      onChange={(e) => setCourseCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                      Category
                    </label>
                    <select
                      value={courseClass}
                      onChange={(e) => setCourseClass(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none transition-colors"
                    >
                      <option value="Class 11">Class 11</option>
                      <option value="Class 12">Class 12</option>
                      <option value="NEET">NEET Prep</option>
                      <option value="JEE">JEE Prep</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="2999"
                    value={coursePrice}
                    onChange={(e) => setCoursePrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Short course summary for students..."
                    value={courseDescription}
                    onChange={(e) => setCourseDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsAddCourseOpen(false)}
                    className="px-4 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 active:scale-[0.98] text-white font-bold shadow-xs cursor-pointer transition-all"
                  >
                    Create Course
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* Modal 3: Upload Content */}
        {isUploadContentOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <Upload className="w-5 h-5 text-[#2563EB]" />
                  <span>Upload Content</span>
                </h3>
                <button
                  onClick={() => setIsUploadContentOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUploadContentSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Select Course
                  </label>
                  <select
                    value={selectedCourseForContent}
                    onChange={(e) => {
                      setSelectedCourseForContent(e.target.value);
                      const courseObj = courses.find((c) => c.id === e.target.value);
                      if (courseObj && courseObj.chapters.length > 0) {
                        setSelectedChapterForContent(courseObj.chapters[0].id);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Select Chapter
                  </label>
                  <select
                    value={selectedChapterForContent}
                    onChange={(e) => setSelectedChapterForContent(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  >
                    {(selectedCourseObj?.chapters || []).map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        Chapter {ch.chapterNumber}: {ch.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Content Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lecture 2: Macronutrients and Absorption"
                    value={contentTitle}
                    onChange={(e) => setContentTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                      Content Type
                    </label>
                    <select
                      value={contentType}
                      onChange={(e) =>
                        setContentType(e.target.value as 'lecture' | 'notes' | 'dpp' | 'mock_test')
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none transition-colors"
                    >
                      <option value="lecture">🎥 Video Lecture</option>
                      <option value="notes">📄 Notes (PDF)</option>
                      <option value="dpp">📝 DPP Sheet</option>
                      <option value="mock_test">🧠 Test</option>
                    </select>
                  </div>

                  {contentType === 'lecture' && (
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                        Duration
                      </label>
                      <input
                        type="text"
                        placeholder="25:00"
                        value={contentDuration}
                        onChange={(e) => setContentDuration(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none transition-colors"
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsUploadContentOpen(false)}
                    className="px-4 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 active:scale-[0.98] text-white font-bold shadow-xs cursor-pointer transition-all"
                  >
                    Upload Content
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

