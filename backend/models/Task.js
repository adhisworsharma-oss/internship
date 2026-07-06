import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  text: {
    type: String,
    required: true
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  date: {
    type: Date,
    default: Date.now
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  category: {
    type: String,
    enum: ['daily', 'weekly'],
    default: 'daily'
  },
  columnId: {
    type: String,
    enum: ['todo', 'in_progress', 'done'],
    default: 'todo'
  }
}, { timestamps: true });

export default mongoose.model('Task', TaskSchema);
