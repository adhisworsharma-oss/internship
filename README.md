# ExamFlow - Exam Timetable & Syllabus Organizer

A modern, responsive, visually stunning full-stack web application designed for students to organize semester exams, syllabi, study materials, focus sessions, and track their preparation progress in one centralized dashboard.

Built with a premium modern glassmorphic UI, responsive layouts, floating gradient backgrounds, and micro-animations.

---

## Technical Stack

### Frontend
- **React.js & Next.js** (App Router, Client/Server Split)
- **TypeScript** for strict type safety
- **Tailwind CSS** (v4.0.0 with CSS variables & customized glass theme)
- **Framer Motion** for premium interactive page transitions
- **Recharts** for study hours analytics and level statistics
- **Lucide Icons** for icons

### Backend
- **Node.js & Express.js** with ES Modules (`type: "module"`)
- **MongoDB & Mongoose** for persistent storage
- **JWT (JsonWebToken) Authentication** with custom verification middleware
- **Google Gemini API** (using `@google/generative-ai`) for AI Concept Tutoring, summaries, and test quiz generators.

---

## Directory Structure

```
exam-organizer/
├── backend/
│   ├── config/             # DB connection configurations
│   ├── middleware/         # Auth, validation, error handler
│   ├── models/             # Mongoose schemas (User, Exam, Syllabus, Task, Session)
│   ├── routes/             # Express routes (auth, exams, syllabus, tasks, pomodoro, ai, admin)
│   ├── server.js           # Server entry point
│   └── package.json
└── frontend/
    ├── src/
    │   ├── app/            # Next.js App Router (Landing, login, dashboard, syllabus, focus, exams, profile, admin)
    │   ├── components/     # UI Sidebar, GlowBackground
    │   ├── context/        # Auth and UI context
    │   └── services/       # Fetch API helpers
    ├── package.json
    └── tailwind.config.ts
```

---

## Getting Started

### Prerequisites
- Node.js (v18.0.0 or higher)
- MongoDB running locally (`mongodb://localhost:27017`) or a MongoDB Atlas URI.

### 1. Running the Backend
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Make sure you set your configurations in the `backend/.env` file:
   - Provide a connection string to MongoDB under `MONGODB_URI` (defaults to local MongoDB).
   - Add a `GEMINI_API_KEY` for AI Chatbot and Quiz generation (falls back to local offline simulation responses if empty).
3. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend will run on port `5000` (i.e. `http://localhost:5000`).

### 2. Running the Frontend
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your web browser.

---

## Gamification Features
- **XP System**: Earn experience points by adding exams (+15 XP), finishing Pomodoro blocks (+30 XP), or completing syllabus topics (+5 XP).
- **Levels**: Level up for every 100 XP gained.
- **Streak Counters**: Automatically tracks daily log-ins and increments active streaks.
- **Badges**: Unlock badges like "First Step", "Organized Planner", and "Scholar Master" upon hitting targets.
