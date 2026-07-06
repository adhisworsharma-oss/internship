import express from 'express';
import Syllabus from '../models/Syllabus.js';
import Exam from '../models/Exam.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Generate dynamic study plan
router.post('/generate', verifyToken, async (req, res) => {
  const { dailyStudyHours = 4, daysAhead = 7 } = req.body;
  try {
    const subjects = await Syllabus.find({ user: req.user.id });
    const exams = await Exam.find({ user: req.user.id });

    if (subjects.length === 0) {
      return res.status(400).json({ message: 'No subjects found. Please add a subject to your syllabus first.' });
    }

    const today = new Date();
    const subjectExams = {};

    // Map closest exam for each subject
    exams.forEach(exam => {
      const examDate = new Date(exam.date);
      if (examDate >= today) {
        if (!subjectExams[exam.subject.toLowerCase()] || new Date(subjectExams[exam.subject.toLowerCase()].date) > examDate) {
          subjectExams[exam.subject.toLowerCase()] = exam;
        }
      }
    });

    // Calculate weights
    const subjectsWithWeights = subjects.map(sub => {
      const nameKey = sub.name.toLowerCase();
      const exam = subjectExams[nameKey];

      let daysRemaining = 30; // default baseline if no exam scheduled
      if (exam) {
        const diffTime = new Date(exam.date) - today;
        daysRemaining = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
      }

      // Proximity weight: closer exam = higher priority
      const proximityWeight = Math.max(0.1, 10 / daysRemaining);

      // Difficulty weight
      let diffWeight = 1.0;
      if (sub.difficulty === 'hard') diffWeight = 1.5;
      if (sub.difficulty === 'easy') diffWeight = 0.6;

      // Priority weight
      let priorityWeight = 1.0;
      if (sub.priority === 'high') priorityWeight = 1.4;
      if (sub.priority === 'low') priorityWeight = 0.7;

      const totalWeight = proximityWeight * diffWeight * priorityWeight;

      // Find next uncompleted topics
      const pendingTopics = [];
      sub.modules.forEach(mod => {
        mod.chapters.forEach(chap => {
          chap.topics.forEach(topic => {
            if (!topic.isCompleted) {
              pendingTopics.push({
                module: mod.name,
                chapter: chap.name,
                topic: topic.name,
                estimatedTime: topic.estimatedTime || 1
              });
            }
          });
        });
      });

      return {
        id: sub._id,
        name: sub.name,
        color: sub.color,
        completion: sub.completion,
        totalWeight,
        pendingTopics,
        examDate: exam ? exam.date : null
      };
    });

    // Total weight sum
    const totalWeightSum = subjectsWithWeights.reduce((sum, item) => sum + item.totalWeight, 0);

    // Generate plans for the next N days
    const dailyPlans = [];
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    for (let i = 0; i < daysAhead; i++) {
      const targetDate = new Date();
      targetDate.setDate(today.getDate() + i);
      const dayName = weekdays[targetDate.getDay()];

      const planSessions = [];
      let timeRemaining = dailyStudyHours * 60; // in minutes

      // Sort subjects by weight descending for scheduling efficiency
      const sortedSubs = [...subjectsWithWeights].sort((a, b) => b.totalWeight - a.totalWeight);

      sortedSubs.forEach(sub => {
        if (timeRemaining <= 0) return;

        // Share of study time based on weight
        const proportion = sub.totalWeight / (totalWeightSum || 1);
        let sessionDuration = Math.round(proportion * dailyStudyHours * 60);

        // Snap to minimum 30 minutes, max remaining time
        sessionDuration = Math.max(30, Math.min(sessionDuration, timeRemaining));
        sessionDuration = Math.round(sessionDuration / 15) * 15; // round to nearest 15 mins

        if (sessionDuration > 0 && sub.pendingTopics.length > 0) {
          // Pull a topic
          const assignedTopic = sub.pendingTopics.shift(); // shift to remove from available topics list for future days

          planSessions.push({
            subject: sub.name,
            color: sub.color,
            duration: sessionDuration,
            topic: assignedTopic ? `${assignedTopic.module} ➔ ${assignedTopic.topic}` : 'Review and practice past questions',
            examDate: sub.examDate
          });

          timeRemaining -= sessionDuration;
        }
      });

      // If there are still study hours remaining but no pending topics, fill with revision
      if (timeRemaining > 0 && planSessions.length > 0) {
        planSessions[0].duration += timeRemaining;
      }

      dailyPlans.push({
        day: dayName,
        date: targetDate.toISOString().split('T')[0],
        sessions: planSessions
      });
    }

    res.json(dailyPlans);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error generating study planner' });
  }
});

export default router;
