import React from 'react';
import { useLms } from '../../context/LmsContext';
import { CourseFileExplorer } from './CourseFileExplorer';
import { FolderTree, BookOpen, Layers } from 'lucide-react';

export const ContentManager: React.FC = () => {
  const { courses, selectedCourseId, setSelectedCourseId } = useLms();

  const activeCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans">
      
      {/* Title & Course Selector Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <FolderTree className="w-6 h-6 text-[#2563EB]" />
            <span>Course File Explorer & Content Manager</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Windows File Explorer & Google Drive style unified resource manager per course.
          </p>
        </div>

        {/* Course Selection Dropdown */}
        <div className="flex items-center gap-2 shrink-0 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <BookOpen className="w-4 h-4 text-[#2563EB] ml-1" />
          <span className="text-xs font-bold text-slate-500">Active Course:</span>
          <select
            value={activeCourse?.id || ''}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-extrabold text-xs text-slate-900 dark:text-white focus:outline-none"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Render Unified Course File Explorer */}
      {activeCourse && <CourseFileExplorer courseId={activeCourse.id} />}

    </div>
  );
};
