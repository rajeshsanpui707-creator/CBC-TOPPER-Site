import React from 'react';
import { useLms } from '../../context/LmsContext';
import {
  GraduationCap,
  BookOpen,
  User as UserIcon,
  LogOut,
  Moon,
  Sun,
  ShieldCheck,
  Smartphone,
  Clock,
  ArrowRight,
  CheckCircle2,
  Mail,
  Phone,
  Calendar
} from 'lucide-react';

export const StudentProfile: React.FC = () => {
  const {
    currentUser,
    courses,
    theme,
    toggleTheme,
    setSelectedCourseId,
    setActiveView,
    setRole,
    showToast
  } = useLms();

  const enrolledCourses = courses.filter((c) =>
    currentUser?.enrolledCourseIds?.includes(c.id)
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
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 shadow-xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          {/* Logo */}
          <div
            onClick={() => setActiveView('student-dashboard')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 bg-[#2563EB] rounded-xl flex items-center justify-center text-white font-extrabold text-xl italic shadow-xs group-hover:scale-105 transition-transform">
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
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB] hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>My Courses</span>
            </button>

            <button
              onClick={() => setActiveView('student-profile')}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <UserIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Profile</span>
            </button>

            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </nav>

        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        
        {/* Page Header */}
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            My Profile
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 font-normal">
            Manage your account and application preferences.
          </p>
        </div>

        {/* Section 1 — Profile Information */}
        <section className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
              Profile Information
            </h2>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {currentUser?.status === 'active' ? 'Active' : 'Blocked'}
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center gap-6 sm:gap-8">
            {/* Profile Photo (Default Avatar) */}
            <div className="relative shrink-0">
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250'}
                alt={currentUser?.name || 'Student'}
                className="w-24 h-24 rounded-2xl object-cover ring-4 ring-slate-100 dark:ring-slate-800 shadow-xs"
              />
            </div>

            {/* Profile Fields Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
              
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Full Name
                </span>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-[#2563EB]" />
                  {currentUser?.name || 'Student Name'}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Email Address
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#2563EB]" />
                  {currentUser?.email || 'student@example.com'}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Mobile Number
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#2563EB]" />
                  {currentUser?.mobile || '+91 98765 43210'}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Account Status
                </span>
                <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-2 capitalize">
                  <CheckCircle2 className="w-4 h-4" />
                  {currentUser?.status || 'Active'}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Member Since
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#2563EB]" />
                  {currentUser?.joinDate || 'Jan 2026'}
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* Section 2 — Purchased Courses */}
        <section className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
              Purchased Courses
            </h2>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
              {enrolledCourses.length} {enrolledCourses.length === 1 ? 'Course' : 'Courses'}
            </span>
          </div>

          {enrolledCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrolledCourses.map((course) => (
                <div
                  key={course.id}
                  className="bg-slate-50 dark:bg-slate-800/50 rounded-[16px] border border-slate-200/80 dark:border-slate-800 p-5 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Thumbnail */}
                    <div className="aspect-video rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-700">
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-1">
                      {/* Course Code */}
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
                        {course.code}
                      </span>
                      {/* Course Name */}
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-1">
                        {course.title}
                      </h3>
                    </div>
                  </div>

                  {/* Start Learning Button */}
                  <button
                    onClick={() => handleStartLearning(course.id)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Start Learning</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400 italic">
              No purchased courses found.
            </p>
          )}
        </section>

        {/* Section 3 — Appearance */}
        <section className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800/80 pb-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
              Appearance
            </h2>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center">
                {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-amber-500" />}
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Theme</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select your preferred theme mode.
                </p>
              </div>
            </div>

            {/* Modern Toggle Switch */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-slate-200/80 dark:bg-slate-800 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    if (theme !== 'light') toggleTheme();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    theme === 'light'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>Light Mode</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (theme !== 'dark') toggleTheme();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    theme === 'dark'
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 text-white" />
                  <span>Dark Mode</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4 — Security */}
        <section className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800/80 pb-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
              Security
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Current Device
              </span>
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#2563EB]" />
                {currentUser?.device || 'Chrome on Windows 11'}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Last Login
              </span>
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#2563EB]" />
                {currentUser?.lastLogin || 'Today, 10:14 AM'}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Session Status
              </span>
              <p className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                Active Session
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleLogout}
              className="py-3 px-6 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 font-bold text-xs sm:text-sm border border-rose-200/80 dark:border-rose-800/60 transition-colors flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout from Current Device</span>
            </button>
          </div>
        </section>

      </main>

    </div>
  );
};
