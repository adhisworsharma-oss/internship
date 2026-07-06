'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  Sparkles,
  Timer,
  User,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Flame,
  Shield
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout, darkMode, setDarkMode } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  // If on landing page or login/register, don't show the dashboard sidebar
  const isAuthPage = ['/login', '/register', '/verify-email', '/forgot-password', '/reset-password'].includes(pathname);
  const isLandingPage = pathname === '/';
  
  if (isAuthPage || isLandingPage) return null;

  const links = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Exams Timetable', href: '/exams', icon: Calendar },
    { name: 'Syllabus Tracker', href: '/syllabus', icon: BookOpen },
    { name: 'Study Planner', href: '/planner', icon: Sparkles },
    { name: 'Focus Zone', href: '/focus', icon: Timer },
    { name: 'Profile & Settings', href: '/profile', icon: User },
  ];

  // If user is admin, show admin panel link
  if (user?.role === 'admin') {
    links.push({ name: 'Admin Panel', href: '/admin', icon: Shield });
  }

  const progressPercent = user ? (user.stats.xp % 100) : 0;

  return (
    <>
      {/* Mobile top navigation bar */}
      <header className="md:hidden flex items-center justify-between p-4 glass-card border-t-0 border-x-0 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <span className="font-bold text-xl bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent">
            ExamFlow
          </span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* Main Sidebar (Floating glassmorphism panel) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 md:z-30 w-72 m-4 rounded-2xl glass-card flex flex-col justify-between transition-transform duration-300 md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-[calc(100%+2rem)]'
        }`}
      >
        <div>
          {/* Logo Section */}
          <div className="p-6 border-b border-gray-100/10 flex items-center justify-between">
            <Link href="/" className="font-bold text-2xl bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent">
              ExamFlow
            </Link>
            <button
              onClick={() => setIsOpen(false)}
              className="md:hidden p-1.5 rounded-lg hover:bg-gray-100/10"
            >
              <X size={18} />
            </button>
          </div>

          {/* User Profile Summary */}
          {user && (
            <div className="p-5 border-b border-gray-100/10">
              <div className="flex items-center gap-3">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-11 h-11 rounded-full object-cover border border-purple-500/20"
                />
                <div className="overflow-hidden">
                  <h4 className="font-semibold text-sm truncate">{user.name}</h4>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    <span className="bg-purple-500/10 text-purple-600 dark:text-purple-400 px-1.5 py-0.5 rounded font-medium">
                      Lvl {user.stats.level}
                    </span>
                    <span className="flex items-center gap-0.5 text-amber-500 font-medium">
                      <Flame size={12} className="fill-amber-500" />
                      {user.stats.streak}d Streak
                    </span>
                  </div>
                </div>
              </div>

              {/* XP Progress Bar */}
              <div className="mt-4">
                <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                  <span>Progress to Level {user.stats.level + 1}</span>
                  <span>{user.stats.xp % 100} / 100 XP</span>
                </div>
                <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            {links.map((link) => {
              const isActive = pathname === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-500/10 to-purple-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100/10 hover:text-foreground'
                  }`}
                >
                  <Icon size={18} className={isActive ? 'text-blue-500' : 'text-gray-400'} />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer controls (Dark mode, Logout) */}
        <div className="p-4 border-t border-gray-100/10 space-y-2">
          {/* Dark Mode toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100/10"
          >
            <span className="flex items-center gap-3">
              {darkMode ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-indigo-400" />}
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </span>
            <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${darkMode ? 'bg-blue-500' : 'bg-gray-300'}`}>
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${darkMode ? 'translate-x-4' : 'translate-x-0'}`} />
            </div>
          </button>

          {/* Logout */}
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
