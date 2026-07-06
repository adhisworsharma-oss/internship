'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import {
  Calendar,
  BookOpen,
  Sparkles,
  Timer,
  CheckCircle,
  ArrowRight,
  TrendingUp,
  Brain,
  Moon,
  Sun,
  ShieldAlert,
  HelpCircle,
  Mail,
  UserCheck
} from 'lucide-react';

export default function LandingPage() {
  const { token, darkMode, setDarkMode } = useAuth();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      q: "How does the AI Study Planner generate my schedule?",
      a: "It fetches your syllabus, lists uncompleted chapters/topics, and checks your remaining days until exams. It then calculates study weights using priority levels, difficulty settings, and available study hours, creating an optimized step-by-step daily study calendar."
    },
    {
      q: "Can I upload study materials directly to subjects?",
      a: "Yes! You can attach files such as PDF summaries, slides, diagrams, and external links directly to any subject. The AI assistant can then read these attachments to explain topics or generate interactive revision quizzes."
    },
    {
      q: "What is the gamification feature and how does it work?",
      a: "As you complete daily tasks, study with the Pomodoro timer, or mark syllabus chapters complete, you earn Experience Points (XP). Gaining XP levels up your profile and unlocks achievement badges, motivating you to maintain your daily study streak."
    },
    {
      q: "Is there an offline mode?",
      a: "The application is built to be extremely resilient. Even if your internet connection drops, the timers, notes managers, and calendar will continue to function on your local browser dashboard."
    }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden font-sans">
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 p-4 max-w-7xl mx-auto flex items-center justify-between">
        <div className="glass-card w-full py-3 px-6 rounded-2xl flex items-center justify-between border-gray-200/10">
          <div className="flex items-center gap-2">
            <span className="font-bold text-2xl bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent">
              ExamFlow
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl bg-gray-100/5 hover:bg-gray-100/10 border border-gray-100/10 text-gray-500 hover:text-foreground transition-all"
            >
              {darkMode ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-slate-800" />}
            </button>
            <Link
              href={token ? "/dashboard" : "/login"}
              className="px-5 py-2.5 rounded-xl font-medium text-sm transition-all border border-blue-500/25 bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 hover:scale-105"
            >
              {token ? "Dashboard" : "Sign In"}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 text-center relative z-10">
        <div className="max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
              Transform Your Study Habits
            </span>
            <h1 className="mt-6 text-5xl md:text-7xl font-extrabold tracking-tight leading-none bg-gradient-to-b from-slate-900 to-slate-700 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
              Master Your Exams with <br />
              <span className="bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent">
                Dynamic Organization
              </span>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-light leading-relaxed">
              Organize your semester exams, tracks syllabus milestones, generate AI-driven daily plans, and study using gamified Pomodoro focus sessions.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 text-white shadow-xl hover:shadow-purple-500/25 transition-all hover:scale-105 flex items-center justify-center gap-2"
            >
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link
              href="#features"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl font-semibold glass-card hover:bg-gray-100/10 transition-all hover:scale-105 flex items-center justify-center gap-2 border-gray-200/15"
            >
              See Features
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Screen Preview Mockup (Vercel-like Premium UI) */}
      <section className="relative py-12 z-10 max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="rounded-3xl glass-card border-gray-200/10 p-2 md:p-4 bg-slate-900/10 backdrop-blur-2xl shadow-2xl relative"
        >
          {/* Windows Frame controls */}
          <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-100/10 mb-4">
            <span className="w-3 h-3 rounded-full bg-red-500/80" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <span className="w-3 h-3 rounded-full bg-green-500/80" />
            <div className="mx-auto bg-gray-100/5 dark:bg-gray-800/40 text-[10px] text-gray-500 dark:text-gray-400 px-6 py-1 rounded-lg">
              examflow.app/dashboard
            </div>
          </div>
          <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden bg-slate-950 flex flex-col items-center justify-center text-center p-8 relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 via-purple-500/10 to-transparent pointer-events-none" />
            <Brain size={48} className="text-purple-500 animate-pulse" />
            <h3 className="text-xl font-bold mt-4">Interactive Workspace Preview</h3>
            <p className="text-sm text-gray-400 mt-2 max-w-md">
              A comprehensive student workspace displaying timetables, AI quiz engines, syllabus progress circles, and Pomodoro streak meters.
            </p>
            <div className="mt-6 flex gap-3 flex-wrap justify-center">
              <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-semibold">Exams Countdowns</span>
              <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-semibold">Kanban To-Do Board</span>
              <span className="px-3 py-1 bg-cyan-500/20 text-cyan-400 rounded-full text-xs font-semibold">AI Study Chatbot</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 relative z-10 max-w-6xl mx-auto px-4 border-t border-gray-200/10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold">All-in-One Exam Suite</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-4 max-w-lg mx-auto">
            Engineered to remove exam anxiety by structuring everything in a premium workspace.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="p-8 rounded-3xl glass-card glass-card-hover border-gray-200/10">
            <Calendar className="text-blue-500 mb-6" size={32} />
            <h3 className="text-xl font-bold mb-3">Exam Timetable</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Add, search, color-code, and filter exams. Stay updated with automatic live countdown timers for semesters and single papers.
            </p>
          </div>
          {/* Card 2 */}
          <div className="p-8 rounded-3xl glass-card glass-card-hover border-gray-200/10">
            <BookOpen className="text-purple-500 mb-6" size={32} />
            <h3 className="text-xl font-bold mb-3">Syllabus Progress</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Track course coverage via nested Modules, Chapters, and Topics. Complete study files attachments and custom topic notes.
            </p>
          </div>
          {/* Card 3 */}
          <div className="p-8 rounded-3xl glass-card glass-card-hover border-gray-200/10">
            <Sparkles className="text-cyan-500 mb-6" size={32} />
            <h3 className="text-xl font-bold mb-3">AI Study Planner</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Let the system calculate proximity weights, subject difficulty, and weekly goals to compile a day-by-day study timetable automatically.
            </p>
          </div>
          {/* Card 4 */}
          <div className="p-8 rounded-3xl glass-card glass-card-hover border-gray-200/10">
            <Timer className="text-amber-500 mb-6" size={32} />
            <h3 className="text-xl font-bold mb-3">Focus Timer</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Lock into 25/50 minute Pomodoro focus blocks. Includes white noise background audio player and analytics focus charts.
            </p>
          </div>
          {/* Card 5 */}
          <div className="p-8 rounded-3xl glass-card glass-card-hover border-gray-200/10">
            <Brain className="text-emerald-500 mb-6" size={32} />
            <h3 className="text-xl font-bold mb-3">Gemini Chatbot</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Talk directly with Gemini. Prompt key definitions, summarize notes, and automatically build test practice papers.
            </p>
          </div>
          {/* Card 6 */}
          <div className="p-8 rounded-3xl glass-card glass-card-hover border-gray-200/10">
            <TrendingUp className="text-pink-500 mb-6" size={32} />
            <h3 className="text-xl font-bold mb-3">Gamified Tracker</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Gain experience points (XP), level up, and achieve shiny badges. Maintain daily study streaks to make studying addictive.
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 relative z-10 max-w-6xl mx-auto px-4 border-t border-gray-200/10 bg-slate-500/5 rounded-3xl my-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold">Loved by Academic Achievers</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="p-6 rounded-2xl glass-card border-gray-200/10">
            <p className="text-sm text-slate-600 dark:text-slate-400 italic">
              "This platform completely changed how I prepare for midterms. The AI scheduler takes the stress out of planning. I just study what's listed for today!"
            </p>
            <div className="mt-4 flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=128&h=128&fit=crop"
                alt="Sarah"
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <h5 className="font-semibold text-sm">Sarah Jenkins</h5>
                <span className="text-xs text-gray-500">Computer Science Sophomore</span>
              </div>
            </div>
          </div>
          <div className="p-6 rounded-2xl glass-card border-gray-200/10">
            <p className="text-sm text-slate-600 dark:text-slate-400 italic">
              "I love the XP system! Competing with my friends to keep our study streaks active makes revision feel like a game. The Pomodoro statistics page is so satisfying."
            </p>
            <div className="mt-4 flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=128&h=128&fit=crop"
                alt="David"
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <h5 className="font-semibold text-sm">David Chen</h5>
                <span className="text-xs text-gray-500">Medical School Student</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 relative z-10 max-w-4xl mx-auto px-4 border-t border-gray-200/10">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold flex items-center justify-center gap-2">
            <HelpCircle className="text-purple-500" /> Frequently Asked Questions
          </h2>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="rounded-2xl glass-card border-gray-200/10 overflow-hidden">
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full p-5 text-left font-semibold flex items-center justify-between hover:bg-gray-100/5 transition-colors"
              >
                <span>{faq.q}</span>
                <span className={`text-xl transition-transform duration-200 ${activeFaq === idx ? 'rotate-45' : ''}`}>+</span>
              </button>
              {activeFaq === idx && (
                <div className="p-5 border-t border-gray-100/10 text-sm text-slate-600 dark:text-slate-400 leading-relaxed bg-gray-100/5">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-200/10 text-center relative z-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
              ExamFlow
            </span>
            <span>&copy; {new Date().getFullYear()} ExamFlow App. All rights reserved.</span>
          </div>
          <div className="flex gap-6">
            <Link href="/login" className="hover:text-foreground transition-colors">Sign In</Link>
            <Link href="/register" className="hover:text-foreground transition-colors">Register</Link>
            <a href="mailto:support@examflow.app" className="hover:text-foreground transition-colors flex items-center gap-1"><Mail size={14} /> Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
