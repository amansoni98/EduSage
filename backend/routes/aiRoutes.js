import express from 'express';
import { analyzeNote, regenerateSection } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/analyze/:id', analyzeNote);
router.post('/regenerate/:id', regenerateSection);

export default router;
