import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  Users,
  Search,
  UserPlus,
  Edit2,
  Trash2,
  Lock,
  Unlock,
  Eye,
  X,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Mail,
  Phone,
  GraduationCap,
  Sparkles,
  BookOpen,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  FileText,
  Smartphone
} from 'lucide-react';
import { User, Enrollment } from '../../types/lms';

export const StudentManagement: React.FC = () => {
  const {
    students,
    addStudent,
    updateStudent,
    deleteStudent,
    toggleBlockStudent,
    courses,
    enrollments,
    setEnrollmentStatus,
    deleteEnrollment,
    activityLogs,
    showToast
  } = useLms();

  // View switch: 'list' or 'details'
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'status' | 'courses'>('name');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<User | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<User | null>(null);

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    email: '',
    password: '',
    googleEmail: '',
    mobile: '',
    classLevel: 'Class 12',
    status: 'active' as 'active' | 'blocked' | 'pending',
    notes: '',
    initialCourseId: ''
  });

  // Open Edit Modal
  const handleOpenEdit = (st: User) => {
    setEditingStudent(st);
    setFormData({
      id: st.id,
      name: st.name,
      email: st.email,
      password: st.password || '',
      googleEmail: st.googleEmail || '',
      mobile: st.mobile || '',
      classLevel: st.classLevel || 'Class 12',
      status: st.status || 'active',
      notes: st.notes || '',
      initialCourseId: st.enrolledCourseIds?.[0] || ''
    });
  };

  // Submit Add Student
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      showToast('Validation Error', 'Full Name and Primary Email are required.', 'warning');
      return;
    }

    addStudent({
      name: formData.name,
      email: formData.email,
      password: formData.password || 'Raja@321',
      googleEmail: formData.googleEmail,
      mobile: formData.mobile || '+91 98765 43210',
      classLevel: formData.classLevel,
      notes: formData.notes,
      role: 'student',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
      enrolledCourseIds: formData.initialCourseId ? [formData.initialCourseId] : [],
      device: 'Registered by Admin'
    });

    setIsAddModalOpen(false);
  };

  // Submit Edit Student
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    if (!formData.name || !formData.email) {
      showToast('Validation Error', 'Full Name and Email are required.', 'warning');
      return;
    }

    updateStudent(editingStudent.id, {
      name: formData.name,
      email: formData.email,
      password: formData.password || editingStudent.password || 'Raja@321',
      googleEmail: formData.googleEmail,
      mobile: formData.mobile,
      classLevel: formData.classLevel,
      status: formData.status,
      notes: formData.notes
    });

    if (selectedStudent && selectedStudent.id === editingStudent.id) {
      setSelectedStudent({
        ...selectedStudent,
        name: formData.name,
        email: formData.email,
        googleEmail: formData.googleEmail,
        mobile: formData.mobile,
        classLevel: formData.classLevel,
        status: formData.status,
        notes: formData.notes
      });
    }

    setEditingStudent(null);
  };

  // Status Badge Render Helper
  const renderStatusBadge = (status: string) => {
    const s = (status || 'active').toLowerCase();
    if (s === 'active') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-200">
          🟢 Active
        </span>
      );
    }
    if (s === 'blocked') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400 border border-rose-200">
          🔴 Blocked
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400 border border-amber-200">
        🟡 Pending
      </span>
    );
  };

  // Filter Logic
  const filteredStudents = students.filter((st) => {
    const matchesSearch =
      st.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      st.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      st.mobile.includes(searchTerm) ||
      st.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesClass = classFilter === 'All' || (st.classLevel || 'Class 12') === classFilter;

    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && st.status === 'active') ||
      (statusFilter === 'Blocked' && st.status === 'blocked') ||
      (statusFilter === 'Pending' && st.status === 'pending');

    return matchesSearch && matchesClass && matchesStatus;
  });

  // Sort Logic
  const sortedStudents = [...filteredStudents].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'date') return new Date(b.joinDate || '').getTime() - new Date(a.joinDate || '').getTime();
    if (sortBy === 'status') return a.status.localeCompare(b.status);
    if (sortBy === 'courses') return (b.enrolledCourseIds || []).length - (a.enrolledCourseIds || []).length;
    return 0;
  });

  // Pagination Logic
  const totalPages = Math.ceil(sortedStudents.length / itemsPerPage) || 1;
  const paginatedStudents = sortedStudents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // If a student details view is selected
  if (selectedStudent) {
    const studentEnrollments = enrollments.filter((e) => e.studentId === selectedStudent.id);
    const studentLogs = activityLogs.filter((l) => l.userId === selectedStudent.id || l.userEmail === selectedStudent.email);

    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans">
        
        {/* Back Button & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedStudent(null)}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-[#2563EB]">
                  {selectedStudent.id}
                </span>
                {renderStatusBadge(selectedStudent.status)}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
                {selectedStudent.name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => handleOpenEdit(selectedStudent)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Edit2 className="w-4 h-4 text-indigo-500" />
              <span>Edit Student</span>
            </button>

            <button
              onClick={() => toggleBlockStudent(selectedStudent.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                selectedStudent.status === 'blocked'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-rose-600 hover:bg-rose-700 text-white'
              }`}
            >
              {selectedStudent.status === 'blocked' ? (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>Unblock Student</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Block Student</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Student Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
          
          {/* Left Column: Student Bio & Info Card */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
              <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <img
                  src={selectedStudent.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop'}
                  alt={selectedStudent.name}
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-[#2563EB]"
                />
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    {selectedStudent.name}
                  </h3>
                  <p className="text-slate-400 font-semibold">{selectedStudent.classLevel || 'Class 12'}</p>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">ID: {selectedStudent.id}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
                  <Mail className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Primary Email</span>
                    <span className="font-bold truncate block">{selectedStudent.email}</span>
                  </div>
                </div>

                {selectedStudent.googleEmail && (
                  <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Google Account Email</span>
                      <span className="font-bold truncate block">{selectedStudent.googleEmail}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
                  <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Phone / WhatsApp</span>
                    <span className="font-bold font-mono">{selectedStudent.mobile}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
                  <Clock className="w-4 h-4 text-indigo-500 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Registration Date</span>
                    <span className="font-bold">{selectedStudent.joinDate}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
                  <Smartphone className="w-4 h-4 text-purple-500 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Last Device Session</span>
                    <span className="font-medium text-slate-600 dark:text-slate-400">{selectedStudent.device || 'Web Session'}</span>
                  </div>
                </div>
              </div>

              {selectedStudent.notes && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-blue-500" /> Administrative Notes
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-sans text-[11px]">
                    {selectedStudent.notes}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Enrolled Courses & Activity */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Enrolled Courses Section */}
            <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#2563EB]" />
                    <span>Enrolled Courses ({studentEnrollments.length})</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Courses and access entitlements for this student.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {studentEnrollments.length === 0 ? (
                  <p className="text-slate-400 text-center py-6">No course enrollments found for this student.</p>
                ) : (
                  studentEnrollments.map((enr) => (
                    <div
                      key={enr.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-[#2563EB]">
                          {enr.courseId}
                        </span>
                        <h4 className="font-extrabold text-slate-900 dark:text-white text-xs mt-1">
                          {enr.courseTitle}
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Enrolled on {enr.enrollmentDate} • Expiry: {enr.accessExpiry || 'N/A'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          enr.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                        }`}>
                          {enr.status}
                        </span>

                        <button
                          onClick={() => setEnrollmentStatus(enr.id, enr.status === 'Active' ? 'Suspended' : 'Active')}
                          className="px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 cursor-pointer"
                        >
                          {enr.status === 'Active' ? 'Suspend' : 'Restore'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Recent Activity Log for Student */}
            <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-500" />
                <span>Student Audit & Activity Logs</span>
              </h3>

              <div className="space-y-2.5">
                {studentLogs.length === 0 ? (
                  <p className="text-slate-400 text-center py-4">No recent activity recorded.</p>
                ) : (
                  studentLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{log.action}</p>
                        <p className="text-[11px] text-slate-400">{log.details}</p>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-2">
                        {log.timestamp}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans">
      
      {/* Header & Title + Add Student Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Student Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal">
            Manage student registrations, statuses, device locks, and course access.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({
              id: `STU-${1000 + students.length + 1}`,
              name: '',
              email: '',
              googleEmail: '',
              mobile: '',
              classLevel: 'Class 12',
              status: 'active',
              notes: '',
              initialCourseId: courses[0]?.id || ''
            });
            setIsAddModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Add Student</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, email, phone or ID..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:border-[#2563EB] focus:outline-none"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto text-xs">
          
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

          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Active">🟢 Active</option>
            <option value="Blocked">🔴 Blocked</option>
            <option value="Pending">🟡 Pending</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold focus:outline-none"
          >
            <option value="name">Sort: Full Name (A-Z)</option>
            <option value="date">Sort: Registration Date</option>
            <option value="status">Sort: Status</option>
            <option value="courses">Sort: Enrolled Courses</option>
          </select>

        </div>

      </div>

      {/* Student Roster Table */}
      <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-400 font-extrabold uppercase text-[10px]">
                <th className="p-4">Student ID</th>
                <th className="p-4">Full Name</th>
                <th className="p-4">Email & Phone</th>
                <th className="p-4">Class</th>
                <th className="p-4">Enrolled Courses</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No students match your query.
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-mono font-bold text-[#2563EB]">
                      {st.id}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img src={st.avatar} alt={st.name} className="w-9 h-9 rounded-full object-cover ring-1 ring-slate-200 shrink-0" />
                        <div>
                          <p className="font-extrabold text-slate-900 dark:text-white">{st.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">Joined {st.joinDate}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{st.email}</p>
                      <p className="text-[11px] font-mono text-slate-400">{st.mobile}</p>
                    </td>
                    <td className="p-4 font-bold text-slate-700 dark:text-slate-300">
                      {st.classLevel || 'Class 12'}
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950 font-bold text-[#2563EB] text-[11px]">
                        {(st.enrolledCourseIds || []).length} Course(s)
                      </span>
                    </td>
                    <td className="p-4">
                      {renderStatusBadge(st.status)}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setSelectedStudent(st)}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-[#2563EB] font-bold text-[11px] hover:bg-blue-100 cursor-pointer"
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => handleOpenEdit(st)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                          title="Edit Student"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => toggleBlockStudent(st.id)}
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            st.status === 'blocked'
                              ? 'text-emerald-600 hover:bg-emerald-50'
                              : 'text-rose-600 hover:bg-rose-50'
                          }`}
                          title={st.status === 'blocked' ? 'Unblock Student' : 'Block Student'}
                        >
                          {st.status === 'blocked' ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => setStudentToDelete(st)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Delete Student"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between pt-2 text-xs">
        <span className="text-slate-500 font-medium">
          Showing {paginatedStudents.length} of {filteredStudents.length} students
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

      {/* Modals */}
      {/* Modal 1: Add / Edit Student */}
      {(isAddModalOpen || editingStudent) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-5 text-xs font-sans">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#2563EB]" />
                <span>{editingStudent ? 'Edit Student Details' : 'Add New Student'}</span>
              </h3>
              <button
                onClick={() => { setIsAddModalOpen(false); setEditingStudent(null); }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={editingStudent ? handleEditSubmit : handleAddSubmit} className="space-y-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rajesh Kumar"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Primary Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. rajesh@cbctopper.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Account Password (Google Sheets Synced)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Raja@321 (Default if left empty)"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Google Account Email (Optional)
                </label>
                <input
                  type="email"
                  placeholder="e.g. rajesh.gmail@gmail.com"
                  value={formData.googleEmail}
                  onChange={(e) => setFormData({ ...formData, googleEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. +91 98765 43210"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Class Level
                  </label>
                  <select
                    value={formData.classLevel}
                    onChange={(e) => setFormData({ ...formData, classLevel: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="Class 10">Class 10</option>
                    <option value="Class 11">Class 11</option>
                    <option value="Class 12">Class 12</option>
                    <option value="CUET">CUET</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="active">🟢 Active</option>
                    <option value="blocked">🔴 Blocked</option>
                    <option value="pending">🟡 Pending</option>
                  </select>
                </div>

                {!editingStudent && (
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Initial Course
                    </label>
                    <select
                      value={formData.initialCourseId}
                      onChange={(e) => setFormData({ ...formData, initialCourseId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} - {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Administrative Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Notes about student performance, fees, special requests..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setIsAddModalOpen(false); setEditingStudent(null); }}
                  className="px-4 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold cursor-pointer"
                >
                  {editingStudent ? 'Save Student' : 'Create Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Delete Student */}
      {studentToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full p-6 space-y-4 text-xs text-center font-sans">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Delete Student Account?
              </h3>
              <p className="text-slate-500">
                Are you sure you want to permanently remove <strong className="text-slate-900 dark:text-white">{studentToDelete.name}</strong>?
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setStudentToDelete(null)}
                className="px-4 py-2 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteStudent(studentToDelete.id);
                  setStudentToDelete(null);
                }}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
