const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Recruiter = require('../models/Recruiter');
const Candidate = require('../models/Candidate');
const Assessment = require('../models/Assessment');

const JWT_SECRET = process.env.JWT_SECRET || 'proctorsecret2026';
const sign = (payload) => jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
const pdf = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const SKILL_KEYWORDS = [
  "PYTHON", "JAVA", "SQL", "JAVASCRIPT", "REACT", "NODE.JS", "NODEJS", "C++", "C#", "HTML", "CSS", 
  "AWS", "DOCKER", "KUBERNETES", "MACHINE LEARNING", "DATA STRUCTURES", "ALGORITHMS",
  "POSTGRES", "MONGODB", "EXPRESS", "FLASK", "FASTAPI", "TENSORFLOW", "PYTORCH", "PANDAS", "NUMPY",
  "TABLEAU", "POWER BI", "CYBERSECURITY", "TYPESCRIPT", "GO", "RUST", "VITE", "SPRING BOOT",
  "SUPABASE", "POSTGRESQL", "TAILWIND", "MATPLOTLIB", "SCIKIT-LEARN", "DEEP LEARNING", "NLP",
  "PYTHON3", "DJANGO", "PYSPARK", "KAFKA", "REDIS", "DYNAMODB", "AZURE", "GOOGLE CLOUD", "GCP",
  "PROGRAMMING", "DEVELOPMENT", "SOFTWARE ENGINEER", "WEB DEVELOPER", "FULL STACK", "BACKEND", "FRONTEND"
];

async function extractSkills(buffer) {
  let extractedText = "";
  try {
    console.log(`[Auth] Parsing PDF size: ${buffer?.length || 0} bytes`);
    if (!buffer || buffer.length === 0) return [];
    
    const data = await pdf(buffer);
    extractedText = (data.text || "").trim();
    console.log(`[Auth] pdf-parse sample: "${extractedText.substring(0, 100).replace(/\n/g, ' ')}..."`);
  } catch (err) {
    console.error(`[Auth] pdf-parse error: ${err.message}`);
  }

  // Fallback 1: Raw String Scans (Common encodings)
  if (!extractedText || extractedText.length < 20) {
    const s1 = buffer.toString('utf8');
    const s2 = buffer.toString('ascii');
    extractedText = (s1.length > s2.length ? s1 : s2).replace(/[^\x20-\x7E\n\r\t]/g, ' ');
    console.log(`[Auth] Fallback raw scan length: ${extractedText.length}`);
  }

  if (!extractedText || extractedText.length < 5) return [];

  // Last resort clean text for search
  const textUpper = extractedText.toUpperCase().replace(/[\n\r\t]/g, ' ');
  const cleanText = textUpper.replace(/[^A-Z0-9+#]/g, '');

  const found = SKILL_KEYWORDS.filter(skill => {
    const cleanSkill = skill.replace(/[^A-Z0-9+#]/g, '');
    
    // Hyper-aggressive check
    if (textUpper.includes(skill)) return true;
    if (cleanSkill.length > 2 && cleanText.includes(cleanSkill)) return true;
    
    const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    return regex.test(textUpper);
  });

  const uniqueFound = [...new Set(found)].slice(0, 12);
  console.log(`[Auth] Extraction result: ${uniqueFound.length} skills found.`);
  return uniqueFound;
}

/* ──────────────────────────────────────────
   RECRUITER
───────────────────────────────────────── */
router.post('/recruiter/register', async (req, res) => {
  try {
    const { name, email, password, company } = req.body;
    if (!name || !email || !password || !company)
      return res.status(400).json({ message: 'All fields are required.' });

    let recruiter = await Recruiter.findOne({ email });
    if (recruiter) {
      // Allow login if user exists and password matches
      const ok = await recruiter.comparePassword(password);
      if (!ok) return res.status(409).json({ message: 'Email already registered with a different password.' });
    } else {
      recruiter = new Recruiter({ name, email, password, company });
      await recruiter.save();
    }

    const token = sign({ id: recruiter._id, role: 'recruiter', company: recruiter.company });
    res.status(201).json({
      token,
      user: { _id: recruiter._id, name: recruiter.name, email: recruiter.email, company: recruiter.company, role: 'recruiter' }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/recruiter/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required.' });

    const recruiter = await Recruiter.findOne({ email });
    if (!recruiter) return res.status(401).json({ message: 'Invalid email or password.' });

    const ok = await recruiter.comparePassword(password);
    if (!ok) return res.status(401).json({ message: 'Invalid email or password.' });

    const token = sign({ id: recruiter._id, role: 'recruiter', company: recruiter.company });
    res.json({
      token,
      user: { _id: recruiter._id, name: recruiter.name, email: recruiter.email, company: recruiter.company, role: 'recruiter' }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ──────────────────────────────────────────
   CANDIDATE
───────────────────────────────────────── */
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

router.post('/candidate/register', upload.single('resume'), async (req, res) => {
  try {
    const { name, email, password, company } = req.body;
    if (!name || !email || !password || !company)
      return res.status(400).json({ message: 'All fields are required.' });

    let candidate = await Candidate.findOne({ email });
    let skills = [];
    if (req.file) {
      skills = await extractSkills(req.file.buffer);
    }

    if (candidate) {
      const ok = await candidate.comparePassword(password);
      if (!ok) return res.status(409).json({ message: 'Email already registered.' });
      // Update skills if a new resume was uploaded
      if (skills.length) {
        candidate.skills = skills;
        await candidate.save();
      }
    } else {
      candidate = new Candidate({ name, email, password, company, skills });
      await candidate.save();
    }

    const token = sign({ id: candidate._id, role: 'candidate', company: candidate.company });
    res.status(201).json({
      token,
      user: { _id: candidate._id, name: candidate.name, email: candidate.email, company: candidate.company, skills: candidate.skills, role: 'candidate' }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/candidate/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required.' });

    const candidate = await Candidate.findOne({ email });
    if (!candidate) return res.status(401).json({ message: 'Invalid email or password.' });

    const ok = await candidate.comparePassword(password);
    if (!ok) return res.status(401).json({ message: 'Invalid email or password.' });

    const token = sign({ id: candidate._id, role: 'candidate', company: candidate.company });
    res.json({
      token,
      user: { _id: candidate._id, name: candidate.name, email: candidate.email, company: candidate.company, skills: candidate.skills, role: 'candidate' }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ──────────────────────────────────────────
   LEGACY CANDIDATE ACCESS (still supported)
───────────────────────────────────────── */
router.post('/candidate/access', async (req, res) => {
  try {
    const { name, email, companyName, assessmentId } = req.body;
    if (!name || !email || !companyName || !assessmentId)
      return res.status(400).json({ message: 'All fields are required.' });

    const assessment = await Assessment.findOne({
      assessmentId: assessmentId.toUpperCase(),
      companyName: { $regex: new RegExp(`^${companyName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    });
    if (!assessment)
      return res.status(404).json({ message: 'No assessment found for your company with that ID.' });

    res.json({ assessment, candidateName: name, candidateEmail: email, companyName });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
