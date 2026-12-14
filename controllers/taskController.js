const mongoose = require('mongoose');
const Task = require('../models/taskModel');

// 1. Create a new task
// POST /api/tasks
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body || {};

    // Check if title is provided
    if (!title || title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Task title is required',
      });
    }

    const newTask = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task: newTask,
    });

    } catch (error) {
    console.error('CREATE TASK ERROR:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  
    res.status(500).json({
      success: false,
      message: 'Server error while creating task',
    });
  }
};

// 2. Get all tasks (with Filter, Search, and Sort)
// GET /api/tasks
const getAllTasks = async (req, res) => {
  try {
    const { status, priority, search, sort } = req.query;

    // Build filter object dynamically
    let filter = {};

    if (status) {
      filter.status = status;
    }

    if (priority) {
      filter.priority = priority;
    }

    if (search) {
      // Case-insensitive search on title
      filter.title = { $regex: search, $options: 'i' };
    }

    // Build sort object
    let sortBy = { createdAt: -1 }; // Default: newest first

    if (sort === 'oldest') {
      sortBy = { createdAt: 1 };
    } else if (sort === 'dueDate') {
      sortBy = { dueDate: 1 }; // Earliest deadline first
    }

    const tasks = await Task.find(filter).sort(sortBy);

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error while fetching tasks',
    });
  }
};

// 3. Get single task by ID
// GET /api/tasks/:id
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ID before querying
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID',
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error while fetching task',
    });
  }
};

// 4. Update a task
// PATCH /api/tasks/:id
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID',
      });
    }

    // Prevent user from updating title to an empty string
    if (req.body.title !== undefined && req.body.title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Task title cannot be empty',
      });
    }

    const updatedTask = await Task.findByIdAndUpdate(id, req.body, {
      new: true, // Return the updated document
      runValidators: true, // Validate enum values (status, priority)
    });

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task: updatedTask,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while updating task',
    });
  }
};

// 5. Delete a task
// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID',
      });
    }

    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error while deleting task',
    });
  }
};

// 6. Get task summary counts
// GET /api/tasks/stats
const getTaskStats = async (req, res) => {
  try {
    const total = await Task.countDocuments();
    const pending = await Task.countDocuments({ status: 'Pending' });
    const inProgress = await Task.countDocuments({ status: 'In Progress' });
    const completed = await Task.countDocuments({ status: 'Completed' });

    res.status(200).json({
      success: true,
      stats: {
        total,
        pending,
        inProgress,
        completed,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error while fetching task statistics',
    });
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTaskStats,
};