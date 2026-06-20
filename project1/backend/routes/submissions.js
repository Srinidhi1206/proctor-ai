const express = require('express');
const router = express.Router();
const Submission = require('../models/Submission');
const Assessment = require('../models/Assessment');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

function computeRisk({ 
  tabSwitchCount = 0, 
  eyeMovementWarnings = 0, 
  faceNotDetectedCount = 0, 
  multipleFaceDetected = 0,
  voiceWarnings = 0,
  suspiciousPastes = 0 
}) {
  const riskScore = 
    (tabSwitchCount * 10) + 
    (faceNotDetectedCount * 15) + 
    (eyeMovementWarnings * 5) + 
    (multipleFaceDetected * 20) +
    (voiceWarnings * 10) +
    (suspiciousPastes * 30); // Heavy penalty for code pasting
  
  let riskLevel = 'Low';
  if (riskScore >= 60) riskLevel = 'High';
  else if (riskScore >= 25) riskLevel = 'Medium';

  return { riskScore, riskLevel };
}

async function gradeWithAI(questions, answers) {
  if (!process.env.CORE_AI_ACTIVE || !process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('YOUR_GEMINI')) return [];
  
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const evaluationResults = [];

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const ans = answers[i] || '';
    if (q.type === 'subjective' && ans.length > 5) {
      try {
        const prompt = `Evaluate the following answer for a subjective question. 
        Question: "${q.question}"
        Answer: "${ans}"
        Provide a score from 1 to 10 and a brief feedback string describing correctness, clarity, and concept coverage.
        Return ONLY JSON in the format: {"score": 8, "feedback": "Brief explanation"}`;
        
        const result = await model.generateContent(prompt);
        const text = (await result.response).text().replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(text);
        evaluationResults.push({ qIndex: i, ...parsed });
      } catch (e) {
        console.error(`AI Grade Error for Q${i}:`, e);
      }
    }
  }
  return evaluationResults;
}

async function generatePerformanceAnalysis(questions, answers, questionGrading) {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('YOUR_GEMINI')) return "Manual review recommended.";
  
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  try {
    const context = questions.map((q, i) => `Q: ${q.question}\nA: ${answers[i] || 'No answer'}\nScore: ${questionGrading.find(g => g.qIndex === i)?.score || 0}/10`).join('\n\n');
    const prompt = `Based on the following assessment responses and scores, provide a concise professional summary of the candidate's strengths and weaknesses.
    Assessment Data:
    ${context}
    
    Format:
    Strengths: [List points]
    Weaknesses: [List points]
    Technical Fit: [Analysis]
    Overall Recommendation: [Hire/Reject/Move to Interview]`;

    const result = await model.generateContent(prompt);
    return (await result.response).text();
  } catch (e) {
    return "AI analysis unavailable at this time.";
  }
}

async function generateSummary(gradingData) {
  if (!process.env.GEMINI_API_KEY || gradingData.length === 0) return "Evaluation pending recruiter review.";
  
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Based on the following assessment grading data, provide a professional interview feedback summary for the candidate.
    Data: ${JSON.stringify(gradingData)}
    Include: 1. Strength, 2. Weakness, 3. Recommendation.`;
    const result = await model.generateContent(prompt);
    return (await result.response).text();
  } catch (e) {
    return "AI Summary failed to generate.";
  }
}

// POST /submissions — submit test
router.post('/', async (req, res) => {
  try {
    const {
      assessmentId, candidateName, candidateEmail, companyName,
      answers, tabSwitchCount, eyeMovementWarnings, faceNotDetectedCount,
      multipleFaceDetected, voiceWarnings, suspiciousPastes,
      suspiciousLog, sessionEvents, timeTaken
    } = req.body;

    const assessment = await Assessment.findOne({ assessmentId: assessmentId?.toUpperCase() });
    
    // v4 AI Evaluation
    const questionGrading = assessment ? await gradeWithAI(assessment.questions, answers) : [];
    const aiFeedback = await generatePerformanceAnalysis(assessment.questions, answers, questionGrading);

    const { riskScore, riskLevel } = computeRisk({ 
      tabSwitchCount, eyeMovementWarnings, faceNotDetectedCount, 
      multipleFaceDetected, voiceWarnings, suspiciousPastes 
    });

    const submission = new Submission({
      assessmentId, candidateName, candidateEmail, companyName,
      answers, tabSwitchCount, eyeMovementWarnings, faceNotDetectedCount,
      multipleFaceDetected, voiceWarnings, suspiciousPastes,
      suspiciousLog, sessionEvents, 
      riskScore, riskLevel, aiFeedback, questionGrading,
      timeTaken
    });
    
    await submission.save();
    res.status(201).json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /submissions/:assessmentId — get all submissions for an assessment
router.get('/:assessmentId', async (req, res) => {
  try {
    const submissions = await Submission.find({ assessmentId: req.params.assessmentId }).sort({ createdAt: -1 });
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /submissions/detail/:id — get single submission by Mongo ID
router.get('/detail/:id', async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) return res.status(404).json({ message: 'Submission not found' });
    res.json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
