import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  Megaphone,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Clock,
  Layers
} from 'lucide-react';
import { Announcement } from '../../types/lms';
import { INITIAL_ANNOUNCEMENTS } from '../../services/sheetsDataService';

export const AnnouncementsManagement: React.FC = () => {
  const { showToast } = useLms();

  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    message: '',
    targetClass: 'All Classes',
    priority: 'Medium' as 'High' | 'Medium' | 'Low',
    status: 'Published' as 'Published' | 'Draft'
  });

  const handleOpenEdit = (anc: Announcement) => {
    setEditingAnnouncement(anc);
    setFormData({
      title: anc.title,
      message: anc.message,
      targetClass: anc.targetClass,
      priority: anc.priority,
      status: anc.status
    });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.message) {
      showToast('Validation Error', 'Title and Message are required.', 'warning');
      return;
    }

    const newAnc: Announcement = {
      id: `ANC-${100 + announcements.length + 1}`,
      title: formData.title,
      message: formData.message,
      targetClass: formData.targetClass,
      priority: formData.priority,
      status: formData.status,
      dateAdded: new Date().toISOString().split('T')[0]
    };

    setAnnouncements([newAnc, ...announcements]);
    showToast('Announcement Published', `Broadcast created for ${formData.targetClass}`, 'success');
    setIsAddModalOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAnnouncement) return;

    setAnnouncements((prev) =>
      prev.map((a) => (a.id === editingAnnouncement.id ? { ...a, ...formData } : a))
    );

    showToast('Announcement Saved', 'Broadcast updated.', 'info');
    setEditingAnnouncement(null);
  };

  const handleDelete = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    showToast('Announcement Deleted', 'Broadcast removed.', 'warning');
  };

  const filteredAnnouncements = announcements.filter((a) =>
    a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.targetClass.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Megaphone className="w-6 h-6 text-amber-500" />
            <span>Student Announcements & Broadcasts</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Publish notices, exam schedules, formula releases, and live class links for students.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({ title: '', message: '', targetClass: 'All Classes', priority: 'Medium', status: 'Published' });
            setIsAddModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Create Announcement</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 text-xs">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search announcements..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div className="space-y-3 text-xs">
        {filteredAnnouncements.length === 0 ? (
          <div className="p-8 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200">
            No announcements found.
          </div>
        ) : (
          filteredAnnouncements.map((anc) => (
            <div
              key={anc.id}
              className="p-5 rounded-[16px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-700">
                    {anc.targetClass}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    anc.priority === 'High' ? 'bg-rose-50 text-rose-700' : 'bg-blue-50 text-blue-700'
                  }`}>
                    {anc.priority} Priority
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-mono">{anc.dateAdded}</span>
                  <button onClick={() => handleOpenEdit(anc)} className="p-1 rounded text-slate-600 hover:bg-slate-100">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(anc.id)} className="p-1 rounded text-rose-600 hover:bg-rose-50">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{anc.title}</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-sans">{anc.message}</p>
            </div>
          ))
        )}
      </div>

      {(isAddModalOpen || editingAnnouncement) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 text-xs font-sans">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-amber-500" />
                <span>{editingAnnouncement ? 'Edit Announcement' : 'Create Announcement'}</span>
              </h3>
              <button onClick={() => { setIsAddModalOpen(false); setEditingAnnouncement(null); }} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={editingAnnouncement ? handleEditSubmit : handleAddSubmit} className="space-y-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Formula Sheet PDF Released"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Target Class / Cohort
                </label>
                <select
                  value={formData.targetClass}
                  onChange={(e) => setFormData({ ...formData, targetClass: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                >
                  <option value="All Classes">All Classes</option>
                  <option value="Class 10">Class 10</option>
                  <option value="Class 11">Class 11</option>
                  <option value="Class 12">Class 12</option>
                  <option value="CUET">CUET</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Message Content <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Announcement message for students..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={() => { setIsAddModalOpen(false); setEditingAnnouncement(null); }} className="px-4 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-100">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold cursor-pointer">
                  {editingAnnouncement ? 'Save Announcement' : 'Publish Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
