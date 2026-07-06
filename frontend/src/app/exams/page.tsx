'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import { useRouter } from 'next/navigation';
import {
  Calendar as CalendarIcon,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  Clock,
  MapPin,
  Tag,
  X,
  AlertCircle
} from 'lucide-react';

interface Exam {
  _id: string;
  subject: string;
  date: string;
  time: string;
  venue: string;
  type: 'midterm' | 'final' | 'quiz' | 'practical' | 'other';
  priority: 'low' | 'medium' | 'high';
  color: string;
  notes?: string;
}

export default function ExamsPage() {
  const { token, loading } = useAuth();
  const router = useRouter();

  const [exams, setExams] = useState<Exam[]>([]);
  const [examsLoading, setExamsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  // Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [venue, setVenue] = useState('');
  const [type, setType] = useState<'midterm' | 'final' | 'quiz' | 'practical' | 'other'>('final');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [color, setColor] = useState('#3b82f6');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const colors = [
    { value: '#3b82f6', name: 'Blue' },
    { value: '#8b5cf6', name: 'Purple' },
    { value: '#06b6d4', name: 'Cyan' },
    { value: '#10b981', name: 'Emerald' },
    { value: '#f43f5e', name: 'Rose' },
    { value: '#f59e0b', name: 'Amber' }
  ];

  useEffect(() => {
    if (!loading && !token) {
      router.push('/login');
    }
  }, [token, loading, router]);

  const fetchExams = async () => {
    if (!token) return;
    try {
      const data = await api.get('/exams');
      setExams(data);
    } catch (err) {
      console.error(err);
    } finally {
      setExamsLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, [token]);

  const handleOpenAdd = () => {
    setEditingExamId(null);
    setSubject('');
    setDate('');
    setTime('');
    setVenue('');
    setType('final');
    setPriority('medium');
    setColor('#3b82f6');
    setNotes('');
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (exam: Exam) => {
    setEditingExamId(exam._id);
    setSubject(exam.subject);
    setDate(exam.date.split('T')[0]);
    setTime(exam.time);
    setVenue(exam.venue);
    setType(exam.type);
    setPriority(exam.priority);
    setColor(exam.color);
    setNotes(exam.notes || '');
    setError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !date || !time) {
      setError('Please fill in all required fields');
      return;
    }

    const payload = { subject, date, time, venue, type, priority, color, notes };

    try {
      if (editingExamId) {
        await api.put(`/exams/${editingExamId}`, payload);
      } else {
        await api.post('/exams', payload);
      }
      setIsModalOpen(false);
      fetchExams();
    } catch (err: any) {
      setError(err.message || 'Failed to save exam');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this exam?')) return;
    try {
      await api.delete(`/exams/${id}`);
      fetchExams();
    } catch (err) {
      console.error(err);
    }
  };

  // Filters & Search
  const filteredExams = exams.filter(exam => {
    const matchesSearch = exam.subject.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || exam.type === filterType;
    return matchesSearch && matchesType;
  });

  // Calendar render helpers
  const getDaysInMonth = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = d.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const renderCalendar = () => {
    const daysCount = getDaysInMonth();
    const todayMonth = new Date().getMonth();
    const todayYear = new Date().getFullYear();
    const days = [];

    // Simple Grid rendering for the current month
    for (let d = 1; d <= daysCount; d++) {
      const currentDayDate = new Date(todayYear, todayMonth, d);
      const formattedDateStr = currentDayDate.toISOString().split('T')[0];
      
      const dayExams = exams.filter(e => e.date.split('T')[0] === formattedDateStr);

      days.push(
        <div key={d} className="min-h-[100px] border border-gray-100/5 p-2 flex flex-col justify-between hover:bg-gray-100/5 transition-all">
          <span className={`text-xs font-semibold ${
            new Date().getDate() === d ? 'bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center' : 'text-gray-400'
          }`}>
            {d}
          </span>
          <div className="space-y-1 mt-1">
            {dayExams.map(ex => (
              <div
                key={ex._id}
                onClick={() => handleOpenEdit(ex)}
                style={{ backgroundColor: ex.color + '15', color: ex.color, borderColor: ex.color + '30' }}
                className="text-[10px] p-1 rounded font-semibold truncate border cursor-pointer hover:scale-95 transition-all"
              >
                {ex.subject}
              </div>
            ))}
          </div>
        </div>
      );
    }
    return days;
  };

  if (loading || examsLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-blue-500/30 border-t-blue-600 animate-spin" />
        <p className="text-sm text-gray-500 mt-4 font-medium">Loading your timetable...</p>
      </div>
    );
  }

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Exams Timetable</h1>
          <p className="text-sm text-gray-500 mt-1">Schedule and review all upcoming test milestones.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-95 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 hover:scale-[1.01]"
        >
          <Plus size={16} /> Add New Exam
        </button>
      </div>

      {/* Filter and View toggles */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 glass-card p-4 rounded-2xl border-gray-200/10">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Type Filter */}
          <div className="relative w-full sm:w-44 flex items-center gap-2">
            <Filter size={16} className="text-gray-400 shrink-0" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full py-2.5 px-3 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
            >
              <option value="all">All Exam Types</option>
              <option value="midterm">Midterms</option>
              <option value="final">Finals</option>
              <option value="quiz">Quizzes</option>
              <option value="practical">Practicals</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="flex gap-1.5 p-1 rounded-xl bg-gray-100/5 border border-gray-100/10 shrink-0">
          <button
            onClick={() => setViewMode('list')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'list' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-foreground'
            }`}
          >
            List View
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'calendar' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-foreground'
            }`}
          >
            Month Grid
          </button>
        </div>
      </div>

      {/* Main Views */}
      {viewMode === 'list' ? (
        filteredExams.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center text-gray-400">
            No exams matched your filters. Click "Add New Exam" to schedule one!
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredExams.map(exam => (
              <div
                key={exam._id}
                className="glass-card rounded-2xl p-5 border-gray-200/10 hover:border-gray-200/20 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span
                      style={{ backgroundColor: exam.color + '15', color: exam.color, borderColor: exam.color + '30' }}
                      className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border"
                    >
                      {exam.type}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleOpenEdit(exam)}
                        className="p-1.5 rounded-lg hover:bg-gray-100/10 text-gray-400 hover:text-foreground"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(exam._id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-extrabold text-lg mt-3">{exam.subject}</h3>

                  <div className="mt-4 space-y-2 text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                      <Clock size={14} />
                      <span>{new Date(exam.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} at {exam.time}</span>
                    </div>
                    {exam.venue && (
                      <div className="flex items-center gap-2">
                        <MapPin size={14} />
                        <span>{exam.venue}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Tag size={14} />
                      <span className={`capitalize font-semibold ${
                        exam.priority === 'high' ? 'text-red-500' : exam.priority === 'medium' ? 'text-amber-500' : 'text-slate-500'
                      }`}>
                        {exam.priority} Priority
                      </span>
                    </div>
                  </div>
                </div>

                {exam.notes && (
                  <p className="mt-4 text-xs text-gray-400 border-t border-gray-100/5 pt-3 leading-relaxed">
                    {exam.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )
      ) : (
        /* Custom dynamic month grid */
        <div className="glass-card rounded-2xl p-6 border-gray-200/10">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">
              {monthNames[new Date().getMonth()]} {new Date().getFullYear()}
            </h3>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs uppercase tracking-wider text-gray-400 border-b border-gray-100/5 pb-2 mb-2">
            <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {renderCalendar()}
          </div>
        </div>
      )}

      {/* CRUD Modal dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg glass-card rounded-3xl p-6 border-gray-200/10 shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-gray-100/10 text-gray-400"
            >
              <X size={18} />
            </button>

            <h3 className="font-bold text-xl mb-6">
              {editingExamId ? 'Edit Exam' : 'Schedule Exam'}
            </h3>

            {error && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-center gap-2">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Subject Name *</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="E.g. Computer Networks"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Exam Type</label>
                  <select
                    value={type}
                    onChange={(e: any) => setType(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                  >
                    <option value="final">Final Exam</option>
                    <option value="midterm">Midterm</option>
                    <option value="quiz">Quiz</option>
                    <option value="practical">Practical</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Exam Date *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Time *</label>
                  <input
                    type="text"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    placeholder="E.g. 10:00 AM"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Venue / Location</label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="E.g. Hall C, Block 3"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Preparation Priority</label>
                  <select
                    value={priority}
                    onChange={(e: any) => setPriority(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>
              </div>

              {/* Color Preset Selector */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-2">Color Coding</label>
                <div className="flex gap-2">
                  {colors.map(col => (
                    <button
                      key={col.value}
                      type="button"
                      onClick={() => setColor(col.value)}
                      style={{ backgroundColor: col.value }}
                      className={`w-6 h-6 rounded-full border-2 transition-all ${
                        color === col.value ? 'border-white scale-110 shadow-lg' : 'border-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Notes / Scope</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Chapters 1 to 5, bring calculator..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl hover:bg-gray-100/5 text-sm font-semibold border border-transparent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all"
                >
                  Save Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
