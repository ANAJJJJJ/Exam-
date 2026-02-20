const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/authMiddleware');

// Apply protect middleware to ALL task routes
router.use(protect);

// @route   POST /api/tasks
// @desc    Create a new task
// @access  Private
router.post('/', async (req, res) => {
    try {
        const { title, description, dueDate, priority, status } = req.body;

        // Validation
        if (!title || !dueDate || !priority || !status) {
            return res.status(400).json({ success: false, message: 'Title, due date, priority, and status are required.' });
        }

        if (!['Low', 'Medium', 'High'].includes(priority)) {
            return res.status(400).json({ success: false, message: 'Priority must be Low, Medium, or High.' });
        }

        if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Status must be Pending, In Progress, or Completed.' });
        }

        const task = await Task.create({
            title: title.trim(),
            description: description ? description.trim() : '',
            dueDate,
            priority,
            status,
            userId: req.session.userId,
        });

        res.status(201).json({ success: true, message: 'Task created successfully!', task });
    } catch (error) {
        console.error('Create Task Error:', error);
        res.status(500).json({ success: false, message: 'Server error. Could not create task.' });
    }
});

// @route   GET /api/tasks
// @desc    Get all tasks for the logged-in user
// @access  Private
router.get('/', async (req, res) => {
    try {
        const tasks = await Task.find({ userId: req.session.userId }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: tasks.length, tasks });
    } catch (error) {
        console.error('Get Tasks Error:', error);
        res.status(500).json({ success: false, message: 'Server error. Could not fetch tasks.' });
    }
});

// @route   GET /api/tasks/:id
// @desc    Get a single task by ID
// @access  Private
router.get('/:id', async (req, res) => {
    try {
        const task = await Task.findOne({ _id: req.params.id, userId: req.session.userId });
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }
        res.status(200).json({ success: true, task });
    } catch (error) {
        console.error('Get Task Error:', error);
        res.status(500).json({ success: false, message: 'Server error. Could not fetch task.' });
    }
});

// @route   PUT /api/tasks/:id
// @desc    Update a task
// @access  Private
router.put('/:id', async (req, res) => {
    try {
        const { title, description, dueDate, priority, status } = req.body;

        // Find task – ensure it belongs to the logged-in user
        const task = await Task.findOne({ _id: req.params.id, userId: req.session.userId });
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }

        // Validate enums if provided
        if (priority && !['Low', 'Medium', 'High'].includes(priority)) {
            return res.status(400).json({ success: false, message: 'Priority must be Low, Medium, or High.' });
        }
        if (status && !['Pending', 'In Progress', 'Completed'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Status must be Pending, In Progress, or Completed.' });
        }

        // Update fields
        if (title !== undefined) task.title = title.trim();
        if (description !== undefined) task.description = description.trim();
        if (dueDate !== undefined) task.dueDate = dueDate;
        if (priority !== undefined) task.priority = priority;
        if (status !== undefined) task.status = status;

        const updatedTask = await task.save();
        res.status(200).json({ success: true, message: 'Task updated successfully!', task: updatedTask });
    } catch (error) {
        console.error('Update Task Error:', error);
        res.status(500).json({ success: false, message: 'Server error. Could not update task.' });
    }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
// @access  Private
router.delete('/:id', async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.session.userId });
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }
        res.status(200).json({ success: true, message: 'Task deleted successfully.' });
    } catch (error) {
        console.error('Delete Task Error:', error);
        res.status(500).json({ success: false, message: 'Server error. Could not delete task.' });
    }
});

module.exports = router;
