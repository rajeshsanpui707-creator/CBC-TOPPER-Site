import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import { Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, ArrowLeft, AlertCircle, Loader2, KeyRound } from 'lucide-react';
import { User, AdminUser } from '../../types/lms';
import { sheetsDataService } from '../../services/sheetsDataService';

export const AdminLoginPage: React.FC = () => {
  const { admins, setCurrentUser, setRole, setActiveView, showToast, setSessionToken } = useLms();
  
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanPassword = passwordInput.trim();

    if (!cleanEmail || !cleanPassword) {
      setErrorMessage('Please enter both Admin Email Address and Password.');
      return;
    }

    setIsLoading(true);

    // 1. Fetch live admin records directly from Google Sheets API
    let allAdmins: AdminUser[] = [...admins];
    try {
      const liveAdmins = await sheetsDataService.getAdmins();
      if (liveAdmins && liveAdmins.length > 0) {
        allAdmins = liveAdmins;
      }
    } catch (err) {}

    // 2. Permanent Super Admin Rule (admin.admin@gmail.com or admin@admin.com with password 'admin')
    const isSuperAdmin =
      (cleanEmail === 'admin.admin@gmail.com' || cleanEmail === 'admin@admin.com' || cleanEmail === 'admin@amin.com') &&
      cleanPassword === 'admin';

    // 3. Search for Admin record in Google Sheets data
    const matchedAdmin = allAdmins.find(
      (a) => String(a.email || '').trim().toLowerCase() === cleanEmail
    );

    // 4. Verification Logic
    if (isSuperAdmin) {
      const superAdminUser: User = {
        id: matchedAdmin?.id || 'ADM-001',
        name: matchedAdmin?.name || 'Rajesh Sharma (Super Admin)',
        email: cleanEmail,
        password: cleanPassword,
        mobile: '+91 98765 43210',
        googleEmail: cleanEmail,
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        enrolledCourseIds: [],
        status: 'active',
        joinDate: '2025-01-01',
        lastLogin: new Date().toLocaleString(),
        device: 'Desktop Administrator Gateway (9144admin)'
      };

      setCurrentUser(superAdminUser);
      setRole('admin');
      setSessionToken(`token_admin_${superAdminUser.id}_${Date.now()}`);
      window.location.hash = '9144admin';
      setActiveView('admin-dashboard');
      showToast('Admin Gateway Verified', 'Welcome Super Admin!', 'success');
      setIsLoading(false);

      sheetsDataService.recordLogin({ id: superAdminUser.id, name: superAdminUser.name, email: superAdminUser.email }, 'admin');
      return;
    }

    if (!matchedAdmin) {
      setErrorMessage('Access Denied: Invalid Admin Email Address or Password.');
      setIsLoading(false);
      return;
    }

    // Check account status in Google Sheets
    const statusClean = String(matchedAdmin.status || '').trim().toLowerCase();
    if (statusClean === 'inactive' || statusClean === 'blocked' || statusClean === 'disabled') {
      setErrorMessage('Account Deactivated: This Admin account is inactive or disabled in Google Sheets.');
      setIsLoading(false);
      return;
    }

    // Check password
    const expectedPassword = String(matchedAdmin.password || '').trim();
    if (cleanPassword !== expectedPassword) {
      setErrorMessage('Invalid Password. Please check your login credentials.');
      setIsLoading(false);
      return;
    }

    // Valid Active Google Sheets Admin -> Grant Full Admin Dashboard Access!
    const adminUser: User = {
      id: matchedAdmin.id || `ADM-${Date.now()}`,
      name: matchedAdmin.name || cleanEmail.split('@')[0],
      email: cleanEmail,
      password: expectedPassword,
      mobile: '+91 98765 43210',
      googleEmail: cleanEmail,
      role: 'admin',
      avatar: matchedAdmin.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      enrolledCourseIds: [],
      status: 'active',
      joinDate: matchedAdmin.joinDate || new Date().toISOString().split('T')[0],
      lastLogin: new Date().toLocaleString(),
      device: 'Desktop Administrator Gateway (9144admin)'
    };

    setCurrentUser(adminUser);
    setRole('admin');
    setSessionToken(`token_admin_${adminUser.id}_${Date.now()}`);
    window.location.hash = '9144admin';
    setActiveView('admin-dashboard');
    showToast('Admin Gateway Verified', `Welcome ${adminUser.name}!`, 'success');
    setIsLoading(false);

    sheetsDataService.recordLogin({ id: adminUser.id, name: adminUser.name, email: adminUser.email }, 'admin');
    return;
  };

  return (
    <div className="min-h-[calc(100vh-72px)] bg-slate-950 text-slate-100 font-sans flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      
      <div className="w-full max-w-md mx-auto space-y-8 flex flex-col items-center">
        
        {/* Top Header Logo */}
        <div 
          className="inline-flex items-center gap-3 cursor-pointer group"
          onClick={() => setActiveView('landing')}
        >
          <div className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center text-white font-extrabold text-2xl shadow-lg group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-7 h-7 text-white" />
          </div>
          <div className="text-left">
            <span className="font-extrabold text-2xl tracking-tight text-white block">
              CBC <span className="text-purple-400">TOPPER</span>
            </span>
            <span className="text-[10px] uppercase font-bold tracking-widest text-purple-400">
              Secret Gateway: 9144admin
            </span>
          </div>
        </div>

        {/* Secret Admin Authentication Card */}
        <div className="w-full bg-slate-900 rounded-[20px] p-8 sm:p-10 border border-purple-500/30 shadow-2xl space-y-6">
          
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 mx-auto flex items-center justify-center mb-3">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Administrator Gateway
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed">
              Enter authorized Administrator credentials to access the 9144admin Control Panel.
            </p>
          </div>

          {/* Inline Error */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs font-semibold flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Admin Login Form */}
          <form onSubmit={handleAdminLoginSubmit} className="space-y-5 pt-1">
            
            {/* Field 1: Admin Email */}
            <div className="space-y-1.5 text-left">
              <label className="block text-xs sm:text-sm font-semibold text-slate-300">
                Admin Email <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  disabled={isLoading}
                  placeholder="Enter admin email address"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all disabled:opacity-60"
                />
              </div>
            </div>

            {/* Field 2: Admin Password */}
            <div className="space-y-1.5 text-left">
              <label className="block text-xs sm:text-sm font-semibold text-slate-300">
                Admin Password <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  disabled={isLoading}
                  placeholder="Enter admin password"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="w-full pl-10 pr-12 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-6 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm shadow-lg hover:shadow-purple-600/30 transition-all duration-200 flex items-center justify-center gap-2 group mt-2 cursor-pointer disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Authenticate Admin</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

          </form>

        </div>

        {/* Back to Public Home */}
        <div>
          <button
            onClick={() => setActiveView('landing')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-400 hover:text-purple-400 transition-colors py-2 px-4 rounded-full hover:bg-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Public Website</span>
          </button>
        </div>

      </div>

    </div>
  );
};
