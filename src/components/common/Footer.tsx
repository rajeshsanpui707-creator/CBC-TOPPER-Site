import React from 'react';
import { Mail, Phone, Clock, GraduationCap } from 'lucide-react';
import { useLms } from '../../context/LmsContext';

export const Footer: React.FC = () => {
  const { setRole, setActiveView } = useLms();

  return (
    <footer className="bg-[#0F172A] text-white border-t border-slate-800 transition-colors font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        
        {/* 4 Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          
          {/* Column 1: CBC TOPPER Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-[#2563EB] rounded-xl flex items-center justify-center text-white font-extrabold text-xl shadow-md">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-2xl text-white tracking-tight">
                CBC <span className="text-[#2563EB]">TOPPER</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              CBC TOPPER is a modern online learning platform for Class 11 & Class 12 students, providing structured video lectures, notes, DPPs and chapter-wise tests.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm font-medium text-slate-300">
              <li>
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#2563EB] transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#courses"
                  onClick={(e) => {
                    e.preventDefault();
                    const el = document.querySelector('#courses');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-[#2563EB] transition-colors"
                >
                  Courses
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  onClick={(e) => {
                    e.preventDefault();
                    const el = document.querySelector('#faq');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-[#2563EB] transition-colors"
                >
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    const el = document.querySelector('#contact');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-[#2563EB] transition-colors"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Student */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Student
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm font-medium text-slate-300">
              <li>
                <button
                  onClick={() => {
                    setActiveView('login');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  Login
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setRole('student');
                    setActiveView('course-page');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  My Courses
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setRole('student');
                    setActiveView('student-dashboard');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Contact
            </h3>
            <div className="space-y-3.5 text-xs sm:text-sm text-slate-300 font-normal">
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-slate-400 text-[11px] font-medium">Email</span>
                  <a href="mailto:support@cbctopper.in" className="hover:text-white transition-colors">
                    support@cbctopper.in
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-slate-400 text-[11px] font-medium">Phone</span>
                  <span>+91 XXXXXXXXXX</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-slate-400 text-[11px] font-medium">Working Hours</span>
                  <span>Monday - Sunday</span>
                  <span className="block text-slate-400 text-xs">8:00 AM - 10:00 PM</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 sm:mt-16 pt-8 border-t border-slate-800 text-center text-xs text-slate-400 font-normal">
          © 2026 CBC TOPPER. All Rights Reserved.
        </div>

      </div>
    </footer>
  );
};

