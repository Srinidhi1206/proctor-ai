const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  type: { type: String, enum: ['mcq', 'subjective', 'coding'], required: true },
  options: { type: [String], default: [] },
  correctAnswer: { type: String, default: '' },
  codeTemplate: { type: String, default: '' },
  languages: { type: [String], default: ['python3', 'java', 'cpp', 'c'] }
});

const AssessmentSchema = new mongoose.Schema({
  assessmentId: { type: String, required: true, unique: true },
  companyName: { type: String, required: true },
  title: { type: String, required: true },
  duration: { type: Number, required: true },
  questions: [QuestionSchema],
  recruiterEmail: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Assessment', AssessmentSchema);
