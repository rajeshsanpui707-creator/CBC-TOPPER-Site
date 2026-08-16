import React, { useState, useEffect } from 'react';
import { LmsProvider, useLms } from './context/LmsContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/Toast';
import { Modal } from './components/common/Modal';
import { PageWrapper } from './components/common/PageWrapper';
import { AnimatePresence, motion } from 'motion/react';

// Public Components
import { LandingPage } from './components/public/LandingPage';
import { LoginPage } from './components/public/LoginPage';
import { AdminLoginPage } from './components/public/AdminLoginPage';

// Student Components
import { StudentDashboard } from './components/student/StudentDashboard';
import { CoursePage } from './components/student/CoursePage';
import { ExplorerView } from './components/student/ExplorerView';
import { LecturePlayer } from './components/student/LecturePlayer';
import { StudentProfile } from './components/student/StudentProfile';

// Admin Components
import { AdminDashboard } from './components/admin/AdminDashboard';
import { StudentManagement } from './components/admin/StudentManagement';
import { CourseManagement } from './components/admin/CourseManagement';
import { ContentManager } from './components/admin/ContentManager';
import { AdminSettings } from './components/admin/AdminSettings';
import { AdminLogs } from './components/admin/AdminLogs';
import { CourseDetailsView } from './components/admin/CourseDetailsView';
import { EnrollmentManagement } from './components/admin/EnrollmentManagement';
import { AccessMatrixView } from './components/admin/AccessMatrixView';
import { AnnouncementsManagement } from './components/admin/AnnouncementsManagement';
import { AdminManagement } from './components/admin/AdminManagement';

import { GraduationCap, LogIn, Sparkles, ArrowUp, ArrowRight } from 'lucide-react';

const MainContent: React.FC = () => {
  const { role, setRole, activeView, setActiveView, showToast, currentUser } = useLms();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Listen to secret 9144admin URL hash or path access
  useEffect(() => {
    const detect9144Admin = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      if (path.includes('9144admin') || hash.includes('9144admin')) {
        const isAdmin = currentUser && currentUser.role === 'admin' && currentUser.status !== 'blocked';

        if (!isAdmin) {
          setActiveView('9144admin');
        } else if (activeView === 'landing' || activeView === 'login' || activeView === '9144admin') {
          setActiveView('admin-dashboard');
        }
      }
    };

    detect9144Admin();
    window.addEventListener('hashchange', detect9144Admin);
    window.addEventListener('popstate', detect9144Admin);
    return () => {
      window.removeEventListener('hashchange', detect9144Admin);
      window.removeEventListener('popstate', detect9144Admin);
    };
  }, [currentUser, activeView, setActiveView]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoginModalOpen(false);
    setActiveView('login');
  };

  const isPortalView = role !== 'guest' && activeView !== 'landing' && activeView !== 'login' && activeView !== '9144admin';

  const renderActiveView = () => {
    const isAdminAuthenticated = Boolean(currentUser && currentUser.role === 'admin' && currentUser.status !== 'blocked');

    if (activeView === '9144admin') {
      if (isAdminAuthenticated) {
        return <AdminDashboard />;
      }
      return <AdminLoginPage />;
    }

    if (activeView === 'login') {
      return <LoginPage />;
    }
    if (activeView === 'landing' || role === 'guest') {
      return <LandingPage onOpenLogin={() => setActiveView('login')} />;
    }
    if (role === 'student') {
      switch (activeView) {
        case 'student-dashboard':
          return <StudentDashboard />;
        case 'course-page':
        case 'student-courses':
          return <CoursePage />;
        case 'chapter-explorer':
          return <ExplorerView />;
        case 'lecture-player':
          return <LecturePlayer />;
        case 'student-profile':
        default:
          return <StudentDashboard />;
      }
    }

    if (role === 'admin') {
      if (!isAdminAuthenticated) {
        return <AdminLoginPage />;
      }

      switch (activeView) {
        case 'admin-dashboard':
          return <AdminDashboard />;
        case 'admin-students':
          return <StudentManagement />;
        case 'admin-courses':
          return <CourseManagement />;
        case 'admin-course-details':
          return <CourseDetailsView />;
        case 'admin-enrollments':
          return <EnrollmentManagement />;
        case 'admin-content-explorer':
          return <ContentManager />;
        case 'admin-access-matrix':
          return <AccessMatrixView />;
        case 'admin-announcements':
          return <AnnouncementsManagement />;
        case 'admin-admins':
          return <AdminManagement />;
        case 'admin-settings':
          return <AdminSettings />;
        case 'admin-logs':
          return <AdminLogs />;
        default:
          return <AdminDashboard />;
      }
    }
    return <LandingPage onOpenLogin={() => setIsLoginModalOpen(true)} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-250 selection:bg-blue-500 selection:text-white">
      
      {/* Global Top Navigation Bar */}
      <Navbar onOpenLoginModal={() => setActiveView('login')} />

      {/* Main App Layout */}
      <div className="flex-1 flex w-full">
        
        {/* Enterprise Portal Sidebar (for Student & Admin views) */}
        {isPortalView && <Sidebar />}

        {/* View Content Renderer with Motion Page Transitions */}
        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <PageWrapper key={`${role}-${activeView}`}>
              {renderActiveView()}
            </PageWrapper>
          </AnimatePresence>
        </main>
      </div>

      {/* Global Footer */}
      <Footer />

      {/* Global Toast Notifications */}
      <ToastContainer />

      {/* Back to Top Floating Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            onClick={scrollToTop}
            title="Back to Top"
            className="fixed bottom-6 left-6 z-40 p-3 rounded-2xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all cursor-pointer group"
          >
            <ArrowUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform text-[#2563EB]" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Sign In / Authentication Modal */}
      <Modal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        title="Sign In to CBC TOPPER"
        subtitle="Proceed with registered Mobile Number and Gmail verification."
      >
        <div className="space-y-5 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Access your purchased courses, lectures, notes and study materials by logging in with your registered credentials.
          </p>

          <button
            type="button"
            onClick={() => {
              setIsLoginModalOpen(false);
              setActiveView('login');
            }}
            className="w-full py-3.5 px-6 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Proceed to Student Login</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </Modal>

    </div>
  );
};

export default function App() {
  return (
    <LmsProvider>
      <MainContent />
    </LmsProvider>
  );
}
