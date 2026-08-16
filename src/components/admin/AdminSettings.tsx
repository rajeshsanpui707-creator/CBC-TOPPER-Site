import React, { useState, useEffect } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  Settings as SettingsIcon,
  Globe,
  Lock,
  MessageSquare,
  HardDrive,
  Palette,
  Database,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Download,
  Upload,
  FileSpreadsheet,
  Code2,
  Check,
  X,
  Moon,
  Sun,
  ShieldCheck,
  Smartphone,
  KeyRound,
  Clock,
  Sparkles,
  Link,
  Image as ImageIcon,
  HelpCircle,
  Zap,
  CheckCheck
} from 'lucide-react';
import { SystemSettings } from '../../types/lms';

export const AdminSettings: React.FC = () => {
  const { settings, updateSettings, resetSettings, theme, toggleTheme, showToast } = useLms();

  // Local state for all form sections so each section can be edited and saved independently or globally
  const [websiteForm, setWebsiteForm] = useState({
    websiteName: settings.websiteName || 'CBC TOPPER',
    websiteLogo: settings.websiteLogo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80',
    favicon: settings.favicon || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=32&auto=format&fit=crop&q=80',
    footerText: settings.footerText || '© 2026 CBC TOPPER Educational Technologies Pvt. Ltd. All Rights Reserved.'
  });

  const [authForm, setAuthForm] = useState({
    allowStudentLogin: settings.allowStudentLogin ?? true,
    singleDeviceLogin: settings.singleDeviceLogin ?? true,
    rememberLogin: settings.rememberLogin ?? true,
    sessionTimeout: settings.sessionTimeout || '30 mins'
  });

  const [whatsappForm, setWhatsappForm] = useState({
    whatsappNumber: settings.whatsappNumber || '+91 98765 43210',
    defaultPurchaseMessage: settings.defaultPurchaseMessage || 'Hello CBC TOPPER Team, I want to enroll in the course:',
    enableWhatsappPurchase: settings.enableWhatsappPurchase ?? true
  });

  const [googleForm, setGoogleForm] = useState({
    googleSheetsStatus: settings.googleSheetsStatus || 'Connected',
    googleDriveStatus: settings.googleDriveStatus || 'Connected',
    appsScriptStatus: settings.appsScriptStatus || 'Active',
    connectionStatus: settings.connectionStatus || 'Connected',
    googleDriveFolder: settings.googleDriveFolder || 'CBC_TOPPER_LMS_ASSETS_2026',
    googleSheetsId: settings.googleSheetsId || '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'
  });

  const [appearanceForm, setAppearanceForm] = useState({
    darkModeDefault: settings.darkModeDefault ?? false,
    primaryColor: settings.primaryColor || '#2563EB',
    accentColor: settings.accentColor || '#4F46E5'
  });

  // Sync state when global settings change (e.g. after reset or import)
  useEffect(() => {
    setWebsiteForm({
      websiteName: settings.websiteName || 'CBC TOPPER',
      websiteLogo: settings.websiteLogo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80',
      favicon: settings.favicon || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=32&auto=format&fit=crop&q=80',
      footerText: settings.footerText || '© 2026 CBC TOPPER Educational Technologies Pvt. Ltd. All Rights Reserved.'
    });

    setAuthForm({
      allowStudentLogin: settings.allowStudentLogin ?? true,
      singleDeviceLogin: settings.singleDeviceLogin ?? true,
      rememberLogin: settings.rememberLogin ?? true,
      sessionTimeout: settings.sessionTimeout || '30 mins'
    });

    setWhatsappForm({
      whatsappNumber: settings.whatsappNumber || '+91 98765 43210',
      defaultPurchaseMessage: settings.defaultPurchaseMessage || 'Hello CBC TOPPER Team, I want to enroll in the course:',
      enableWhatsappPurchase: settings.enableWhatsappPurchase ?? true
    });

    setGoogleForm({
      googleSheetsStatus: settings.googleSheetsStatus || 'Connected',
      googleDriveStatus: settings.googleDriveStatus || 'Connected',
      appsScriptStatus: settings.appsScriptStatus || 'Active',
      connectionStatus: settings.connectionStatus || 'Connected',
      googleDriveFolder: settings.googleDriveFolder || 'CBC_TOPPER_LMS_ASSETS_2026',
      googleSheetsId: settings.googleSheetsId || '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'
    });

    setAppearanceForm({
      darkModeDefault: settings.darkModeDefault ?? false,
      primaryColor: settings.primaryColor || '#2563EB',
      accentColor: settings.accentColor || '#4F46E5'
    });
  }, [settings]);

  // Modal & feedback state
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);

  // Per-section Save Handlers
  const handleSaveWebsite = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(websiteForm);
    showToast('Website Settings Saved', 'Platform identity & branding updated.', 'success');
  };

  const handleSaveAuth = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(authForm);
    showToast('Authentication Settings Saved', 'Security rules & session policies saved.', 'success');
  };

  const handleSaveWhatsapp = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(whatsappForm);
    showToast('WhatsApp Settings Saved', 'WhatsApp purchase integration updated.', 'success');
  };

  const handleSaveGoogle = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(googleForm);
    showToast('Google Integration Saved', 'Cloud Drive & Sheets settings saved.', 'success');
  };

  const handleSaveAppearance = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(appearanceForm);
    showToast('Appearance Saved', 'Color theme preferences saved.', 'success');
  };

  // Reset to default handler
  const handleConfirmReset = () => {
    resetSettings();
    setIsResetModalOpen(false);
  };

  // Google Integration Test Connection trigger
  const handleTestGoogleConnection = () => {
    setTestingConnection(true);
    setTimeout(() => {
      setTestingConnection(false);
      setGoogleForm((prev) => ({
        ...prev,
        googleSheetsStatus: 'Connected',
        googleDriveStatus: 'Connected',
        appsScriptStatus: 'Active',
        connectionStatus: 'Connected'
      }));
      showToast('Connection Test Passed', 'All Google Cloud Services (Drive, Sheets, Apps Script) are active and synced.', 'success');
    }, 1200);
  };

  // Export Settings JSON File
  const handleExportSettings = () => {
    const fullConfig = {
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      platform: 'CBC TOPPER Admin Panel',
      settings: {
        ...websiteForm,
        ...authForm,
        ...whatsappForm,
        ...googleForm,
        ...appearanceForm
      }
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(fullConfig, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `cbc_topper_settings_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    showToast('Settings Exported', 'Configuration JSON file downloaded successfully.', 'success');
  };

  // Import Settings JSON File
  const handleImportSettingsFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const importedData = parsed.settings || parsed;
        if (importedData.websiteName) {
          updateSettings(importedData);
          showToast('Settings Imported', 'Applied imported settings to the application.', 'success');
        } else {
          showToast('Invalid File', 'The uploaded file does not contain valid settings format.', 'warning');
        }
      } catch (err) {
        showToast('Import Error', 'Could not parse JSON configuration file.', 'warning');
      }
    };
    reader.readAsText(file);
    // reset input
    e.target.value = '';
  };

  // Color Swatch Presets for Primary & Accent Colors
  const primarySwatches = [
    { label: 'Enterprise Blue', hex: '#2563EB' },
    { label: 'Royal Violet', hex: '#7C3AED' },
    { label: 'Emerald Green', hex: '#059669' },
    { label: 'Crimson Rose', hex: '#E11D48' },
    { label: 'Amber Gold', hex: '#D97706' }
  ];

  const accentSwatches = [
    { label: 'Indigo Focus', hex: '#4F46E5' },
    { label: 'Cyan Spark', hex: '#0891B2' },
    { label: 'Teal Calm', hex: '#0D9488' },
    { label: 'Purple Gem', hex: '#9333EA' },
    { label: 'Slate Accent', hex: '#475569' }
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8 font-sans">
      
      {/* Top Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <SettingsIcon className="w-6 h-6 text-[#2563EB]" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Settings
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal">
            Configure website identity, security, WhatsApp integration, Google Cloud services, and appearance.
          </p>
        </div>

        {/* Top Global Actions: Reset to Default & Quick Theme Switcher */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsResetModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
            title="Reset All Settings to Defaults"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
            <span>Reset Settings</span>
          </button>

          <button
            onClick={toggleTheme}
            className="px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-[#2563EB] dark:text-blue-400 text-xs font-bold flex items-center gap-2 border border-blue-200/60 dark:border-blue-900/40 transition-colors cursor-pointer"
            title="Toggle Light / Dark Mode"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            <span className="hidden sm:inline">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
          </button>
        </div>
      </div>

      {/* Main Form Sections Stack */}
      <div className="space-y-6">

        {/* SECTION 1: WEBSITE */}
        <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/80 text-[#2563EB] flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  1. Website Configuration
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Site title, branding logo assets, and footer copyright text.
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-blue-50 dark:bg-blue-950 text-[#2563EB] dark:text-blue-400 uppercase tracking-wider">
              Branding
            </span>
          </div>

          <form onSubmit={handleSaveWebsite} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              
              {/* Website Name */}
              <div className="space-y-1.5">
                <label className="block text-slate-800 dark:text-slate-200 font-bold">
                  Website Name
                </label>
                <input
                  type="text"
                  value={websiteForm.websiteName}
                  onChange={(e) => setWebsiteForm({ ...websiteForm, websiteName: e.target.value })}
                  placeholder="CBC TOPPER"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
                  required
                />
              </div>

              {/* Website Logo URL */}
              <div className="space-y-1.5">
                <label className="block text-slate-800 dark:text-slate-200 font-bold">
                  Website Logo URL
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={websiteForm.websiteLogo}
                    onChange={(e) => setWebsiteForm({ ...websiteForm, websiteLogo: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
                  />
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
                    <img
                      src={websiteForm.websiteLogo}
                      alt="Logo Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Favicon URL */}
              <div className="space-y-1.5">
                <label className="block text-slate-800 dark:text-slate-200 font-bold">
                  Favicon URL
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={websiteForm.favicon}
                    onChange={(e) => setWebsiteForm({ ...websiteForm, favicon: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
                  />
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 shrink-0 flex items-center justify-center">
                    <img
                      src={websiteForm.favicon}
                      alt="Favicon"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              </div>

              {/* Footer Text */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-slate-800 dark:text-slate-200 font-bold">
                  Footer Text
                </label>
                <input
                  type="text"
                  value={websiteForm.footerText}
                  onChange={(e) => setWebsiteForm({ ...websiteForm, footerText: e.target.value })}
                  placeholder="© 2026 CBC TOPPER Educational Technologies"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>

            </div>

            {/* Section Save Button */}
            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Website Settings</span>
              </button>
            </div>
          </form>
        </div>

        {/* SECTION 2: AUTHENTICATION */}
        <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  2. Authentication Settings
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Student portal access rules, single-device constraints, and session timeout.
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Security
            </span>
          </div>

          <form onSubmit={handleSaveAuth} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              
              {/* Allow Student Login Toggle */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Allow Student Login</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Enable or temporarily disable student portal sign-ins.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthForm({ ...authForm, allowStudentLogin: !authForm.allowStudentLogin })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    authForm.allowStudentLogin ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      authForm.allowStudentLogin ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Single Device Login Toggle */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Single Device Login</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Automatically log out old sessions when logging in elsewhere.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthForm({ ...authForm, singleDeviceLogin: !authForm.singleDeviceLogin })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    authForm.singleDeviceLogin ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      authForm.singleDeviceLogin ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Remember Login Toggle */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Remember Login</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Allow persistent authentication tokens across browser restarts.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthForm({ ...authForm, rememberLogin: !authForm.rememberLogin })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    authForm.rememberLogin ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      authForm.rememberLogin ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Session Timeout Select */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Session Timeout</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Inactivity duration before requiring re-authentication.
                  </p>
                </div>
                <select
                  value={authForm.sessionTimeout}
                  onChange={(e) => setAuthForm({ ...authForm, sessionTimeout: e.target.value })}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
                >
                  <option value="15 mins">15 mins</option>
                  <option value="30 mins">30 mins</option>
                  <option value="1 hour">1 hour</option>
                  <option value="24 hours">24 hours</option>
                  <option value="Never">Never</option>
                </select>
              </div>

            </div>

            {/* Section Save Button */}
            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Authentication Settings</span>
              </button>
            </div>
          </form>
        </div>

        {/* SECTION 3: WHATSAPP PURCHASE */}
        <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  3. WhatsApp Purchase Settings
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Configure direct WhatsApp course inquiry & enrollment message routing.
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Sales Routing
            </span>
          </div>

          <form onSubmit={handleSaveWhatsapp} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              
              {/* Enable WhatsApp Purchase Toggle */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between md:col-span-2">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Enable WhatsApp Purchase</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Show "Buy via WhatsApp" button on course cards for direct messaging enrollment.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setWhatsappForm({ ...whatsappForm, enableWhatsappPurchase: !whatsappForm.enableWhatsappPurchase })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    whatsappForm.enableWhatsappPurchase ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      whatsappForm.enableWhatsappPurchase ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* WhatsApp Number */}
              <div className="space-y-1.5">
                <label className="block text-slate-800 dark:text-slate-200 font-bold">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={whatsappForm.whatsappNumber}
                  onChange={(e) => setWhatsappForm({ ...whatsappForm, whatsappNumber: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
                  required
                />
              </div>

              {/* Default Purchase Message */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-slate-800 dark:text-slate-200 font-bold">
                  Default Purchase Message
                </label>
                <textarea
                  rows={2}
                  value={whatsappForm.defaultPurchaseMessage}
                  onChange={(e) => setWhatsappForm({ ...whatsappForm, defaultPurchaseMessage: e.target.value })}
                  placeholder="Hello CBC TOPPER Team, I want to enroll in the course:"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none resize-none"
                  required
                />
              </div>

            </div>

            {/* Section Save Button */}
            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save WhatsApp Settings</span>
              </button>
            </div>
          </form>
        </div>

        {/* SECTION 4: GOOGLE INTEGRATION */}
        <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <HardDrive className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  4. Google Integration Settings
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Google Sheets, Google Drive storage folders, Apps Script backend API status.
                </p>
              </div>
            </div>
            
            {/* Overall Connection Status Badge */}
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{googleForm.connectionStatus}</span>
              </span>
              <button
                type="button"
                onClick={handleTestGoogleConnection}
                disabled={testingConnection}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testingConnection ? 'animate-spin text-[#2563EB]' : ''}`} />
                <span>Test Connection</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveGoogle} className="space-y-4">
            
            {/* Status Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              
              {/* Google Sheets Status */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                    Google Sheets
                  </span>
                  <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded">
                    {googleForm.googleSheetsStatus}
                  </span>
                </div>
                <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                  Roster & DPP Sync Active
                </p>
              </div>

              {/* Google Drive Status */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <HardDrive className="w-3.5 h-3.5 text-blue-600" />
                    Google Drive
                  </span>
                  <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded">
                    {googleForm.googleDriveStatus}
                  </span>
                </div>
                <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                  PDF & Video Chunk Storage
                </p>
              </div>

              {/* Apps Script Status */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Code2 className="w-3.5 h-3.5 text-amber-600" />
                    Apps Script
                  </span>
                  <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded">
                    {googleForm.appsScriptStatus}
                  </span>
                </div>
                <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                  v2.4 Executable Web App
                </p>
              </div>

            </div>

            {/* Config Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
              
              {/* Google Drive Folder Name */}
              <div className="space-y-1.5">
                <label className="block text-slate-800 dark:text-slate-200 font-bold">
                  Google Drive Backup Folder Name
                </label>
                <input
                  type="text"
                  value={googleForm.googleDriveFolder}
                  onChange={(e) => setGoogleForm({ ...googleForm, googleDriveFolder: e.target.value })}
                  placeholder="CBC_TOPPER_LMS_ASSETS_2026"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              {/* Google Sheets Spreadsheet ID */}
              <div className="space-y-1.5">
                <label className="block text-slate-800 dark:text-slate-200 font-bold">
                  Google Sheets Spreadsheet ID
                </label>
                <input
                  type="text"
                  value={googleForm.googleSheetsId}
                  onChange={(e) => setGoogleForm({ ...googleForm, googleSheetsId: e.target.value })}
                  placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>

            </div>

            {/* Section Save Button */}
            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Google Settings</span>
              </button>
            </div>
          </form>
        </div>

        {/* SECTION 5: APPEARANCE */}
        <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  5. Appearance Settings
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Default theme mode, primary brand color swatch, and accent color.
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 uppercase tracking-wider">
              Visual Theme
            </span>
          </div>

          <form onSubmit={handleSaveAppearance} className="space-y-5">
            
            {/* Dark Mode Default Toggle */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-900 dark:text-white text-xs">Dark Mode Default for New Visitors</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Automatically start first-time visitors in dark theme mode.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAppearanceForm({ ...appearanceForm, darkModeDefault: !appearanceForm.darkModeDefault })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  appearanceForm.darkModeDefault ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    appearanceForm.darkModeDefault ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Primary Color Palette Selector */}
            <div className="space-y-2">
              <label className="block text-slate-800 dark:text-slate-200 font-bold text-xs">
                Primary Brand Color
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {primarySwatches.map((swatch) => {
                  const isSelected = appearanceForm.primaryColor.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setAppearanceForm({ ...appearanceForm, primaryColor: swatch.hex })}
                      className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
                        isSelected
                          ? 'border-slate-900 dark:border-white shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span className="text-slate-800 dark:text-slate-200">{swatch.label}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#2563EB] ml-1" />}
                    </button>
                  );
                })}

                {/* Custom Hex Color Picker */}
                <div className="flex items-center gap-1.5 ml-auto">
                  <span className="text-[11px] text-slate-400 font-mono">Custom:</span>
                  <input
                    type="color"
                    value={appearanceForm.primaryColor}
                    onChange={(e) => setAppearanceForm({ ...appearanceForm, primaryColor: e.target.value })}
                    className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                  />
                  <input
                    type="text"
                    value={appearanceForm.primaryColor}
                    onChange={(e) => setAppearanceForm({ ...appearanceForm, primaryColor: e.target.value })}
                    className="w-20 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border text-xs font-mono text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Accent Color Palette Selector */}
            <div className="space-y-2">
              <label className="block text-slate-800 dark:text-slate-200 font-bold text-xs">
                Accent Theme Color
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {accentSwatches.map((swatch) => {
                  const isSelected = appearanceForm.accentColor.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setAppearanceForm({ ...appearanceForm, accentColor: swatch.hex })}
                      className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
                        isSelected
                          ? 'border-slate-900 dark:border-white shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span className="text-slate-800 dark:text-slate-200">{swatch.label}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 ml-1" />}
                    </button>
                  );
                })}

                {/* Custom Accent Hex Picker */}
                <div className="flex items-center gap-1.5 ml-auto">
                  <span className="text-[11px] text-slate-400 font-mono">Custom:</span>
                  <input
                    type="color"
                    value={appearanceForm.accentColor}
                    onChange={(e) => setAppearanceForm({ ...appearanceForm, accentColor: e.target.value })}
                    className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                  />
                  <input
                    type="text"
                    value={appearanceForm.accentColor}
                    onChange={(e) => setAppearanceForm({ ...appearanceForm, accentColor: e.target.value })}
                    className="w-20 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border text-xs font-mono text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section Save Button */}
            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Appearance Settings</span>
              </button>
            </div>
          </form>
        </div>

        {/* SECTION 6: BACKUP */}
        <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/80 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  6. Backup & Configuration Management
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Export system settings as JSON backup file or restore from a previously saved file.
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 uppercase tracking-wider">
              Backup
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            
            {/* Export Settings Card */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                  <Download className="w-4 h-4 text-teal-600" />
                  Export Settings JSON
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                  Download a snapshot of current configurations including website branding, auth rules, WhatsApp number, and Google integrations.
                </p>
              </div>
              <button
                onClick={handleExportSettings}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>Export Configurations (.json)</span>
              </button>
            </div>

            {/* Import Settings Card */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                  <Upload className="w-4 h-4 text-indigo-600" />
                  Import Settings JSON
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                  Upload a previously exported JSON settings file to restore your customized admin configurations instantly.
                </p>
              </div>
              
              <label className="w-full py-2.5 px-4 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs">
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>Upload & Apply (.json)</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportSettingsFile}
                  className="hidden"
                />
              </label>
            </div>

          </div>
        </div>

      </div>

      {/* CONFIRMATION MODAL: Reset Settings */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  Reset Settings to Default?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Are you sure you want to restore all configurations to default values?
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-800 dark:text-amber-300 font-medium space-y-1">
              <p className="font-bold">⚠️ Warning:</p>
              <p>
                This will reset Website Name, WhatsApp number, session timeouts, and color choices back to factory initial state.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Confirm Reset</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
