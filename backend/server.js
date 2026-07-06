import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Import Route modules
import authRoutes from './routes/auth.js';
import examRoutes from './routes/exams.js';
import syllabusRoutes from './routes/syllabus.js';
import taskRoutes from './routes/tasks.js';
import sessionRoutes from './routes/sessions.js';
import plannerRoutes from './routes/planner.js';
import aiRoutes from './routes/ai.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/exam_timetable_syllabus';

// Middlewares
app.use(cors({
  origin: '*', // For development, allow any source. In production restrict this
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Exam Timetable & Syllabus Organizer Backend running.' });
});

// Mounting routers
app.use('/api/auth', authRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/syllabus', syllabusRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/pomodoro', sessionRoutes); // Sessions endpoint is mapped to /api/pomodoro
app.use('/api/planner', plannerRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

// Database connection & start server
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB successfully connected.');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Database connection failed:', err.message);
    console.log('Starting local Express server offline without MongoDB connection...');
    // Allow server to run offline/mocked if MongoDB is missing, for testing resilience
    app.listen(PORT, () => {
      console.log(`Server started in OFFLINE MOCK MODE on port ${PORT}`);
    });
  });
