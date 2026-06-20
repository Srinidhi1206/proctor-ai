const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const Assessment = require('../models/Assessment');
const Submission = require('../models/Submission'); // Needed for analytics

// POST /assessments — create with auto-generated assessmentId
router.post('/', async (req, res) => {
  try {
    const { companyName, title, duration, questions, recruiterEmail, scheduledAt } = req.body;
    const assessmentId = uuidv4().replace(/-/g, '').slice(0, 6).toUpperCase();
    const assessment = new Assessment({ assessmentId, companyName, title, duration, questions, recruiterEmail, scheduledAt });
    await assessment.save();
    res.status(201).json(assessment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /assessments — list all
router.get('/', async (req, res) => {
  try {
    const assessments = await Assessment.find().sort({ createdAt: -1 });
    res.json(assessments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /assessments/recruiter/:email — list by recruiter email
router.get('/recruiter/:email', async (req, res) => {
  try {
    const assessments = await Assessment.find({ recruiterEmail: decodeURIComponent(req.params.email) }).sort({ createdAt: -1 });
    res.json(assessments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /assessments/public/:assessmentId — public access
// Requirement: candidate.company === recruiter.company (verified via query param or session)
router.get('/public/:assessmentId', async (req, res) => {
  try {
    const { company } = req.query; // Candidate's company name passed from frontend
    const assessment = await Assessment.findOne({ assessmentId: req.params.assessmentId.toUpperCase() });
    if (!assessment) return res.status(404).json({ message: 'Assessment not found.' });

    if (company && assessment.companyName.toLowerCase() !== company.toLowerCase()) {
      return res.status(403).json({ message: 'You are not authorized for this assessment. Company mismatch.' });
    }

    res.json(assessment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /assessments/:id — get by mongo id
router.get('/:id', async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id).catch(() => null)
      || await Assessment.findOne({ assessmentId: req.params.id.toUpperCase() });
    if (!assessment) return res.status(404).json({ message: 'Assessment not found' });
    res.json(assessment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /assessments/access — validate companyName + assessmentId
router.post('/access', async (req, res) => {
  try {
    const { companyName, assessmentId } = req.body;
    const assessment = await Assessment.findOne({
      assessmentId: assessmentId?.toUpperCase(),
      companyName: { $regex: new RegExp(`^${companyName?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    });
    if (!assessment) return res.status(404).json({ message: 'No assessment found for your company.' });
    res.json(assessment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /assessments/analytics/:assessmentId — Get recruiter analytics for a test
router.get('/analytics/:assessmentId', async (req, res) => {
  try {
    const aid = req.params.assessmentId.toUpperCase();
    const subs = await Submission.find({ assessmentId: aid });
    const assessment = await Assessment.findOne({ assessmentId: aid });

    if (!assessment) return res.status(404).json({ message: 'Assessment not found' });

    const totalCount = subs.length;
    if (totalCount === 0) {
      return res.json({ totalSubmissions: 0, message: 'No submissions yet' });
    }

    const riskCounts = { Low: 0, Medium: 0, High: 0 };
    subs.forEach(s => riskCounts[s.riskLevel]++);

    const questionDifficulty = assessment.questions.map((q, qIndex) => {
      let correctCount = 0;
      subs.forEach(s => {
        if (q.type === 'mcq' && s.answers[qIndex] === q.correctAnswer) correctCount++;
        else if (q.type !== 'mcq') correctCount++; // Placeholder for subjective until AI graded
      });
      const solvedPercent = Math.round((correctCount / totalCount) * 100);
      return { index: qIndex, question: q.question.slice(0, 50) + '...', solvedPercent };
    });

    const ranking = subs.map(s => ({
      name: s.candidateName,
      email: s.candidateEmail,
      riskScore: s.riskScore,
      riskLevel: s.riskLevel
    })).sort((a, b) => a.riskScore - b.riskScore);

    res.json({ totalSubmissions: totalCount, riskDistribution: riskCounts, questionDifficulty, ranking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
