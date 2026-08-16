import React, { useState, useEffect, useRef } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  Search,
  Bell,
  Sun,
  Moon,
  User as UserIcon,
  Shield,
  BookOpen,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Check,
  GraduationCap
} from 'lucide-react';
import { Role } from '../../types/lms';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  onOpenLoginModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenLoginModal }) => {
  const {
    role,
    setRole,
    currentUser,
    theme,
    toggleTheme,
    activeView,
    setActiveView,
    notifications,
    markNotificationRead,
    searchQuery,
    setSearchQuery,
    courses,
    setSelectedCourseId
  } = useLms();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Close dropdowns when clicking outside
  const roleDropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(event.target as Node)) {
        setIsRoleDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadNotifs = notifications.filter((n) => !n.read);

  const filteredSearchCourses = searchQuery.trim()
    ? courses.filter(
        (c) =>
          c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  useEffect(() => {
    if (searchQuery.trim().toLowerCase() === '9144admin') {
      setActiveView('9144admin');
      window.location.hash = '9144admin';
      setSearchQuery('');
    }
  }, [searchQuery, setActiveView, setSearchQuery]);

  const handleRoleSelect = (newRole: Role) => {
    setRole(newRole);
    setIsRoleDropdownOpen(false);
    if (newRole === 'admin') {
      setActiveView('admin-dashboard');
    } else if (newRole === 'student') {
      setActiveView('student-dashboard');
    } else {
      setActiveView('landing');
    }
  };

  const navLinks = [
    { name: 'Home', view: 'landing', hash: 'top' },
    { name: 'Courses', view: 'landing', hash: 'courses' },
    { name: 'FAQ', view: 'landing', hash: 'faq' },
    { name: 'Contact', view: 'landing', hash: 'contact' }
  ];

  const handleNavClick = (view: string, hash?: string) => {
    if (view === 'landing') {
      setActiveView('landing');
      if (hash === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (hash) {
        setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else {
      setActiveView(view);
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b font-sans transition-all duration-300 ${
        isScrolled
          ? 'shadow-md border-slate-200/80 dark:border-slate-800'
          : 'shadow-xs border-slate-100 dark:border-slate-800/80'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px] gap-6">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-8 shrink-0">
            <button
              onClick={() => {
                if (role === 'admin') setActiveView('admin-dashboard');
                else if (role === 'student') setActiveView('student-dashboard');
                else setActiveView('landing');
              }}
              className="flex items-center gap-2.5 group focus:outline-none cursor-pointer"
            >
              <div className="w-9 h-9 bg-[#2563EB] rounded-xl flex items-center justify-center text-white font-black text-lg shadow-sm group-hover:scale-105 group-active:scale-95 transition-transform duration-200">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
                CBC <span className="text-[#2563EB]">TOPPER</span>
              </span>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = activeView === link.view;
                return (
                  <button
                    key={link.name}
                    onClick={() => handleNavClick(link.view, link.hash)}
                    className={`relative px-3.5 py-2 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'text-[#2563EB] bg-blue-50/80 dark:bg-blue-950/60'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#2563EB] hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    {link.name}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Center Search Bar */}
          <div className="relative flex-1 max-w-sm hidden xl:block">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search courses, modules..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                className="w-full pl-10 pr-4 py-2 text-xs rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition-all duration-200"
              />
            </div>

            {/* Search Dropdown Results */}
            <AnimatePresence>
              {isSearchFocused && filteredSearchCourses.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full mt-2 left-0 right-0 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50"
                >
                  <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Matching Courses
                  </p>
                  {filteredSearchCourses.map((course) => (
                    <button
                      key={course.id}
                      onClick={() => {
                        setSelectedCourseId(course.id);
                        setActiveView(role === 'admin' ? 'admin-courses' : 'course-page');
                        setSearchQuery('');
                      }}
                      className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors cursor-pointer"
                    >
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-9 h-9 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <h5 className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {course.title}
                        </h5>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                          {course.level} • {course.totalLectures} lectures
                        </p>
                      </div>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            


            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
              className="p-2.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>

            {/* Notifications Bell for Logged-In Users */}
            {role !== 'guest' && (
              <div ref={notifRef} className="relative">
                <button
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className="relative p-2.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifs.length > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-[#2563EB] rounded-full ring-2 ring-white dark:ring-slate-900 animate-pulse" />
                  )}
                </button>

                <AnimatePresence>
                  {isNotifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-3 z-50"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 mb-2">
                        <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                          Notifications ({notifications.length})
                        </h4>
                        <span className="text-[10px] font-semibold text-[#2563EB]">
                          {unreadNotifs.length} new
                        </span>
                      </div>
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {notifications.map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => markNotificationRead(notif.id)}
                            className={`p-2.5 rounded-xl text-xs cursor-pointer transition-all hover:translate-x-0.5 ${
                              notif.read
                                ? 'bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                                : 'bg-blue-50/80 dark:bg-blue-900/30 text-slate-900 dark:text-white font-medium border-l-2 border-[#2563EB]'
                            }`}
                          >
                            <p className="leading-snug">{notif.title}</p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              {notif.time}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* User Avatar OR Primary Blue Login Button */}
            {role === 'guest' ? (
              <button
                onClick={onOpenLoginModal || (() => handleRoleSelect('student'))}
                className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-[#2563EB] hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-sm flex items-center gap-2 cursor-pointer"
              >
                <span>Login</span>
              </button>
            ) : (
              /* User Avatar Profile Dropdown */
              <div ref={profileRef} className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2.5 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-[#2563EB]/20 hover:ring-[#2563EB]/60 transition-all"
                  />
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 hidden sm:block transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50"
                    >
                      <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                        <p className="font-bold text-xs text-slate-900 dark:text-white truncate">
                          {currentUser.name}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">{currentUser.email}</p>
                      </div>

                      <button
                        onClick={() => {
                          setActiveView('student-profile');
                          setIsProfileOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                      >
                        <UserIcon className="w-4 h-4 text-[#2563EB]" /> My Profile
                      </button>

                      <button
                        onClick={() => {
                          setActiveView('student-dashboard');
                          setIsProfileOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4 text-indigo-500" /> My Enrolled Courses
                      </button>

                      <button
                        onClick={() => {
                          handleRoleSelect('admin');
                          setIsProfileOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                      >
                        <Shield className="w-4 h-4 text-purple-500" /> Admin Console
                      </button>

                      <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                      <button
                        onClick={() => {
                          handleRoleSelect('guest');
                          setIsProfileOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3 overflow-hidden"
          >
            <nav className="flex flex-col space-y-1">
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  onClick={() => handleNavClick(link.view, link.hash)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    activeView === link.view
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-[#2563EB]'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {link.name}
                </button>
              ))}
            </nav>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-[10px] font-bold uppercase text-slate-400 mb-2">Switch View Mode</p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => {
                    handleRoleSelect('guest');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`px-2 py-1.5 rounded-lg text-xs font-bold text-center transition-all cursor-pointer ${
                    role === 'guest'
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Public
                </button>
                <button
                  onClick={() => {
                    handleRoleSelect('student');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`px-2 py-1.5 rounded-lg text-xs font-bold text-center transition-all cursor-pointer ${
                    role === 'student'
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Student
                </button>
                <button
                  onClick={() => {
                    handleRoleSelect('admin');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`px-2 py-1.5 rounded-lg text-xs font-bold text-center transition-all cursor-pointer ${
                    role === 'admin'
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Admin
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

