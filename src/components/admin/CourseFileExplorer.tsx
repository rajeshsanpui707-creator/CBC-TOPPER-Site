import React, { useState, useRef, useEffect } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  Folder,
  FolderPlus,
  FilePlus,
  ChevronRight,
  ChevronLeft,
  ArrowUp,
  Home,
  Search,
  Grid,
  List,
  RefreshCw,
  MoreVertical,
  Play,
  FileText,
  FileSpreadsheet,
  File,
  ExternalLink,
  Edit2,
  Copy,
  Move,
  Trash2,
  Eye,
  EyeOff,
  Info,
  ShieldCheck,
  CheckCircle2,
  X,
  HardDrive,
  Users,
  CornerDownRight,
  Check,
  CheckSquare,
  Square,
  AlertTriangle,
  FolderOpen
} from 'lucide-react';
import { ContentItem, ContentType, FileExplorerAccessMode } from '../../types/lms';

interface CourseFileExplorerProps {
  courseId?: string;
  isStudentView?: boolean;
}

export const CourseFileExplorer: React.FC<CourseFileExplorerProps> = ({
  courseId: propsCourseId,
  isStudentView = false
}) => {
  const {
    courses,
    selectedCourseId,
    students,
    addContentToChapter,
    updateContentInChapter,
    deleteContentFromChapter,
    moveContentInChapter,
    toggleHideContentInChapter,
    copyContentItem,
    duplicateContentItem,
    bulkMoveContentItems,
    bulkDeleteContentItems,
    canStudentAccessContent,
    currentUser,
    showToast
  } = useLms();

  const activeCourseId = propsCourseId || selectedCourseId || courses[0]?.id;
  const course = courses.find((c) => c.id === activeCourseId) || courses[0];

  // Currently open folder ID (null = Root level)
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);

  // Folder navigation history stack (for Back & Forward buttons)
  const [history, setHistory] = useState<(string | null)[]>([null]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // Layout mode: 'grid' or 'list'
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [accessFilter, setAccessFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'type' | 'date' | 'size'>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Selection states (IDs of selected items)
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Drag and Drop state
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);

  // Context Menu state
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    item: ContentItem;
  } | null>(null);

  // Modals
  const [isNewFolderModalOpen, setIsNewFolderModalOpen] = useState(false);
  const [isAddFileModalOpen, setIsAddFileModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [detailsItem, setDetailsItem] = useState<ContentItem | null>(null);
  const [moveModalItem, setMoveModalItem] = useState<ContentItem | null>(null);
  const [previewItem, setPreviewItem] = useState<ContentItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<ContentItem | null>(null);

  // Form Inputs
  const [folderNameInput, setFolderNameInput] = useState('');
  const [folderParentInput, setFolderParentInput] = useState<string | null>(currentFolderId);
  const [targetMoveFolderId, setTargetMoveFolderId] = useState<string | null>(null);

  const [fileForm, setFileForm] = useState({
    title: '',
    description: '',
    contentType: 'Video' as ContentType,
    googleDriveUrl: '',
    thumbnailUrl: '',
    driveFileId: '',
    parentFolderId: currentFolderId as string | null,
    accessMode: 'inherit_course' as FileExplorerAccessMode,
    selectedStudentIds: [] as string[],
    status: 'Published' as 'Published' | 'Draft' | 'Hidden'
  });

  // Collect ALL items across all chapters of this course to treat as a unified file system
  const allCourseItems: ContentItem[] = [];
  (course?.chapters || []).forEach((ch) => {
    (ch.items || []).forEach((item) => {
      allCourseItems.push({
        ...item,
        courseId: course.id,
        chapterId: ch.id
      });
    });
  });

  // Navigate to a folder
  const navigateToFolder = (folderId: string | null) => {
    if (folderId === currentFolderId) return;
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(folderId);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCurrentFolderId(folderId);
    setSelectedIds([]);
    setSearchTerm('');
  };

  // Back Navigation
  const handleBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setCurrentFolderId(history[historyIndex - 1]);
      setSelectedIds([]);
    }
  };

  // Forward Navigation
  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setCurrentFolderId(history[historyIndex + 1]);
      setSelectedIds([]);
    }
  };

  // Up to Parent Folder Navigation
  const handleUpToParent = () => {
    if (!currentFolderId) return;
    const currentItem = allCourseItems.find((i) => i.id === currentFolderId);
    navigateToFolder(currentItem?.parentId || null);
  };

  // Breadcrumb Path Construction
  const buildBreadcrumbs = (): { id: string | null; name: string }[] => {
    const crumbs: { id: string | null; name: string }[] = [
      { id: null, name: 'Home' },
      { id: 'course-root', name: course?.title || 'Course Files' }
    ];

    if (!currentFolderId) return crumbs;

    const path: ContentItem[] = [];
    let curr: ContentItem | undefined = allCourseItems.find((i) => i.id === currentFolderId);

    while (curr) {
      path.unshift(curr);
      curr = allCourseItems.find((i) => i.id === curr?.parentId);
    }

    path.forEach((p) => {
      crumbs.push({ id: p.id, name: p.title || p.name || 'Folder' });
    });

    return crumbs;
  };

  const breadcrumbs = buildBreadcrumbs();

  // Helper to check descendant tree (prevent invalid drag & drop)
  const isDescendantOf = (targetId: string, potentialParentId: string): boolean => {
    if (targetId === potentialParentId) return true;
    let curr = allCourseItems.find((i) => i.id === potentialParentId);
    while (curr) {
      if (curr.parentId === targetId) return true;
      curr = allCourseItems.find((i) => i.id === curr.parentId);
    }
    return false;
  };

  // Icon Render Helper per file type
  const renderFileIcon = (item: ContentItem, className = 'w-5 h-5') => {
    const isFolder = item.type === 'folder' || item.itemType === 'folder';
    if (isFolder) {
      return <Folder className={`${className} text-amber-500 fill-amber-500/20 shrink-0`} />;
    }

    const type = item.contentType || item.type;
    switch (type) {
      case 'Video':
      case 'video':
      case 'Lecture':
      case 'lecture':
        return <Play className={`${className} text-blue-600 shrink-0`} />;
      case 'PDF':
      case 'pdf':
        return <FileText className={`${className} text-rose-600 shrink-0`} />;
      case 'PPT':
      case 'ppt':
        return <FileSpreadsheet className={`${className} text-amber-600 shrink-0`} />;
      case 'Notes':
      case 'notes':
      case 'Document':
      case 'doc':
        return <FileText className={`${className} text-indigo-600 shrink-0`} />;
      case 'External Link':
        return <ExternalLink className={`${className} text-teal-600 shrink-0`} />;
      default:
        return <File className={`${className} text-slate-500 shrink-0`} />;
    }
  };

  // Google Drive URL Embed Helper
  const getEmbedDriveUrl = (item: ContentItem) => {
    const rawUrl = item.googleDriveUrl || item.driveUrl || item.videoUrl || item.pdfUrl || '';
    if (!rawUrl) return '';

    let fileId = item.driveFileId;
    if (!fileId) {
      const match = rawUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || rawUrl.match(/id=([a-zA-Z0-9_-]+)/);
      if (match && match[1]) fileId = match[1];
    }

    if (fileId) {
      return `https://drive.google.com/file/d/${fileId}/preview`;
    }
    return rawUrl;
  };

  // Thumbnail Image Helper (Supports direct URLs & Google Drive Links)
  const getItemThumbnail = (item: ContentItem): string | null => {
    if (item.thumbnailUrl && item.thumbnailUrl.trim().length > 0) {
      const url = item.thumbnailUrl.trim();
      const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w500`;
      }
      return url;
    }

    const rawDriveUrl = item.googleDriveUrl || item.driveUrl || item.videoUrl || item.pdfUrl || '';
    if (rawDriveUrl && rawDriveUrl.trim().length > 0) {
      const match = rawDriveUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || rawDriveUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) || rawDriveUrl.match(/id=([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w500`;
      }
    }

    return null;
  };

  // Get current folder items vs recursive search items
  const isSearching = searchTerm.trim().length > 0;

  const displayedRawItems = isSearching
    ? allCourseItems.filter((item) =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description || '').toLowerCase().includes(searchTerm.toLowerCase())
      )
    : allCourseItems.filter((item) => (item.parentId || null) === currentFolderId);

  // Student permission filtering (if student view mode active)
  const accessibleItems = displayedRawItems.filter((item) => {
    if (!isStudentView) return true;
    return canStudentAccessContent(currentUser.id, course.id, item);
  });

  // Apply Filters & Sorting
  const filteredItems = accessibleItems.filter((item) => {
    const isFolder = item.type === 'folder' || item.itemType === 'folder';
    const type = item.contentType || item.type;

    const matchesType =
      typeFilter === 'All' ||
      (typeFilter === 'Folders' && isFolder) ||
      (typeFilter === 'Files' && !isFolder) ||
      type === typeFilter;

    const itemAccess = item.accessMode || 'inherit_course';
    const matchesAccess = accessFilter === 'All' || itemAccess === accessFilter;

    return matchesType && matchesAccess;
  });

  // Sort Logic
  const sortedItems = [...filteredItems].sort((a, b) => {
    const isAFolder = a.type === 'folder' || a.itemType === 'folder';
    const isBFolder = b.type === 'folder' || b.itemType === 'folder';

    // Folders always appear first
    if (isAFolder && !isBFolder) return -1;
    if (!isAFolder && isBFolder) return 1;

    let res = 0;
    if (sortBy === 'name') res = (a.title || a.name || '').localeCompare(b.title || b.name || '');
    else if (sortBy === 'type') res = (a.type || '').localeCompare(b.type || '');
    else if (sortBy === 'date') res = new Date(b.dateAdded || '').getTime() - new Date(a.dateAdded || '').getTime();
    else if (sortBy === 'size') res = (b.size || '').localeCompare(a.size || '');

    return sortDirection === 'asc' ? res : -res;
  });

  // Handle Create Folder Submit
  const handleCreateFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderNameInput.trim() || !course) return;

    const targetChapterId = (course.chapters && course.chapters.length > 0) ? course.chapters[0].id : '';

    addContentToChapter(course.id, targetChapterId, {
      title: folderNameInput.trim(),
      name: folderNameInput.trim(),
      type: 'folder',
      itemType: 'folder',
      parentId: folderParentInput ?? currentFolderId,
      visibility: 'public',
      status: 'Published',
      accessMode: 'inherit_course'
    });

    setFolderNameInput('');
    setIsNewFolderModalOpen(false);
  };

  // Handle Add File Submit
  const handleAddFileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileForm.title || !course) return;

    const targetChapterId = (course.chapters && course.chapters.length > 0) ? course.chapters[0].id : '';

    addContentToChapter(course.id, targetChapterId, {
      title: fileForm.title,
      name: fileForm.title,
      description: fileForm.description,
      type: fileForm.contentType,
      contentType: fileForm.contentType,
      itemType: 'file',
      googleDriveUrl: fileForm.googleDriveUrl,
      driveUrl: fileForm.googleDriveUrl,
      thumbnailUrl: fileForm.thumbnailUrl,
      driveFileId: fileForm.driveFileId,
      parentId: fileForm.parentFolderId ?? currentFolderId,
      accessMode: fileForm.accessMode,
      selectedStudentIds: fileForm.selectedStudentIds,
      status: fileForm.status,
      visibility: fileForm.status === 'Published' ? 'public' : 'hidden',
      videoUrl: fileForm.googleDriveUrl,
      pdfUrl: fileForm.googleDriveUrl,
      fileUrl: fileForm.googleDriveUrl,
      size: '12.4 MB'
    });

    setIsAddFileModalOpen(false);
  };

  // Handle Edit Submit
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !course) return;

    const targetChapterId = editingItem.chapterId || course.chapters[0]?.id;
    updateContentInChapter(course.id, targetChapterId, editingItem.id, {
      title: fileForm.title,
      name: fileForm.title,
      description: fileForm.description,
      type: fileForm.contentType,
      contentType: fileForm.contentType,
      googleDriveUrl: fileForm.googleDriveUrl,
      driveUrl: fileForm.googleDriveUrl,
      thumbnailUrl: fileForm.thumbnailUrl,
      driveFileId: fileForm.driveFileId,
      accessMode: fileForm.accessMode,
      selectedStudentIds: fileForm.selectedStudentIds,
      status: fileForm.status,
      visibility: fileForm.status === 'Published' ? 'public' : 'hidden'
    });

    setEditingItem(null);
    showToast('Resource Saved', 'File properties updated.', 'info');
  };

  // Drag and Drop Handler
  const handleDropOnFolder = (targetFolderId: string) => {
    if (!draggedItemId || !course) return;
    if (isDescendantOf(draggedItemId, targetFolderId)) {
      showToast('Invalid Operation', 'Cannot move a folder into itself or its descendant.', 'warning');
      setDraggedItemId(null);
      setDragOverFolderId(null);
      return;
    }

    const item = allCourseItems.find((i) => i.id === draggedItemId);
    if (!item) return;

    const chapterId = item.chapterId || course.chapters[0]?.id;
    moveContentInChapter(course.id, chapterId, draggedItemId, targetFolderId);
    showToast('Item Moved', `Moved "${item.title}" into folder.`, 'info');

    setDraggedItemId(null);
    setDragOverFolderId(null);
  };

  // Single / Multi Selection Logic
  const handleItemClick = (id: string, e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey) {
      setSelectedIds((prev) =>
        prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
      );
    } else {
      setSelectedIds([id]);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(sortedItems.map((i) => i.id));
    } else {
      setSelectedIds([]);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-6 space-y-4 font-sans text-xs">
      
      {/* 1. TOP TOOLBAR & NAVIGATION CONTROLS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        
        {/* Navigation History & Breadcrumbs */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
            <button
              onClick={handleBack}
              disabled={historyIndex <= 0}
              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Back"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleForward}
              disabled={historyIndex >= history.length - 1}
              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Forward"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleUpToParent}
              disabled={!currentFolderId}
              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Up to Parent Folder"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigateToFolder(null)}
              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Course Root (Home)"
            >
              <Home className="w-4 h-4 text-[#2563EB]" />
            </button>
          </div>

          {/* Breadcrumb Path */}
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-1 text-slate-600 dark:text-slate-300 font-bold min-w-0">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.id || idx}>
                {idx > 0 && <span className="text-slate-400 font-normal">/</span>}
                <button
                  onClick={() => navigateToFolder(crumb.id)}
                  className={`px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer ${
                    crumb.id === currentFolderId ? 'text-[#2563EB] bg-blue-50 dark:bg-blue-950/60' : ''
                  }`}
                >
                  {crumb.name}
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Action Buttons: New Folder & Add File */}
        {!isStudentView && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setFolderNameInput('');
                setFolderParentInput(currentFolderId);
                setIsNewFolderModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <FolderPlus className="w-4 h-4" />
              <span>+ New Folder</span>
            </button>

            <button
              onClick={() => {
                setFileForm({
                  title: '',
                  description: '',
                  contentType: 'Video',
                  googleDriveUrl: '',
                  driveFileId: '',
                  parentFolderId: currentFolderId,
                  accessMode: 'inherit_course',
                  selectedStudentIds: [],
                  status: 'Published'
                });
                setIsAddFileModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <FilePlus className="w-4 h-4" />
              <span>+ Add Resource</span>
            </button>
          </div>
        )}

      </div>

      {/* 2. SEARCH & SECONDARY CONTROLS BAR */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Recursive Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Recursive search in this course..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* View Switcher, Sort & Filters */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto text-xs">
          
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold focus:outline-none"
          >
            <option value="All">All Types</option>
            <option value="Folders">📁 Folders Only</option>
            <option value="Files">📄 Files Only</option>
            <option value="Video">🎥 Videos</option>
            <option value="PDF">📄 PDFs</option>
            <option value="PPT">📊 PPTs</option>
            <option value="Notes">📝 Notes</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold focus:outline-none"
          >
            <option value="name">Sort: Name (A-Z)</option>
            <option value="type">Sort: Type</option>
            <option value="date">Sort: Date Modified</option>
            <option value="size">Sort: Size</option>
          </select>

          {/* Grid vs List Toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                viewMode === 'grid' ? 'bg-white dark:bg-slate-700 text-[#2563EB] shadow-2xs font-bold' : 'text-slate-400'
              }`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                viewMode === 'list' ? 'bg-white dark:bg-slate-700 text-[#2563EB] shadow-2xs font-bold' : 'text-slate-400'
              }`}
              title="List View (Details)"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

      {/* 3. BULK ACTIONS BAR (When 2 or more items selected) */}
      {selectedIds.length > 0 && !isStudentView && (
        <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-900 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 font-bold text-purple-900 dark:text-purple-200">
            <CheckSquare className="w-4 h-4 text-purple-600" />
            <span>{selectedIds.length} item(s) selected</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (selectedIds[0]) {
                  const item = allCourseItems.find((i) => i.id === selectedIds[0]);
                  if (item) setMoveModalItem(item);
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 cursor-pointer flex items-center gap-1"
            >
              <Move className="w-3.5 h-3.5" /> Move
            </button>
            <button
              onClick={() => {
                selectedIds.forEach((id) => copyContentItem(course.id, id, currentFolderId));
                setSelectedIds([]);
              }}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold hover:bg-indigo-700 cursor-pointer flex items-center gap-1"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
            <button
              onClick={() => {
                bulkDeleteContentItems(course.id, selectedIds);
                setSelectedIds([]);
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700 cursor-pointer flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* 4. MAIN FILE EXPLORER WORKSPACE (GRID VS LIST) */}
      {sortedItems.length === 0 ? (
        <div className="p-12 text-center space-y-3 bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <Folder className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="text-slate-400 font-bold text-xs">
            {isSearching
              ? `No resources match "${searchTerm}" in this course.`
              : 'This folder is empty. Click "+ New Folder" or "+ Add Resource" to add content.'}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW MODE */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {sortedItems.map((item) => {
            const isFolder = item.type === 'folder' || item.itemType === 'folder';
            const isSelected = selectedIds.includes(item.id);
            const isDragOver = dragOverFolderId === item.id;
            const embedUrl = getEmbedDriveUrl(item);

            return (
              <div
                key={item.id}
                draggable={!isStudentView}
                onDragStart={() => setDraggedItemId(item.id)}
                onDragOver={(e) => {
                  if (isFolder) {
                    e.preventDefault();
                    setDragOverFolderId(item.id);
                  }
                }}
                onDragLeave={() => setDragOverFolderId(null)}
                onDrop={() => {
                  if (isFolder) handleDropOnFolder(item.id);
                }}
                onClick={(e) => handleItemClick(item.id, e)}
                onDoubleClick={() => {
                  if (isFolder) navigateToFolder(item.id);
                  else if (embedUrl) setPreviewItem(item);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenu({ x: e.clientX, y: e.clientY, item });
                }}
                className={`group relative p-3 rounded-2xl border transition-all cursor-pointer space-y-2 select-none ${
                  isSelected
                    ? 'bg-blue-50/80 dark:bg-blue-950/60 border-blue-400 dark:border-blue-700 shadow-xs'
                    : isDragOver
                    ? 'bg-amber-50 border-amber-400 scale-102'
                    : 'bg-white dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {/* Header Icon & Three-dots button */}
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                    {getItemThumbnail(item) ? (
                      <img src={getItemThumbnail(item)!} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      renderFileIcon(item)
                    )}
                  </div>

                  {!isStudentView && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setContextMenu({ x: e.clientX, y: e.clientY, item });
                      }}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Title & Metadata */}
                <div className="space-y-0.5 min-w-0">
                  <h4 className="font-extrabold text-slate-900 dark:text-white truncate leading-snug">
                    {item.title || item.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-mono truncate">
                    {isFolder ? 'Folder' : item.size || item.contentType || item.type}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW MODE (DETAILS TABLE) */
        <div className="border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold uppercase text-[10px]">
                  <th className="p-3 w-10">
                    <input
                      type="checkbox"
                      checked={sortedItems.length > 0 && selectedIds.length === sortedItems.length}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="rounded border-slate-300 text-[#2563EB]"
                    />
                  </th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Size</th>
                  <th className="p-3">Modified Date</th>
                  <th className="p-3">Access Rule</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sortedItems.map((item) => {
                  const isFolder = item.type === 'folder' || item.itemType === 'folder';
                  const isSelected = selectedIds.includes(item.id);
                  const embedUrl = getEmbedDriveUrl(item);

                  return (
                    <tr
                      key={item.id}
                      onClick={(e) => handleItemClick(item.id, e)}
                      onDoubleClick={() => {
                        if (isFolder) navigateToFolder(item.id);
                        else if (embedUrl) setPreviewItem(item);
                      }}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer ${
                        isSelected ? 'bg-blue-50/50 dark:bg-blue-950/30' : ''
                      }`}
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="rounded border-slate-300 text-[#2563EB]"
                        />
                      </td>

                      <td className="p-3">
                        <div className="flex items-center gap-2.5 font-extrabold text-slate-900 dark:text-white">
                          <div className="w-6 h-6 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                            {getItemThumbnail(item) ? (
                              <img src={getItemThumbnail(item)!} alt={item.title} className="w-full h-full object-cover" />
                            ) : (
                              renderFileIcon(item, 'w-3.5 h-3.5')
                            )}
                          </div>
                          <span className="truncate">{item.title || item.name}</span>
                        </div>
                      </td>

                      <td className="p-3 text-slate-500 font-medium">
                        {isFolder ? 'Folder' : item.contentType || item.type}
                      </td>

                      <td className="p-3 font-mono text-slate-400">
                        {isFolder ? '--' : item.size || '12 MB'}
                      </td>

                      <td className="p-3 text-slate-400 font-mono">
                        {item.dateAdded || '2026-08-16'}
                      </td>

                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#2563EB]">
                          {item.accessMode || 'Inherit Course'}
                        </span>
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {embedUrl && (
                            <button
                              onClick={(e) => { e.stopPropagation(); setPreviewItem(item); }}
                              className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#2563EB] font-bold hover:bg-blue-100 cursor-pointer"
                            >
                              Preview
                            </button>
                          )}
                          {!isStudentView && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setContextMenu({ x: e.clientX, y: e.clientY, item });
                              }}
                              className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                            >
                              <MoreVertical className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. MODALS & CONTEXT MENUS */}

      {/* Context Menu Dropdown */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl p-1.5 w-44 font-sans text-xs space-y-0.5"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              if (contextMenu.item.type === 'folder') navigateToFolder(contextMenu.item.id);
              else setPreviewItem(contextMenu.item);
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-bold flex items-center gap-2"
          >
            <FolderOpen className="w-3.5 h-3.5 text-amber-500" /> Open
          </button>

          <button
            onClick={() => {
              setEditingItem(contextMenu.item);
              setFileForm({
                title: contextMenu.item.title,
                description: contextMenu.item.description || '',
                contentType: contextMenu.item.contentType || contextMenu.item.type,
                googleDriveUrl: contextMenu.item.googleDriveUrl || '',
                driveFileId: contextMenu.item.driveFileId || '',
                parentFolderId: contextMenu.item.parentId || null,
                accessMode: contextMenu.item.accessMode || 'inherit_course',
                selectedStudentIds: contextMenu.item.selectedStudentIds || [],
                status: contextMenu.item.status || 'Published'
              });
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium flex items-center gap-2"
          >
            <Edit2 className="w-3.5 h-3.5 text-blue-500" /> Rename / Edit
          </button>

          <button
            onClick={() => {
              duplicateContentItem(course.id, contextMenu.item.id);
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium flex items-center gap-2"
          >
            <Copy className="w-3.5 h-3.5 text-indigo-500" /> Duplicate
          </button>

          <button
            onClick={() => {
              setMoveModalItem(contextMenu.item);
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium flex items-center gap-2"
          >
            <Move className="w-3.5 h-3.5 text-purple-500" /> Move
          </button>

          <button
            onClick={() => {
              setDetailsItem(contextMenu.item);
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium flex items-center gap-2"
          >
            <Info className="w-3.5 h-3.5 text-teal-500" /> View Details
          </button>

          <div className="border-t border-slate-100 dark:border-slate-800 my-1" />

          <button
            onClick={() => {
              setItemToDelete(contextMenu.item);
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-rose-50 text-rose-600 font-bold flex items-center gap-2"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      )}

      {/* Modal 1: Create New Folder */}
      {isNewFolderModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-amber-500" />
                <span>Create New Folder</span>
              </h3>
              <button onClick={() => setIsNewFolderModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateFolderSubmit} className="space-y-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Folder Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chapter 03: Gravitation"
                  value={folderNameInput}
                  onChange={(e) => setFolderNameInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Parent Location
                </label>
                <select
                  value={folderParentInput || ''}
                  onChange={(e) => setFolderParentInput(e.target.value || null)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                >
                  <option value="">🏠 Course Root Directory</option>
                  {allCourseItems
                    .filter((i) => i.type === 'folder' || i.itemType === 'folder')
                    .map((f) => (
                      <option key={f.id} value={f.id}>
                        📁 {f.title || f.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewFolderModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold cursor-pointer"
                >
                  Create Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Add / Edit File Resource */}
      {(isAddFileModalOpen || editingItem) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <FilePlus className="w-5 h-5 text-[#2563EB]" />
                <span>{editingItem ? 'Edit Resource Properties' : 'Add File Resource'}</span>
              </h3>
              <button onClick={() => { setIsAddFileModalOpen(false); setEditingItem(null); }} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={editingItem ? handleEditSubmit : handleAddFileSubmit} className="space-y-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Resource Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lecture 01: Kinematics 1D Video"
                  value={fileForm.title}
                  onChange={(e) => setFileForm({ ...fileForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Resource Type
                  </label>
                  <select
                    value={fileForm.contentType}
                    onChange={(e) => setFileForm({ ...fileForm, contentType: e.target.value as ContentType })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="Video">🎥 Video</option>
                    <option value="PDF">📄 PDF</option>
                    <option value="PPT">📊 PPT</option>
                    <option value="Notes">📝 Notes</option>
                    <option value="Document">📑 Document</option>
                    <option value="External Link">🔗 External Link</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Access Mode Rule
                  </label>
                  <select
                    value={fileForm.accessMode}
                    onChange={(e) => setFileForm({ ...fileForm, accessMode: e.target.value as FileExplorerAccessMode })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="inherit_course">Inherit from Course</option>
                    <option value="inherit_parent">Inherit from Parent Folder</option>
                    <option value="all_enrolled">All Enrolled Students</option>
                    <option value="selected_students">Selected Students Only</option>
                    <option value="no_students">No Students / Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Google Drive / Video / PDF URL
                </label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/file/d/..."
                  value={fileForm.googleDriveUrl}
                  onChange={(e) => setFileForm({ ...fileForm, googleDriveUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Thumbnail Image URL (or Google Drive Thumbnail Link)
                </label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/file/d/... or https://images.unsplash.com/..."
                  value={fileForm.thumbnailUrl}
                  onChange={(e) => setFileForm({ ...fileForm, thumbnailUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
                />
                {(fileForm.thumbnailUrl || fileForm.googleDriveUrl) && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 font-bold">Thumbnail Preview:</span>
                    <div className="w-16 h-10 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={
                          getItemThumbnail({
                            id: 'temp',
                            title: 'temp',
                            type: fileForm.contentType,
                            dateAdded: '',
                            thumbnailUrl: fileForm.thumbnailUrl,
                            googleDriveUrl: fileForm.googleDriveUrl
                          }) || ''
                        }
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Resource description..."
                  value={fileForm.description}
                  onChange={(e) => setFileForm({ ...fileForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setIsAddFileModalOpen(false); setEditingItem(null); }}
                  className="px-4 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold cursor-pointer"
                >
                  {editingItem ? 'Save Resource' : 'Add Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: View Details Modal */}
      {detailsItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Info className="w-5 h-5 text-teal-500" />
                <span>Resource Details</span>
              </h3>
              <button onClick={() => setDetailsItem(null)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 font-sans">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400">File Name</span>
                <p className="font-extrabold text-slate-900 dark:text-white">{detailsItem.title || detailsItem.name}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Type</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{detailsItem.contentType || detailsItem.type}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Access Rule</span>
                  <span className="font-bold text-[#2563EB]">{detailsItem.accessMode || 'Inherit Course'}</span>
                </div>
              </div>

              {detailsItem.googleDriveUrl && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Google Drive URL</span>
                  <p className="font-mono text-blue-600 truncate text-[11px]">{detailsItem.googleDriveUrl}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setDetailsItem(null)}
                className="px-5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 4: Media Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-2xl max-w-3xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                {renderFileIcon(previewItem)}
                <span>{previewItem.title || previewItem.name}</span>
              </h3>
              <button onClick={() => setPreviewItem(null)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-video w-full bg-slate-950 rounded-xl overflow-hidden">
              <iframe
                src={getEmbedDriveUrl(previewItem)}
                className="w-full h-full border-0"
                allow="autoplay; encrypted-media"
                allowFullScreen
                title={previewItem.title}
              />
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setPreviewItem(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"
              >
                Close Player
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
