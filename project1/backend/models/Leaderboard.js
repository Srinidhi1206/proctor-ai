const mongoose = require('mongoose');

const LeaderboardSchema = new mongoose.Schema({
  candidateName: { type: String, required: true },
  candidateEmail: { type: String, default: '' },
  topic: { type: String, required: true },
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  timeTaken: { type: Number, default: 0 },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Leaderboard', LeaderboardSchema);
