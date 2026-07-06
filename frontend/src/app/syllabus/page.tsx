'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Plus,
  ChevronDown,
  ChevronRight,
  CheckCircle,
  FileText,
  Paperclip,
  Trash2,
  Edit,
  FolderOpen,
  ExternalLink,
  BookMarked,
  X,
  FileUp
} from 'lucide-react';

interface Attachment {
  _id?: string;
  name: string;
  url: string;
  type: 'pdf' | 'image' | 'docx' | 'ppt' | 'video' | 'link';
}

interface Topic {
  _id: string;
  name: string;
  isCompleted: boolean;
  estimatedTime: number;
  notes: string;
  importantQuestions?: string[];
}

interface Chapter {
  _id: string;
  name: string;
  topics: Topic[];
}

interface Module {
  _id: string;
  name: string;
  chapters: Chapter[];
}

interface Subject {
  _id: string;
  name: string;
  code: string;
  difficulty: 'easy' | 'medium' | 'hard';
  priority: 'low' | 'medium' | 'high';
  completion: number;
  color: string;
  modules: Module[];
  attachments: Attachment[];
}

export default function SyllabusPage() {
  const { token, loading } = useAuth();
  const router = useRouter();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectsLoading, setSubjectsLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [expandedModules, setExpandedModules] = useState<{ [key: string]: boolean }>({});

  // CRUD modals
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [subDiff, setSubDiff] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [subPrio, setSubPrio] = useState<'low' | 'medium' | 'high'>('medium');
  const [subColor, setSubColor] = useState('#8b5cf6');

  // Topic detail drawer/notes editor states
  const [activeTopic, setActiveTopic] = useState<{ topic: Topic; subId: string } | null>(null);
  const [topicNotes, setTopicNotes] = useState('');

  // Attachment states
  const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileType, setFileType] = useState<'pdf' | 'image' | 'docx' | 'ppt' | 'video' | 'link'>('pdf');

  // Structuring modular adders
  const [isAddModuleOpen, setIsAddModuleOpen] = useState(false);
  const [modName, setModName] = useState('');
  const [isAddChapterOpen, setIsAddChapterOpen] = useState(false);
  const [activeModuleId, setActiveModuleId] = useState('');
  const [chapName, setChapName] = useState('');
  const [isAddTopicOpen, setIsAddTopicOpen] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState('');
  const [topicName, setTopicName] = useState('');
  const [topicTime, setTopicTime] = useState(1);

  const colors = ['#8b5cf6', '#3b82f6', '#06b6d4', '#10b981', '#f43f5e', '#f59e0b'];

  useEffect(() => {
    if (!loading && !token) {
      router.push('/login');
    }
  }, [token, loading, router]);

  const fetchSubjects = async () => {
    if (!token) return;
    try {
      const data = await api.get('/syllabus');
      setSubjects(data);
      if (data.length > 0 && !selectedSubject) {
        setSelectedSubject(data[0]);
      } else if (selectedSubject) {
        // Refresh selected subject data
        const updated = data.find((s: Subject) => s._id === selectedSubject._id);
        if (updated) setSelectedSubject(updated);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubjectsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, [token]);

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName) return;
    try {
      const newSub = await api.post('/syllabus', {
        name: subName,
        code: subCode,
        difficulty: subDiff,
        priority: subPrio,
        color: subColor,
        modules: []
      });
      setSubName('');
      setSubCode('');
      setIsSubModalOpen(false);
      await fetchSubjects();
      setSelectedSubject(newSub);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject || !modName) return;
    try {
      const updatedModules = [...selectedSubject.modules, { name: modName, chapters: [] }];
      const res = await api.put(`/syllabus/${selectedSubject._id}`, { modules: updatedModules });
      setSelectedSubject(res);
      setModName('');
      setIsAddModuleOpen(false);
      fetchSubjects();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject || !chapName) return;
    try {
      const updatedModules = selectedSubject.modules.map(mod => {
        if (mod._id === activeModuleId) {
          return { ...mod, chapters: [...mod.chapters, { name: chapName, topics: [] }] };
        }
        return mod;
      });
      const res = await api.put(`/syllabus/${selectedSubject._id}`, { modules: updatedModules });
      setSelectedSubject(res);
      setChapName('');
      setIsAddChapterOpen(false);
      fetchSubjects();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject || !topicName) return;
    try {
      const updatedModules = selectedSubject.modules.map(mod => {
        return {
          ...mod,
          chapters: mod.chapters.map(chap => {
            if (chap._id === activeChapterId) {
              return {
                ...chap,
                topics: [...chap.topics, { name: topicName, estimatedTime: topicTime, isCompleted: false, notes: '' }]
              };
            }
            return chap;
          })
        };
      });
      const res = await api.put(`/syllabus/${selectedSubject._id}`, { modules: updatedModules });
      setSelectedSubject(res);
      setTopicName('');
      setTopicTime(1);
      setIsAddTopicOpen(false);
      fetchSubjects();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleTopic = async (subId: string, topicId: string, currentStatus: boolean) => {
    try {
      const res = await api.put(`/syllabus/${subId}/topics/${topicId}`, { isCompleted: !currentStatus });
      setSelectedSubject(res);
      fetchSubjects();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenNotes = (topic: Topic, subId: string) => {
    setActiveTopic({ topic, subId });
    setTopicNotes(topic.notes || '');
  };

  const handleSaveNotes = async () => {
    if (!activeTopic) return;
    try {
      const res = await api.put(`/syllabus/${activeTopic.subId}/topics/${activeTopic.topic._id}`, { notes: topicNotes });
      setSelectedSubject(res);
      setActiveTopic(null);
      fetchSubjects();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddAttachment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject || !fileName || !fileUrl) return;
    try {
      const res = await api.post(`/syllabus/${selectedSubject._id}/attachments`, {
        name: fileName,
        url: fileUrl,
        type: fileType
      });
      setSelectedSubject(res);
      setFileName('');
      setFileUrl('');
      setIsAttachModalOpen(false);
      fetchSubjects();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSubject = async (subId: string) => {
    if (!confirm('Are you sure you want to delete this subject and all its topics?')) return;
    try {
      await api.delete(`/syllabus/${subId}`);
      setSelectedSubject(null);
      fetchSubjects();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleModuleExpand = (modId: string) => {
    setExpandedModules(prev => ({ ...prev, [modId]: !prev[modId] }));
  };

  if (loading || subjectsLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-purple-500/30 border-t-purple-600 animate-spin" />
        <p className="text-sm text-gray-500 mt-4 font-medium">Assembling syllabus modules...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Syllabus Tracker</h1>
          <p className="text-sm text-gray-500 mt-1">Break down courses into modules and track your progress.</p>
        </div>
        <button
          onClick={() => setIsSubModalOpen(true)}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95 font-semibold text-sm transition-all flex items-center justify-center gap-2"
        >
          <Plus size={16} /> Add Subject
        </button>
      </div>

      {/* Main split dashboard */}
      <div className="grid md:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Subjects list */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest px-1">Your Courses</h3>
          
          {subjects.length === 0 ? (
            <div className="glass-card rounded-2xl p-6 text-center text-sm text-gray-400">
              No subjects registered. Click "Add Subject" to start!
            </div>
          ) : (
            subjects.map(sub => (
              <div
                key={sub._id}
                onClick={() => setSelectedSubject(sub)}
                className={`glass-card rounded-2xl p-4 cursor-pointer border transition-all ${
                  selectedSubject?._id === sub._id
                    ? 'border-purple-500 bg-purple-500/5'
                    : 'border-gray-250/10 hover:border-gray-200/20'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: sub.color }} />
                    <div>
                      <h4 className="font-bold text-sm leading-snug">{sub.name}</h4>
                      <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">{sub.code || 'No Code'}</span>
                    </div>
                  </div>
                  
                  {/* Percentage badge */}
                  <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-lg bg-gray-500/10">
                    {sub.completion}%
                  </span>
                </div>

                <div className="mt-3 w-full h-1 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${sub.completion}%`, backgroundColor: sub.color }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Side: Active subject modules & tree */}
        <div className="md:col-span-2 space-y-6">
          {selectedSubject ? (
            <>
              {/* Active Subject Meta Details header */}
              <div className="glass-card rounded-2xl p-6 border-gray-200/10 space-y-4">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider bg-gray-500/10 px-2.5 py-1 rounded">
                      {selectedSubject.code || 'Syllabus'}
                    </span>
                    <h2 className="text-2xl font-extrabold mt-2">{selectedSubject.name}</h2>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsAttachModalOpen(true)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-gray-100/10 hover:bg-gray-100/5 flex items-center gap-1.5"
                    >
                      <Paperclip size={14} /> Attach Material
                    </button>
                    <button
                      onClick={() => handleDeleteSubject(selectedSubject._id)}
                      className="p-2 rounded-xl hover:bg-red-500/10 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Sub Metadata Tags */}
                <div className="flex gap-4 flex-wrap text-xs text-gray-500 border-t border-gray-150/10 pt-4">
                  <div>
                    Difficulty: <span className="capitalize font-semibold text-slate-800 dark:text-slate-200">{selectedSubject.difficulty}</span>
                  </div>
                  <div>
                    Priority: <span className="capitalize font-semibold text-slate-800 dark:text-slate-200">{selectedSubject.priority}</span>
                  </div>
                </div>
              </div>

              {/* Modules List Tree structure */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Syllabus Breakdown</h3>
                  <button
                    onClick={() => setIsAddModuleOpen(true)}
                    className="text-xs text-purple-500 font-semibold hover:underline flex items-center gap-1"
                  >
                    <Plus size={14} /> Add Module
                  </button>
                </div>

                {selectedSubject.modules.length === 0 ? (
                  <div className="glass-card rounded-2xl p-10 text-center text-sm text-gray-400">
                    No modules added. Click "Add Module" to split the syllabus.
                  </div>
                ) : (
                  selectedSubject.modules.map(mod => {
                    const isExpanded = !!expandedModules[mod._id];
                    return (
                      <div key={mod._id} className="glass-card rounded-2xl overflow-hidden border-gray-250/10">
                        {/* Module header */}
                        <div
                          onClick={() => toggleModuleExpand(mod._id)}
                          className="p-4 bg-gray-500/5 hover:bg-gray-500/10 cursor-pointer flex justify-between items-center transition-colors"
                        >
                          <h4 className="font-bold text-sm flex items-center gap-2">
                            {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                            {mod.name}
                          </h4>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveModuleId(mod._id);
                              setIsAddChapterOpen(true);
                            }}
                            className="text-xs text-purple-500 font-medium hover:underline flex items-center gap-0.5"
                          >
                            <Plus size={12} /> Chapter
                          </button>
                        </div>

                        {/* Chapters and Topics */}
                        {isExpanded && (
                          <div className="p-4 space-y-4 bg-transparent border-t border-gray-100/5">
                            {mod.chapters.length === 0 ? (
                              <div className="text-center text-xs text-gray-400 py-4">No chapters yet. Click "Chapter" to add.</div>
                            ) : (
                              mod.chapters.map(chap => (
                                <div key={chap._id} className="space-y-2 border-l-2 border-gray-100/10 pl-4 py-1">
                                  <div className="flex justify-between items-center">
                                    <h5 className="font-semibold text-xs text-gray-400">{chap.name}</h5>
                                    <button
                                      onClick={() => {
                                        setActiveChapterId(chap._id);
                                        setIsAddTopicOpen(true);
                                      }}
                                      className="text-[10px] text-purple-400 hover:underline"
                                    >
                                      + Topic
                                    </button>
                                  </div>

                                  {/* Topics list */}
                                  <div className="space-y-1.5 mt-2">
                                    {chap.topics.length === 0 ? (
                                      <div className="text-[10px] text-gray-500">No topics added.</div>
                                    ) : (
                                      chap.topics.map(topic => (
                                        <div
                                          key={topic._id}
                                          className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-500/5 transition-all text-xs"
                                        >
                                          <div className="flex items-center gap-3">
                                            <button
                                              onClick={() => handleToggleTopic(selectedSubject._id, topic._id, topic.isCompleted)}
                                              className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                                                topic.isCompleted
                                                  ? 'bg-purple-600 border-purple-600 text-white'
                                                  : 'border-gray-400 hover:border-purple-500'
                                              }`}
                                            >
                                              {topic.isCompleted && <CheckCircle size={10} className="fill-white text-purple-600" />}
                                            </button>
                                            <span className={topic.isCompleted ? 'line-through text-gray-400' : 'font-medium'}>
                                              {topic.name}
                                            </span>
                                          </div>

                                          <div className="flex items-center gap-3">
                                            <span className="text-[10px] text-gray-400 font-mono">{topic.estimatedTime} hr</span>
                                            <button
                                              onClick={() => handleOpenNotes(topic, selectedSubject._id)}
                                              className="text-[10px] text-purple-500 hover:underline flex items-center gap-0.5"
                                            >
                                              <Edit size={10} /> Notes
                                            </button>
                                          </div>
                                        </div>
                                      ))
                                    )}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Attachments Section */}
              <div className="glass-card rounded-2xl p-6 border-gray-200/10">
                <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider mb-4">Study Attachments & Resources</h3>
                {selectedSubject.attachments.length === 0 ? (
                  <div className="text-center py-6 text-xs text-gray-400">
                    No files or links attached to this course.
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {selectedSubject.attachments.map((file, fIdx) => (
                      <a
                        key={fIdx}
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-3 rounded-xl bg-gray-500/5 border border-gray-200/5 hover:border-gray-200/15 flex items-center gap-3 hover:scale-[1.01] transition-all"
                      >
                        <FolderOpen size={20} className="text-purple-500 shrink-0" />
                        <div className="overflow-hidden">
                          <h4 className="font-bold text-xs truncate">{file.name}</h4>
                          <span className="text-[9px] uppercase font-semibold text-gray-400 tracking-wider mt-0.5 block">{file.type}</span>
                        </div>
                        <ExternalLink size={12} className="ml-auto text-gray-400" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="glass-card rounded-2xl p-16 text-center text-gray-400">
              Select or register a subject to manage modules.
            </div>
          )}
        </div>

      </div>

      {/* Modal: Subject Creation */}
      {isSubModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md glass-card rounded-3xl p-6 border-gray-200/10 shadow-2xl relative">
            <button onClick={() => setIsSubModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-foreground"><X size={18} /></button>
            <h3 className="font-bold text-lg mb-4">Register New Subject</h3>
            <form onSubmit={handleCreateSubject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Subject Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Mathematics"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Subject Code</label>
                  <input
                    type="text"
                    placeholder="MATH101"
                    value={subCode}
                    onChange={(e) => setSubCode(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Difficulty</label>
                  <select
                    value={subDiff}
                    onChange={(e: any) => setSubDiff(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Color Palette</label>
                <div className="flex gap-2.5">
                  {colors.map(col => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setSubColor(col)}
                      style={{ backgroundColor: col }}
                      className={`w-6 h-6 rounded-full border-2 transition-all ${
                        subColor === col ? 'border-white scale-110' : 'border-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm transition-all"
              >
                Create Course
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Module */}
      {isAddModuleOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm glass-card rounded-3xl p-6 border-gray-200/10 shadow-2xl">
            <h3 className="font-bold text-base mb-4">Add Course Module</h3>
            <form onSubmit={handleAddModule} className="space-y-4">
              <input
                type="text"
                required
                placeholder="E.g. Module 1: Linear Algebra"
                value={modName}
                onChange={(e) => setModName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsAddModuleOpen(false)} className="px-3 text-xs">Cancel</button>
                <button type="submit" className="px-4 py-2.5 bg-purple-600 rounded-xl text-xs font-semibold text-white">Save Module</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Chapter */}
      {isAddChapterOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm glass-card rounded-3xl p-6 border-gray-200/10 shadow-2xl">
            <h3 className="font-bold text-base mb-4">Add Chapter</h3>
            <form onSubmit={handleAddChapter} className="space-y-4">
              <input
                type="text"
                required
                placeholder="E.g. Chapter 1: Matrix Inversion"
                value={chapName}
                onChange={(e) => setChapName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsAddChapterOpen(false)} className="px-3 text-xs">Cancel</button>
                <button type="submit" className="px-4 py-2.5 bg-purple-600 rounded-xl text-xs font-semibold text-white">Save Chapter</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Topic */}
      {isAddTopicOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm glass-card rounded-3xl p-6 border-gray-200/10 shadow-2xl">
            <h3 className="font-bold text-base mb-4">Add Study Topic</h3>
            <form onSubmit={handleAddTopic} className="space-y-4">
              <div>
                <label className="block text-[10px] text-gray-400 mb-1">Topic Title *</label>
                <input
                  type="text"
                  required
                  placeholder="E.g. Cramer's Rule"
                  value={topicName}
                  onChange={(e) => setTopicName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 mb-1">Estimated Revision Time (Hours)</label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={topicTime}
                  onChange={(e) => setTopicTime(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsAddTopicOpen(false)} className="px-3 text-xs">Cancel</button>
                <button type="submit" className="px-4 py-2.5 bg-purple-600 rounded-xl text-xs font-semibold text-white">Save Topic</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Notes Editor Drawer */}
      {activeTopic && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-md flex items-center justify-end z-50">
          <div className="w-full max-w-lg h-full bg-slate-900/90 backdrop-blur-3xl border-l border-gray-150/10 p-6 flex flex-col justify-between text-white">
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <BookMarked className="text-purple-500" /> Notes: {activeTopic.topic.name}
                </h3>
                <button onClick={() => setActiveTopic(null)} className="text-gray-400 hover:text-white"><X size={18} /></button>
              </div>
              <p className="text-xs text-gray-400 mb-4">Write summaries, practice key definitions, and organize flashcards.</p>
              <textarea
                value={topicNotes}
                onChange={(e) => setTopicNotes(e.target.value)}
                placeholder="# Introduction to this topic...
Write your summaries and equations here."
                rows={20}
                className="w-full p-4 rounded-xl border border-gray-200/10 bg-slate-950/50 font-mono text-sm focus:outline-none resize-none text-slate-100"
              />
            </div>
            <div className="flex justify-end gap-3 border-t border-gray-100/10 pt-4">
              <button onClick={() => setActiveTopic(null)} className="px-4 py-2 text-sm font-semibold">Discard</button>
              <button onClick={handleSaveNotes} className="px-6 py-2.5 bg-purple-600 rounded-xl text-sm font-semibold text-white">Save Notes</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Material Attachment */}
      {isAttachModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md glass-card rounded-3xl p-6 border-gray-200/10 shadow-2xl relative">
            <button onClick={() => setIsAttachModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-foreground"><X size={18} /></button>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><FileUp className="text-purple-500" /> Attach Study Material</h3>
            <form onSubmit={handleAddAttachment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">File Name *</label>
                <input
                  type="text"
                  required
                  placeholder="E.g. Calculus Cheat Sheet"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Resource URL / Link *</label>
                <input
                  type="text"
                  required
                  placeholder="https://drive.google.com/..."
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Material Type</label>
                <select
                  value={fileType}
                  onChange={(e: any) => setFileType(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                >
                  <option value="pdf">PDF File</option>
                  <option value="image">Image Diagram</option>
                  <option value="docx">Word Document (DOCX)</option>
                  <option value="ppt">PowerPoint (PPT)</option>
                  <option value="video">Video Recording</option>
                  <option value="link">Web Link / Reference</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm rounded-xl transition-all"
              >
                Attach File
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
