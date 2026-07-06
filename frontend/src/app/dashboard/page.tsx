'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  CheckCircle,
  Clock,
  BookOpen,
  TrendingUp,
  FileText,
  Flame,
  Award,
  ChevronRight,
  ListTodo,
  ExternalLink,
  BrainCircuit
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

interface Exam {
  _id: string;
  subject: string;
  date: string;
  time: string;
  type: string;
  color: string;
}

interface Task {
  _id: string;
  text: string;
  isCompleted: boolean;
  priority: string;
  columnId: string;
}

export default function Dashboard() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  
  const [exams, setExams] = useState<Exam[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [countdownText, setCountdownText] = useState<{ [key: string]: string }>({});

  const quotes = [
    { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "There are no secrets to success. It is the result of preparation, hard work, and learning from failure.", author: "Colin Powell" },
    { text: "It always seems impossible until it's done.", author: "Nelson Mandela" }
  ];
  
  const [quote, setQuote] = useState(quotes[0]);

  // Load quote on client mount
  useEffect(() => {
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  // Redirect if not authenticated
  useEffect(() => {
    if (!loading && !token) {
      router.push('/login');
    }
  }, [token, loading, router]);

  // Fetch Dashboard details
  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      try {
        const [examsData, tasksData, statsData] = await Promise.all([
          api.get('/exams'),
          api.get('/tasks'),
          api.get('/pomodoro/stats')
        ]);
        
        setExams(examsData.slice(0, 3)); // show first 3 closest exams
        setTasks(tasksData.filter((t: any) => t.columnId !== 'done').slice(0, 4)); // show uncompleted tasks
        setStats(statsData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setDashboardLoading(false);
      }
    };

    fetchData();
  }, [token]);

  // Handle ticking task direct on dashboard
  const handleToggleTask = async (taskId: string) => {
    try {
      const updated = await api.put(`/tasks/${taskId}`, { columnId: 'done', isCompleted: true });
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      
      // Reload profile to update XP
      window.location.reload(); 
    } catch (err) {
      console.error(err);
    }
  };

  // Run live countdown interval
  useEffect(() => {
    if (exams.length === 0) return;

    const updateCountdowns = () => {
      const texts: { [key: string]: string } = {};
      exams.forEach(exam => {
        const diff = new Date(exam.date).getTime() - new Date().getTime();
        if (diff <= 0) {
          texts[exam._id] = "Started / Ended";
          return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        texts[exam._id] = `${days}d ${hours}h ${mins}m`;
      });
      setCountdownText(texts);
    };

    updateCountdowns();
    const interval = setInterval(updateCountdowns, 60000);
    return () => clearInterval(interval);
  }, [exams]);

  if (loading || dashboardLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-purple-500/30 border-t-purple-600 animate-spin" />
        <p className="text-sm text-gray-500 mt-4 font-medium">Assembling your workspace...</p>
      </div>
    );
  }

  // Sample data if stats is loading/empty
  const chartData = stats?.weeklyData || [
    { name: 'Mon', hours: 0 },
    { name: 'Tue', hours: 0 },
    { name: 'Wed', hours: 0 },
    { name: 'Thu', hours: 0 },
    { name: 'Fri', hours: 0 },
    { name: 'Sat', hours: 0 },
    { name: 'Sun', hours: 0 }
  ];

  return (
    <div className="space-y-6">
      {/* Header section with notifications summary & Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Hi, <span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">{user?.name}</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">Let's stay ahead of your semester schedule today.</p>
        </div>

        {/* Quick Stats Blocks */}
        <div className="flex gap-3 flex-wrap">
          <div className="glass-card px-4 py-2.5 rounded-xl border-gray-200/10 flex items-center gap-2">
            <Flame className="text-amber-500 fill-amber-500" size={16} />
            <span className="text-xs font-semibold">{user?.stats.streak} Day Streak</span>
          </div>
          <div className="glass-card px-4 py-2.5 rounded-xl border-gray-200/10 flex items-center gap-2">
            <Award className="text-purple-500" size={16} />
            <span className="text-xs font-semibold">Level {user?.stats.level} Scholar</span>
          </div>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Left Column: Upcoming Exams & Daily Tasks */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Upcoming Exams card */}
          <div className="glass-card rounded-2xl p-6 border-gray-200/10 relative overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Calendar size={18} className="text-blue-500" /> Upcoming Exams
              </h3>
              <button 
                onClick={() => router.push('/exams')}
                className="text-xs text-blue-500 font-semibold hover:underline flex items-center gap-0.5"
              >
                View Timetable <ChevronRight size={14} />
              </button>
            </div>

            {exams.length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-400">
                No upcoming exams scheduled. Click "View Timetable" to add one!
              </div>
            ) : (
              <div className="space-y-4">
                {exams.map(exam => (
                  <div key={exam._id} className="flex items-center justify-between p-4 rounded-xl bg-gray-500/5 border border-gray-200/5 hover:border-gray-200/15 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: exam.color || '#3b82f6' }} />
                      <div>
                        <h4 className="font-semibold text-sm">{exam.subject}</h4>
                        <span className="text-xs text-gray-500 mt-1 block">
                          {new Date(exam.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} at {exam.time} | {exam.type}
                        </span>
                      </div>
                    </div>
                    
                    {/* Live countdown tag */}
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold bg-blue-500/10 text-blue-500 dark:text-blue-400 px-2.5 py-1 rounded-md border border-blue-500/20">
                        {countdownText[exam._id] || 'Calculating...'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Today's Tasks card */}
          <div className="glass-card rounded-2xl p-6 border-gray-200/10">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <ListTodo size={18} className="text-purple-500" /> Today's Focus Tasks
              </h3>
              <button 
                onClick={() => router.push('/planner')}
                className="text-xs text-purple-500 font-semibold hover:underline flex items-center gap-0.5"
              >
                Plan More <ChevronRight size={14} />
              </button>
            </div>

            {tasks.length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-400">
                You're all caught up! Check the Smart Planner to fetch daily schedules.
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map(task => (
                  <div key={task._id} className="flex items-center justify-between p-3.5 rounded-xl bg-gray-500/5 hover:bg-gray-500/10 border border-gray-200/5 transition-all">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={task.isCompleted}
                        onChange={() => handleToggleTask(task._id)}
                        className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-gray-300 bg-transparent cursor-pointer"
                      />
                      <span className="text-sm font-medium">{task.text}</span>
                    </div>
                    <div>
                      <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded ${
                        task.priority === 'high' ? 'bg-red-500/10 text-red-500' :
                        task.priority === 'medium' ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-500/10 text-slate-500'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Weekly study hours & Quote of the Day */}
        <div className="space-y-6">
          
          {/* Focus Statistics (Weekly Recharts bar) */}
          <div className="glass-card rounded-2xl p-6 border-gray-200/10 flex flex-col justify-between min-h-[280px]">
            <div>
              <h3 className="font-bold text-lg flex items-center gap-2 mb-2">
                <Clock size={18} className="text-cyan-500" /> Focus Analytics
              </h3>
              <p className="text-xs text-gray-400">Study hours spent over the past week</p>
            </div>
            
            <div className="w-full h-40 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                      borderRadius: '12px', 
                      border: '1px solid rgba(255,255,255,0.1)', 
                      color: '#fff',
                      fontSize: '12px'
                    }} 
                  />
                  <Bar dataKey="hours" fill="url(#colorUv)" radius={[4, 4, 0, 0]} />
                  <defs>
                    <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="flex justify-between items-center text-xs text-gray-500 border-t border-gray-100/10 pt-4 mt-2">
              <span>Total study time:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-100">{stats ? Math.round(stats.totalMinutes / 60) : 0} hours</span>
            </div>
          </div>

          {/* Motivational Quote card */}
          <div className="glass-card rounded-2xl p-6 border-gray-200/10 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-transparent relative overflow-hidden">
            <div className="absolute right-[-10px] bottom-[-10px] opacity-10">
              <BrainCircuit size={80} className="text-purple-500" />
            </div>
            <h4 className="text-xs font-semibold text-purple-500 uppercase tracking-widest mb-3">Quote of the Day</h4>
            <blockquote className="space-y-2">
              <p className="text-sm font-medium italic leading-relaxed text-slate-700 dark:text-slate-300">
                "{quote.text}"
              </p>
              <footer className="text-xs text-gray-500">— {quote.author}</footer>
            </blockquote>
          </div>

          {/* User profile & university card */}
          <div className="glass-card rounded-2xl p-6 border-gray-200/10 space-y-4">
            <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider">Institution Profile</h3>
            <div className="space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">University:</span>
                <span className="font-medium truncate max-w-[180px]">{user?.university || 'Not set'}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Department:</span>
                <span className="font-medium truncate max-w-[180px]">{user?.department || 'Not set'}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Current Semester:</span>
                <span className="font-medium">Semester {user?.semester || '1'}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
