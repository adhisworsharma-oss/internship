import mongoose from 'mongoose';

const AttachmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
  type: {
    type: String,
    enum: ['pdf', 'image', 'docx', 'ppt', 'video', 'link'],
    required: true
  }
});

const TopicSchema = new mongoose.Schema({
  name: { type: String, required: true },
  isCompleted: { type: Boolean, default: false },
  estimatedTime: { type: Number, default: 1 }, // in hours
  notes: { type: String, default: '' },
  importantQuestions: [{ type: String }]
});

// Since MongoDB supports nested subdocuments, we can embed chapters inside modules
const ChapterSchema = new mongoose.Schema({
  name: { type: String, required: true },
  topics: [TopicSchema]
});

const ModuleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  chapters: [ChapterSchema]
});

const SyllabusSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  code: {
    type: String,
    default: ''
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  completion: {
    type: Number,
    default: 0 // percentage 0-100
  },
  color: {
    type: String,
    default: '#8b5cf6'
  },
  modules: [ModuleSchema],
  attachments: [AttachmentSchema] // attachments at the subject level too, for convenience
}, { timestamps: true });

// Pre-save hook to calculate progress percentage
SyllabusSchema.pre('save', function (next) {
  let totalTopics = 0;
  let completedTopics = 0;

  if (this.modules && this.modules.length > 0) {
    this.modules.forEach(mod => {
      if (mod.chapters && mod.chapters.length > 0) {
        mod.chapters.forEach(chap => {
          if (chap.topics && chap.topics.length > 0) {
            chap.topics.forEach(topic => {
              totalTopics++;
              if (topic.isCompleted) {
                completedTopics++;
              }
            });
          }
        });
      }
    });
  }

  this.completion = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
  next();
});

export default mongoose.model('Syllabus', SyllabusSchema);
