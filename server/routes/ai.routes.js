import express from 'express';
import {
  extractTask,
  prioritizeTasks,
  getDailyCoaching,
  generateSchedule,
  processVoice
} from '../controllers/ai.controller.js';

const router = express.Router();

router.post('/extract', extractTask);
router.post('/prioritize', prioritizeTasks);
router.post('/coach', getDailyCoaching);
router.post('/schedule', generateSchedule);
router.post('/voice', processVoice);

export default router;
