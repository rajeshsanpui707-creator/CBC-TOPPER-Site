import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  BookOpen,
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  LayoutGrid,
  List,
  Filter,
  X,
  CheckCircle2,
  Clock,
  Sparkles,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Tag,
  DollarSign,
  MessageSquare
} from 'lucide-react';
import { Course, CourseStatus } from '../../types/lms';

export const CourseManagement: React.FC = () => {
  const {
    courses,
    addCourse,
    updateCourse,
    deleteCourse,
    duplicateCourse,
    reorderCourses,
    setSelectedCourseId,
    setActiveView,
    showToast
  } = useLms();

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'order' | 'title' | 'priceAsc' | 'priceDesc' | 'enrolled'>('order');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Modals state
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  // Form State for Add / Edit Course
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    classLevel: 'Class 12',
    subject: 'Physics',
    instructorName: 'Dr. Rajesh Sharma',
    instructorRole: 'Senior Subject Expert',
    shortDescription: '',
    fullDescription: '',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop',
    banner: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop',
    price: '2999',
    originalPrice: '4999',
    discount: '40',
    duration: '6 Months',
    status: 'Published' as CourseStatus,
    features: '30+ HD Video Lectures\nFormula PDF Notes\nDPP Worksheets\nChapter-wise Mock Tests',
    whatsappMessage: '',
    displayOrder: 1
  });

  // Preset Thumbnails for quick selection
  const presetThumbnails = [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=800&auto=format&fit=crop'
  ];

  // Open Edit Modal & Populate Form
  const handleOpenEditModal = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      code: course.code,
      title: course.title,
      classLevel: course.classLevel || course.category || 'Class 12',
      subject: course.subject || 'Physics',
      instructorName: course.instructor?.name || 'Dr. Rajesh Sharma',
      instructorRole: course.instructor?.role || 'Senior Subject Expert',
      shortDescription: course.shortDescription,
      fullDescription: course.fullDescription,
      thumbnail: course.thumbnail,
      banner: course.banner || course.thumbnail,
      price: String(course.price),
      originalPrice: String(course.originalPrice || Number(course.price) * 1.5),
      discount: String(course.discount || 30),
      duration: course.duration || '6 Months',
      status: course.status || (course.visibility === 'public' ? 'Published' : 'Draft'),
      features: (course.features || []).join('\n'),
      whatsappMessage: course.whatsappMessage || '',
      displayOrder: course.displayOrder || 1
    });
  };

  // Submit Add Course
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.code) {
      showToast('Validation Error', 'Course Name and Course ID/Code are required.', 'warning');
      return;
    }

    const featureList = formData.features.split('\n').filter((f) => f.trim().length > 0);

    addCourse({
      code: formData.code.toUpperCase(),
      title: formData.title,
      courseName: formData.title,
      category: formData.classLevel,
      level: `${formData.classLevel} & Entrance`,
      classLevel: formData.classLevel,
      subject: formData.subject,
      shortDescription: formData.shortDescription || 'Comprehensive curriculum with video lectures and practice tests.',
      fullDescription: formData.fullDescription || 'Complete course modules designed by expert faculty.',
      thumbnail: formData.thumbnail,
      banner: formData.banner,
      price: Number(formData.price) || 2999,
      originalPrice: Number(formData.originalPrice) || 4999,
      discount: Number(formData.discount) || 40,
      duration: formData.duration,
      status: formData.status,
      visibility: formData.status === 'Published' ? 'public' : 'draft',
      features: featureList,
      whatsappMessage: formData.whatsappMessage || `Hello CBC TOPPER, I want to enroll in ${formData.title}`,
      displayOrder: Number(formData.displayOrder) || courses.length + 1,
      totalChapters: 4,
      totalLectures: 12,
      instructor: {
        name: formData.instructorName,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
        role: formData.instructorRole
      },
      tags: [formData.classLevel, formData.subject, 'CBC TOPPER']
    });

    setIsAddCourseOpen(false);
  };

  // Submit Edit Course
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;

    if (!formData.title || !formData.code) {
      showToast('Validation Error', 'Course Name and Course ID/Code are required.', 'warning');
      return;
    }

    const featureList = formData.features.split('\n').filter((f) => f.trim().length > 0);

    updateCourse(editingCourse.id, {
      code: formData.code.toUpperCase(),
      title: formData.title,
      courseName: formData.title,
      category: formData.classLevel,
      classLevel: formData.classLevel,
      subject: formData.subject,
      shortDescription: formData.shortDescription,
      fullDescription: formData.fullDescription,
      thumbnail: formData.thumbnail,
      banner: formData.banner,
      price: Number(formData.price) || 0,
      originalPrice: Number(formData.originalPrice) || 0,
      discount: Number(formData.discount) || 0,
      duration: formData.duration,
      status: formData.status,
      visibility: formData.status === 'Published' ? 'public' : 'draft',
      features: featureList,
      whatsappMessage: formData.whatsappMessage,
      displayOrder: Number(formData.displayOrder) || 1,
      instructor: {
        name: formData.instructorName,
        avatar: editingCourse.instructor?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
        role: formData.instructorRole
      }
    });

    setEditingCourse(null);
  };

  // Quick Status Toggle Handler
  const handleQuickStatusToggle = (course: Course) => {
    const nextStatus: CourseStatus =
      course.status === 'Published' || course.visibility === 'public' ? 'Hidden' : 'Published';
    updateCourse(course.id, {
      status: nextStatus,
      visibility: nextStatus === 'Published' ? 'public' : 'draft'
    });
    showToast('Status Updated', `${course.title} is now ${nextStatus}`, 'success');
  };

  // Status Badge Helper
  const renderStatusBadge = (status?: CourseStatus | string, visibility?: string) => {
    const st = status || (visibility === 'public' ? 'Published' : 'Draft');
    switch (st) {
      case 'Published':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-200">🟢 Published</span>;
      case 'Draft':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400 border border-amber-200">🟡 Draft</span>;
      case 'Hidden':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200">⚪ Hidden</span>;
      case 'Archived':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400 border border-rose-200">🔴 Archived</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400 border border-blue-200">Published</span>;
    }
  };

  // Filter & Sort Logic
  const filteredCourses = courses.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.category || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesClass = classFilter === 'All' || (c.classLevel || c.category) === classFilter;
    const matchesSubject = subjectFilter === 'All' || (c.subject || 'Physics') === subjectFilter;
    
    const currStatus = c.status || (c.visibility === 'public' ? 'Published' : 'Draft');
    const matchesStatus = statusFilter === 'All' || currStatus === statusFilter;

    return matchesSearch && matchesClass && matchesSubject && matchesStatus;
  });

  // Sort Courses
  const sortedCourses = [...filteredCourses].sort((a, b) => {
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    if (sortBy === 'priceAsc') return a.price - b.price;
    if (sortBy === 'priceDesc') return b.price - a.price;
    if (sortBy === 'enrolled') return (b.enrolledCount || 0) - (a.enrolledCount || 0);
    return (a.displayOrder || 0) - (b.displayOrder || 0);
  });

  // Pagination Logic
  const totalPages = Math.ceil(sortedCourses.length / itemsPerPage) || 1;
  const paginatedCourses = sortedCourses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans">
      
      {/* Header & Title + Add Course Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Course Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal">
            Create, modify, structure, and reorder all LMS course offerings.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({
              code: `PHY-${1000 + courses.length + 1}`,
              title: '',
              classLevel: 'Class 12',
              subject: 'Physics',
              instructorName: 'Dr. Rajesh Sharma',
              instructorRole: 'Senior Subject Expert',
              shortDescription: '',
              fullDescription: '',
              thumbnail: presetThumbnails[0],
              banner: presetThumbnails[0],
              price: '2999',
              originalPrice: '4999',
              discount: '40',
              duration: '6 Months',
              status: 'Published',
              features: '30+ HD Video Lectures\nFormula PDF Notes\nDPP Worksheets\nChapter-wise Mock Tests',
              whatsappMessage: '',
              displayOrder: courses.length + 1
            });
            setIsAddCourseOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add New Course</span>
        </button>
      </div>

      {/* Filter, Search & View Controls Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 space-y-4">
        
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
          
          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search course by title, code or level..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:border-[#2563EB] focus:outline-none"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filters: Class, Subject, Status & Sort */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto text-xs">
            
            {/* Filter by Class */}
            <select
              value={classFilter}
              onChange={(e) => { setClassFilter(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold focus:outline-none"
            >
              <option value="All">All Classes</option>
              <option value="Class 10">Class 10</option>
              <option value="Class 11">Class 11</option>
              <option value="Class 12">Class 12</option>
              <option value="CUET">CUET / Entrance</option>
            </select>

            {/* Filter by Subject */}
            <select
              value={subjectFilter}
              onChange={(e) => { setSubjectFilter(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold focus:outline-none"
            >
              <option value="All">All Subjects</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Biology">Biology</option>
              <option value="English">English</option>
            </select>

            {/* Filter by Status */}
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Published">🟢 Published</option>
              <option value="Draft">🟡 Draft</option>
              <option value="Hidden">⚪ Hidden</option>
              <option value="Archived">🔴 Archived</option>
            </select>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold focus:outline-none"
            >
              <option value="order">Sort: Display Order</option>
              <option value="title">Sort: Title (A-Z)</option>
              <option value="priceAsc">Sort: Price (Low to High)</option>
              <option value="priceDesc">Sort: Price (High to Low)</option>
              <option value="enrolled">Sort: Enrolled Students</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-700 p-1 rounded-xl bg-slate-50 dark:bg-slate-800">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-[#2563EB] text-white' : 'text-slate-400 hover:text-slate-600'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'table' ? 'bg-[#2563EB] text-white' : 'text-slate-400 hover:text-slate-600'
                }`}
                title="Table View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* Grid View Mode */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedCourses.map((c) => (
            <div
              key={c.id}
              className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Thumbnail & Status Overlay */}
                <div className="relative h-44 w-full bg-slate-800 overflow-hidden">
                  <img
                    src={c.thumbnail}
                    alt={c.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-slate-900/80 text-white backdrop-blur-xs">
                      {c.code}
                    </span>
                    {renderStatusBadge(c.status, c.visibility)}
                  </div>

                  {/* Reorder Buttons */}
                  <div className="absolute top-3 right-3 flex flex-col gap-1">
                    <button
                      onClick={() => reorderCourses(c.id, 'up')}
                      className="p-1 rounded-lg bg-slate-900/70 hover:bg-slate-900 text-white transition-colors cursor-pointer"
                      title="Move Order Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => reorderCourses(c.id, 'down')}
                      className="p-1 rounded-lg bg-slate-900/70 hover:bg-slate-900 text-white transition-colors cursor-pointer"
                      title="Move Order Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                    <span>{c.classLevel || c.category}</span>
                    <span>{c.subject || 'Physics'}</span>
                  </div>

                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white line-clamp-2">
                    {c.title}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {c.shortDescription}
                  </p>

                  <div className="flex items-center justify-between pt-2 text-xs">
                    <div>
                      <span className="text-base font-extrabold text-slate-900 dark:text-white">
                        ₹{c.price}
                      </span>
                      {c.originalPrice && (
                        <span className="text-xs line-through text-slate-400 ml-1.5">
                          ₹{c.originalPrice}
                        </span>
                      )}
                    </div>

                    <span className="text-[11px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                      {(c.chapters || []).length} Chapters
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    setSelectedCourseId(c.id);
                    setActiveView('admin-course-details');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-[#2563EB] font-bold text-xs hover:bg-blue-100 flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditModal(c)}
                    className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    title="Edit Course"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => duplicateCourse(c.id)}
                    className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    title="Duplicate Course"
                  >
                    <Copy className="w-3.5 h-3.5 text-indigo-500" />
                  </button>

                  <button
                    onClick={() => handleQuickStatusToggle(c)}
                    className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    title="Toggle Visibility"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  </button>

                  <button
                    onClick={() => setCourseToDelete(c)}
                    className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors cursor-pointer"
                    title="Delete Course"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      ) : (
        /* Table View Mode */
        <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-400 font-extrabold uppercase text-[10px]">
                  <th className="p-4">Order</th>
                  <th className="p-4">Course</th>
                  <th className="p-4">Class & Subject</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paginatedCourses.map((c, index) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-mono font-bold text-slate-400">
                      #{c.displayOrder || index + 1}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img src={c.thumbnail} alt={c.title} className="w-10 h-10 rounded-lg object-cover" />
                        <div>
                          <p className="font-extrabold text-slate-900 dark:text-white text-xs">{c.title}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{c.code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-medium text-slate-700 dark:text-slate-300">
                      {c.classLevel || c.category} • {c.subject || 'Physics'}
                    </td>
                    <td className="p-4 font-black text-slate-900 dark:text-white">
                      ₹{c.price}
                    </td>
                    <td className="p-4">
                      {renderStatusBadge(c.status, c.visibility)}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setSelectedCourseId(c.id);
                            setActiveView('admin-course-details');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-[#2563EB] font-bold text-[11px] hover:bg-blue-100 cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => handleOpenEditModal(c)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => duplicateCourse(c.id)}
                          className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setCourseToDelete(c)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Controls */}
      <div className="flex items-center justify-between pt-2 text-xs">
        <span className="text-slate-500 font-medium">
          Showing {paginatedCourses.length} of {filteredCourses.length} courses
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

      {/* MODALS */}
      {/* Modal 1: Add / Edit Course Dialog */}
      {(isAddCourseOpen || editingCourse) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 text-xs font-sans">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#2563EB]" />
                <span>{editingCourse ? 'Edit Course Details' : 'Create New Course Offering'}</span>
              </h3>
              <button
                onClick={() => { setIsAddCourseOpen(false); setEditingCourse(null); }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={editingCourse ? handleEditSubmit : handleAddSubmit} className="space-y-4">
              
              {/* Row 1: Code & Title */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Course ID / Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. PHY-1201"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Course Name / Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Class 12 Physics Topper Batch"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>

              {/* Row 2: Class, Subject, Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Class Level
                  </label>
                  <select
                    value={formData.classLevel}
                    onChange={(e) => setFormData({ ...formData, classLevel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="Class 10">Class 10</option>
                    <option value="Class 11">Class 11</option>
                    <option value="Class 12">Class 12</option>
                    <option value="CUET">CUET / Entrance</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Subject
                  </label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Biology">Biology</option>
                    <option value="English">English</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Course Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as CourseStatus })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="Published">🟢 Published</option>
                    <option value="Draft">🟡 Draft</option>
                    <option value="Hidden">⚪ Hidden</option>
                    <option value="Archived">🔴 Archived</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Prices & Discount */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Final Price (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Original Price (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>

              {/* Row 4: Instructor Name & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Instructor Name
                  </label>
                  <input
                    type="text"
                    value={formData.instructorName}
                    onChange={(e) => setFormData({ ...formData, instructorName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Instructor Role
                  </label>
                  <input
                    type="text"
                    value={formData.instructorRole}
                    onChange={(e) => setFormData({ ...formData, instructorRole: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>

              {/* Short & Full Description */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  placeholder="Short tagline for course cards..."
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Full Description / Curriculum Highlights
                </label>
                <textarea
                  rows={3}
                  value={formData.fullDescription}
                  onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              {/* Features List */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Course Feature Highlights (1 per line)
                </label>
                <textarea
                  rows={3}
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
                />
              </div>

              {/* WhatsApp Message */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Custom WhatsApp Inquiry Message
                </label>
                <input
                  type="text"
                  placeholder="e.g. Hello CBC TOPPER, I want to enroll in Physics Class 12 Batch."
                  value={formData.whatsappMessage}
                  onChange={(e) => setFormData({ ...formData, whatsappMessage: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => { setIsAddCourseOpen(false); setEditingCourse(null); }}
                  className="px-4 py-2 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold cursor-pointer"
                >
                  {editingCourse ? 'Save Changes' : 'Create Course'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Delete Confirmation */}
      {courseToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full p-6 space-y-4 text-xs text-center font-sans">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Delete Course?
              </h3>
              <p className="text-slate-500">
                Are you sure you want to remove <strong className="text-slate-900 dark:text-white">{courseToDelete.title}</strong>? This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setCourseToDelete(null)}
                className="px-4 py-2 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteCourse(courseToDelete.id);
                  setCourseToDelete(null);
                }}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                Delete Course
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
