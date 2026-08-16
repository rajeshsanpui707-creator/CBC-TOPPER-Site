import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  BookOpen,
  PlayCircle,
  FileText,
  CheckCircle2,
  ChevronDown,
  FolderTree,
  Star,
  Users,
  Award,
  ArrowLeft,
  Download,
  HelpCircle,
  Clock
} from 'lucide-react';

export const CoursePage: React.FC = () => {
  const {
    courses,
    selectedCourseId,
    setSelectedCourseId,
    setSelectedChapterId,
    setSelectedLectureId,
    setActiveView,
    enrollCourse,
    currentUser
  } = useLms();

  const course = courses.find((c) => c.id === selectedCourseId) || courses[0];
  const [openChapterId, setOpenChapterId] = useState<string>(course?.chapters?.[0]?.id || '');

  if (!course) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center space-y-4 font-sans">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center">
          <BookOpen className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">No Course Available</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
          There are currently no active courses available for this view.
        </p>
        <button
          onClick={() => setActiveView('student-dashboard')}
          className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const isEnrolled = currentUser.enrolledCourseIds.includes(course.id);

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      
      {/* Top Breadcrumb & Back */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveView('student-dashboard')}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
          {course.level}
        </span>
      </div>

      {/* Course Banner */}
      <div className="relative rounded-3xl bg-slate-900 text-white p-6 sm:p-8 lg:p-10 overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-30 pointer-events-none">
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover blur-sm"
          />
        </div>

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-blue-600 text-white text-[10px] font-black uppercase">
              {course.code}
            </span>
            <span className="flex items-center gap-1 text-xs text-amber-400 font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400" /> {course.rating} ({course.enrolledCount} Students)
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            {course.title}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {course.fullDescription}
          </p>

          {/* Instructor Bio Snippet */}
          <div className="flex items-center gap-3 pt-2">
            <img
              src={course.instructor.avatar}
              alt={course.instructor.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500"
            />
            <div>
              <p className="text-xs font-bold text-white">{course.instructor.name}</p>
              <p className="text-[10px] text-slate-400">{course.instructor.role}</p>
            </div>
          </div>

          {/* Action Call to Action */}
          <div className="pt-4 flex flex-wrap items-center gap-3">
            {isEnrolled ? (
              <button
                onClick={() => {
                  setSelectedChapterId(course.chapters[0]?.id || 'ch-1');
                  setActiveView('chapter-explorer');
                }}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2"
              >
                <FolderTree className="w-4 h-4" /> Open Windows File Explorer
              </button>
            ) : (
              <button
                onClick={() => enrollCourse(course.id)}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-500/30 transition-all"
              >
                Enroll Course (₹{course.price})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chapters Syllabus Accordion */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            Course Curriculum & Modules ({course.totalChapters} Chapters)
          </h3>
          <span className="text-xs text-slate-500">
            {course.totalLectures} Video Lectures total
          </span>
        </div>

        <div className="space-y-3">
          {course.chapters.map((chapter) => (
            <div
              key={chapter.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs"
            >
              <div
                onClick={() => setOpenChapterId(openChapterId === chapter.id ? '' : chapter.id)}
                className="w-full flex items-center justify-between p-5 text-left cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                    Ch {chapter.chapterNumber}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {chapter.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {chapter.description} • {chapter.items.length} materials
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedChapterId(chapter.id);
                      setActiveView('chapter-explorer');
                    }}
                    className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300 font-bold text-[11px] hover:bg-blue-200 transition-colors hidden sm:block"
                  >
                    Launch Explorer
                  </button>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openChapterId === chapter.id ? 'rotate-180' : ''}`} />
                </div>
              </div>

              {/* Items List Inside Chapter */}
              {openChapterId === chapter.id && (
                <div className="p-5 pt-0 divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-slate-100 dark:border-slate-800">
                  {chapter.items.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (item.type === 'lecture') {
                          setSelectedChapterId(chapter.id);
                          setSelectedLectureId(item.id);
                          setActiveView('lecture-player');
                        } else {
                          setSelectedChapterId(chapter.id);
                          setActiveView('chapter-explorer');
                        }
                      }}
                      className="py-3 flex items-center justify-between hover:bg-blue-50/50 dark:hover:bg-slate-800/40 px-2 rounded-xl cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.type === 'lecture' && <PlayCircle className="w-4 h-4 text-blue-600 shrink-0" />}
                        {item.type === 'notes' && <FileText className="w-4 h-4 text-indigo-600 shrink-0" />}
                        {item.type === 'dpp' && <Clock className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {item.type === 'mock_test' && <Award className="w-4 h-4 text-amber-600 shrink-0" />}
                        
                        <div className="min-w-0">
                          <h5 className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {item.title}
                          </h5>
                          <span className="text-[10px] text-slate-400 uppercase font-bold">
                            {item.type} {item.duration ? `• ${item.duration}` : ''} {item.size ? `• ${item.size}` : ''}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.completed && (
                          <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 text-[11px] font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Done
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
