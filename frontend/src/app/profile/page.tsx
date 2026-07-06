'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import {
  User,
  Settings,
  Bell,
  Palette,
  Flame,
  Award,
  BookOpen,
  CheckCircle,
  HelpCircle,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

export default function ProfilePage() {
  const { user, token, loading, updateProfile } = useAuth();
  const router = useRouter();

  // Profile Form States
  const [name, setName] = useState('');
  const [university, setUniversity] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState(1);
  const [goal, setGoal] = useState('');
  const [avatar, setAvatar] = useState('');

  // Setting States
  const [themeColor, setThemeColor] = useState('blue');
  const [notifExams, setNotifExams] = useState(true);
  const [notifReminders, setNotifReminders] = useState(true);
  
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !token) {
      router.push('/login');
    }
  }, [token, loading, router]);

  // Sync state once user info loads
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setUniversity(user.university || '');
      setDepartment(user.department || '');
      setSemester(user.semester || 1);
      setGoal(user.goal || '');
      setAvatar(user.avatar || '');
      setThemeColor(user.settings?.themeColor || 'blue');
      setNotifExams(user.settings?.notificationSettings?.exams !== false);
      setNotifReminders(user.settings?.notificationSettings?.reminders !== false);
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');

    const payload = {
      name,
      university,
      department,
      semester,
      goal,
      avatar,
      settings: {
        themeColor,
        notificationSettings: {
          exams: notifExams,
          reminders: notifReminders,
          goals: true
        }
      }
    };

    try {
      await updateProfile(payload);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-purple-500/30 border-t-purple-600 animate-spin" />
        <p className="text-sm text-gray-500 mt-4">Loading settings details...</p>
      </div>
    );
  }

  const badgesList = user.badges || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Profile & Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage user attributes, notifications, and gamification logs.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Avatar & Gamification details */}
        <div className="space-y-6">
          
          {/* Avatar overview Card */}
          <div className="glass-card rounded-3xl p-6 border-gray-200/10 flex flex-col items-center text-center">
            <img
              src={avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&fit=crop'}
              alt={name}
              className="w-24 h-24 rounded-full object-cover border-2 border-purple-500 shadow-xl"
            />
            
            <h3 className="font-extrabold text-lg mt-4">{name}</h3>
            <span className="text-xs text-gray-500">{user.email}</span>

            {user.role === 'admin' && (
              <span className="mt-2.5 px-3 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider bg-red-500/10 text-red-500 border border-red-500/20 flex items-center gap-1">
                <ShieldCheck size={10} /> Platform Admin
              </span>
            )}

            {/* Streak & Level Details */}
            <div className="grid grid-cols-2 gap-4 w-full mt-6 border-t border-gray-100/5 pt-4">
              <div className="flex flex-col items-center">
                <Flame className="text-amber-500 fill-amber-500" size={24} />
                <span className="text-sm font-extrabold mt-1">{user.stats.streak} Days</span>
                <span className="text-[10px] text-gray-400">Study Streak</span>
              </div>
              <div className="flex flex-col items-center">
                <Award className="text-purple-500" size={24} />
                <span className="text-sm font-extrabold mt-1">Level {user.stats.level}</span>
                <span className="text-[10px] text-gray-400">Total Rank</span>
              </div>
            </div>
          </div>

          {/* Badges & Achievements List */}
          <div className="glass-card rounded-2xl p-6 border-gray-200/10 space-y-4">
            <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Award size={16} className="text-purple-500" /> Unlockable Achievements
            </h4>
            
            {badgesList.length === 0 ? (
              <div className="text-center py-6 text-xs text-gray-400">
                Study and tick tasks to unlock achievement badges!
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {badgesList.map((badge, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/15 flex flex-col items-center text-center">
                    <Award size={18} className="text-purple-500" />
                    <span className="text-[9px] font-bold mt-1.5 capitalize truncate max-w-[80px]">
                      {badge.replace(/_/g, ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Settings Form */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass-card rounded-3xl p-6 border-gray-200/10">
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
              <Settings size={18} className="text-purple-500" /> Profile Configurations
            </h3>

            {success && (
              <div className="mb-4 p-3.5 rounded-xl bg-green-500/10 border border-green-500/20 text-green-500 text-sm flex items-center gap-2">
                <CheckCircle size={16} />
                <span>{success}</span>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-center gap-2">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Avatar Image URL</label>
                  <input
                    type="text"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    placeholder="https://example.com/profile.png"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-400 mb-1">University / School</label>
                  <input
                    type="text"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="Massachusetts Institute of Technology"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Department / major</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Electrical Engineering & Computer Science"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Personal Study Goal / Motto</label>
                <input
                  type="text"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="Master my programming finals and get 4.0 GPA."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 text-sm focus:outline-none"
                />
              </div>

              {/* Notification Toggles */}
              <div className="border-t border-gray-100/5 pt-5 mt-4 space-y-4">
                <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Bell size={14} className="text-purple-500" /> Notifications Settings
                </h4>
                
                <div className="space-y-2.5">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifExams}
                      onChange={(e) => setNotifExams(e.target.checked)}
                      className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-gray-350 bg-transparent"
                    />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-350">
                      Send push notifications for upcoming exams count-downs
                    </span>
                  </label>
                  
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifReminders}
                      onChange={(e) => setNotifReminders(e.target.checked)}
                      className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-gray-350 bg-transparent"
                    />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-350">
                      Show in-app reminders for incomplete study tasks
                    </span>
                  </label>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-95 text-white font-bold text-sm transition-all"
                >
                  {saving ? 'Saving...' : 'Save Configurations'}
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
