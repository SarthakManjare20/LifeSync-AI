import express from 'express';
import {
  createTask,
  getAllTasks,
  getTaskStats,
  updateTask,
  toggleComplete,
  deleteTask
} from '../controllers/task.controller.js';

const router = express.Router();

router.get('/stats', getTaskStats);
router.get('/', getAllTasks);
router.post('/', createTask);
router.put('/:id', updateTask);
router.patch('/:id/complete', toggleComplete);
router.delete('/:id', deleteTask);

export default router;
