'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import { useRouter } from 'next/navigation';
import {
  ShieldAlert,
  Users,
  TrendingUp,
  Trash2,
  Volume2,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  Terminal,
  Activity
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

interface UserItem {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  isVerified: boolean;
  university?: string;
  stats: {
    xp: number;
    level: number;
  };
}

export default function AdminPanel() {
  const { user, token, loading } = useAuth();
  const router = useRouter();

  const [analytics, setAnalytics] = useState<any>(null);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [adminLoading, setAdminLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Broadcast states
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastLoading, setBroadcastLoading] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!token) {
        router.push('/login');
      } else if (user?.role !== 'admin') {
        router.push('/dashboard'); // Restrict access to admin only
      }
    }
  }, [token, user, loading, router]);

  const fetchAdminDetails = async () => {
    if (!token || user?.role !== 'admin') return;
    try {
      const [analyticsData, usersData] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users')
      ]);
      setAnalytics(analyticsData);
      setUsers(usersData);
    } catch (err) {
      console.error(err);
    } finally {
      setAdminLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminDetails();
  }, [token, user]);

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user? This will erase all their exams, syllabus lists, and study logs.')) return;
    try {
      setError('');
      setSuccess('');
      const data = await api.delete(`/admin/users/${id}`);
      setSuccess(data.message);
      fetchAdminDetails();
    } catch (err: any) {
      setError(err.message || 'Deletion failed');
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMessage) return;
    setBroadcastLoading(true);
    setError('');
    setSuccess('');
    try {
      const data = await api.post('/admin/broadcast', { title: broadcastTitle, message: broadcastMessage });
      setSuccess(data.message);
      setBroadcastTitle('');
      setBroadcastMessage('');
    } catch (err: any) {
      setError(err.message || 'Broadcast failed');
    } finally {
      setBroadcastLoading(false);
    }
  };

  if (loading || adminLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-red-500/30 border-t-red-600 animate-spin" />
        <p className="text-sm text-gray-500 mt-4">Validating administrator roles...</p>
      </div>
    );
  }

  // Pre-process Level chart details
  const levelChartData = analytics?.levelDistribution?.map((item: any) => ({
    name: `Lvl ${item._id}`,
    users: item.count
  })) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-red-500 flex items-center gap-2">
          <ShieldAlert /> Administrator Dashboard
        </h1>
        <p className="text-sm text-gray-500 mt-1">Manage student accounts, monitor activity, and broadcast system notifications.</p>
      </div>

      {success && (
        <div className="p-3.5 rounded-xl bg-green-500/10 border border-green-500/20 text-green-500 text-sm flex items-center gap-2">
          <CheckCircle size={16} />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Numerical Stats overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 border-gray-200/10">
          <span className="text-[10px] uppercase font-bold text-gray-400">Total Scholars</span>
          <h3 className="text-3xl font-extrabold mt-2 text-slate-800 dark:text-slate-100">{analytics?.totalUsers || 0}</h3>
        </div>
        <div className="glass-card rounded-2xl p-5 border-gray-200/10">
          <span className="text-[10px] uppercase font-bold text-gray-400">Scheduled Exams</span>
          <h3 className="text-3xl font-extrabold mt-2 text-slate-800 dark:text-slate-100">{analytics?.totalExams || 0}</h3>
        </div>
        <div className="glass-card rounded-2xl p-5 border-gray-200/10">
          <span className="text-[10px] uppercase font-bold text-gray-400">Subjects Logged</span>
          <h3 className="text-3xl font-extrabold mt-2 text-slate-800 dark:text-slate-100">{analytics?.totalSubjects || 0}</h3>
        </div>
        <div className="glass-card rounded-2xl p-5 border-gray-200/10">
          <span className="text-[10px] uppercase font-bold text-gray-400">Pomodoro Blocks</span>
          <h3 className="text-3xl font-extrabold mt-2 text-slate-800 dark:text-slate-100">{analytics?.totalSessions || 0}</h3>
        </div>
      </div>

      {/* Dynamic charts and broadcast inputs */}
      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Level Distribution Chart */}
        <div className="md:col-span-2 glass-card rounded-2xl p-6 border-gray-200/10 flex flex-col justify-between min-h-[300px]">
          <div>
            <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider flex items-center gap-2 mb-1">
              <Activity size={16} className="text-red-500" /> Scholar Rank Distribution
            </h3>
            <p className="text-[10px] text-gray-500">Distribution of scholar levels across registration pools</p>
          </div>

          <div className="w-full h-44 mt-4">
            {levelChartData.length === 0 ? (
              <div className="text-center py-10 text-xs text-gray-400">No levels registered.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={levelChartData}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                      borderRadius: '12px', 
                      border: '1px solid rgba(255,255,255,0.1)', 
                      color: '#fff', 
                      fontSize: '11px' 
                    }} 
                  />
                  <Bar dataKey="users" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Broadcast System Message */}
        <div className="glass-card rounded-2xl p-6 border-gray-200/10">
          <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider flex items-center gap-2 mb-4">
            <Volume2 size={16} className="text-red-500" /> Platform Broadcast
          </h3>
          
          <form onSubmit={handleBroadcast} className="space-y-4">
            <div>
              <label className="block text-[10px] text-gray-400 mb-1">Broadcast Title *</label>
              <input
                type="text"
                required
                placeholder="E.g. System Maintenance Notice"
                value={broadcastTitle}
                onChange={(e) => setBroadcastTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-250/10 bg-transparent text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] text-gray-400 mb-1">Broadcast Content *</label>
              <textarea
                required
                placeholder="Message details to push to all users..."
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 rounded-xl border border-gray-250/10 bg-transparent text-xs focus:outline-none resize-none"
              />
            </div>
            
            <button
              type="submit"
              disabled={broadcastLoading}
              className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              {broadcastLoading ? 'Pushing Broadcast...' : 'Broadcast Message'}
            </button>
          </form>
        </div>

      </div>

      {/* Registered Users List */}
      <div className="glass-card rounded-2xl p-6 border-gray-200/10">
        <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Users size={16} className="text-red-500" /> Platform User Directories
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-100/5 text-gray-400 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Scholars</th>
                <th className="py-3 px-4">University</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Scholar Level</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-b border-gray-150/5 hover:bg-gray-150/5 transition-colors">
                  <td className="py-4 px-4">
                    <div className="font-semibold text-slate-800 dark:text-slate-100">{u.name}</div>
                    <div className="text-[10px] text-gray-500 mt-0.5">{u.email}</div>
                  </td>
                  <td className="py-4 px-4 text-gray-500">{u.university || 'Not Provided'}</td>
                  <td className="py-4 px-4">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                      u.role === 'admin' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-mono font-bold">Lvl {u.stats?.level || 1}</td>
                  <td className="py-4 px-4 text-center">
                    <button
                      onClick={() => handleDeleteUser(u._id)}
                      disabled={u.role === 'admin'}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                      title={u.role === 'admin' ? 'Cannot delete admin account' : 'Delete user'}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
