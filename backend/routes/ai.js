import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { verifyToken } from '../middleware/auth.js';
import Syllabus from '../models/Syllabus.js';

const router = express.Router();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
let genAI = null;

if (GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  } catch (error) {
    console.error('Failed to initialize Google Generative AI:', error);
  }
}

// Helper to clean JSON response from Gemini code fences
const cleanJsonString = (str) => {
  return str.replace(/```json/g, '').replace(/```/g, '').trim();
};

// 1. General Concept Chat Assistant
router.post('/chat', verifyToken, async (req, res) => {
  const { message, topicContext, chatHistory = [] } = req.body;
  
  if (!message) {
    return res.status(400).json({ message: 'Message is required' });
  }

  // Fallback Simulator if API Key is missing
  if (!genAI) {
    console.log('[AI CHAT SIMULATOR] Running mockup fallback response.');
    let responseText = `I am currently running in Offline Mode because no Gemini API Key is configured in the environment. Here is a simulated study response:
    
    You asked: "${message}"
    
    To master this concept, I recommend:
    1. Breaking it down into core principles.
    2. Practicing active recall by solving previous test papers.
    3. Writing summaries and discussing with classmates.
    
    If you configure a GEMINI_API_KEY in the backend environment, I can provide live AI tutoring, real-time code explanations, and PDF summaries!`;

    const lower = message.toLowerCase();
    if (lower.includes('explain') || lower.includes('what is')) {
      responseText = `### Concept Explanation (Simulation)
      
Here is an overview of the concept you requested in **${topicContext || 'your syllabus'}**:

1. **Definition**: The fundamental model representing how variables interact within this subject.
2. **Core Components**:
   - **Theory**: The mathematical/logical framework supporting the concept.
   - **Application**: Real-world execution models (e.g. algorithms, calculations, case studies).
3. **Key Takeaway**: Understanding this provides the base for upcoming exam modules.

*Tip: For interactive explanations, please provide your GEMINI_API_KEY in the backend `.env` file.*`;
    } else if (lower.includes('summarize') || lower.includes('summary')) {
      responseText = `### Topic Summary (Simulation)
      
Here is a summary of the material for **${topicContext || 'your study note'}**:

- **Key Points**:
  - Point 1: Fundamental principles governing the topic.
  - Point 2: Practical applications and common mistakes in exams.
  - Point 3: Inter-dependencies with other chapters.
- **Important Formulae / Terms**: Standard mathematical representations or definitions.
- **Exam Weightage**: Highly frequent in previous term papers.`;
    }

    return res.json({ text: responseText });
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    // Construct instructions/system context
    let prompt = `You are a helpful, brilliant AI Study Assistant helping a student. 
Topic Context: ${topicContext || 'General studies'}.
Keep responses structured using Markdown headers, bullet points, and bold terms where helpful. 

Student says: ${message}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    res.json({ text: response.text() });
  } catch (error) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ message: 'Error from Gemini API, falling back to server error', details: error.message });
  }
});

// 2. Generate Interactive Quiz
router.post('/quiz', verifyToken, async (req, res) => {
  const { subjectId, topicName, questionCount = 5, quizType = 'mcq' } = req.body;
  
  // Mock fallback quizzes
  const mockQuiz = [
    {
      question: "Which of the following is a key strategy for active recall?",
      options: ["Re-reading text multiple times", "Self-testing using flashcards", "Highlighting full pages", "Passive video listening"],
      answer: "Self-testing using flashcards",
      explanation: "Active recall involves retrieving information from memory, which strengthens neural pathways. Flashcards are a prime example."
    },
    {
      question: "True or False: The Pomodoro Technique recommends a 50-minute break after every 25 minutes of studying.",
      options: ["True", "False"],
      answer: "False",
      explanation: "The standard Pomodoro Technique recommends a 5-minute break after 25 minutes of focus, and a longer break (15-30 mins) after four cycles."
    },
    {
      question: "What is the primary benefit of spaced repetition?",
      options: ["Increases reading speed", "Combats the forgetting curve", "Improves typing speed", "Reduces need for sleep"],
      answer: "Combats the forgetting curve",
      explanation: "Spaced repetition spaces out review sessions over increasing intervals, resetting the forgetting curve for maximum retention."
    }
  ];

  if (!genAI) {
    return res.json({
      quiz: mockQuiz.slice(0, Math.min(questionCount, mockQuiz.length)),
      message: 'Running in offline simulation mode. Add GEMINI_API_KEY for dynamic quiz generation.'
    });
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    const prompt = `Generate a quiz on the topic: "${topicName || 'General Preparation'}".
    Type: "${quizType}" (MCQ, True/False, or Short Questions).
    Number of questions: ${questionCount}.
    
    You MUST respond with a valid JSON array of questions. Do not include markdown wraps around the JSON or any conversation outside of the JSON.
    Format the response as a JSON array of objects:
    [
      {
        "question": "question text",
        "options": ["option A", "option B", "option C", "option D"], // omit this array entirely for short questions, keep exactly 2 options for True/False
        "answer": "the correct option string or brief answer",
        "explanation": "brief explanation of why it is correct"
      }
    ]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const cleanedJson = cleanJsonString(response.text());
    
    try {
      const parsedQuiz = JSON.parse(cleanedJson);
      res.json({ quiz: parsedQuiz });
    } catch (parseErr) {
      console.error('Quiz parsing error. Raw content was:', response.text());
      res.json({ quiz: mockQuiz, message: 'Parsing error from AI response, loaded fallback questions.' });
    }
  } catch (error) {
    console.error('Gemini Quiz Generation Error:', error);
    res.status(500).json({ message: 'Error generating quiz', error: error.message });
  }
});

// 3. Generate Flashcards
router.post('/flashcards', verifyToken, async (req, res) => {
  const { topicName, cardCount = 4 } = req.body;

  const mockCards = [
    { front: "Active Recall", back: "Testing yourself to retrieve information rather than passive reading." },
    { front: "Spaced Repetition", back: "Reviewing materials at increasing intervals (1 day, 3 days, 7 days) to lock them in long-term memory." },
    { front: "Pomodoro Technique", back: "Time management method using 25 minutes of focus followed by a 5-minute break." },
    { front: "Feynman Technique", back: "Explaining a topic in simple terms to a child or beginner to identify gaps in your own knowledge." }
  ];

  if (!genAI) {
    return res.json({ flashcards: mockCards });
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Generate a set of ${cardCount} revision flashcards for the topic "${topicName || 'Exam Study Strategies'}".
    Each flashcard must have a concise 'front' (question/term) and a concise 'back' (definition/answer).
    
    Respond ONLY with a valid JSON array of objects, with no styling, chat, or markup:
    [
      {
        "front": "Term or Question",
        "back": "Explanation or Answer"
      }
    ]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const cleanedJson = cleanJsonString(response.text());
    
    try {
      const parsedCards = JSON.parse(cleanedJson);
      res.json({ flashcards: parsedCards });
    } catch (parseErr) {
      res.json({ flashcards: mockCards });
    }
  } catch (error) {
    console.error('Gemini Flashcards Generation Error:', error);
    res.json({ flashcards: mockCards });
  }
});

export default router;
