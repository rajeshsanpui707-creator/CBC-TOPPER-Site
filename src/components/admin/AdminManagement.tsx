import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  ShieldCheck,
  UserPlus,
  Search,
  Edit2,
  Trash2,
  Lock,
  Unlock,
  X,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Key,
  ShieldAlert,
  Users
} from 'lucide-react';
import { AdminUser, AdminRole, AdminStatus } from '../../types/lms';
import { INITIAL_ADMINS } from '../../services/sheetsDataService';

export const AdminManagement: React.FC = () => {
  const { admins, addAdmin, updateAdmin, deleteAdmin, showToast } = useLms();

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);
  const [adminToDelete, setAdminToDelete] = useState<AdminUser | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Content Manager' as AdminRole,
    status: 'Active' as AdminStatus
  });

  const handleOpenEdit = (adm: AdminUser) => {
    setEditingAdmin(adm);
    setFormData({
      name: adm.name,
      email: adm.email,
      password: adm.password || '',
      role: adm.role,
      status: adm.status
    });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      showToast('Validation Error', 'Name and Email are required.', 'warning');
      return;
    }

    addAdmin({
      name: formData.name,
      email: formData.email,
      password: formData.password || 'admin',
      role: formData.role,
      status: formData.status
    });

    setIsAddModalOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdmin) return;

    updateAdmin(editingAdmin.id, {
      name: formData.name,
      email: formData.email,
      password: formData.password || editingAdmin.password || 'admin',
      role: formData.role,
      status: formData.status
    });

    setEditingAdmin(null);
  };

  const handleToggleStatus = (id: string) => {
    const adm = admins.find((a) => a.id === id);
    if (!adm) return;
    const nextStatus: AdminStatus = adm.status === 'Active' ? 'Inactive' : 'Active';
    updateAdmin(id, { status: nextStatus });
  };

  const handleDelete = (id: string) => {
    deleteAdmin(id);
    setAdminToDelete(null);
  };

  const filteredAdmins = admins.filter((a) => {
    const matchesSearch =
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === 'All' || a.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role: AdminRole) => {
    switch (role) {
      case 'Super Admin':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-300';
      case 'Content Manager':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-300';
      case 'Student Manager':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans">
      
      {/* Title & Add Admin Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Key className="w-6 h-6 text-purple-600" />
            <span>Admin Team & Role Management</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Control administrative access, assign role privileges, and manage admin credentials.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({ name: '', email: '', role: 'Content Manager', status: 'Active' });
            setIsAddModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Add Admin Account</span>
        </button>
      </div>

      {/* Role Privilege Matrix Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900 space-y-1.5">
          <span className="font-extrabold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-purple-600" /> Super Admin
          </span>
          <p className="text-purple-700 dark:text-purple-300 text-[11px]">
            Unrestricted full access to Courses, Students, Enrollments, Content, System Settings, Admin Accounts & Logs.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 space-y-1.5">
          <span className="font-extrabold text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-blue-600" /> Content Manager
          </span>
          <p className="text-blue-700 dark:text-blue-300 text-[11px]">
            Access to Courses, Chapters, Video Lectures, PDF Notes, PPTs, Question Papers & Content Access Rules.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 space-y-1.5">
          <span className="font-extrabold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-600" /> Student Manager
          </span>
          <p className="text-emerald-700 dark:text-emerald-300 text-[11px]">
            Access to Student Roster, Manual Course Enrollments, Student Block/Unblock & Course Access Grants.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by admin name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
        >
          <option value="All">All Admin Roles</option>
          <option value="Super Admin">Super Admin</option>
          <option value="Content Manager">Content Manager</option>
          <option value="Student Manager">Student Manager</option>
        </select>
      </div>

      {/* Admin Table */}
      <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-400 font-extrabold uppercase text-[10px]">
                <th className="p-4">Admin ID</th>
                <th className="p-4">Admin Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Assigned Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Last Login</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredAdmins.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No admin accounts found.
                  </td>
                </tr>
              ) : (
                filteredAdmins.map((adm) => (
                  <tr key={adm.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-mono font-bold text-purple-600">{adm.id}</td>
                    <td className="p-4 font-extrabold text-slate-900 dark:text-white">{adm.name}</td>
                    <td className="p-4 text-slate-600 dark:text-slate-300 font-medium">{adm.email}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${getRoleBadge(adm.role)}`}>
                        {adm.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        adm.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                      }`}>
                        {adm.status === 'Active' ? '🟢 Active' : '🔴 Inactive'}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-slate-400 text-[11px]">{adm.lastLogin}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEdit(adm)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                          title="Edit Privileges"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(adm.id)}
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            adm.status === 'Active' ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={adm.status === 'Active' ? 'Deactivate' : 'Activate'}
                        >
                          {adm.status === 'Active' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => setAdminToDelete(adm)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Remove Admin Account"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {(isAddModalOpen || editingAdmin) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 font-sans text-xs">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Key className="w-5 h-5 text-purple-600" />
                <span>{editingAdmin ? 'Edit Admin Privileges' : 'Add Admin User'}</span>
              </h3>
              <button onClick={() => { setIsAddModalOpen(false); setEditingAdmin(null); }} className="p-1.5 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={editingAdmin ? handleEditSubmit : handleAddSubmit} className="space-y-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Admin Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ananya Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Admin Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ananya@cbctopper.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Admin Password (Google Sheets Synced)
                </label>
                <input
                  type="text"
                  placeholder="e.g. admin (Default if left empty)"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Assigned Role
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as AdminRole })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Content Manager">Content Manager</option>
                    <option value="Student Manager">Student Manager</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as AdminStatus })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="Active">🟢 Active</option>
                    <option value="Inactive">🔴 Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setIsAddModalOpen(false); setEditingAdmin(null); }}
                  className="px-4 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold cursor-pointer"
                >
                  {editingAdmin ? 'Save Privileges' : 'Create Admin Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Admin Modal */}
      {adminToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 text-xs font-sans text-center">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full p-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Remove Admin Credentials?
              </h3>
              <p className="text-slate-500">
                Are you sure you want to delete access for <strong className="text-slate-900 dark:text-white">{adminToDelete.name}</strong>?
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button onClick={() => setAdminToDelete(null)} className="px-4 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-100">
                Cancel
              </button>
              <button onClick={() => handleDelete(adminToDelete.id)} className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer">
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
