'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  isVerified: boolean;
  avatar?: string;
  university?: string;
  department?: string;
  semester?: number;
  goal?: string;
  stats: {
    xp: number;
    level: number;
    streak: number;
    lastActive: string;
  };
  badges: string[];
  settings: {
    darkMode: boolean;
    themeColor: string;
    notificationSettings: {
      exams: boolean;
      reminders: boolean;
      goals: boolean;
    };
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  googleLogin: (email: string, name: string, avatar: string, googleId: string) => Promise<void>;
  verifyEmail: (code: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setLocalDarkMode] = useState(true);
  const router = useRouter();

  // Load token and theme preferences on startup
  useEffect(() => {
    const storedToken = localStorage.getItem('exam_org_token');
    const storedTheme = localStorage.getItem('exam_org_theme');
    
    // Set theme
    if (storedTheme === 'light') {
      setLocalDarkMode(false);
      document.documentElement.classList.remove('dark');
    } else {
      setLocalDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    if (storedToken) {
      setToken(storedToken);
      api.get('/auth/me')
        .then((data) => {
          setUser(data);
        })
        .catch(() => {
          localStorage.removeItem('exam_org_token');
          setToken(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const setDarkMode = (dark: boolean) => {
    setLocalDarkMode(dark);
    if (dark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('exam_org_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('exam_org_theme', 'light');
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const data = await api.post('/auth/login', { email, password });
      localStorage.setItem('exam_org_token', data.token);
      setToken(data.token);
      setUser(data.user);
      
      // Update theme from backend user settings
      if (data.user.settings?.darkMode !== undefined) {
        setDarkMode(data.user.settings.darkMode);
      }
      
      router.push('/dashboard');
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      const data = await api.post('/auth/register', { name, email, password });
      localStorage.setItem('exam_org_token', data.token);
      setToken(data.token);
      setUser(data.user);
      router.push('/verify-email');
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const googleLogin = async (email: string, name: string, avatar: string, googleId: string) => {
    setLoading(true);
    try {
      const data = await api.post('/auth/google', { email, name, avatar, googleId });
      localStorage.setItem('exam_org_token', data.token);
      setToken(data.token);
      setUser(data.user);
      
      if (data.user.settings?.darkMode !== undefined) {
        setDarkMode(data.user.settings.darkMode);
      }
      
      router.push('/dashboard');
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const verifyEmail = async (code: string) => {
    if (!user) return;
    try {
      const data = await api.post('/auth/verify-email', { email: user.email, code });
      setUser((prev) => prev ? { ...prev, isVerified: true, stats: data.stats, badges: data.badges } : null);
      router.push('/dashboard');
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('exam_org_token');
    setToken(null);
    setUser(null);
    router.push('/login');
  };

  const updateProfile = async (profileData: Partial<User>) => {
    try {
      const updatedUser = await api.put('/auth/profile', profileData);
      setUser(updatedUser);
    } catch (error) {
      throw error;
    }
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const data = await api.get('/auth/me');
      setUser(data);
    } catch (error) {
      console.error('Failed to refresh user profile data:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        token,
        login,
        register,
        googleLogin,
        verifyEmail,
        logout,
        updateProfile,
        refreshUser,
        darkMode,
        setDarkMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
