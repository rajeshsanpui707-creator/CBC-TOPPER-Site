import React, { useState, useMemo } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  Search,
  Filter,
  RefreshCw,
  Calendar,
  Trash2,
  Eye,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Copy,
  Check,
  X,
  ShieldAlert,
  Laptop,
  User as UserIcon,
  Clock,
  Lock,
  UserX,
  UserCheck,
  Upload,
  BookPlus,
  Sliders,
  LogOut,
  LogIn,
  MoreVertical,
  Activity,
  Layers,
  Sparkles
} from 'lucide-react';
import { ActivityLog, LogActionCategory, LogStatus } from '../../types/lms';

export const AdminLogs: React.FC = () => {
  const { activityLogs, deleteLog, clearLogs, showToast } = useLms();

  // Top Toolbar Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<LogActionCategory>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | LogStatus>('All');
  const [dateRange, setDateRange] = useState<'all' | 'today' | '7days' | '30days'>('all');
  
  // Refresh Spin animation state
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Modal States
  const [selectedLogForDetails, setSelectedLogForDetails] = useState<ActivityLog | null>(null);
  const [logToDelete, setLogToDelete] = useState<ActivityLog | null>(null);
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false);

  // Copy IP Feedback State
  const [copiedIp, setCopiedIp] = useState<string | null>(null);

  // Category Options
  const categories: LogActionCategory[] = [
    'All',
    'Login',
    'Logout',
    'Course Assigned',
    'Content Uploaded',
    'Student Blocked',
    'Student Unblocked',
    'Settings Changed'
  ];

  // Manual Refresh Handler
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showToast('Logs Updated', 'System audit logs refreshed successfully.', 'info');
    }, 500);
  };

  // Copy IP Address helper
  const handleCopyIp = (ip: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(ip);
    setCopiedIp(ip);
    showToast('IP Copied', `Copied ${ip} to clipboard.`, 'info');
    setTimeout(() => setCopiedIp(null), 2000);
  };

  // Category Icon helper
  const renderCategoryBadgeIcon = (category: LogActionCategory) => {
    switch (category) {
      case 'Login':
        return <LogIn className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />;
      case 'Logout':
        return <LogOut className="w-3.5 h-3.5 text-slate-500" />;
      case 'Course Assigned':
        return <BookPlus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />;
      case 'Content Uploaded':
        return <Upload className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
      case 'Student Blocked':
        return <UserX className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />;
      case 'Student Unblocked':
        return <UserCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />;
      case 'Settings Changed':
        return <Sliders className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
      default:
        return <Activity className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  // Status Badge Renderer
  const renderStatusBadge = (status: LogStatus) => {
    switch (status) {
      case 'success':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-900/60 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span>Success</span>
          </span>
        );
      case 'warning':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200/80 dark:border-amber-900/60 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
            <span>Warning</span>
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/60 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
            <span>Failed</span>
          </span>
        );
    }
  };

  // Filtered & Sorted Logs (Newest logs first)
  const filteredLogs = useMemo(() => {
    return activityLogs
      .filter((log) => {
        // Search Term Filter
        const query = searchTerm.toLowerCase().trim();
        const matchesSearch =
          !query ||
          log.userName.toLowerCase().includes(query) ||
          (log.userEmail && log.userEmail.toLowerCase().includes(query)) ||
          log.action.toLowerCase().includes(query) ||
          log.ipAddress.toLowerCase().includes(query) ||
          log.deviceInfo.toLowerCase().includes(query) ||
          log.details.toLowerCase().includes(query);

        // Category Filter
        const matchesCategory =
          selectedCategory === 'All' || log.actionCategory === selectedCategory;

        // Status Filter
        const matchesStatus =
          selectedStatus === 'All' || log.status === selectedStatus;

        // Date Range Filter
        let matchesDate = true;
        if (dateRange !== 'all') {
          const logDate = new Date(log.timestamp.replace(' ', 'T')).getTime();
          const now = Date.now();
          if (dateRange === 'today') {
            const oneDayMs = 24 * 60 * 60 * 1000;
            matchesDate = now - logDate <= oneDayMs;
          } else if (dateRange === '7days') {
            const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
            matchesDate = now - logDate <= sevenDaysMs;
          } else if (dateRange === '30days') {
            const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
            matchesDate = now - logDate <= thirtyDaysMs;
          }
        }

        return matchesSearch && matchesCategory && matchesStatus && matchesDate;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [activityLogs, searchTerm, selectedCategory, selectedStatus, dateRange]);

  // Pagination Logic
  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / itemsPerPage));
  const validCurrentPage = Math.min(currentPage, totalPages);
  
  const paginatedLogs = useMemo(() => {
    const startIdx = (validCurrentPage - 1) * itemsPerPage;
    return filteredLogs.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredLogs, validCurrentPage, itemsPerPage]);

  // Export CSV Handler
  const handleExportCSV = () => {
    if (filteredLogs.length === 0) {
      showToast('No Data to Export', 'There are no log entries matching your filter.', 'warning');
      return;
    }

    const headers = ['ID,Date & Time,User Name,User Email,Role,Category,Action,IP Address,Device,Status,Details'];
    const rows = filteredLogs.map((log) => [
      log.id,
      `"${log.timestamp}"`,
      `"${log.userName}"`,
      `"${log.userEmail || ''}"`,
      `"${log.userRole || 'User'}"`,
      `"${log.actionCategory}"`,
      `"${log.action.replace(/"/g, '""')}"`,
      `"${log.ipAddress}"`,
      `"${log.deviceInfo}"`,
      `"${log.status}"`,
      `"${log.details.replace(/"/g, '""')}"`
    ].join(','));

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `system_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Logs Exported', `Downloaded ${filteredLogs.length} log records as CSV.`, 'success');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans">
      
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#2563EB]" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              System Logs
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal">
            Track important activities across the platform.
          </p>
        </div>

        {/* Right Header Actions: Export CSV & Clear All Logs */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Export CSV"
          >
            <Download className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span>Export CSV</span>
          </button>

          {activityLogs.length > 0 && (
            <button
              onClick={() => setIsClearAllModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-1.5 border border-rose-200/60 dark:border-rose-900/40 transition-colors cursor-pointer"
              title="Clear All Logs"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Logs</span>
            </button>
          )}
        </div>
      </div>

      {/* Top Toolbar Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 space-y-4">
        
        {/* Row 1: Search, Date Range & Refresh */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
          
          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search user, IP, action, or details..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-9 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:border-[#2563EB] focus:outline-none"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Controls: Date Range, Status Filter & Refresh */}
          <div className="flex items-center gap-2.5 w-full lg:w-auto justify-between lg:justify-end">
            
            {/* Status Filter Dropdown */}
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value as any);
                  setCurrentPage(1);
                }}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="success">🟢 Success</option>
                <option value="warning">🟡 Warning</option>
                <option value="failed">🔴 Failed</option>
              </select>
            </div>

            {/* Date Range Selector */}
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
              <select
                value={dateRange}
                onChange={(e) => {
                  setDateRange(e.target.value as any);
                  setCurrentPage(1);
                }}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="all">Date: All Time</option>
                <option value="today">Date: Today</option>
                <option value="7days">Date: Last 7 Days</option>
                <option value="30days">Date: Last 30 Days</option>
              </select>
            </div>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold transition-colors cursor-pointer shrink-0"
              title="Refresh Logs"
            >
              <RefreshCw
                className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#2563EB]' : ''}`}
              />
            </button>

          </div>

        </div>

        {/* Row 2: Category Filter Horizontal Tabs / Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none border-t border-slate-100 dark:border-slate-800 pt-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
            Category:
          </span>
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {renderCategoryBadgeIcon(cat)}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

      </div>

      {/* Logs Table Container */}
      <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            
            {/* Table Header */}
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-extrabold uppercase text-[10px] tracking-wider">
                <th className="py-3.5 px-4">Date & Time</th>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">IP Address</th>
                <th className="py-3.5 px-4">Device</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-800 dark:text-slate-200 font-normal">
              {paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
                      <ShieldAlert className="w-6 h-6" />
                    </div>
                    <p className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                      No logs found matching your filters.
                    </p>
                    <p className="text-xs text-slate-400">
                      Try adjusting search keyword or resetting category filters.
                    </p>
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedCategory('All');
                        setSelectedStatus('All');
                        setDateRange('all');
                      }}
                      className="mt-2 px-3.5 py-1.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
                    >
                      Reset All Filters
                    </button>
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLogForDetails(log)}
                    className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                  >
                    
                    {/* 1. Date & Time */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{log.timestamp}</span>
                      </div>
                    </td>

                    {/* 2. User */}
                    <td className="py-3.5 px-4">
                      <div className="min-w-[140px]">
                        <p className="font-extrabold text-slate-900 dark:text-white truncate">
                          {log.userName}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate font-sans">
                          {log.userEmail || 'system@cbctopper.com'}
                        </p>
                      </div>
                    </td>

                    {/* 3. Action */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2 min-w-[180px]">
                        <span className="p-1 rounded-md bg-slate-100 dark:bg-slate-800 shrink-0">
                          {renderCategoryBadgeIcon(log.actionCategory)}
                        </span>
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white">
                            {log.action}
                          </span>
                          <span className="block text-[10px] text-slate-400 font-medium truncate max-w-[220px]">
                            {log.details}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* 4. IP Address */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md">
                        <span>{log.ipAddress}</span>
                        <button
                          onClick={(e) => handleCopyIp(log.ipAddress, e)}
                          className="hover:text-[#2563EB] transition-colors p-0.5 rounded"
                          title="Copy IP"
                        >
                          {copiedIp === log.ipAddress ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* 5. Device */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                        <Laptop className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[140px] text-[11px] font-medium">
                          {log.deviceInfo}
                        </span>
                      </div>
                    </td>

                    {/* 6. Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {renderStatusBadge(log.status)}
                    </td>

                    {/* 7. Details Action Button */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => setSelectedLogForDetails(log)}
                          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-[#2563EB] hover:bg-blue-50 dark:hover:bg-blue-950/60 transition-colors cursor-pointer"
                          title="View Log Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setLogToDelete(log)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                          title="Delete Log"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Toolbar */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/50">
          
          {/* Left: Info */}
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-3">
            <span>
              Showing <strong className="text-slate-900 dark:text-white font-bold">{filteredLogs.length === 0 ? 0 : (validCurrentPage - 1) * itemsPerPage + 1}</strong> to{' '}
              <strong className="text-slate-900 dark:text-white font-bold">
                {Math.min(validCurrentPage * itemsPerPage, filteredLogs.length)}
              </strong>{' '}
              of <strong className="text-slate-900 dark:text-white font-bold">{filteredLogs.length}</strong> logs
            </span>

            {/* Per page selector */}
            <div className="flex items-center gap-1.5 ml-2">
              <span className="text-[11px]">Show:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>

          {/* Right: Page Navigation Controls */}
          <div className="flex items-center gap-1.5">
            
            {/* Previous Page */}
            <button
              disabled={validCurrentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>

            {/* Page numbers */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => {
              if (
                pg === 1 ||
                pg === totalPages ||
                (pg >= validCurrentPage - 1 && pg <= validCurrentPage + 1)
              ) {
                return (
                  <button
                    key={pg}
                    onClick={() => setCurrentPage(pg)}
                    className={`w-8 h-8 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                      validCurrentPage === pg
                        ? 'bg-[#2563EB] text-white shadow-xs'
                        : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {pg}
                  </button>
                );
              }
              if (pg === validCurrentPage - 2 || pg === validCurrentPage + 2) {
                return (
                  <span key={pg} className="px-1 text-slate-400 font-bold">
                    ..
                  </span>
                );
              }
              return null;
            })}

            {/* Next Page */}
            <button
              disabled={validCurrentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>

          </div>

        </div>

      </div>

      {/* MODAL 1: View Log Details Modal */}
      {selectedLogForDetails && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#2563EB]" />
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  System Audit Log Inspector
                </h3>
              </div>
              <button
                onClick={() => setSelectedLogForDetails(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content Body */}
            <div className="space-y-4 text-xs">
              
              {/* Status Header Banner */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {renderCategoryBadgeIcon(selectedLogForDetails.actionCategory)}
                  <span className="font-extrabold text-slate-900 dark:text-white text-xs">
                    {selectedLogForDetails.actionCategory}
                  </span>
                </div>
                {renderStatusBadge(selectedLogForDetails.status)}
              </div>

              {/* Grid Properties */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400">Log ID</span>
                  <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                    {selectedLogForDetails.id}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400">Timestamp</span>
                  <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                    {selectedLogForDetails.timestamp}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-1 col-span-2">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400">User Account</span>
                  <p className="font-bold text-slate-900 dark:text-white text-xs">
                    {selectedLogForDetails.userName} ({selectedLogForDetails.userEmail || 'system@cbctopper.com'})
                  </p>
                  <span className="inline-block text-[10px] px-1.5 py-0.2 rounded bg-blue-50 dark:bg-blue-950 text-[#2563EB] font-bold">
                    {selectedLogForDetails.userRole || 'User'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400">IP Address</span>
                  <p className="font-mono text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>{selectedLogForDetails.ipAddress}</span>
                    <button
                      onClick={(e) => handleCopyIp(selectedLogForDetails.ipAddress, e)}
                      className="text-slate-400 hover:text-[#2563EB]"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400">Device Telemetry</span>
                  <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                    {selectedLogForDetails.deviceInfo}
                  </p>
                </div>
              </div>

              {/* Action Description */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-1">
                <span className="text-[10px] font-extrabold uppercase text-slate-400">Action Summary</span>
                <p className="font-extrabold text-slate-900 dark:text-white text-xs">
                  {selectedLogForDetails.action}
                </p>
              </div>

              {/* Detailed Context */}
              <div className="p-3.5 rounded-xl bg-slate-900 text-slate-200 border border-slate-800 space-y-1 font-mono text-[11px]">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Full Payload & Audit Details
                </span>
                <p className="whitespace-pre-wrap leading-relaxed">
                  {selectedLogForDetails.details}
                </p>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setSelectedLogForDetails(null)}
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs cursor-pointer shadow-xs"
              >
                Close Inspector
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 2: Delete Single Log Confirmation Modal */}
      {logToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  Confirm Delete Log Entry
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Are you sure you want to delete this log?
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
              <p className="font-bold text-slate-900 dark:text-white">
                "{logToDelete.action}"
              </p>
              <p className="text-[11px] text-slate-500">
                User: {logToDelete.userName} • {logToDelete.timestamp}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setLogToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteLog(logToDelete.id);
                  setLogToDelete(null);
                  if (selectedLogForDetails?.id === logToDelete.id) {
                    setSelectedLogForDetails(null);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Delete Log
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 3: Clear All Logs Confirmation Modal */}
      {isClearAllModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  Clear All System Activity Logs?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  This action will permanently delete all {activityLogs.length} audit logs. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 font-medium">
              ⚠️ Warning: Clearing audit logs removes all security history, login tracking, and activity telemetry records.
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setIsClearAllModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  clearLogs();
                  setIsClearAllModalOpen(false);
                  setSelectedLogForDetails(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Clear All Logs
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
