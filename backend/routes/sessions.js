import express from 'express';
import Session from '../models/Session.js';
import User from '../models/User.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Get focus session history
router.get('/', verifyToken, async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user.id }).sort({ date: -1 }).limit(100);
    res.json(sessions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching sessions' });
  }
});

// Log a completed focus session
router.post('/', verifyToken, async (req, res) => {
  const { duration, type, notes } = req.body;
  try {
    const session = new Session({
      user: req.user.id,
      duration,
      type: type || 'focus',
      notes: notes || ''
    });

    await session.save();

    // Award XP and check badges
    const user = await User.findById(req.user.id);
    if (user) {
      // 1 XP per minute of focus, plus 5 bonus XP for completing the session
      const gainedXP = type === 'focus' ? Math.round(duration) + 5 : 2;
      user.stats.xp += gainedXP;
      user.stats.level = Math.floor(user.stats.xp / 100) + 1;

      // Badges
      if (type === 'focus') {
        const totalFocusCount = await Session.countDocuments({ user: req.user.id, type: 'focus' });
        if (totalFocusCount >= 1 && !user.badges.includes('first_step')) {
          user.badges.push('first_step');
        }
        if (totalFocusCount >= 5 && !user.badges.includes('focus_initiate')) {
          user.badges.push('focus_initiate');
        }
        if (totalFocusCount >= 20 && !user.badges.includes('pomodoro_master')) {
          user.badges.push('pomodoro_master');
        }
      }
      await user.save();
    }

    res.status(201).json({ session, userStats: user ? user.stats : null, userBadges: user ? user.badges : null });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error saving session' });
  }
});

// Get focus stats for charting (total minutes, weekly split, average)
router.get('/stats', verifyToken, async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user.id, type: 'focus' });

    let totalMinutes = 0;
    const weeklyData = Array(7).fill(0); // [Mon, Tue, Wed, Thu, Fri, Sat, Sun]

    sessions.forEach(s => {
      totalMinutes += s.duration;

      // Get day index (Monday = 0, Sunday = 6)
      const day = s.date.getDay();
      const index = day === 0 ? 6 : day - 1;
      weeklyData[index] += s.duration;
    });

    res.json({
      totalMinutes,
      totalSessions: sessions.length,
      averageSessionTime: sessions.length > 0 ? Math.round(totalMinutes / sessions.length) : 0,
      weeklyData: [
        { name: 'Mon', hours: Math.round((weeklyData[0] / 60) * 10) / 10 },
        { name: 'Tue', hours: Math.round((weeklyData[1] / 60) * 10) / 10 },
        { name: 'Wed', hours: Math.round((weeklyData[2] / 60) * 10) / 10 },
        { name: 'Thu', hours: Math.round((weeklyData[3] / 60) * 10) / 10 },
        { name: 'Fri', hours: Math.round((weeklyData[4] / 60) * 10) / 10 },
        { name: 'Sat', hours: Math.round((weeklyData[5] / 60) * 10) / 10 },
        { name: 'Sun', hours: Math.round((weeklyData[6] / 60) * 10) / 10 }
      ]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error generating stats' });
  }
});

export default router;
