const express = require('express');
const router = express.Router();

const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTaskStats,
} = require('../controllers/taskController');

// Task summary route (Must be placed BEFORE /:id)
router.get('/stats', getTaskStats);

// Create and Get all tasks
router.post('/', createTask);
router.get('/', getAllTasks);

// Single task operations
router.get('/:id', getTaskById);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;