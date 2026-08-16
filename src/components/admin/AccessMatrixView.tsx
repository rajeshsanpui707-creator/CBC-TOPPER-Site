import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Sparkles,
  Users,
  FolderTree,
  BookOpen,
  CheckSquare,
  Square,
  Lock,
  Unlock
} from 'lucide-react';
import { AccessPermissionState, ContentItem } from '../../types/lms';

export const AccessMatrixView: React.FC = () => {
  const {
    courses,
    selectedCourseId,
    students,
    enrollments,
    getStudentContentPermissionState,
    toggleStudentContentPermission,
    canStudentAccessCourse,
    showToast
  } = useLms();

  const course = courses.find((c) => c.id === selectedCourseId) || courses[0];

  const [studentSearch, setStudentSearch] = useState('');
  const [contentSearch, setContentSearch] = useState('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);

  if (!course) {
    return <div className="p-6 text-center text-slate-400">No course selected for matrix evaluation.</div>;
  }

  // Get all content items across chapters in this course
  const allContentItems: { item: ContentItem; chapterId: string; chapterTitle: string }[] = [];
  (course.chapters || []).forEach((ch) => {
    (ch.items || []).forEach((item) => {
      allContentItems.push({
        item,
        chapterId: ch.id,
        chapterTitle: ch.title
      });
    });
  });

  // Filter students & content
  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.email.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.id.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const filteredContentItems = allContentItems.filter(({ item }) =>
    item.title.toLowerCase().includes(contentSearch.toLowerCase()) ||
    (item.code || '').toLowerCase().includes(contentSearch.toLowerCase()) ||
    item.type.toLowerCase().includes(contentSearch.toLowerCase())
  );

  // Multi-select students in matrix
  const handleSelectAllStudents = (checked: boolean) => {
    if (checked) {
      setSelectedStudentIds(filteredStudents.map((s) => s.id));
    } else {
      setSelectedStudentIds([]);
    }
  };

  const handleToggleSelectStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  // Bulk Matrix Actions
  const handleBulkMatrixAction = (targetState: AccessPermissionState) => {
    if (selectedStudentIds.length === 0) {
      showToast('No Students Selected', 'Select 1 or more students from the matrix rows.', 'warning');
      return;
    }

    selectedStudentIds.forEach((sid) => {
      filteredContentItems.forEach(({ item, chapterId }) => {
        toggleStudentContentPermission(sid, course.id, chapterId, item.id, targetState);
      });
    });

    showToast(
      'Bulk Matrix Updated',
      `Set ${targetState} access for ${selectedStudentIds.length} students across ${filteredContentItems.length} resources.`,
      'success'
    );
    setSelectedStudentIds([]);
  };

  // Cell Render Helper
  const renderCellBadge = (permState: AccessPermissionState, isCourseActive: boolean) => {
    switch (permState) {
      case 'Allowed':
        return (
          <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold bg-emerald-500 text-white shadow-2xs flex items-center justify-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Allowed</span>
          </span>
        );
      case 'Denied':
        return (
          <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold bg-rose-600 text-white shadow-2xs flex items-center justify-center gap-1">
            <XCircle className="w-3 h-3" />
            <span>Denied</span>
          </span>
        );
      case 'Inherited':
      default:
        return isCourseActive ? (
          <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-blue-50 text-[#2563EB] dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center justify-center gap-1">
            <Clock className="w-3 h-3" />
            <span>Inherited (Active)</span>
          </span>
        ) : (
          <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1">
            <Clock className="w-3 h-3" />
            <span>Inherited (No Course Access)</span>
          </span>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-6 space-y-6 font-sans text-xs shadow-xs">
      
      {/* Matrix Title & Legend Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            <span>Granular Access Matrix: {course.title}</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Click any cell in the grid to cycle permission state (Inherited ➔ Allowed ➔ Denied).
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-xl border border-slate-200/60 dark:border-slate-700 text-[11px]">
          <div className="flex items-center gap-1 font-bold text-emerald-600">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Allowed
          </div>
          <div className="flex items-center gap-1 font-bold text-rose-600">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600" /> Denied
          </div>
          <div className="flex items-center gap-1 font-bold text-blue-600">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Inherited
          </div>
        </div>
      </div>

      {/* Search Filters & Bulk Action Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Search Inputs */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative w-48 sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="relative w-48 sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search content..."
              value={contentSearch}
              onChange={(e) => setContentSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Bulk Matrix Actions */}
        {selectedStudentIds.length > 0 && (
          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <span className="font-bold text-purple-700 dark:text-purple-300 text-xs">
              {selectedStudentIds.length} Selected:
            </span>
            <button
              onClick={() => handleBulkMatrixAction('Allowed')}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700 cursor-pointer"
            >
              Grant Allowed
            </button>
            <button
              onClick={() => handleBulkMatrixAction('Denied')}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-[11px] hover:bg-rose-700 cursor-pointer"
            >
              Set Denied
            </button>
            <button
              onClick={() => handleBulkMatrixAction('Inherited')}
              className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-[11px] hover:bg-blue-700 cursor-pointer"
            >
              Reset Inherited
            </button>
          </div>
        )}
      </div>

      {/* Access Matrix Table Grid */}
      <div className="overflow-x-auto border border-slate-200/80 dark:border-slate-800 rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-500 font-extrabold uppercase text-[10px]">
              <th className="p-3.5 sticky left-0 z-20 bg-slate-50 dark:bg-slate-800/80 w-10 border-r border-slate-200 dark:border-slate-700">
                <input
                  type="checkbox"
                  checked={filteredStudents.length > 0 && selectedStudentIds.length === filteredStudents.length}
                  onChange={(e) => handleSelectAllStudents(e.target.checked)}
                  className="rounded border-slate-300 text-[#2563EB]"
                />
              </th>
              <th className="p-3.5 sticky left-10 z-20 bg-slate-50 dark:bg-slate-800/80 min-w-48 border-r border-slate-200 dark:border-slate-700">
                Student Name ↓
              </th>
              {filteredContentItems.map(({ item }) => (
                <th key={item.id} className="p-3.5 min-w-44 text-center border-r border-slate-200 dark:border-slate-700">
                  <span className="block text-slate-900 dark:text-white font-bold text-xs truncate max-w-[170px]" title={item.title}>
                    {item.title}
                  </span>
                  <span className="text-[9px] text-slate-400 font-mono block">
                    {item.type} • {item.code || item.id}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredStudents.length === 0 || filteredContentItems.length === 0 ? (
              <tr>
                <td colSpan={filteredContentItems.length + 2} className="p-8 text-center text-slate-400">
                  No matching student or content records found to display matrix.
                </td>
              </tr>
            ) : (
              filteredStudents.map((st) => {
                const isCourseActive = canStudentAccessCourse(st.id, course.id);
                const isSelected = selectedStudentIds.includes(st.id);

                return (
                  <tr key={st.id} className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${isSelected ? 'bg-purple-50/40' : ''}`}>
                    <td className="p-3.5 sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelectStudent(st.id)}
                        className="rounded border-slate-300 text-[#2563EB]"
                      />
                    </td>
                    <td className="p-3.5 sticky left-10 z-10 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
                      <p className="font-extrabold text-slate-900 dark:text-white truncate max-w-[170px]">
                        {st.name}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono truncate max-w-[170px]">{st.email}</p>
                    </td>

                    {filteredContentItems.map(({ item, chapterId }) => {
                      const permState = getStudentContentPermissionState(st.id, course.id, item);

                      return (
                        <td
                          key={item.id}
                          onClick={() => toggleStudentContentPermission(st.id, course.id, chapterId, item.id)}
                          className="p-3 border-r border-slate-200 dark:border-slate-800 text-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title={`Click to cycle permission for ${st.name} on "${item.title}"`}
                        >
                          {renderCellBadge(permState, isCourseActive)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};
