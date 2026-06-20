const express = require('express');
const router = express.Router();
const PracticeTest = require('../models/PracticeTest');

// GET /practice — all topics
router.get('/', async (req, res) => {
  try {
    const tests = await PracticeTest.find().select('topic category title');
    res.json(tests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /practice/topics — list unique topics
router.get('/topics', async (req, res) => {
  try {
    const topics = await PracticeTest.distinct('topic');
    res.json(topics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /practice/:id — get test with questions
router.get('/:id', async (req, res) => {
  try {
    const test = await PracticeTest.findById(req.params.id);
    if (!test) return res.status(404).json({ message: 'Practice test not found' });
    res.json(test);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
