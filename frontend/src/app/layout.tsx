import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import GlowBackground from "@/components/GlowBackground";
import { AuthProvider } from "@/context/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ExamFlow - Exam Timetable & Syllabus Organizer",
  description: "Organize exams, track syllabus completion, generate AI study plans, and master your finals with a glassmorphic focus dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 dark:bg-gray-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row relative">
        <AuthProvider>
          <GlowBackground />
          <Sidebar />
          
          {/* Main Content Area */}
          <main className="flex-1 min-w-0 md:pl-80 flex flex-col min-h-screen">
            <div className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
              {children}
            </div>
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
