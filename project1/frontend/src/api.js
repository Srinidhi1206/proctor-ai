import axios from 'axios';

export const api = {
  // Auth — Recruiter
  recruiterRegister: (d) => axios.post('/auth/recruiter/register', d),
  recruiterLogin: (data) => axios.post('/auth/recruiter/login', data),

  // Auth — Candidate
  candidateRegister: (formData) => axios.post('/auth/candidate/register', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  candidateLogin: (data) => axios.post('/auth/candidate/login', data),
  candidateAccess:   (d) => axios.post('/auth/candidate/access', d),

  // Assessments
  createAssessment: (d) => axios.post('/assessments', d),
  getAssessments:   () => axios.get('/assessments'),
  getAssessmentsByRecruiter: (email) => axios.get(`/assessments/recruiter/${encodeURIComponent(email)}`),
  getAssessment:    (id) => axios.get(`/assessments/${id}`),
  getPublicAssessment: (id, company) => axios.get(`/assessments/public/${id}?company=${encodeURIComponent(company || '')}`),
  getSuggestions: (skills) => axios.post('/ai/resume-match', { skills }), // Reusing logic but maybe needs dedicated route? Actually for dashboard it's easier.
  accessAssessment: (d) => axios.post('/assessments/access', d),

  // Submissions
  submitTest:     (d) => axios.post('/submissions', d),
  getSubmissions: (assessmentId) => axios.get(`/submissions/${assessmentId}`),
  getSubmission:  (id) => axios.get(`/submissions/detail/${id}`),

  // Practice
  getPracticeTests: () => axios.get('/practice'),
  getPracticeTest:  (id) => axios.get(`/practice/${id}`),

  // Leaderboard
  getLeaderboard:      (topic) => axios.get(`/leaderboard${topic ? `?topic=${topic}` : ''}`),
  addLeaderboardEntry: (d) => axios.post('/leaderboard', d),

  // Reports
  getReportUrl: (submissionId) => `/reports/${submissionId}`,

  // Chatbot (Legacy & v4 AI)
  chatbot: (message) => axios.post('/chatbot', { message }),
  aiChat:  (message) => axios.post('/ai/chat', { message }),
  aiEvaluate: (q, a) => axios.post('/ai/evaluate', { question: q, answer: a }),
  aiGenerateQuestions: (topic, type, count, difficulty) => axios.post('/ai/generate-questions', { topic, type, count, difficulty }),
  resumeMatch: (formData) => axios.post('/ai/resume-match', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  performanceAnalysis: (subs) => axios.post('/ai/feedback', { submissions: subs }),

  // Analytics
  getAnalytics: (assessmentId) => axios.get(`/assessments/analytics/${assessmentId}`),
};
