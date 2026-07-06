'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Sliders,
  Calendar,
  Clock,
  ArrowRight,
  Plus,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface Session {
  subject: string;
  color: string;
  duration: number; // in minutes
  topic: string;
  examDate?: string;
}

interface DailyPlan {
  day: string;
  date: string;
  sessions: Session[];
}

export default function PlannerPage() {
  const { token, loading } = useAuth();
  const router = useRouter();

  const [dailyHours, setDailyHours] = useState(4);
  const [plans, setPlans] = useState<DailyPlan[]>([]);
  const [plannerLoading, setPlannerLoading] = useState(false);
  const [error, setError] = useState('');
  const [addedTasks, setAddedTasks] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    if (!loading && !token) {
      router.push('/login');
    }
  }, [token, loading, router]);

  const handleGenerate = async () => {
    setPlannerLoading(true);
    setError('');
    try {
      const data = await api.post('/planner/generate', { dailyStudyHours: dailyHours });
      setPlans(data);
    } catch (err: any) {
      setError(err.message || 'Failed to generate study schedule');
    } finally {
      setPlannerLoading(false);
    }
  };

  const handleAddTask = async (dayIdx: number, sessIdx: number, session: Session) => {
    const key = `${dayIdx}-${sessIdx}`;
    if (addedTasks[key]) return;
    try {
      await api.post('/tasks', {
        text: `Study ${session.subject}: ${session.topic} (${session.duration} mins)`,
        priority: 'high',
        category: 'daily'
      });
      setAddedTasks(prev => ({ ...prev, [key]: true }));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Smart Study Planner</h1>
        <p className="text-sm text-gray-500 mt-1">Let AI distribute your remaining syllabus topics dynamically before exams.</p>
      </div>

      {/* Input controls panel */}
      <div className="glass-card rounded-2xl p-6 border-gray-200/10 grid md:grid-cols-3 gap-6 items-center">
        <div className="md:col-span-2 space-y-3">
          <h3 className="font-bold text-sm text-gray-400 uppercase tracking-widest flex items-center gap-2">
            <Sliders size={16} className="text-purple-500" /> Daily Study Budget
          </h3>
          <p className="text-xs text-gray-500">Choose how many hours per day you want to dedicate to exam prep.</p>
          
          <div className="flex items-center gap-4 pt-2">
            <input
              type="range"
              min={1}
              max={12}
              value={dailyHours}
              onChange={(e) => setDailyHours(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-purple-600"
            />
            <span className="font-extrabold text-lg shrink-0 px-3 py-1 bg-purple-500/10 rounded-lg text-purple-600 dark:text-purple-400">
              {dailyHours} Hours
            </span>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleGenerate}
            disabled={plannerLoading}
            className="w-full md:w-auto px-6 py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 text-white font-bold text-sm hover:opacity-95 shadow-xl hover:scale-[1.01] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {plannerLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Calculating...
              </>
            ) : (
              <>
                <Sparkles size={16} /> Generate Study Schedule
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs flex items-center gap-3">
          <AlertTriangle size={18} className="shrink-0" />
          <div>
            <h5 className="font-bold">Planner Notice</h5>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Plans Output list */}
      {plans.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Your 7-Day Plan</h3>
          
          <div className="grid md:grid-cols-7 gap-4 items-start">
            {plans.map((dayPlan, dayIdx) => (
              <div key={dayIdx} className="glass-card rounded-2xl p-4 border-gray-200/10 flex flex-col md:col-span-1 min-h-[300px]">
                <div className="border-b border-gray-100/5 pb-3 mb-3">
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">{dayPlan.day}</h4>
                  <span className="text-[10px] text-gray-500 font-medium font-mono">{dayPlan.date}</span>
                </div>

                <div className="space-y-3 flex-1 flex flex-col">
                  {dayPlan.sessions.length === 0 ? (
                    <div className="text-center py-10 text-[10px] text-gray-500 flex-1 flex items-center justify-center">
                      Rest Day or Review Free Topics
                    </div>
                  ) : (
                    dayPlan.sessions.map((sess, sessIdx) => {
                      const key = `${dayIdx}-${sessIdx}`;
                      const isAdded = !!addedTasks[key];
                      return (
                        <div
                          key={sessIdx}
                          style={{ borderColor: sess.color + '20', backgroundColor: sess.color + '05' }}
                          className="p-3 rounded-xl border flex flex-col justify-between text-xs space-y-2 relative"
                        >
                          <div>
                            <span style={{ color: sess.color }} className="font-extrabold text-[10px]">
                              {sess.subject}
                            </span>
                            <p className="font-medium text-slate-700 dark:text-slate-300 mt-1 leading-snug">
                              {sess.topic}
                            </p>
                          </div>

                          <div className="flex justify-between items-center border-t border-gray-100/5 pt-2 mt-1">
                            <span className="text-[10px] font-mono text-gray-400 flex items-center gap-1">
                              <Clock size={10} /> {sess.duration}m
                            </span>

                            <button
                              onClick={() => handleAddTask(dayIdx, sessIdx, sess)}
                              disabled={isAdded}
                              className={`p-1 rounded-lg border transition-all ${
                                isAdded
                                  ? 'bg-green-500/15 border-green-500/20 text-green-500'
                                  : 'border-gray-200/10 hover:bg-gray-150/10 text-gray-400 hover:text-foreground'
                              }`}
                              title={isAdded ? 'Added to dashboard' : 'Add to focus tasks'}
                            >
                              {isAdded ? <CheckCircle size={12} /> : <Plus size={12} />}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
