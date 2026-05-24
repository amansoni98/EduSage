import path from 'path';
import { fileURLToPath } from 'url';
import Note from '../models/Note.js';
import { extractTextFromPDF } from '../services/pdfService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadNote = async (req, res) => {
  const { title, subject, unit, year, type } = req.body;

  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a PDF file' });
  }

  if (!title || !subject) {
    return res.status(400).json({ message: 'Title and subject are required' });
  }

  const pdfUrl = `/uploads/${req.file.filename}`;
  const filePath = req.file.path;

  const extractedText = await extractTextFromPDF(filePath);

  const note = await Note.create({
    title,
    subject,
    unit: unit || '',
    year: year || '',
    type: type || 'notes',
    pdfUrl,
    extractedText,
    uploadedBy: req.user._id,
  });

  res.status(201).json(note);
};

export const getNotes = async (req, res) => {
  const { subject, unit, year, type, search } = req.query;
  const filter = { uploadedBy: req.user._id };

  if (subject) filter.subject = { $regex: subject, $options: 'i' };
  if (unit) filter.unit = { $regex: unit, $options: 'i' };
  if (year) filter.year = year;
  if (type) filter.type = type;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { subject: { $regex: search, $options: 'i' } },
    ];
  }

  const notes = await Note.find(filter)
    .select('-extractedText -summary -importantQuestions -vivaQuestions -pyqAnalysis')
    .sort({ createdAt: -1 });

  res.json(notes);
};

export const getNoteById = async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, uploadedBy: req.user._id });

  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }

  res.json(note);
};

export const updateNote = async (req, res) => {
  const { title, subject, unit, year, type } = req.body;

  const note = await Note.findOne({ _id: req.params.id, uploadedBy: req.user._id });
  if (!note) return res.status(404).json({ message: 'Note not found' });

  if (title) note.title = title;
  if (subject) note.subject = subject;
  if (unit !== undefined) note.unit = unit;
  if (year !== undefined) note.year = year;
  if (type) note.type = type;

  await note.save();
  res.json(note);
};

export const deleteNote = async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, uploadedBy: req.user._id });
  if (!note) return res.status(404).json({ message: 'Note not found' });

  await note.deleteOne();
  res.json({ message: 'Note deleted successfully' });
};

export const getStats = async (req, res) => {
  const userId = req.user._id;

  const [total, notes, pyqs, analyzed] = await Promise.all([
    Note.countDocuments({ uploadedBy: userId }),
    Note.countDocuments({ uploadedBy: userId, type: 'notes' }),
    Note.countDocuments({ uploadedBy: userId, type: 'pyq' }),
    Note.countDocuments({ uploadedBy: userId, isAnalyzed: true }),
  ]);

  const subjects = await Note.distinct('subject', { uploadedBy: userId });

  res.json({ total, notes, pyqs, analyzed, subjects: subjects.length });
};
