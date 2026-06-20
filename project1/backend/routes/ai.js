const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { getResponse } = require('./chatbot');
const multer = require('multer');
const pdf = require('pdf-parse');
const Assessment = require('../models/Assessment');
require('dotenv').config();

const upload = multer({ storage: multer.memoryStorage() });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// AI Chatbot
router.post('/chat', async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ message: 'Message is required' });

  // Use local fallback if API key is missing or default
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('YOUR_GEMINI')) {
    return res.json({ reply: getResponse(message) });
  }

  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      systemInstruction: "You are the TrustHire AI Assistant. You are highly interactive, helpful, and versatile. You can help with platform navigation, explain coding concepts (Java, Python, C++, SQL), solve math problems, and provide motivational advice for placement preparation. Keep answers concise but professional. Use markdown for formatting."
    });

    const result = await model.generateContent(message);
    const response = await result.response;
    let text = response.text();
    
    // Safety: ensure text is not empty
    if (!text) text = "I'm sorry, I couldn't generate a response. Please try again with a different question.";
    
    res.json({ reply: text });
  } catch (error) {
    console.error('AI Chat Error:', error);
    res.status(500).json({ message: 'AI processing failed' });
  }
});

// AI Subjective Evaluation
router.post('/evaluate', async (req, res) => {
  const { question, answer } = req.body;
  if (!question || !answer) return res.status(400).json({ message: 'Question and Answer are required' });

  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('YOUR_GEMINI')) {
    return res.json({ score: 5, feedback: "Evaluation requires a Gemini API key." });
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Evaluate the following answer for a subjective question. 
    Question: "${question}"
    Answer: "${answer}"
    Provide a score from 1 to 10 and a brief feedback string describing correctness, clarity, and concept coverage.
    Return ONLY JSON in the format: {"score": 8, "feedback": "Brief explanation"}`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().replace(/```json|```/g, '').trim();
    res.json(JSON.parse(text));
  } catch (error) {
    console.error('AI Evaluation Error:', error);
    res.status(500).json({ message: 'Evaluation failed' });
  }
});

// AI Interview Feedback Summary
router.post('/feedback', async (req, res) => {
  const { submissions } = req.body; // Array of { question, answer, score, feedback }

  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('YOUR_GEMINI')) {
    return res.json({ summary: "AI feedback requires a Gemini API key." });
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Based on the following assessment performance data, provide a professional feedback summary.
    Data: ${JSON.stringify(submissions)}
    Include:
    1. Strength
    2. Weakness
    3. Recommendation
    Format comfortably as a single paragraph or short list.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    res.json({ summary: response.text() });
  } catch (error) {
    console.error('AI Feedback Error:', error);
    res.status(500).json({ message: 'Feedback generation failed' });
  }
});

// AI Question Generator
router.post('/generate-questions', async (req, res) => {
  const { topic, type, count = 5, difficulty = 'Medium' } = req.body;
  if (!topic) return res.status(400).json({ message: 'Topic is required' });

  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('YOUR_GEMINI')) {
    return res.status(403).json({ message: "Feature requires a Gemini API key." });
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Generate ${count} ${difficulty} level ${type} questions for the topic: "${topic}".
    Return ONLY a JSON array of objects. 
    Each object must strictly follow the schema:
    MCQ: {"type": "mcq", "question": "...", "options": ["A", "B", "C", "D"], "correctAnswer": "..."}
    Subjective: {"type": "subjective", "question": "..."}
    Coding: {"type": "coding", "question": "...", "codeTemplate": "..."}
    
    Ensure the questions are professional and technically accurate.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json|```/g, '').trim();
    const questions = JSON.parse(text);
    res.json({ questions });
  } catch (error) {
    console.error('AI Question Gen Error:', error);
    res.status(500).json({ message: 'Failed to generate questions' });
  }
});

// AI Resume Matcher
router.post('/resume-match', upload.single('resume'), async (req, res) => {
  let skills = [];
  let text = "";
  const SKILL_KEYWORDS = [
    "PYTHON", "JAVA", "SQL", "JAVASCRIPT", "REACT", "NODE.JS", "NODEJS", "C++", "C#", "HTML", "CSS", 
    "AWS", "DOCKER", "KUBERNETES", "MACHINE LEARNING", "DATA STRUCTURES", "ALGORITHMS",
    "POSTGRES", "MONGODB", "EXPRESS", "FLASK", "FASTAPI", "TENSORFLOW", "PYTORCH", "PANDAS", "NUMPY",
    "TABLEAU", "POWER BI", "CYBERSECURITY", "TYPESCRIPT", "GO", "RUST", "VITE", "SPRING BOOT",
    "SUPABASE", "POSTGRESQL", "TAILWIND", "MATPLOTLIB", "SCIKIT-LEARN", "DEEP LEARNING", "NLP",
    "PYTHON3", "DJANGO", "PYSPARK", "KAFKA", "REDIS", "DYNAMODB", "AZURE", "GOOGLE CLOUD", "GCP",
    "PROGRAMMING", "DEVELOPMENT", "SOFTWARE ENGINEER", "WEB DEVELOPER", "FULL STACK", "BACKEND", "FRONTEND"
  ];

  // Case 1: JSON Skills search (already extracted or practice hub)
  if (req.body.skills && Array.isArray(req.body.skills)) {
    skills = req.body.skills;
  } 
  // Case 2: File upload
  else if (req.file) {
    try {
      console.log(`[AI] Processing PDF for matching, buffer size: ${req.file.buffer.length}`);
      const data = await pdf(req.file.buffer);
      text = data.text;
      console.log(`[AI] PDF Text extracted, length: ${text.length}. Sample: "${text.substring(0, 100).replace(/\n/g, ' ')}..."`);
    } catch (e) {
      console.error('[AI] PDF Parsing Error:', e);
      return res.status(400).json({ message: 'Failed to read PDF file.' });
    }

    // 1. Try AI Extraction
    if (process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('YOUR_GEMINI')) {
      try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `Extract top 10 technical skills from this resume. Return ONLY a comma-separated list of keywords: ${text.substring(0, 4000)}`;
        const result = await model.generateContent(prompt);
        skills = (await result.response).text().split(',').map(s => s.trim().toUpperCase()).filter(s => s && s !== 'N/A');
        if (skills.length > 0) {
          console.log(`[AI] AI Extracted: ${skills.join(', ')}`);
        }
      } catch (err) {
        console.warn("[AI] AI Resume processing failed, using basic matching.");
      }
    }

    // 2. Fallback Keyword extraction from text
    if (skills.length === 0 && text) {
      const upperText = text.toUpperCase().replace(/[\n\r\t]/g, ' ');
      const cleanText = upperText.replace(/[^A-Z0-9+#]/g, '');

      skills = SKILL_KEYWORDS.filter(k => {
        const cleanSkill = k.replace(/[^A-Z0-9+#]/g, '');
        
        if (upperText.includes(k)) return true; // Literal match
        if (cleanSkill.length > 2 && cleanText.includes(cleanSkill)) return true; // Super-lenient
        
        const regex = new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        return regex.test(upperText); // Word boundary
      });

      skills = [...new Set(skills)].slice(0, 12);
      console.log(`[AI] Final extracted skills: ${skills.join(', ')}`);
    }
  } else {
    return res.status(400).json({ message: 'Resume PDF or skills array is required' });
  }

  // Search assessments
  // Normalize skills for search
  const filteredSkills = (skills || []).filter(s => s && s !== 'N/A');
  const searchTerms = filteredSkills.map(s => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
  
  console.log(`[AI] Final Search Skills:`, filteredSkills);

  const query = {};
  if (searchTerms.length > 0) {
    query.$or = [
      { title: { $in: searchTerms } },
      { companyName: { $regex: new RegExp(req.body.company || '', 'i') } }
    ];
  } else if (req.body.company) {
    query.companyName = { $regex: new RegExp(req.body.company, 'i') };
  }

  const assessments = Object.keys(query).length > 0 
    ? await Assessment.find(query).limit(5)
    : [];

  res.json({ 
    skills: skills.length ? skills : ['N/A'], 
    suggestedAssessments: assessments, 
    mode: text ? 'Extraction' : 'Query',
    foundCount: assessments.length
  });
});

// [HIDDEN DEBUG] Extract raw PDF text to check parser
router.post('/debug-resume', upload.single('resume'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'File required' });
  try {
    const data = await pdf(req.file.buffer);
    res.json({ 
      textSample: data.text.substring(0, 1000), 
      length: data.text.length,
      mode: 'debug'
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
