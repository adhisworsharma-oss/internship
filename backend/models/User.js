import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  avatar: {
    type: String,
    default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&fit=crop'
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isVerified: {
    type: Boolean, // Let's correct to Boolean
    type: Boolean,
    default: false
  },
  verificationCode: String,
  resetCode: String,
  university: {
    type: String,
    default: ''
  },
  department: {
    type: String,
    default: ''
  },
  semester: {
    type: Number,
    default: 1
  },
  goal: {
    type: String,
    default: ''
  },
  stats: {
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    streak: { type: Number, default: 0 },
    lastActive: { type: Date, default: Date.now }
  },
  badges: [{ type: String }],
  settings: {
    darkMode: { type: Boolean, default: true },
    themeColor: { type: String, default: 'blue' },
    notificationSettings: {
      exams: { type: Boolean, default: true },
      reminders: { type: Boolean, default: true },
      goals: { type: Boolean, default: true }
    }
  }
}, { timestamps: true });

export default mongoose.model('User', UserSchema);
