import React from 'react';
import { useLms } from '../../context/LmsContext';
import {
  LayoutDashboard,
  BookOpen,
  FolderTree,
  PlayCircle,
  User,
  Users,
  Settings,
  ShieldAlert,
  Sparkles,
  ChevronRight,
  Zap,
  Megaphone,
  Key,
  ShieldCheck
} from 'lucide-react';
import { motion } from 'motion/react';

export const Sidebar: React.FC = () => {
  const { role, activeView, setActiveView, courses, selectedCourseId, setRole } = useLms();

  const currentCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  interface SidebarLink {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }

  const studentLinks: SidebarLink[] = [
    { id: 'student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'student-courses', label: 'My Courses', icon: BookOpen },
    { id: 'chapter-explorer', label: 'Content Explorer', icon: FolderTree, badge: 'Explorer' },
    { id: 'lecture-player', label: 'Active Lecture', icon: PlayCircle },
    { id: 'student-profile', label: 'My Profile', icon: User }
  ];

  const adminLinks: SidebarLink[] = [
    { id: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'admin-courses', label: 'Courses', icon: BookOpen },
    { id: 'admin-students', label: 'Students', icon: Users },
    { id: 'admin-enrollments', label: 'Enrollments', icon: Zap },
    { id: 'admin-content-explorer', label: 'Content Manager', icon: FolderTree },
    { id: 'admin-access-matrix', label: 'Access Control', icon: ShieldCheck },
    { id: 'admin-announcements', label: 'Announcements', icon: Megaphone },
    { id: 'admin-admins', label: 'Admin Team', icon: Key },
    { id: 'admin-logs', label: 'Activity Logs', icon: ShieldAlert },
    { id: 'admin-settings', label: 'Settings', icon: Settings }
  ];

  const links = role === 'admin' ? adminLinks : studentLinks;

  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 min-h-[calc(100vh-4rem)] p-4 transition-colors">
      
      {/* Sidebar Role Badge */}
      <div className="mb-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-xs bg-[#2563EB] shadow-xs">
            {role === 'admin' ? 'ADM' : 'STD'}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
              {role === 'admin' ? 'CBC TOPPER Admin' : 'Student Portal'}
            </h4>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">
              {role === 'admin' ? 'Control Panel' : currentCourse ? currentCourse.code : 'Active Student'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Navigation Group */}
      <div className="flex-1 space-y-1">
        <p className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">
          {role === 'admin' ? 'Management Menu' : 'Learning Workspace'}
        </p>

        {links.map((link) => {
          const Icon = link.icon;
          const isActive = activeView === link.id;

          return (
            <button
              key={link.id}
              onClick={() => setActiveView(link.id)}
              className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer group ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:translate-x-0.5'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 z-10">
                <Icon className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-500'}`} />
                <span className="truncate">{link.label}</span>
              </div>
              {link.badge && (
                <span className={`z-10 text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider transition-colors ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}>
                  {link.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Quick Switch to Public Landing */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <button
          onClick={() => {
            setRole('guest');
            setActiveView('landing');
          }}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all hover:translate-x-0.5 cursor-pointer group"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 group-hover:rotate-12 transition-transform" />
            Exit to Public Site
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </aside>
  );
};

