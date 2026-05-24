import express from 'express';
import {
  uploadNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  getStats,
} from '../controllers/notesController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/stats', getStats);
router.post('/upload', upload.single('pdf'), uploadNote);
router.get('/', getNotes);
router.get('/:id', getNoteById);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);

export default router;
