import express from 'express';
import User from '../models/User.js';
import Exam from '../models/Exam.js';
import Syllabus from '../models/Syllabus.js';
import Session from '../models/Session.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get overall platform analytics (Admin only)
router.get('/analytics', verifyAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalExams = await Exam.countDocuments();
    const totalSubjects = await Syllabus.countDocuments();
    const totalSessions = await Session.countDocuments();

    // Get recently registered users
    const recentUsers = await User.find().select('-password').sort({ createdAt: -1 }).limit(5);

    // Calculate database size/activity distributions
    const levelDistribution = await User.aggregate([
      { $group: { _id: '$stats.level', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      totalUsers,
      totalExams,
      totalSubjects,
      totalSessions,
      recentUsers,
      levelDistribution
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving admin analytics' });
  }
});

// Manage users: list all users
router.get('/users', verifyAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error listing users' });
  }
});

// Delete user account
router.delete('/users/:id', verifyAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin account' });
    }

    // Cascading delete
    await Exam.deleteMany({ user: req.params.id });
    await Syllabus.deleteMany({ user: req.params.id });
    await Session.deleteMany({ user: req.params.id });
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'User account and all associated data deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting user' });
  }
});

// Mock sending system broadcast notification
router.post('/broadcast', verifyAdmin, async (req, res) => {
  const { title, message } = req.body;
  if (!title || !message) {
    return res.status(400).json({ message: 'Title and message are required' });
  }

  try {
    // In a production app, we would push to WebPush or Socket.io.
    // For this full-stack setup, we can add a broadcast collection or log to console.
    console.log(`[ADMIN BROADCAST] Title: "${title}", Message: "${message}"`);
    
    // We can also reward XP or tag users
    res.json({ message: 'System broadcast notification simulated successfully.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error sending broadcast' });
  }
});

export default router;
