import React from 'react';
import { useLms } from '../../context/LmsContext';
import {
  BookOpen,
  User as UserIcon,
  LogOut,
  GraduationCap,
  ArrowRight,
  Clock
} from 'lucide-react';
import { CardStaggerContainer, AnimatedCard } from '../common/PageWrapper';
import { motion } from 'motion/react';

export const StudentDashboard: React.FC = () => {
  const {
    currentUser,
    courses,
    setSelectedCourseId,
    setActiveView,
    setRole,
    showToast,
    canStudentAccessCourse
  } = useLms();

  // Filter courses actively enrolled and granted to student
  const enrolledCourses = courses.filter((c) =>
    canStudentAccessCourse(currentUser.id, c.id) || currentUser?.enrolledCourseIds?.includes(c.id)
  );

  const handleLogout = () => {
    setRole('guest');
    setActiveView('landing');
    showToast('Logged Out', 'You have been logged out safely.', 'info');
  };

  const handleStartLearning = (courseId: string) => {
    setSelectedCourseId(courseId);
    setActiveView('course-page');
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors">
      
      {/* Top Navigation Bar */}
      <header className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          {/* Logo */}
          <div 
            onClick={() => setActiveView('student-dashboard')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 bg-[#2563EB] rounded-xl flex items-center justify-center text-white font-extrabold text-xl italic shadow-xs group-hover:scale-105 active:scale-95 transition-transform duration-200">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
              CBC <span className="text-[#2563EB]">TOPPER</span>
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setActiveView('student-dashboard')}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>My Courses</span>
            </button>

            <button
              onClick={() => setActiveView('student-profile')}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB] hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              <UserIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Profile</span>
            </button>

            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </nav>

        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        
        {/* Page Header */}
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            👋 Welcome, {currentUser?.name || 'Student'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 font-normal">
            Select a course to continue learning.
          </p>
        </div>

        {/* Section: My Courses */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 pb-4">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              My Courses
            </h2>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-800 shadow-2xs">
              {enrolledCourses.length} {enrolledCourses.length === 1 ? 'Course' : 'Courses'}
            </span>
          </div>

          {/* Display Course Cards Grid OR Clean Empty State */}
          {enrolledCourses.length > 0 ? (
            <CardStaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {enrolledCourses.map((course) => (
                <AnimatedCard
                  key={course.id}
                  className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col justify-between group"
                >
                  {/* Course Thumbnail */}
                  <div className="relative aspect-video overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>

                  {/* Course Details */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      {/* Course Name */}
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white line-clamp-1 group-hover:text-[#2563EB] transition-colors">
                        {course.title}
                      </h3>

                      {/* Short Description (1 line) */}
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1 font-normal">
                        {course.shortDescription}
                      </p>
                    </div>

                    {/* Metadata: Total Chapters & Last Updated */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#2563EB]" />
                        {course.totalChapters} Chapters
                      </span>
                      <span className="font-medium flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        Updated Jan 2026
                      </span>
                    </div>

                    {/* Primary Button: Start Learning */}
                    <button
                      onClick={() => handleStartLearning(course.id)}
                      className="w-full py-3 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-700 active:scale-[0.98] text-white font-bold text-xs sm:text-sm shadow-xs transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Start Learning</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>

                </AnimatedCard>
              ))}
            </CardStaggerContainer>
          ) : (
            /* Clean Empty State */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-10 sm:p-14 text-center max-w-lg mx-auto shadow-sm space-y-5 my-8"
            >
              <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center mx-auto shadow-xs">
                <BookOpen className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  No Courses Yet
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal">
                  You haven't purchased any courses yet.
                </p>
              </div>

              <button
                onClick={() => {
                  setActiveView('landing');
                  setTimeout(() => {
                    const el = document.getElementById('courses');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
                className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] text-white font-bold text-xs sm:text-sm shadow-xs transition-all duration-200 inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Browse Courses</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

        </div>

      </main>

    </div>
  );
};


