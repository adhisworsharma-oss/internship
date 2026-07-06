import express from 'express';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Get all tasks for user
router.get('/', verifyToken, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching tasks' });
  }
});

// Add a new task
router.post('/', verifyToken, async (req, res) => {
  const { text, priority, category, columnId, date } = req.body;
  try {
    const task = new Task({
      user: req.user.id,
      text,
      priority,
      category: category || 'daily',
      columnId: columnId || 'todo',
      date: date || new Date()
    });

    await task.save();

    // Award XP
    const user = await User.findById(req.user.id);
    if (user) {
      user.stats.xp += 2; // 2 XP for adding a task
      user.stats.level = Math.floor(user.stats.xp / 100) + 1;
      await user.save();
    }

    res.status(201).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating task' });
  }
});

// Update a task
router.put('/:id', verifyToken, async (req, res) => {
  const { text, isCompleted, priority, category, columnId } = req.body;
  try {
    let task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const wasCompleted = task.isCompleted;

    const updates = {};
    if (text !== undefined) updates.text = text;
    if (isCompleted !== undefined) {
      updates.isCompleted = isCompleted;
      // sync columnId with completion state if columnId isn't sent
      if (columnId === undefined) {
        updates.columnId = isCompleted ? 'done' : 'todo';
      }
    }
    if (priority !== undefined) updates.priority = priority;
    if (category !== undefined) updates.category = category;
    if (columnId !== undefined) {
      updates.columnId = columnId;
      updates.isCompleted = columnId === 'done';
    }

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true }
    );

    // Award XP if completed
    if (updates.isCompleted && !wasCompleted) {
      const user = await User.findById(req.user.id);
      if (user) {
        user.stats.xp += 8; // 8 XP for completing a task
        user.stats.level = Math.floor(user.stats.xp / 100) + 1;
        await user.save();
      }
    }

    res.json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating task' });
  }
});

// Delete a task
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting task' });
  }
});

// Bulk update column positioning (for custom Kanban layout saving)
router.post('/bulk', verifyToken, async (req, res) => {
  const { tasks } = req.body; // array of tasks to update { _id, columnId }
  try {
    if (!Array.isArray(tasks)) {
      return res.status(400).json({ message: 'Invalid data format' });
    }

    const updates = tasks.map(t => {
      return Task.findOneAndUpdate(
        { _id: t._id, user: req.user.id },
        { $set: { columnId: t.columnId, isCompleted: t.columnId === 'done' } },
        { new: true }
      );
    });

    const updatedTasks = await Promise.all(updates);
    res.json(updatedTasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error in bulk tasks' });
  }
});

export default router;
