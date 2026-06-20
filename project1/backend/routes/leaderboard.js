const express = require('express');
const router = express.Router();
const Leaderboard = require('../models/Leaderboard');

// GET /leaderboard?topic=dsa — get ranked leaderboard
router.get('/', async (req, res) => {
  try {
    const filter = req.query.topic ? { topic: req.query.topic } : {};
    const entries = await Leaderboard.find(filter)
      .sort({ score: -1, timeTaken: 1 })
      .limit(50);
    res.json(entries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /leaderboard — add entry after practice test
router.post('/', async (req, res) => {
  try {
    const { candidateName, candidateEmail, topic, score, totalQuestions, timeTaken } = req.body;
    const entry = new Leaderboard({ candidateName, candidateEmail, topic, score, totalQuestions, timeTaken });
    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
