import express from 'express';
import Syllabus from '../models/Syllabus.js';
import User from '../models/User.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Get all subjects (syllabus) for the user
router.get('/', verifyToken, async (req, res) => {
  try {
    const subjects = await Syllabus.find({ user: req.user.id });
    res.json(subjects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching subjects' });
  }
});

// Create a new subject
router.post('/', verifyToken, async (req, res) => {
  const { name, code, difficulty, priority, color, modules } = req.body;
  try {
    const subject = new Syllabus({
      user: req.user.id,
      name,
      code,
      difficulty,
      priority,
      color,
      modules: modules || []
    });

    await subject.save();

    // Award XP
    const user = await User.findById(req.user.id);
    if (user) {
      user.stats.xp += 20; // 20 XP for setting up a syllabus
      user.stats.level = Math.floor(user.stats.xp / 100) + 1;
      await user.save();
    }

    res.status(201).json(subject);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating subject' });
  }
});

// Update the full subject (e.g. for drag-and-drop, updating module order or fields)
router.put('/:id', verifyToken, async (req, res) => {
  const { name, code, difficulty, priority, color, modules, attachments } = req.body;
  try {
    const subject = await Syllabus.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    if (subject.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    if (name !== undefined) subject.name = name;
    if (code !== undefined) subject.code = code;
    if (difficulty !== undefined) subject.difficulty = difficulty;
    if (priority !== undefined) subject.priority = priority;
    if (color !== undefined) subject.color = color;
    if (modules !== undefined) subject.modules = modules;
    if (attachments !== undefined) subject.attachments = attachments;

    await subject.save(); // pre-save hook recalculates completion rate

    // Award XP if completed percentage reaches 100
    if (subject.completion === 100) {
      const user = await User.findById(req.user.id);
      if (user && !user.badges.includes('master_' + subject._id)) {
        user.stats.xp += 100; // 100 XP for mastering a subject
        user.badges.push('master_' + subject._id);
        user.stats.level = Math.floor(user.stats.xp / 100) + 1;
        await user.save();
      }
    }

    res.json(subject);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating subject' });
  }
});

// Toggle topic completion status or edit topic notes
router.put('/:id/topics/:topicId', verifyToken, async (req, res) => {
  const { isCompleted, notes, name, estimatedTime, importantQuestions } = req.body;
  try {
    const subject = await Syllabus.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    if (subject.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    let foundTopic = null;

    // Traverse syllabus to find matching topic
    for (let m of subject.modules) {
      for (let c of m.chapters) {
        for (let t of c.topics) {
          if (t._id.toString() === req.params.topicId) {
            foundTopic = t;
            break;
          }
        }
      }
    }

    if (!foundTopic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    // Capture previous status to check if completed
    const wasCompleted = foundTopic.isCompleted;

    if (isCompleted !== undefined) foundTopic.isCompleted = isCompleted;
    if (notes !== undefined) foundTopic.notes = notes;
    if (name !== undefined) foundTopic.name = name;
    if (estimatedTime !== undefined) foundTopic.estimatedTime = estimatedTime;
    if (importantQuestions !== undefined) foundTopic.importantQuestions = importantQuestions;

    await subject.save(); // triggers pre-save hook

    // XP award if newly completed
    if (isCompleted && !wasCompleted) {
      const user = await User.findById(req.user.id);
      if (user) {
        user.stats.xp += 5; // 5 XP per topic completed
        user.stats.level = Math.floor(user.stats.xp / 100) + 1;
        await user.save();
      }
    }

    res.json(subject);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating topic' });
  }
});

// Mock Upload file / Link Attachment to Subject
router.post('/:id/attachments', verifyToken, async (req, res) => {
  const { name, url, type } = req.body;
  try {
    const subject = await Syllabus.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    if (subject.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    subject.attachments.push({ name, url, type });
    await subject.save();

    // Award XP
    const user = await User.findById(req.user.id);
    if (user) {
      user.stats.xp += 10; // 10 XP for uploading study resources
      user.stats.level = Math.floor(user.stats.xp / 100) + 1;
      await user.save();
    }

    res.status(201).json(subject);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error adding attachment' });
  }
});

// Delete a subject
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const subject = await Syllabus.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    if (subject.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Syllabus.findByIdAndDelete(req.params.id);
    res.json({ message: 'Subject syllabus deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting subject' });
  }
});

export default router;
