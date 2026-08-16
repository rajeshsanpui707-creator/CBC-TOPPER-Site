import React, { useState, useRef } from 'react';
import { useLms } from '../../context/LmsContext';
import {
  GraduationCap,
  BookOpen,
  User as UserIcon,
  LogOut,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Folder,
  FolderOpen,
  Video,
  FileText,
  FileEdit,
  Brain,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  X,
  ExternalLink,
  FileCheck
} from 'lucide-react';
import { ContentItem, Chapter } from '../../types/lms';

export const LecturePlayer: React.FC = () => {
  const {
    courses,
    selectedCourseId,
    selectedChapterId,
    selectedLectureId,
    setSelectedChapterId,
    setSelectedLectureId,
    setActiveView,
    setRole,
    showToast,
    currentUser
  } = useLms();

  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Selected course or fallback
  const course = courses.find((c) => c.id === selectedCourseId) || courses[0];

  if (!course) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center space-y-4 font-sans">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center">
          <BookOpen className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">No Lecture Available</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
          There are no course lectures available. Return to your dashboard to select a course.
        </p>
        <button
          onClick={() => setActiveView('student-dashboard')}
          className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  // All lectures in this course for prev/next playlist navigation
  const allLectures = (course.chapters || []).flatMap((ch) =>
    (ch.items || [])
      .filter((item) => item.type === 'lecture' || item.type === 'Video' || item.contentType === 'Video')
      .map((item) => ({
        ...item,
        chapterId: ch.id,
        chapterTitle: ch.title,
        chapterNumber: ch.chapterNumber
      }))
  );

  // Active lecture index and current lecture object
  const activeLectureIndex = allLectures.findIndex((l) => l.id === selectedLectureId);
  const currentLecture =
    activeLectureIndex !== -1 ? allLectures[activeLectureIndex] : allLectures[0];

  // Active chapter associated with current lecture
  const currentChapter =
    (course.chapters || []).find((ch) => ch.id === currentLecture?.chapterId) ||
    (course.chapters || []).find((ch) => ch.id === selectedChapterId) ||
    (course.chapters || [])[0];

  const prevLecture = activeLectureIndex > 0 ? allLectures[activeLectureIndex - 1] : null;
  const nextLecture =
    activeLectureIndex !== -1 && activeLectureIndex < allLectures.length - 1
      ? allLectures[activeLectureIndex + 1]
      : null;

  // Video playback states
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Modal State for Study Materials (Notes, DPP, Test)
  const [activeMaterial, setActiveMaterial] = useState<{
    title: string;
    type: 'notes' | 'dpp' | 'mock_test' | string;
    description?: string;
  } | null>(null);

  // Track expanded chapter folders in right sidebar
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (currentChapter) {
      initial[currentChapter.id] = true;
    } else if (course?.chapters?.[0]) {
      initial[course.chapters[0].id] = true;
    }
    return initial;
  });

  const toggleFolder = (folderId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setExpandedFolders((prev) => ({
      ...prev,
      [folderId]: !prev[folderId]
    }));
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const handleLogout = () => {
    setRole('guest');
    setActiveView('landing');
    showToast('Logged Out', 'You have been logged out safely.', 'info');
  };

  // Check available study materials for current chapter
  const currentChapterItems = currentChapter?.items || [];
  const notesItem = currentChapterItems.find((i) => i.type === 'notes' || i.type === 'pdf');
  const dppItem = currentChapterItems.find((i) => i.type === 'dpp' || i.type === 'assignment');
  const testItem = currentChapterItems.find((i) => i.type === 'mock_test');

  // Helper to render icon based on item type
  const renderItemIcon = (type: string, isFolderOpen?: boolean) => {
    switch (type) {
      case 'folder':
        return isFolderOpen ? (
          <FolderOpen className="w-4 h-4 text-[#2563EB] shrink-0" />
        ) : (
          <Folder className="w-4 h-4 text-amber-500 shrink-0" />
        );
      case 'lecture':
        return <Video className="w-4 h-4 text-blue-600 shrink-0" />;
      case 'notes':
      case 'pdf':
        return <FileText className="w-4 h-4 text-indigo-600 shrink-0" />;
      case 'dpp':
      case 'assignment':
        return <FileEdit className="w-4 h-4 text-emerald-600 shrink-0" />;
      case 'mock_test':
        return <Brain className="w-4 h-4 text-purple-600 shrink-0" />;
      default:
        return <Video className="w-4 h-4 text-blue-600 shrink-0" />;
    }
  };

  const handleSelectExplorerItem = (item: ContentItem, chapterId: string) => {
    if (item.type === 'lecture') {
      setSelectedChapterId(chapterId);
      setSelectedLectureId(item.id);
      setIsPlaying(false);
    } else {
      setActiveMaterial({
        title: item.title,
        type: item.type,
        description: item.description || `Study resource for Chapter ${currentChapter.chapterNumber}`
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors">
      
      {/* Top Navigation Bar */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 shadow-xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          {/* Logo */}
          <div
            onClick={() => setActiveView('student-dashboard')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 bg-[#2563EB] rounded-xl flex items-center justify-center text-white font-extrabold text-xl italic shadow-xs group-hover:scale-105 transition-transform">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
              CBC <span className="text-[#2563EB]">TOPPER</span>
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setActiveView('student-dashboard')}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-[#2563EB] hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>My Courses</span>
            </button>

            <button
              onClick={() => setActiveView('student-profile')}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2563EB] hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <UserIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Profile</span>
            </button>

            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </nav>

        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center flex-wrap gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <button
            onClick={() => setActiveView('student-dashboard')}
            className="hover:text-[#2563EB] transition-colors cursor-pointer"
          >
            My Courses
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          
          <button
            onClick={() => setActiveView('chapter-explorer')}
            className="hover:text-[#2563EB] transition-colors cursor-pointer truncate max-w-[150px] sm:max-w-none"
          >
            {course.title}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />

          <span className="text-slate-700 dark:text-slate-300 font-medium truncate max-w-[150px] sm:max-w-none">
            Chapter {currentChapter?.chapterNumber || 1}
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />

          <span className="text-slate-900 dark:text-white font-bold truncate max-w-[180px] sm:max-w-none">
            {currentLecture?.title || 'Lecture 1'}
          </span>
        </nav>

        {/* Main Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* LEFT SIDE (Main Content & Embedded Video Player) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Embedded Video Player */}
            <div className="relative rounded-[16px] bg-slate-950 overflow-hidden shadow-sm border border-slate-800/80 group">
              <video
                ref={videoRef}
                src={
                  currentLecture?.videoUrl ||
                  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
                }
                className="w-full aspect-video object-cover cursor-pointer"
                onClick={togglePlay}
                onEnded={() => setIsPlaying(false)}
              />

              {/* Minimal Player Control Bar Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-transparent flex items-center justify-between text-white text-xs backdrop-blur-xs transition-opacity">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlay}
                    className="p-2 rounded-xl bg-[#2563EB] text-white hover:bg-blue-500 transition-colors cursor-pointer"
                    title={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 fill-white" />
                    )}
                  </button>

                  <button
                    onClick={toggleMute}
                    className="p-2 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  <span className="text-xs font-semibold text-slate-300">
                    {currentLecture?.duration || '24:15'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleFullscreen}
                    className="p-2 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    title="Fullscreen"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Lecture Title, Description & Action Buttons */}
            <div className="bg-white dark:bg-slate-900 rounded-[16px] p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-6">
                <div className="space-y-1 max-w-xl">
                  <span className="text-xs font-bold text-[#2563EB] uppercase tracking-wider">
                    Chapter {currentChapter?.chapterNumber}: {currentChapter?.title}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {currentLecture?.title || 'Lecture Video'}
                  </h1>
                </div>

                {/* Previous & Next Lecture Action Buttons */}
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    disabled={!prevLecture}
                    onClick={() => {
                      if (prevLecture) {
                        setSelectedChapterId(prevLecture.chapterId);
                        setSelectedLectureId(prevLecture.id);
                        setIsPlaying(false);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 font-bold text-xs flex items-center gap-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous Lecture</span>
                  </button>

                  <button
                    disabled={!nextLecture}
                    onClick={() => {
                      if (nextLecture) {
                        setSelectedChapterId(nextLecture.chapterId);
                        setSelectedLectureId(nextLecture.id);
                        setIsPlaying(false);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white disabled:opacity-40 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <span>Next Lecture</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Lecture Description */}
              {currentLecture?.description && (
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Lecture Description
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                    {currentLecture.description}
                  </p>
                </div>
              )}

            </div>

            {/* Below Video Player: Study Materials Section */}
            <div className="bg-white dark:bg-slate-900 rounded-[16px] p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                Study Materials
              </h3>

              <div className="flex flex-wrap gap-3">
                
                {/* 📄 Open Notes Button */}
                <button
                  onClick={() =>
                    setActiveMaterial({
                      title: notesItem?.title || `${currentChapter?.title || 'Chapter'} Notes`,
                      type: 'notes',
                      description: 'Comprehensive handwritten and printed revision notes for this chapter.'
                    })
                  }
                  className="px-5 py-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                >
                  <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Open Notes</span>
                </button>

                {/* 📝 Open DPP Button */}
                <button
                  onClick={() =>
                    setActiveMaterial({
                      title: dppItem?.title || `${currentChapter?.title || 'Chapter'} DPP Practice Sheet`,
                      type: 'dpp',
                      description: 'Daily Practice Problems (DPP) sheet for self-assessment.'
                    })
                  }
                  className="px-5 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                >
                  <FileEdit className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Open DPP</span>
                </button>

                {/* 🧠 Start Test Button */}
                <button
                  onClick={() =>
                    setActiveMaterial({
                      title: testItem?.title || `${currentChapter?.title || 'Chapter'} Assessment Test`,
                      type: 'mock_test',
                      description: 'Chapter-end practice assessment test.'
                    })
                  }
                  className="px-5 py-3 rounded-xl bg-purple-50 dark:bg-purple-950/50 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800 font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                >
                  <Brain className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>Start Test</span>
                </button>

              </div>
            </div>

          </div>

          {/* RIGHT SIDE (Course Content Explorer) */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-5 sm:p-6 space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#2563EB]" /> Course Content
              </h2>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {course.chapters.length} Chapters
              </span>
            </div>

            {/* Collapsible Course Explorer List */}
            <div className="space-y-1.5 max-h-[620px] overflow-y-auto pr-1">
              {course.chapters.map((ch: Chapter) => {
                const isExpanded = !!expandedFolders[ch.id];

                return (
                  <div key={ch.id} className="space-y-0.5">
                    
                    {/* Chapter Folder Header */}
                    <div
                      onClick={(e) => toggleFolder(ch.id, e)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer select-none ${
                        isExpanded
                          ? 'bg-blue-50/70 dark:bg-blue-950/40 text-[#2563EB] dark:text-blue-400'
                          : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 pr-2">
                        <button
                          onClick={(e) => toggleFolder(ch.id, e)}
                          className="p-0.5 rounded hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-[#2563EB] shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                        </button>

                        {renderItemIcon('folder', isExpanded)}

                        <span className="truncate">
                          Chapter {ch.chapterNumber}: {ch.title}
                        </span>
                      </div>

                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 shrink-0">
                        {ch.items.length}
                      </span>
                    </div>

                    {/* Chapter Items */}
                    {isExpanded && (
                      <div className="pl-5 space-y-0.5 border-l-2 border-slate-100 dark:border-slate-800 ml-3 my-1">
                        {ch.items.map((item: ContentItem) => {
                          const isCurrentLecture = item.id === currentLecture?.id;

                          return (
                            <div
                              key={item.id}
                              onClick={() => handleSelectExplorerItem(item, ch.id)}
                              className={`w-full flex items-center justify-between py-2 px-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer select-none ${
                                isCurrentLecture
                                  ? 'bg-[#2563EB] text-white font-bold shadow-xs'
                                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <div className={isCurrentLecture ? 'text-white' : ''}>
                                  {renderItemIcon(item.type)}
                                </div>
                                
                                <span className="truncate">
                                  {item.title}
                                  {isCurrentLecture && (
                                    <span className="ml-1.5 text-[10px] font-black opacity-90">
                                      (Current)
                                    </span>
                                  )}
                                </span>
                              </div>

                              {item.duration && (
                                <span
                                  className={`text-[10px] font-medium shrink-0 ml-1 ${
                                    isCurrentLecture ? 'text-white/80' : 'text-slate-400'
                                  }`}
                                >
                                  {item.duration}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>

          </div>

        </div>

      </main>

      {/* Study Material Viewer Modal */}
      {activeMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 shadow-xl max-w-lg w-full p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center">
                  {renderItemIcon(activeMaterial.type)}
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    {activeMaterial.title}
                  </h3>
                  <span className="text-xs font-semibold text-slate-500 capitalize">
                    {activeMaterial.type === 'notes' ? 'PDF Document' : activeMaterial.type === 'dpp' ? 'Practice Sheet' : 'Interactive Assessment'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setActiveMaterial(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
              <p className="font-normal leading-relaxed">
                {activeMaterial.description}
              </p>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <FileCheck className="w-4 h-4 text-[#2563EB]" />
                  <span>Document Details</span>
                </div>
                <ul className="space-y-1 text-slate-500 dark:text-slate-400 list-disc pl-5 text-[11px]">
                  <li>Format: Digital PDF Study Guide</li>
                  <li>Access: Unlimited Student Access</li>
                  <li>Status: Verified by CBC TOPPER Faculty</li>
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setActiveMaterial(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Close
              </button>
              
              <button
                onClick={() => {
                  showToast(
                    'Opening Material',
                    `Viewing ${activeMaterial.title} in full screen.`,
                    'success'
                  );
                  setActiveMaterial(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <span>View Full Screen</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
