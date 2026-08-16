import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  GraduationCap,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Edit2,
  Trash2,
  Lock,
  Unlock,
  X,
  BookOpen,
  Users,
  Layers,
  Calendar,
  FileText,
  ChevronLeft,
  ChevronRight,
  Zap,
  Sparkles
} from 'lucide-react';
import { Enrollment, EnrollmentStatus } from '../../types/lms';

export const EnrollmentManagement: React.FC = () => {
  const {
    enrollments,
    students,
    courses,
    addEnrollment,
    updateEnrollment,
    deleteEnrollment,
    setEnrollmentStatus,
    showToast
  } = useLms();

  // Navigation tab view: 'all' | 'course-wise' | 'student-wise'
  const [activeTab, setActiveTab] = useState<'all' | 'course-wise' | 'student-wise'>('all');

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [studentFilter, setStudentFilter] = useState('All');
  const [classFilter, setClassFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Pagination for All Enrollments table
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingEnrollment, setEditingEnrollment] = useState<Enrollment | null>(null);
  const [enrollmentToDelete, setEnrollmentToDelete] = useState<Enrollment | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    studentId: students[0]?.id || '',
    courseId: courses[0]?.id || '',
    status: 'Active' as EnrollmentStatus,
    accessExpiry: '2026-12-31',
    notes: 'Manually enrolled by Admin'
  });

  // Open Edit Modal
  const handleOpenEdit = (enr: Enrollment) => {
    setEditingEnrollment(enr);
    setFormData({
      studentId: enr.studentId,
      courseId: enr.courseId,
      status: enr.status,
      accessExpiry: enr.accessExpiry || '2026-12-31',
      notes: enr.notes || ''
    });
  };

  // Handle Add Enrollment Submit
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentId || !formData.courseId) {
      showToast('Validation Error', 'Please select both Student and Course.', 'warning');
      return;
    }

    addEnrollment({
      studentId: formData.studentId,
      courseId: formData.courseId,
      status: formData.status,
      accessExpiry: formData.accessExpiry,
      notes: formData.notes
    });

    setIsAddModalOpen(false);
  };

  // Handle Edit Submit
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEnrollment) return;

    updateEnrollment(editingEnrollment.id, {
      status: formData.status,
      accessExpiry: formData.accessExpiry,
      notes: formData.notes
    });

    setEditingEnrollment(null);
  };

  // Status Badge Helper
  const renderStatusBadge = (status: EnrollmentStatus) => {
    switch (status) {
      case 'Active':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-200">
            🟢 Active
          </span>
        );
      case 'Suspended':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FFFBEB] text-amber-700 dark:bg-amber-950 dark:text-amber-400 border border-amber-200">
            🟡 Suspended
          </span>
        );
      case 'Expired':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200">
            ⚪ Expired
          </span>
        );
      case 'Cancelled':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400 border border-rose-200">
            🔴 Cancelled
          </span>
        );
      default:
        return null;
    }
  };

  // Filter Logic
  const filteredEnrollments = enrollments.filter((e) => {
    const student = students.find((s) => s.id === e.studentId);
    const course = courses.find((c) => c.id === e.courseId);

    const matchesSearch =
      (e.studentName || student?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.courseTitle || course?.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCourse = courseFilter === 'All' || e.courseId === courseFilter;
    const matchesStudent = studentFilter === 'All' || e.studentId === studentFilter;
    const matchesClass = classFilter === 'All' || (student?.classLevel || course?.classLevel) === classFilter;
    const matchesStatus = statusFilter === 'All' || e.status === statusFilter;

    return matchesSearch && matchesCourse && matchesStudent && matchesClass && matchesStatus;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredEnrollments.length / itemsPerPage) || 1;
  const paginatedEnrollments = filteredEnrollments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans">
      
      {/* Header & Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Zap className="w-6 h-6 text-purple-600" />
            <span>Enrollment Management</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal">
            Manage course subscriptions, grant/suspend access, set validity dates, and review enrollments.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({
              studentId: students[0]?.id || '',
              courseId: courses[0]?.id || '',
              status: 'Active',
              accessExpiry: '2026-12-31',
              notes: 'Manually enrolled by Admin'
            });
            setIsAddModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Manual Enrollment</span>
        </button>
      </div>

      {/* 3 View Tabs: All Enrollments, Course-wise, Student-wise */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-800 overflow-x-auto pb-1">
        {[
          { id: 'all', label: `All Enrollments (${enrollments.length})`, icon: GraduationCap },
          { id: 'course-wise', label: 'Course-wise View', icon: BookOpen },
          { id: 'student-wise', label: 'Student-wise View', icon: Users }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search & Multi-Filter Control Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search enrollment by student or course..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:border-purple-600 focus:outline-none"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto text-xs">
          
          {/* Course Filter */}
          <select
            value={courseFilter}
            onChange={(e) => { setCourseFilter(e.target.value); setCurrentPage(1); }}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold focus:outline-none"
          >
            <option value="All">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.code} - {c.title}</option>
            ))}
          </select>

          {/* Student Filter */}
          <select
            value={studentFilter}
            onChange={(e) => { setStudentFilter(e.target.value); setCurrentPage(1); }}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold focus:outline-none"
          >
            <option value="All">All Students</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          {/* Class Filter */}
          <select
            value={classFilter}
            onChange={(e) => { setClassFilter(e.target.value); setCurrentPage(1); }}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold focus:outline-none"
          >
            <option value="All">All Classes</option>
            <option value="Class 10">Class 10</option>
            <option value="Class 11">Class 11</option>
            <option value="Class 12">Class 12</option>
            <option value="CUET">CUET</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Active">🟢 Active</option>
            <option value="Suspended">🟡 Suspended</option>
            <option value="Expired">⚪ Expired</option>
            <option value="Cancelled">🔴 Cancelled</option>
          </select>

        </div>

      </div>

      {/* VIEW 1: ALL ENROLLMENTS TABLE */}
      {activeTab === 'all' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-400 font-extrabold uppercase text-[10px]">
                    <th className="p-4">Enrollment ID</th>
                    <th className="p-4">Student</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Enrollment Date</th>
                    <th className="p-4">Access Expiry</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedEnrollments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        No enrollments found for the selected criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedEnrollments.map((enr) => {
                      const studentObj = students.find((s) => s.id === enr.studentId);
                      const courseObj = courses.find((c) => c.id === enr.courseId);
                      return (
                        <tr key={enr.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                          <td className="p-4 font-mono font-bold text-slate-400 text-[11px]">
                            {enr.id}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={studentObj?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop'}
                                alt={enr.studentName}
                                className="w-8 h-8 rounded-full object-cover shrink-0"
                              />
                              <div>
                                <p className="font-extrabold text-slate-900 dark:text-white">
                                  {enr.studentName || studentObj?.name}
                                </p>
                                <p className="text-[10px] text-slate-400">{studentObj?.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <p className="font-extrabold text-slate-900 dark:text-white">
                              {enr.courseTitle || courseObj?.title}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono">{courseObj?.code}</p>
                          </td>
                          <td className="p-4 text-slate-600 dark:text-slate-300 font-medium">
                            {enr.enrollmentDate}
                          </td>
                          <td className="p-4 text-slate-600 dark:text-slate-300 font-medium">
                            {enr.accessExpiry || '2026-12-31'}
                          </td>
                          <td className="p-4">
                            {renderStatusBadge(enr.status)}
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleOpenEdit(enr)}
                                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                                title="Edit Enrollment"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => setEnrollmentStatus(enr.id, enr.status === 'Active' ? 'Suspended' : 'Active')}
                                className={`p-1.5 rounded-lg cursor-pointer ${
                                  enr.status === 'Active' ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'
                                }`}
                                title={enr.status === 'Active' ? 'Suspend Access' : 'Restore Access'}
                              >
                                {enr.status === 'Active' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                              </button>

                              <button
                                onClick={() => setEnrollmentToDelete(enr)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                title="Remove Enrollment"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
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

          {/* Pagination Controls */}
          <div className="flex items-center justify-between pt-2 text-xs">
            <span className="text-slate-500 font-medium">
              Showing {paginatedEnrollments.length} of {filteredEnrollments.length} enrollments
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 disabled:opacity-40 font-bold"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold text-slate-700 dark:text-slate-300">
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 disabled:opacity-40 font-bold"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: COURSE-WISE ENROLLMENT VIEW */}
      {activeTab === 'course-wise' && (
        <div className="space-y-6 text-xs">
          {courses.map((course) => {
            const courseEnrList = enrollments.filter((e) => e.courseId === course.id);
            return (
              <div key={course.id} className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <img src={course.thumbnail} alt={course.title} className="w-12 h-12 rounded-xl object-cover ring-1 ring-slate-200 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-blue-50 text-[#2563EB]">
                          {course.code}
                        </span>
                        <span className="text-slate-400 font-semibold">{course.classLevel || course.category}</span>
                      </div>
                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white mt-0.5">
                        {course.title}
                      </h3>
                    </div>
                  </div>

                  <span className="px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950 font-extrabold text-purple-700 dark:text-purple-300 text-xs shrink-0">
                    {courseEnrList.length} Total Enrolled Students
                  </span>
                </div>

                <div className="space-y-2">
                  {courseEnrList.length === 0 ? (
                    <p className="text-slate-400 py-3">No active enrollments for this course.</p>
                  ) : (
                    courseEnrList.map((enr) => {
                      const st = students.find((s) => s.id === enr.studentId);
                      return (
                        <div key={enr.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <img src={st?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop'} alt={enr.studentName} className="w-8 h-8 rounded-full object-cover" />
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">{enr.studentName || st?.name}</p>
                              <p className="text-[10px] text-slate-400">{st?.email} • Enrolled {enr.enrollmentDate}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {renderStatusBadge(enr.status)}
                            <button
                              onClick={() => setEnrollmentStatus(enr.id, enr.status === 'Active' ? 'Suspended' : 'Active')}
                              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 cursor-pointer"
                            >
                              {enr.status === 'Active' ? 'Suspend' : 'Restore'}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 3: STUDENT-WISE ENROLLMENT VIEW */}
      {activeTab === 'student-wise' && (
        <div className="space-y-6 text-xs">
          {students.map((st) => {
            const studentEnrList = enrollments.filter((e) => e.studentId === st.id);
            return (
              <div key={st.id} className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <img src={st.avatar} alt={st.name} className="w-12 h-12 rounded-full object-cover ring-2 ring-purple-600 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-purple-50 text-purple-700">
                          {st.id}
                        </span>
                        <span className="text-slate-400 font-semibold">{st.classLevel || 'Class 12'}</span>
                      </div>
                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white mt-0.5">
                        {st.name} ({st.email})
                      </h3>
                    </div>
                  </div>

                  <span className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950 font-extrabold text-[#2563EB] text-xs shrink-0">
                    {studentEnrList.length} Enrolled Courses
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {studentEnrList.length === 0 ? (
                    <p className="text-slate-400 py-3 col-span-2">No course subscriptions.</p>
                  ) : (
                    studentEnrList.map((enr) => (
                      <div key={enr.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{enr.courseTitle}</p>
                          <p className="text-[10px] text-slate-400">Enrolled: {enr.enrollmentDate} • Expiry: {enr.accessExpiry}</p>
                        </div>
                        {renderStatusBadge(enr.status)}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODALS */}
      {/* Modal 1: Add / Edit Enrollment */}
      {(isAddModalOpen || editingEnrollment) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-5 text-xs font-sans">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-600" />
                <span>{editingEnrollment ? 'Edit Course Enrollment' : 'Add Manual Student Enrollment'}</span>
              </h3>
              <button
                onClick={() => { setIsAddModalOpen(false); setEditingEnrollment(null); }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={editingEnrollment ? handleEditSubmit : handleAddSubmit} className="space-y-4">
              
              {!editingEnrollment ? (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Select Student <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.studentId}
                      onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                    >
                      {students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Select Target Course <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.courseId}
                      onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} - {c.title} (₹{c.price})
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              ) : (
                <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 space-y-1">
                  <p className="font-bold text-purple-900 dark:text-purple-200">{editingEnrollment.studentName}</p>
                  <p className="text-[11px] text-purple-700 dark:text-purple-300">{editingEnrollment.courseTitle}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Access Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as EnrollmentStatus })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="Active">🟢 Active</option>
                    <option value="Suspended">🟡 Suspended</option>
                    <option value="Expired">⚪ Expired</option>
                    <option value="Cancelled">🔴 Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Access Expiry Date
                  </label>
                  <input
                    type="date"
                    value={formData.accessExpiry}
                    onChange={(e) => setFormData({ ...formData, accessExpiry: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Admin Note
                </label>
                <textarea
                  rows={2}
                  placeholder="Notes about payment, special access duration, etc..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => { setIsAddModalOpen(false); setEditingEnrollment(null); }}
                  className="px-4 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold cursor-pointer"
                >
                  {editingEnrollment ? 'Save Changes' : 'Confirm Enrollment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Delete Enrollment */}
      {enrollmentToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full p-6 space-y-4 text-xs text-center font-sans">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Remove Enrollment?
              </h3>
              <p className="text-slate-500">
                Are you sure you want to remove course access for <strong className="text-slate-900 dark:text-white">{enrollmentToDelete.studentName}</strong> in <strong className="text-slate-900 dark:text-white">{enrollmentToDelete.courseTitle}</strong>?
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setEnrollmentToDelete(null)}
                className="px-4 py-2 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteEnrollment(enrollmentToDelete.id);
                  setEnrollmentToDelete(null);
                }}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                Remove Access
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
