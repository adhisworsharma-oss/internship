import mongoose from 'mongoose';

const SessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  duration: {
    type: Number,
    required: true // session length in minutes
  },
  date: {
    type: Date,
    default: Date.now
  },
  type: {
    type: String,
    enum: ['focus', 'short_break', 'long_break'],
    default: 'focus'
  },
  notes: {
    type: String,
    default: ''
  }
}, { timestamps: true });

export default mongoose.model('Session', SessionSchema);
