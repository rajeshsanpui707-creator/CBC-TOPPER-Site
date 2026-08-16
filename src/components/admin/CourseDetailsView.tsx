import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  ArrowLeft,
  BookOpen,
  Users,
  FolderTree,
  DollarSign,
  Tag,
  Clock,
  Star,
  CheckCircle2,
  AlertTriangle,
  Edit2,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Layers,
  Search,
  UserPlus,
  X,
  Check,
  Lock,
  Unlock,
  CheckSquare,
  Square
} from 'lucide-react';
import { Course, CourseStatus, User } from '../../types/lms';
import { ContentManager } from './ContentManager';
import { AccessMatrixView } from './AccessMatrixView';
import { CourseFileExplorer } from './CourseFileExplorer';

export const CourseDetailsView: React.FC = () => {
  const {
    courses,
    selectedCourseId,
    setSelectedCourseId,
    setActiveView,
    updateCourse,
    deleteCourse,
    duplicateCourse,
    students,
    enrollments,
    addEnrollment,
    deleteEnrollment,
    setEnrollmentStatus,
    bulkCourseAccess,
    showToast
  } = useLms();

  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'content' | 'access' | 'settings'>('overview');
  const [studentSearch, setStudentSearch] = useState('');
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [selectedStudentToEnroll, setSelectedStudentToEnroll] = useState(students[0]?.id || '');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);

  const course = courses.find((c) => c.id === selectedCourseId) || courses[0];

  if (!course) {
    return (
      <div className="p-8 text-center space-y-4 font-sans">
        <h2 className="text-xl font-bold">No Course Selected</h2>
        <button
          onClick={() => setActiveView('admin-courses')}
          className="px-4 py-2 bg-[#2563EB] text-white rounded-xl font-bold text-xs"
        >
          Back to Courses
        </button>
      </div>
    );
  }

  // Course Enrollments & Students
  const courseEnrollments = enrollments.filter((e) => e.courseId === course.id);
  const enrolledStudentIds = courseEnrollments.map((e) => e.studentId);
  const enrolledStudents = students.filter((s) => enrolledStudentIds.includes(s.id));
  
  const filteredEnrolledStudents = enrolledStudents.filter((s) =>
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.email.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.id.toLowerCase().includes(studentSearch.toLowerCase())
  );

  // Status Color Mapping
  const getStatusBadge = (status?: CourseStatus | string) => {
    const st = status || (course.visibility === 'public' ? 'Published' : 'Draft');
    switch (st) {
      case 'Published':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300';
      case 'Draft':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300';
      case 'Hidden':
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300';
      case 'Archived':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300';
      default:
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-300';
    }
  };

  const handleStatusChange = (newStatus: CourseStatus) => {
    const newVis = newStatus === 'Published' ? 'public' : 'draft';
    updateCourse(course.id, { status: newStatus, visibility: newVis });
    showToast('Status Updated', `${course.title} set to ${newStatus}`, 'success');
  };

  // Add Student to Course Handler
  const handleAddStudentToCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentToEnroll) return;
    addEnrollment({
      studentId: selectedStudentToEnroll,
      courseId: course.id,
      status: 'Active',
      accessExpiry: '2026-12-31',
      notes: 'Added from Course Details Students tab'
    });
    setIsEnrollModalOpen(false);
  };

  // Multi-Select Handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedStudentIds(filteredEnrolledStudents.map((s) => s.id));
    } else {
      setSelectedStudentIds([]);
    }
  };

  const handleToggleSelectStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  // Bulk Actions
  const handleBulkAction = (action: 'grant' | 'remove' | 'suspend' | 'restore') => {
    if (selectedStudentIds.length === 0) return;
    bulkCourseAccess(course.id, selectedStudentIds, action);
    setSelectedStudentIds([]);
  };

  const totalContentCount = (course.chapters || []).reduce(
    (acc, ch) => acc + (ch.items || []).length,
    0
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans">
      
      {/* Top Header Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveView('admin-courses')}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            title="Back to Course Management"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-[#2563EB]">
                {course.code || course.id}
              </span>
              <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${getStatusBadge(course.status)}`}>
                {course.status || (course.visibility === 'public' ? 'Published' : 'Draft')}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              {course.title}
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => duplicateCourse(course.id)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-4 h-4 text-indigo-500" />
            <span>Duplicate</span>
          </button>

          <select
            value={course.status || (course.visibility === 'public' ? 'Published' : 'Draft')}
            onChange={(e) => handleStatusChange(e.target.value as CourseStatus)}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
          >
            <option value="Published">🟢 Published</option>
            <option value="Draft">🟡 Draft</option>
            <option value="Hidden">⚪ Hidden</option>
            <option value="Archived">🔴 Archived</option>
          </select>
        </div>
      </div>

      {/* Course Banner & Quick Overview Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="relative h-48 sm:h-64 w-full bg-slate-800 overflow-hidden">
          <img
            src={course.banner || course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
          
          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-blue-300 font-semibold">
                <span>{course.classLevel || course.category}</span>
                <span>•</span>
                <span>{course.subject || 'Core Subject'}</span>
                <span>•</span>
                <span>{course.duration || '6 Months'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                {course.title}
              </h2>
            </div>

            <div className="flex items-center gap-4 shrink-0 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/20">
              <div>
                <span className="text-[10px] text-slate-300 block uppercase font-extrabold">Course Price</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-extrabold text-white">₹{course.price}</span>
                  {course.originalPrice && (
                    <span className="text-xs line-through text-slate-400">₹{course.originalPrice}</span>
                  )}
                </div>
              </div>
              {course.discount && (
                <span className="px-2 py-1 rounded-md bg-emerald-500 text-white font-extrabold text-xs">
                  {course.discount}% OFF
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 4 Overview Mini Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-slate-100 dark:divide-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-xs">
          <div className="p-4 space-y-1">
            <span className="text-slate-400 font-semibold flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#2563EB]" /> Enrolled Students
            </span>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">
              {enrolledStudents.length} Students
            </p>
          </div>

          <div className="p-4 space-y-1">
            <span className="text-slate-400 font-semibold flex items-center gap-1.5">
              <FolderTree className="w-3.5 h-3.5 text-amber-500" /> Total Curriculum
            </span>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">
              {(course.chapters || []).length} Chapters ({totalContentCount} Items)
            </p>
          </div>

          <div className="p-4 space-y-1">
            <span className="text-slate-400 font-semibold flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> Rating
            </span>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">
              {course.rating || 4.9} / 5.0
            </p>
          </div>

          <div className="p-4 space-y-1">
            <span className="text-slate-400 font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Instructor
            </span>
            <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
              {course.instructor?.name || 'Dr. Rajesh Sharma'}
            </p>
          </div>
        </div>
      </div>

      {/* 5 Navigation Tabs (PART 1 Requirement 3 + PART 2 Enhancements) */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-800 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'overview', label: 'Overview', icon: BookOpen },
          { id: 'students', label: `Students (${enrolledStudents.length})`, icon: Users },
          { id: 'content', label: `Content Tree (${totalContentCount})`, icon: FolderTree },
          { id: 'access', label: 'Access Control', icon: ShieldCheck },
          { id: 'settings', label: 'Course Settings', icon: Tag }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Views */}
      <div className="space-y-6">

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
            
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Course Summary & Description
                </h3>
                <p className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                  {course.shortDescription}
                </p>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                  {course.fullDescription}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Key Learning Features</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(course.features || [
                    '30+ HD Video Lectures',
                    'Handwritten PDF Formula Mindmaps',
                    'Daily Practice Problem (DPP) Sheets',
                    '24/7 Doubt Resolution Support',
                    'Chapter-wise Practice Tests'
                  ]).map((feat, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700 flex items-center gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span className="font-bold text-slate-800 dark:text-slate-200">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-500" />
                  <span>WhatsApp Purchase Message Routing</span>
                </h3>
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200 font-mono text-[11px]">
                  {course.whatsappMessage || `Hello CBC TOPPER Team, I want to enroll in ${course.title}`}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
                <span className="text-[10px] font-extrabold uppercase text-slate-400">Assigned Master Teacher</span>
                <div className="flex items-center gap-3">
                  <img
                    src={course.instructor?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop'}
                    alt={course.instructor?.name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-[#2563EB]"
                  />
                  <div>
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                      {course.instructor?.name || 'Dr. Rajesh Sharma'}
                    </h4>
                    <p className="text-slate-400 font-medium text-[11px]">
                      {course.instructor?.role || 'Senior Subject Expert'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Syllabus Chapters ({(course.chapters || []).length})
                </h3>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {(course.chapters || []).map((ch) => (
                    <div
                      key={ch.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          Ch {ch.chapterNumber}: {ch.title}
                        </p>
                        <p className="text-[10px] text-slate-400">{(ch.items || []).length} lectures & notes</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: ENROLLED STUDENTS (PART 2 REQUIREMENT 3 - FULLY FUNCTIONAL WITH BULK ACTIONS) */}
        {activeTab === 'students' && (
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
            
            {/* Top Bar: Title & Search + Add Student to Course */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#2563EB]" />
                  <span>Enrolled Students ({enrolledStudents.length})</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Manage student roster, grant or suspend access, and run bulk operations.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search enrolled student..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <button
                  onClick={() => setIsEnrollModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add Student</span>
                </button>
              </div>
            </div>

            {/* Bulk Action Bar (Visible when 1 or more students selected) */}
            {selectedStudentIds.length > 0 && (
              <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-900 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="font-bold text-purple-900 dark:text-purple-200 flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-purple-600" />
                  <span>{selectedStudentIds.length} Student(s) Selected</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleBulkAction('grant')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 cursor-pointer"
                  >
                    Grant Course Access
                  </button>

                  <button
                    onClick={() => handleBulkAction('suspend')}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold hover:bg-amber-700 cursor-pointer"
                  >
                    Suspend Access
                  </button>

                  <button
                    onClick={() => handleBulkAction('restore')}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 cursor-pointer"
                  >
                    Restore Access
                  </button>

                  <button
                    onClick={() => handleBulkAction('remove')}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700 cursor-pointer"
                  >
                    Remove Access
                  </button>
                </div>
              </div>
            )}

            {/* Table of Enrolled Students */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold uppercase text-[10px]">
                    <th className="p-3 w-10">
                      <input
                        type="checkbox"
                        checked={
                          filteredEnrolledStudents.length > 0 &&
                          selectedStudentIds.length === filteredEnrolledStudents.length
                        }
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                      />
                    </th>
                    <th className="p-3">Student</th>
                    <th className="p-3">Email & Phone</th>
                    <th className="p-3">Enrollment Date</th>
                    <th className="p-3">Access Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredEnrolledStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No enrolled students found for this course. Click "+ Add Student" to grant course access.
                      </td>
                    </tr>
                  ) : (
                    filteredEnrolledStudents.map((st) => {
                      const enr = courseEnrollments.find((e) => e.studentId === st.id);
                      const isSelected = selectedStudentIds.includes(st.id);
                      const status = enr?.status || 'Active';

                      return (
                        <tr
                          key={st.id}
                          className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                            isSelected ? 'bg-purple-50/40 dark:bg-purple-950/20' : ''
                          }`}
                        >
                          <td className="p-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleSelectStudent(st.id)}
                              className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                            />
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-2.5">
                              <img src={st.avatar} alt={st.name} className="w-8 h-8 rounded-full object-cover shrink-0" />
                              <div>
                                <p className="font-extrabold text-slate-900 dark:text-white">{st.name}</p>
                                <p className="text-[10px] text-slate-400 font-mono">{st.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <p className="font-semibold text-slate-800 dark:text-slate-200">{st.email}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{st.mobile}</p>
                          </td>
                          <td className="p-3 text-slate-600 dark:text-slate-300 font-medium">
                            {enr?.enrollmentDate || st.joinDate}
                          </td>
                          <td className="p-3">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                              status === 'Active'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400 border border-amber-200'
                            }`}>
                              {status === 'Active' ? '🟢 Active' : '🟡 Suspended'}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              {enr && (
                                <button
                                  onClick={() => setEnrollmentStatus(enr.id, status === 'Active' ? 'Suspended' : 'Active')}
                                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] cursor-pointer ${
                                    status === 'Active'
                                      ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  }`}
                                >
                                  {status === 'Active' ? 'Suspend' : 'Restore'}
                                </button>
                              )}

                              {enr && (
                                <button
                                  onClick={() => deleteEnrollment(enr.id)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Remove Course Access"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: UNIFIED COURSE FILE EXPLORER */}
        {activeTab === 'content' && (
          <div className="space-y-4">
            <CourseFileExplorer courseId={course.id} />
          </div>
        )}

        {/* TAB 4: ACCESS CONTROL & GRANULAR MATRIX */}
        {activeTab === 'access' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-5 text-xs">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Course Security & Session Policies
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#2563EB]" />
                    Single Device Lock Enforcement
                  </span>
                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    Students enrolled in this course are restricted to 1 active session. Logging in from a second device terminates old sessions.
                  </p>
                  <span className="inline-block font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded text-[10px]">
                    Enforced
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-500" />
                    Course Access Duration
                  </span>
                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    Standard course validity is {course.duration || '6 Months'} from date of student enrollment.
                  </p>
                  <span className="inline-block font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded text-[10px]">
                    {course.duration || '6 Months'}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Access Matrix */}
            <AccessMatrixView />
          </div>
        )}

        {/* TAB 5: COURSE SETTINGS */}
        {activeTab === 'settings' && (
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-6 text-xs">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
              Course Management Settings
            </h3>

            <div className="space-y-4 max-w-lg">
              <div>
                <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                  Update Course Status
                </label>
                <select
                  value={course.status || (course.visibility === 'public' ? 'Published' : 'Draft')}
                  onChange={(e) => handleStatusChange(e.target.value as CourseStatus)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                >
                  <option value="Published">🟢 Published</option>
                  <option value="Draft">🟡 Draft</option>
                  <option value="Hidden">⚪ Hidden</option>
                  <option value="Archived">🔴 Archived</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                <button
                  onClick={() => duplicateCourse(course.id)}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                >
                  Duplicate Course
                </button>

                <button
                  onClick={() => {
                    deleteCourse(course.id);
                    setActiveView('admin-courses');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                >
                  Delete Course
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Add Student to Course Modal */}
      {isEnrollModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 font-sans text-xs">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#2563EB]" />
                <span>Add Student to Course</span>
              </h3>
              <button onClick={() => setIsEnrollModalOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStudentToCourseSubmit} className="space-y-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Select Student Account
                </label>
                <select
                  value={selectedStudentToEnroll}
                  onChange={(e) => setSelectedStudentToEnroll(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                >
                  {students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.email}) - {st.classLevel || 'Class 12'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 space-y-1">
                <p className="font-bold text-[#2563EB]">Course Access Grant</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  This will grant selected student instant access to <strong className="text-slate-900 dark:text-white">{course.title}</strong> content, video lectures, and practice tests.
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEnrollModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold cursor-pointer"
                >
                  Grant Course Access
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
