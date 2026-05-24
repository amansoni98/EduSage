import Note from '../models/Note.js';
import {
  generateSummary,
  generateImportantQuestions,
  generateVivaQuestions,
  generatePYQAnalysis,
} from '../services/aiService.js';

export const analyzeNote = async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, uploadedBy: req.user._id });

  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }

  if (!note.extractedText || note.extractedText.length < 50) {
    return res.status(400).json({ message: 'Not enough text content in the PDF to analyze' });
  }

  try {
    const isPYQ = note.type === 'pyq';

    const [summary, importantQuestions, vivaQuestions] = await Promise.all([
      generateSummary(note.extractedText, note.subject),
      generateImportantQuestions(note.extractedText, note.subject),
      generateVivaQuestions(note.extractedText, note.subject),
    ]);

    let pyqAnalysis = '';
    if (isPYQ) {
      pyqAnalysis = await generatePYQAnalysis(note.extractedText, note.subject);
    }

    note.summary = summary;
    note.importantQuestions = importantQuestions;
    note.vivaQuestions = vivaQuestions;
    note.pyqAnalysis = pyqAnalysis;
    note.isAnalyzed = true;

    await note.save();

    res.json({
      message: 'Analysis complete',
      summary: note.summary,
      importantQuestions: note.importantQuestions,
      vivaQuestions: note.vivaQuestions,
      pyqAnalysis: note.pyqAnalysis,
      isAnalyzed: note.isAnalyzed,
    });
  } catch (err) {
    console.error('AI analysis error:', err.message);
    res.status(503).json({
      message: 'AI analysis failed. Please check your Gemini API key or try again later.',
    });
  }
};

export const regenerateSection = async (req, res) => {
  const { section } = req.body;
  const validSections = ['summary', 'importantQuestions', 'vivaQuestions', 'pyqAnalysis'];

  if (!validSections.includes(section)) {
    return res.status(400).json({ message: 'Invalid section' });
  }

  const note = await Note.findOne({ _id: req.params.id, uploadedBy: req.user._id });
  if (!note) return res.status(404).json({ message: 'Note not found' });

  if (!note.extractedText || note.extractedText.length < 50) {
    return res.status(400).json({ message: 'Insufficient PDF content' });
  }

  try {
    let result = '';

    if (section === 'summary') result = await generateSummary(note.extractedText, note.subject);
    if (section === 'importantQuestions') result = await generateImportantQuestions(note.extractedText, note.subject);
    if (section === 'vivaQuestions') result = await generateVivaQuestions(note.extractedText, note.subject);
    if (section === 'pyqAnalysis') result = await generatePYQAnalysis(note.extractedText, note.subject);

    note[section] = result;
    await note.save();

    res.json({ [section]: result });
  } catch (err) {
    console.error('Regeneration error:', err.message);
    res.status(503).json({ message: 'Failed to regenerate. Try again.' });
  }
};
