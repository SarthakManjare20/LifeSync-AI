import express from 'express';
import {
  getAllHabits,
  createHabit,
  checkInHabit,
  deleteHabit
} from '../controllers/habit.controller.js';

const router = express.Router();

router.get('/', getAllHabits);
router.post('/', createHabit);
router.post('/:id/checkin', checkInHabit);
router.delete('/:id', deleteHabit);

export default router;
