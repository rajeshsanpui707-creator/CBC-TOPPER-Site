import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, AlertCircle, ShieldCheck, KeyRound, Loader2 } from 'lucide-react';
import { User, Role } from '../../types/lms';
import { sheetsDataService } from '../../services/sheetsDataService';

export const LoginPage: React.FC = () => {
  const { students, setCurrentUser, setRole, setActiveView, showToast, setSessionToken } = useLms();
  
  // Login Form States
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Status states
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanPassword = passwordInput.trim();

    if (!cleanEmail || !cleanPassword) {
      setErrorMessage('Please enter both email address and password.');
      return;
    }

    setIsLoading(true);

    // 1. Admin Login Attempt on Student Portal
    if (cleanEmail === 'admin.admin@gmail.com' || cleanEmail === 'admin@admin.com' || cleanEmail === 'admin@amin.com') {
      setErrorMessage('Administrative login is restricted. Please access via the secret gateway address (9144admin).');
      setIsLoading(false);
      return;
    }

    // 2. Check in-memory students array first
    let matchedStudent = (students || []).find((s) => {
      const sEmail = String(s.email || '').trim().toLowerCase();
      const sGoogle = String(s.googleEmail || '').trim().toLowerCase();
      return sEmail === cleanEmail || (sGoogle !== '' && sGoogle === cleanEmail);
    });

    // 3. Fallback: if not found in memory, query Google Sheets API in real-time
    if (!matchedStudent && cleanEmail !== 'rajes@gmail.com') {
      try {
        const liveStudents = await sheetsDataService.getStudents();
        if (liveStudents && liveStudents.length > 0) {
          matchedStudent = liveStudents.find((s) => {
            const sEmail = String(s.email || '').trim().toLowerCase();
            const sGoogle = String(s.googleEmail || '').trim().toLowerCase();
            return sEmail === cleanEmail || (sGoogle !== '' && sGoogle === cleanEmail);
          });
        }
      } catch (err) {}
    }

    const isRajesh = cleanEmail === 'rajes@gmail.com';

    if (matchedStudent || isRajesh) {
      const expectedPassword = String(matchedStudent?.password || (isRajesh ? 'Raja@321' : ''));

      // Verify password
      if (expectedPassword !== '' && cleanPassword !== expectedPassword) {
        setErrorMessage('Invalid Password. Please check your login credentials.');
        setIsLoading(false);
        return;
      }

      const studentUser: User = matchedStudent
        ? {
            ...matchedStudent,
            name: matchedStudent.name || cleanEmail.split('@')[0],
            mobile: String(matchedStudent.mobile || ''),
            classLevel: String(matchedStudent.classLevel || 'Class 12'),
            role: 'student',
            avatar: matchedStudent.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
            enrolledCourseIds: Array.isArray(matchedStudent.enrolledCourseIds)
              ? matchedStudent.enrolledCourseIds
              : typeof matchedStudent.enrolledCourseIds === 'string' && (matchedStudent.enrolledCourseIds as string).trim() !== ''
              ? (matchedStudent.enrolledCourseIds as string).split(',').map((id) => id.trim())
              : []
          }
        : {
            id: 'std-rajesh',
            name: 'Rajesh',
            email: 'rajes@gmail.com',
            password: 'Raja@321',
            googleEmail: 'rajes@gmail.com',
            mobile: '+91 98765 00000',
            classLevel: 'Class 12',
            role: 'student',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
            enrolledCourseIds: ['course-1'],
            status: 'active',
            joinDate: '2026-01-01',
            lastLogin: new Date().toLocaleString(),
            device: 'Student Portal Client'
          };

      if (studentUser.status === 'blocked') {
        setErrorMessage('Your account is suspended. Please contact platform administration.');
        setIsLoading(false);
        return;
      }

      setCurrentUser(studentUser);
      setRole('student');
      setSessionToken(`token_student_${Date.now()}`);
      setActiveView('student-dashboard');
      showToast(`Welcome ${studentUser.name}!`, 'Logged into Student Dashboard.', 'success');
      setIsLoading(false);

      // Asynchronously record login audit log in background
      sheetsDataService.recordLogin({ id: studentUser.id, name: studentUser.name, email: studentUser.email }, 'student');
      return;
    }

    setErrorMessage('Invalid Email Address or Password. Student record not found in Google Sheet.');
    setIsLoading(false);
  };

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[#F6F8FC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      
      <div className="w-full max-w-md mx-auto space-y-8 flex flex-col items-center">
        
        {/* Top: CBC TOPPER Logo */}
        <div 
          className="inline-flex items-center gap-3 cursor-pointer group" 
          onClick={() => setActiveView('landing')}
        >
          <div className="w-12 h-12 bg-[#2563EB] rounded-2xl flex items-center justify-center text-white font-extrabold text-2xl italic shadow-md group-hover:scale-105 transition-transform">
            C
          </div>
          <span className="font-extrabold text-3xl tracking-tight text-slate-900 dark:text-white">
            CBC <span className="text-[#2563EB]">TOPPER</span>
          </span>
        </div>

        {/* Center: Email & Password Authentication Card */}
        <div className="w-full bg-white dark:bg-slate-900 rounded-[16px] p-8 sm:p-10 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          
          {/* Card Title & Description */}
          <div className="space-y-2 text-center">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Sign In to Your Account
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal leading-relaxed">
              Enter your email address and password to access the platform.
            </p>
          </div>

          {/* Inline Error Message */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-5 pt-1">
            
            {/* Field 1: Email Address */}
            <div className="space-y-1.5 text-left">
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  disabled={isLoading}
                  placeholder="Enter your email address"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-all disabled:opacity-60"
                />
              </div>
            </div>

            {/* Field 2: Password */}
            <div className="space-y-1.5 text-left">
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  disabled={isLoading}
                  placeholder="Enter your password"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="w-full pl-10 pr-12 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-all disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Primary Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-6 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-sm shadow-xs hover:shadow-md transition-all duration-200 flex items-center justify-center gap-2 group mt-2 cursor-pointer disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

          </form>

        </div>

        {/* Bottom: Back to Home */}
        <div>
          <button
            onClick={() => setActiveView('landing')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors py-2 px-4 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
        </div>

      </div>

    </div>
  );
};
