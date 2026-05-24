import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true,
  },
  unit: {
    type: String,
    trim: true,
    default: '',
  },
  year: {
    type: String,
    trim: true,
    default: '',
  },
  type: {
    type: String,
    enum: ['notes', 'pyq'],
    default: 'notes',
  },
  pdfUrl: {
    type: String,
    default: '',
  },
  extractedText: {
    type: String,
    default: '',
  },
  summary: {
    type: String,
    default: '',
  },
  importantQuestions: {
    type: String,
    default: '',
  },
  vivaQuestions: {
    type: String,
    default: '',
  },
  pyqAnalysis: {
    type: String,
    default: '',
  },
  isAnalyzed: {
    type: Boolean,
    default: false,
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true });

noteSchema.index({ uploadedBy: 1, subject: 1 });
noteSchema.index({ uploadedBy: 1, createdAt: -1 });

const Note = mongoose.model('Note', noteSchema);
export default Note;
