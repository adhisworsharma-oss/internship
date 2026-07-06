import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'exam_organizer_super_secret_key_123';

// Register User
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    const user = new User({
      name,
      email,
      password: hashedPassword,
      verificationCode,
      isVerified: false
    });

    await user.save();

    console.log(`[VERIFICATION EMAIL SIMULATOR] Code for ${email} is: ${verificationCode}`);

    // Generate token
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified
      },
      message: 'Registration successful! Verification code logged in backend console.'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login User
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Award XP on login for daily activity (simulate daily check-in)
    const today = new Date();
    const lastActive = new Date(user.stats.lastActive);
    let streak = user.stats.streak;

    if (today.toDateString() !== lastActive.toDateString()) {
      const diffTime = Math.abs(today - lastActive);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        streak += 1;
      } else if (diffDays > 1) {
        streak = 1; // streak reset to 1
      }
      
      user.stats.streak = streak;
      user.stats.xp += 10; // 10 XP for logging in on a new day
      user.stats.lastActive = today;
      
      // Calculate level-up (every 100 XP is a level)
      user.stats.level = Math.floor(user.stats.xp / 100) + 1;
      
      await user.save();
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
        university: user.university,
        department: user.department,
        semester: user.semester,
        goal: user.goal,
        stats: user.stats,
        badges: user.badges,
        settings: user.settings
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Google Sign-in Mock
router.post('/google', async (req, res) => {
  const { email, name, avatar, googleId } = req.body;
  try {
    let user = await User.findOne({ email });

    if (!user) {
      // Create user if not exists
      const dummyPassword = await bcrypt.hash(googleId || 'google_dummy_pass', 10);
      user = new User({
        name,
        email,
        password: dummyPassword,
        avatar: avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=256&h=256&fit=crop',
        isVerified: true
      });
      await user.save();
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
        university: user.university,
        department: user.department,
        semester: user.semester,
        goal: user.goal,
        stats: user.stats,
        badges: user.badges,
        settings: user.settings
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify Email
router.post('/verify-email', async (req, res) => {
  const { email, code } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.verificationCode === code) {
      user.isVerified = true;
      user.verificationCode = undefined;
      user.stats.xp += 20; // 20 XP for verifying email
      user.badges.push('verified_scholar');
      await user.save();

      return res.json({ message: 'Email verified successfully!', isVerified: true, stats: user.stats, badges: user.badges });
    } else {
      return res.status(400).json({ message: 'Invalid verification code' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Forgot Password
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'Email not found' });
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetCode = resetCode;
    await user.save();

    console.log(`[PASSWORD RESET EMAIL SIMULATOR] Reset code for ${email} is: ${resetCode}`);

    res.json({ message: 'Password reset code logged in backend console.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reset Password
router.post('/reset-password', async (req, res) => {
  const { email, code, newPassword } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.resetCode !== code) {
      return res.status(400).json({ message: 'Invalid reset code' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetCode = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Current User Profile
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update Profile
router.put('/profile', verifyToken, async (req, res) => {
  const { name, university, department, semester, goal, avatar, settings } = req.body;
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (university !== undefined) user.university = university;
    if (department !== undefined) user.department = department;
    if (semester !== undefined) user.semester = semester;
    if (goal !== undefined) user.goal = goal;
    if (avatar) user.avatar = avatar;
    if (settings) {
      user.settings = { ...user.settings, ...settings };
    }

    await user.save();
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
