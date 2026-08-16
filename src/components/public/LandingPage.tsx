import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  ArrowRight,
  BookOpen,
  Video,
  FileText,
  Layers,
  Award,
  ChevronDown
} from 'lucide-react';

export const LandingPage: React.FC<{ onOpenLogin: () => void }> = ({ onOpenLogin }) => {
  const { role, currentUser, courses, setSelectedCourseId, setActiveView, enrollCourse, showToast } = useLms();

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const categories = ['All', 'Class 11', 'Class 12', 'Class 10', 'Computer Science'];

  const filteredCourses = activeCategory === 'All'
    ? courses
    : courses.filter((c) => c.category === activeCategory);

  const faqs = [
    {
      q: 'How do I purchase a course?',
      a: 'Login with your registered account and purchase the course from the Courses page.'
    },
    {
      q: 'How will I access my course?',
      a: 'After purchasing, the course will automatically appear in "My Courses".'
    },
    {
      q: 'Can I watch lectures on mobile?',
      a: 'Yes. CBC TOPPER works on mobile, tablet and desktop.'
    },
    {
      q: 'Will I get notes and DPPs?',
      a: 'Yes. Every course includes notes, DPPs and other study materials if provided.'
    },
    {
      q: 'Can I use one account on multiple devices?',
      a: 'No. For security reasons, only one active login session is allowed at a time.'
    }
  ];

  return (
    <div id="top" className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24 bg-[#F6F8FC] dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800 transition-colors">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Heading, Subtitle, CTA Buttons, Stats */}
            <div className="lg:col-span-6 text-center lg:text-left space-y-6">
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                One Platform.<br />
                <span className="text-[#2563EB]">Unlimited Learning.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Master your Class 11 & Class 12 journey with structured video lectures, notes, DPPs and chapter-wise tests.
              </p>

              {/* CTA Action Buttons: Login / Browse Courses */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <button
                  onClick={() => onOpenLogin()}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 group"
                >
                  <span>Login</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => {
                    const el = document.getElementById('courses');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-sm border border-slate-300 dark:border-slate-700 shadow-xs transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <span>Browse Courses</span>
                </button>
              </div>

              {/* Platform Statistics Row */}
              <div className="pt-8 border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-lg mx-auto lg:mx-0 text-left">
                <div className="p-3.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/60 dark:border-slate-800 shadow-xs">
                  <div className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>👨‍🎓</span> 500+
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">Active Students</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/60 dark:border-slate-800 shadow-xs">
                  <div className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>🎥</span> 1000+
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">Video Lectures</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/60 dark:border-slate-800 shadow-xs">
                  <div className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>📚</span> 50+
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">Courses</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/60 dark:border-slate-800 shadow-xs">
                  <div className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>✨</span> 100%
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">CBSE Aligned</p>
                </div>
              </div>

            </div>

            {/* Right Column: Generic LMS Dashboard Illustration (No personalized data or user info) */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-lg lg:max-w-none p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-5">
                
                {/* Browser Header Bar */}
                <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-400" />
                    <span className="w-3 h-3 rounded-full bg-amber-400" />
                    <span className="w-3 h-3 rounded-full bg-emerald-400" />
                    <span className="text-xs font-semibold text-slate-400 ml-2">cbctopper.in/learn</span>
                  </div>
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-300">
                    LMS Platform
                  </span>
                </div>

                {/* Generic Platform Banner */}
                <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/20 uppercase tracking-wider backdrop-blur-xs">
                      CBSE Class 11 & 12
                    </span>
                    <span className="text-xs font-medium text-blue-100">2026 Edition</span>
                  </div>
                  <h3 className="text-base font-extrabold tracking-tight">
                    Complete Academic Learning Portal
                  </h3>
                  <p className="text-xs text-blue-100 leading-relaxed font-normal">
                    Structured HD Video Lectures, Chapter Notes, Daily Practice Problems (DPP) & Test Series.
                  </p>
                </div>

                {/* 4 Feature Modules Preview */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#2563EB] dark:bg-blue-950 dark:text-blue-300 flex items-center justify-center font-bold text-xs">
                      🎥
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Video Lectures</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">1000+ HD Classes</p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
                    <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 flex items-center justify-center font-bold text-xs">
                      📄
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Smart Notes</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Organized PDFs</p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300 flex items-center justify-center font-bold text-xs">
                      📝
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">DPP & Practice</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Chapter Worksheets</p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center font-bold text-xs">
                      🏆
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Chapter Tests</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Mock Assessments</p>
                  </div>
                </div>

                {/* Static Feature Badges */}
                <div className="pt-2 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> 100% CBSE Aligned
                  </span>
                  <span>•</span>
                  <span>Mobile & Laptop Ready</span>
                  <span>•</span>
                  <span>Instant Access</span>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Why Choose CBC TOPPER Section */}
      <section className="py-16 lg:py-24 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 transition-colors">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Why Choose <span className="text-[#2563EB]">CBC TOPPER</span>?
            </h2>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mt-3 font-normal">
              Everything you need to study in one place.
            </p>
          </div>

          {/* 4 Feature Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            
            {/* Card 1: HD Video Lectures */}
            <div className="group bg-white dark:bg-slate-800/80 p-8 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[#2563EB] group-hover:text-white transition-all duration-300 shadow-xs">
                  <Video className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  HD Video Lectures
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Watch chapter-wise recorded lectures anytime.
                </p>
              </div>
            </div>

            {/* Card 2: Smart Notes */}
            <div className="group bg-white dark:bg-slate-800/80 p-8 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[#2563EB] group-hover:text-white transition-all duration-300 shadow-xs">
                  <FileText className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  Smart Notes
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Access organized study notes for every chapter.
                </p>
              </div>
            </div>

            {/* Card 3: DPP & Practice */}
            <div className="group bg-white dark:bg-slate-800/80 p-8 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[#2563EB] group-hover:text-white transition-all duration-300 shadow-xs">
                  <Layers className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  DPP & Practice
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Practice with chapter-wise DPPs and study materials.
                </p>
              </div>
            </div>

            {/* Card 4: Chapter-wise Tests */}
            <div className="group bg-white dark:bg-slate-800/80 p-8 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[#2563EB] group-hover:text-white transition-all duration-300 shadow-xs">
                  <Award className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  Chapter-wise Tests
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Revise your preparation with chapter-wise tests.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Available Courses Section */}
      <section id="courses" className="py-16 lg:py-24 bg-[#F6F8FC] dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800 transition-colors">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Available Courses
            </h2>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mt-2 font-normal">
              Choose your course and start learning.
            </p>

            {/* Category Filter Pills */}
            <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 ${
                    activeCategory === cat
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Responsive Course Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredCourses.map((course) => {
              const isPurchased = role === 'student' && currentUser?.enrolledCourseIds?.includes(course.id);
              const isGuest = role === 'guest';

              let buttonText = 'Buy Course';
              if (!isGuest && isPurchased) {
                buttonText = 'Start Learning';
              } else if (!isGuest && !isPurchased) {
                buttonText = 'Buy Now';
              }

              const handleButtonClick = () => {
                if (isGuest) {
                  onOpenLogin();
                } else if (!isPurchased) {
                  enrollCourse(course.id);
                  showToast('Course Enrolled!', `You have successfully enrolled in ${course.title}`, 'success');
                } else {
                  setSelectedCourseId(course.id);
                  setActiveView('course-page');
                }
              };

              return (
                <div
                  key={course.id}
                  className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Course Details */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Course Name */}
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white line-clamp-1 mb-2">
                        {course.title}
                      </h3>

                      {/* Short Description (1-2 lines) */}
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed mb-4">
                        {course.shortDescription}
                      </p>
                    </div>

                    {/* Meta Info: Total Chapters, Price & Action Button */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4 text-[#2563EB]" />
                          {course.totalChapters} Chapters
                        </span>
                        <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                          ₹{course.price}
                        </span>
                      </div>

                      {/* Button Logic */}
                      <button
                        onClick={handleButtonClick}
                        className={`w-full py-3 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
                          isPurchased
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                            : 'bg-[#2563EB] hover:bg-blue-700 text-white shadow-xs'
                        }`}
                      >
                        <span>{buttonText}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 4. Frequently Asked Questions Section */}
      <section id="faq" className="py-16 lg:py-24 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mt-3 font-normal">
            Find answers to common questions.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-all duration-200 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between p-5 text-left font-bold text-sm sm:text-base text-slate-900 dark:text-white focus:outline-none hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors"
                >
                  <span className="pr-4">{faq.q}</span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${isOpen ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-300 rotate-180' : 'bg-slate-50 text-slate-400 dark:bg-slate-800'}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div id="contact" />

    </div>
  );
};
