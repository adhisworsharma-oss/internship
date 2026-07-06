'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import { useRouter } from 'next/navigation';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Send,
  HelpCircle,
  Award,
  Music,
  Volume2,
  BrainCircuit,
  MessageSquare,
  BookOpen
} from 'lucide-react';

interface Question {
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
}

export default function FocusZone() {
  const { token, loading } = useAuth();
  const router = useRouter();

  // Pomodoro states
  const [sessionType, setSessionType] = useState<'focus' | 'short_break' | 'long_break'>('focus');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [pomodoroNotes, setPomodoroNotes] = useState('');
  
  // Ambient Sound states
  const [ambientSound, setAmbientSound] = useState<'none' | 'rain' | 'lofi' | 'forest'>('none');
  const [soundPlaying, setSoundPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  // AI Chat states
  const [chatMessage, setChatMessage] = useState('');
  const [chatLog, setChatLog] = useState<{ sender: 'user' | 'ai'; text: string }[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [activeTab, setActiveTab] = useState<'timer' | 'chat' | 'quiz'>('timer');

  // Quiz states
  const [quizTopic, setQuizTopic] = useState('');
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<{ [key: number]: string }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Timer mapping
  const timerDurations = {
    focus: 25 * 60,
    short_break: 5 * 60,
    long_break: 15 * 60
  };

  useEffect(() => {
    if (!loading && !token) {
      router.push('/login');
    }
  }, [token, loading, router]);

  // Fetch subjects for AI context
  useEffect(() => {
    if (!token) return;
    api.get('/syllabus')
      .then(data => {
        setSubjects(data);
        if (data.length > 0) setSelectedSubjectId(data[0]._id);
      })
      .catch(err => console.error(err));
  }, [token]);

  // Pomodoro interval loop
  useEffect(() => {
    let interval: any = null;
    if (timerRunning) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            handleSessionEnd();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerRunning, sessionType]);

  const handleSessionEnd = async () => {
    setTimerRunning(false);
    
    // Play sound notification
    try {
      const bell = new Audio('https://assets.mixkit.co/active_storage/sfx/911/911-200.wav');
      bell.volume = 0.5;
      bell.play();
    } catch (e) {}

    if (sessionType === 'focus') {
      try {
        await api.post('/pomodoro', {
          duration: 25,
          type: 'focus',
          notes: pomodoroNotes
        });
        alert('Focus Session Completed! Gained XP points.');
        setPomodoroNotes('');
        
        // Auto reload profile details/XP
        window.location.reload();
      } catch (err) {
        console.error(err);
      }
    }
    
    // Reset timer
    setTimeLeft(timerDurations[sessionType]);
  };

  const selectSession = (type: 'focus' | 'short_break' | 'long_break') => {
    setSessionType(type);
    setTimerRunning(false);
    setTimeLeft(timerDurations[type]);
  };

  const handleStartPause = () => {
    setTimerRunning(!timerRunning);
  };

  const handleReset = () => {
    setTimerRunning(false);
    setTimeLeft(timerDurations[sessionType]);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Sound generator using Web Audio API (Synthesizes brownian rain noise offline!)
  const startAmbientSound = (sound: 'rain' | 'lofi' | 'forest') => {
    if (typeof window === 'undefined') return;

    // Stop current sound first
    stopAmbientSound();
    
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;

      // Synthesize noise buffer (Brownian/White noise simulating rain/ocean waves)
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;

      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Brownian noise filter formula
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5; // volume adjust
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      // Lowpass Filter node to soften high frequencies
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = sound === 'rain' ? 400 : sound === 'lofi' ? 250 : 600;

      noiseSource.connect(filter);
      filter.connect(ctx.destination);
      noiseSource.start();

      noiseNodeRef.current = noiseSource;
      setSoundPlaying(true);
    } catch (err) {
      console.error('AudioContext synthesis failed:', err);
    }
  };

  const stopAmbientSound = () => {
    if (noiseNodeRef.current) {
      try {
        (noiseNodeRef.current as any).stop();
      } catch (e) {}
      noiseNodeRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setSoundPlaying(false);
  };

  const handleSoundChange = (sound: 'none' | 'rain' | 'lofi' | 'forest') => {
    setAmbientSound(sound);
    if (sound === 'none') {
      stopAmbientSound();
    } else {
      startAmbientSound(sound);
    }
  };

  // AI Chat handler
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage) return;

    const userMsg = chatMessage;
    setChatMessage('');
    setChatLog(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatLoading(true);

    try {
      const activeSub = subjects.find(s => s._id === selectedSubjectId);
      const data = await api.post('/ai/chat', {
        message: userMsg,
        topicContext: activeSub ? activeSub.name : 'General study topics'
      });

      setChatLog(prev => [...prev, { sender: 'ai', text: data.text }]);
    } catch (err) {
      setChatLog(prev => [...prev, { sender: 'ai', text: 'Error fetching tutoring response.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Quiz Generator handler
  const handleGenerateQuiz = async () => {
    if (!quizTopic) return;
    setQuizLoading(true);
    setQuizQuestions([]);
    setQuizAnswers({});
    setQuizSubmitted(false);

    try {
      const data = await api.post('/ai/quiz', {
        topicName: quizTopic,
        questionCount: 4,
        quizType: 'mcq'
      });
      setQuizQuestions(data.quiz);
    } catch (err) {
      console.error(err);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleAnswerSelect = (qIdx: number, val: string) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({ ...prev, [qIdx]: val }));
  };

  const handleSubmitQuiz = async () => {
    let score = 0;
    quizQuestions.forEach((q, idx) => {
      if (quizAnswers[idx] === q.answer) {
        score++;
      }
    });

    setQuizScore(score);
    setQuizSubmitted(true);

    // Reward XP for completing quiz
    try {
      await api.post('/pomodoro', {
        duration: 5,
        type: 'focus',
        notes: `Completed practice quiz on: ${quizTopic}. Score: ${score}/${quizQuestions.length}`
      });
      // reload profile details/XP
      window.location.reload();
    } catch (e) {}
  };

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Focus Zone</h1>
          <p className="text-sm text-gray-500 mt-1">Unlock productivity blocks, ambient white noise, and live AI tutoring.</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex p-1 bg-gray-150/5 border border-gray-100/10 rounded-2xl shrink-0">
          <button
            onClick={() => setActiveTab('timer')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'timer' ? 'bg-purple-600 text-white shadow-sm' : 'text-gray-400 hover:text-foreground'
            }`}
          >
            <Timer size={14} /> Pomodoro
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'chat' ? 'bg-purple-600 text-white shadow-sm' : 'text-gray-400 hover:text-foreground'
            }`}
          >
            <MessageSquare size={14} /> AI Assistant
          </button>
          <button
            onClick={() => setActiveTab('quiz')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'quiz' ? 'bg-purple-600 text-white shadow-sm' : 'text-gray-400 hover:text-foreground'
            }`}
          >
            <HelpCircle size={14} /> Quiz Generator
          </button>
        </div>
      </div>

      {/* Main tab content views */}
      {activeTab === 'timer' && (
        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Pomodoro Clock Card */}
          <div className="md:col-span-2 glass-card rounded-3xl p-8 border-gray-200/10 flex flex-col items-center justify-center min-h-[380px] relative overflow-hidden">
            <div className="flex gap-2.5 p-1 rounded-2xl bg-gray-500/5 border border-gray-150/10 mb-8">
              <button
                onClick={() => selectSession('focus')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                  sessionType === 'focus' ? 'bg-purple-600/10 text-purple-500' : 'text-gray-400'
                }`}
              >
                Focus Block
              </button>
              <button
                onClick={() => selectSession('short_break')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                  sessionType === 'short_break' ? 'bg-purple-600/10 text-purple-500' : 'text-gray-400'
                }`}
              >
                Short Break
              </button>
              <button
                onClick={() => selectSession('long_break')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                  sessionType === 'long_break' ? 'bg-purple-600/10 text-purple-500' : 'text-gray-400'
                }`}
              >
                Long Break
              </button>
            </div>

            {/* Countdown text block */}
            <div className="text-7xl md:text-8xl font-extrabold font-mono tracking-tighter bg-gradient-to-b from-slate-900 to-slate-700 dark:from-white dark:to-slate-400 bg-clip-text text-transparent my-6">
              {formatTime(timeLeft)}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-4 mt-6">
              <button
                onClick={handleReset}
                className="p-3.5 rounded-full border border-gray-200/10 hover:bg-gray-100/5 text-gray-500 hover:text-foreground transition-all"
                title="Reset session"
              >
                <RotateCcw size={18} />
              </button>
              
              <button
                onClick={handleStartPause}
                className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-95 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
              >
                {timerRunning ? <Pause size={24} className="fill-white" /> : <Play size={24} className="fill-white translate-x-0.5" />}
              </button>

              <div className="w-11" /> {/* Spacer */}
            </div>

            {/* Optional notes input */}
            <div className="mt-8 w-full max-w-sm">
              <input
                type="text"
                placeholder="What are you studying right now?"
                value={pomodoroNotes}
                onChange={(e) => setPomodoroNotes(e.target.value)}
                className="w-full text-center px-4 py-3 rounded-xl border border-gray-250/10 bg-gray-500/5 text-xs focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          {/* Ambient Audio and details panel */}
          <div className="space-y-6">
            
            {/* Ambient Sound control panel */}
            <div className="glass-card rounded-2xl p-6 border-gray-200/10 space-y-4">
              <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <Music size={16} className="text-purple-500" /> Focus Sounds
              </h3>
              <p className="text-xs text-gray-500">Synthesize ambient white noise to shield yourself from distractions.</p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => handleSoundChange('none')}
                  className={`p-3 rounded-xl border text-xs font-semibold transition-all ${
                    ambientSound === 'none'
                      ? 'border-purple-500 bg-purple-500/5 text-purple-500'
                      : 'border-gray-200/5 hover:border-gray-200/15 text-gray-400'
                  }`}
                >
                  Silent / Off
                </button>
                <button
                  onClick={() => handleSoundChange('rain')}
                  className={`p-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    ambientSound === 'rain'
                      ? 'border-purple-500 bg-purple-500/5 text-purple-500'
                      : 'border-gray-200/5 hover:border-gray-200/15 text-gray-400'
                  }`}
                >
                  <Volume2 size={12} /> Rain Storm
                </button>
                <button
                  onClick={() => handleSoundChange('lofi')}
                  className={`p-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    ambientSound === 'lofi'
                      ? 'border-purple-500 bg-purple-500/5 text-purple-500'
                      : 'border-gray-200/5 hover:border-gray-200/15 text-gray-400'
                  }`}
                >
                  <Volume2 size={12} /> Lo-Fi Hum
                </button>
                <button
                  onClick={() => handleSoundChange('forest')}
                  className={`p-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    ambientSound === 'forest'
                      ? 'border-purple-500 bg-purple-500/5 text-purple-500'
                      : 'border-gray-200/5 hover:border-gray-200/15 text-gray-400'
                  }`}
                >
                  <Volume2 size={12} /> Forest Wind
                </button>
              </div>
            </div>

            {/* Gamification tips */}
            <div className="glass-card rounded-2xl p-6 border-gray-200/10 bg-gradient-to-r from-purple-500/5 to-transparent flex gap-4">
              <Award className="text-purple-500 shrink-0 mt-1" size={24} />
              <div className="space-y-1">
                <h4 className="font-extrabold text-xs">Gamification XP Gain</h4>
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  Completing a full 25-minute Pomodoro focus block grants **30 XP points** and logs your study notes to the dashboard history logs.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'chat' && (
        <div className="glass-card rounded-3xl border-gray-200/10 flex flex-col min-h-[500px] overflow-hidden">
          {/* AI Header */}
          <div className="p-4 border-b border-gray-150/10 bg-gray-500/5 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <BrainCircuit className="text-purple-500" />
              <div>
                <h3 className="font-bold text-sm">Gemini AI Tutor</h3>
                <span className="text-[10px] text-gray-500">Ask concept questions or summarize lessons</span>
              </div>
            </div>

            {/* Subject selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Syllabus Scope:</span>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="py-1 px-2.5 rounded-lg border border-gray-200/10 dark:border-gray-800/40 bg-transparent text-xs font-semibold focus:outline-none"
              >
                {subjects.map(s => (
                  <option key={s._id} value={s._id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Chat Logs */}
          <div className="flex-1 p-6 space-y-4 overflow-y-auto max-h-[360px] min-h-[300px]">
            {chatLog.length === 0 ? (
              <div className="text-center text-xs text-gray-400 py-10">
                Hi! I'm your Gemini AI Tutor. Select a subject and ask me to explain a concept or summarize study notes.
              </div>
            ) : (
              chatLog.map((log, index) => (
                <div
                  key={index}
                  className={`flex ${log.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                      log.sender === 'user'
                        ? 'bg-purple-600 text-white rounded-br-none'
                        : 'bg-gray-500/5 border border-gray-200/5 text-slate-800 dark:text-slate-100 rounded-bl-none'
                    }`}
                  >
                    {/* Preserve line breaks */}
                    <p className="whitespace-pre-wrap">{log.text}</p>
                  </div>
                </div>
              ))
            )}
            
            {chatLoading && (
              <div className="flex justify-start">
                <div className="p-3.5 rounded-2xl bg-gray-500/5 border border-gray-200/5 text-xs flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
          </div>

          {/* Text Input area */}
          <form onSubmit={handleSendChat} className="p-4 border-t border-gray-150/10 bg-gray-500/5 flex gap-2">
            <input
              type="text"
              placeholder="E.g. Explain matrix inversion step-by-step with examples..."
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-slate-900/5 text-xs focus:outline-none"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatMessage}
              className="p-3 rounded-xl bg-purple-600 hover:opacity-95 text-white disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {activeTab === 'quiz' && (
        <div className="glass-card rounded-3xl p-6 border-gray-200/10 space-y-6">
          <div className="border-b border-gray-150/10 pb-4 flex items-center gap-3">
            <BookOpen className="text-purple-500" />
            <div>
              <h3 className="font-bold text-sm">Interactive Quiz Generator</h3>
              <p className="text-xs text-gray-500">Practice questions, complete trials, and earn study experience.</p>
            </div>
          </div>

          {/* Prompt panel */}
          <div className="grid sm:grid-cols-3 gap-4 items-end">
            <div className="sm:col-span-2">
              <label className="block text-[10px] text-gray-400 mb-1">Enter Topic / Study Scope</label>
              <input
                type="text"
                placeholder="E.g. Computer Networks layers, chemistry bonding..."
                value={quizTopic}
                onChange={(e) => setQuizTopic(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-250/10 bg-transparent text-xs focus:outline-none"
              />
            </div>
            <button
              onClick={handleGenerateQuiz}
              disabled={quizLoading || !quizTopic}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Sparkles size={14} /> Generate Quiz
            </button>
          </div>

          {quizLoading && (
            <div className="text-center py-12 space-y-2">
              <div className="w-8 h-8 rounded-full border-2 border-purple-500/25 border-t-purple-600 animate-spin mx-auto" />
              <p className="text-xs text-gray-400">Gemini compiling mock test papers...</p>
            </div>
          )}

          {/* Quiz rendering */}
          {quizQuestions.length > 0 && (
            <div className="space-y-6 border-t border-gray-100/5 pt-6">
              {quizQuestions.map((q, idx) => (
                <div key={idx} className="space-y-3 p-4 rounded-2xl bg-gray-500/5 border border-gray-250/5">
                  <h4 className="font-bold text-xs">
                    Q{idx + 1}. {q.question}
                  </h4>
                  
                  {q.options && (
                    <div className="grid sm:grid-cols-2 gap-2.5 mt-2">
                      {q.options.map(opt => {
                        const isSelected = quizAnswers[idx] === opt;
                        const isCorrect = opt === q.answer;
                        return (
                          <button
                            key={opt}
                            onClick={() => handleAnswerSelect(idx, opt)}
                            className={`p-3 rounded-xl text-left text-xs transition-all border ${
                              quizSubmitted
                                ? isCorrect
                                  ? 'bg-green-500/10 border-green-500 text-green-600 font-semibold'
                                  : isSelected
                                    ? 'bg-red-500/10 border-red-500 text-red-500'
                                    : 'border-transparent text-gray-400'
                                : isSelected
                                  ? 'border-purple-500 bg-purple-500/5 text-purple-600'
                                  : 'border-gray-200/10 hover:border-gray-200/20 text-gray-500'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {quizSubmitted && (
                    <p className="text-[10px] text-gray-400 leading-relaxed border-t border-gray-100/5 pt-2 mt-1">
                      💡 **Explanation:** {q.explanation}
                    </p>
                  )}
                </div>
              ))}

              {/* Submit quiz action */}
              <div className="flex justify-between items-center border-t border-gray-100/5 pt-4">
                {quizSubmitted ? (
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Score: {quizScore} / {quizQuestions.length} ({Math.round((quizScore / quizQuestions.length) * 100)}%)
                    </span>
                    <span className="text-[10px] bg-green-500/10 text-green-500 px-2 py-0.5 rounded-md font-semibold">
                      +10 XP Awarded
                    </span>
                  </div>
                ) : (
                  <div />
                )}

                {!quizSubmitted ? (
                  <button
                    onClick={handleSubmitQuiz}
                    className="px-6 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-semibold"
                  >
                    Submit Answers
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setQuizQuestions([]);
                      setQuizTopic('');
                      setQuizSubmitted(false);
                    }}
                    className="px-5 py-2.5 rounded-xl border border-gray-250/15 text-xs text-gray-400"
                  >
                    Clear Quiz
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
