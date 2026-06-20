const mongoose = require('mongoose');

const PracticeQuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  type: { type: String, enum: ['mcq', 'coding', 'short'], default: 'mcq' },
  options: { type: [String], default: [] },
  correctAnswer: { type: String, required: true },
  explanation: { type: String, default: '' },
  codeTemplate: { type: String, default: '' }
}, { _id: false });

const PracticeTestSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  category: { type: String, required: true },
  title: { type: String, required: true },
  questions: [PracticeQuestionSchema]
}, { timestamps: true });

module.exports = mongoose.model('PracticeTest', PracticeTestSchema);
