import express from 'express';
import Exam from '../models/Exam.js';
import User from '../models/User.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Get all exams for the logged in user
router.get('/', verifyToken, async (req, res) => {
  try {
    const exams = await Exam.find({ user: req.user.id }).sort({ date: 1 });
    res.json(exams);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching exams' });
  }
});

// Add a new exam
router.post('/', verifyToken, async (req, res) => {
  const { subject, date, time, venue, type, priority, color, notes } = req.body;
  try {
    const exam = new Exam({
      user: req.user.id,
      subject,
      date,
      time,
      venue,
      type,
      priority,
      color,
      notes
    });

    await exam.save();

    // Award XP
    const user = await User.findById(req.user.id);
    if (user) {
      user.stats.xp += 15; // 15 XP for scheduling an exam
      user.stats.level = Math.floor(user.stats.xp / 100) + 1;
      if (!user.badges.includes('organized_planner')) {
        user.badges.push('organized_planner');
      }
      await user.save();
    }

    res.status(201).json(exam);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating exam' });
  }
});

// Update an exam
router.put('/:id', verifyToken, async (req, res) => {
  const { subject, date, time, venue, type, priority, color, notes } = req.body;
  try {
    let exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    if (exam.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    exam = await Exam.findByIdAndUpdate(
      req.params.id,
      { $set: { subject, date, time, venue, type, priority, color, notes } },
      { new: true }
    );

    res.json(exam);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating exam' });
  }
});

// Delete an exam
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    if (exam.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Exam.findByIdAndDelete(req.params.id);
    res.json({ message: 'Exam removed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting exam' });
  }
});

export default router;
