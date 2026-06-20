const mongoose = require('mongoose');

const SessionEventSchema = new mongoose.Schema({
  time: { type: String, required: true },
  type: { type: String, required: true },
  message: { type: String, required: true }
}, { _id: false });

const SubmissionSchema = new mongoose.Schema({
  assessmentId:    { type: String, required: true },
  candidateName:   { type: String, required: true },
  candidateEmail:  { type: String, required: true },
  companyName:     { type: String, required: true },
  answers:         { type: [String], default: [] }, // Array of answers mapping to assessment questions

  // Proctoring Stats
  tabSwitchCount:         { type: Number, default: 0 },
  eyeMovementWarnings:    { type: Number, default: 0 },
  faceNotDetectedCount:   { type: Number, default: 0 },
  multipleFaceDetected:   { type: Number, default: 0 },
  voiceWarnings:          { type: Number, default: 0 },
  suspiciousPastes:       { type: Number, default: 0 },
  suspiciousLog:          { type: [String], default: [] },
  sessionEvents:          { type: [Object], default: [] },

  // v4 Analytics
  riskScore:       { type: Number, default: 0 },
  riskLevel:       { type: String, enum: ['Low', 'Medium', 'High'], default: 'Low' },
  aiFeedback:      { type: String, default: '' },
  questionGrading: { type: [Object], default: [] }, // { qIndex: 0, score: 8, feedback: '' }

  timeTaken:       { type: Number, default: 0 }, // in seconds
  submittedAt:     { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Submission', SubmissionSchema);
