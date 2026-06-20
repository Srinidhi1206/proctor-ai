require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/auth',        require('./routes/auth'));
app.use('/assessments', require('./routes/assessments'));
app.use('/submissions', require('./routes/submissions'));
app.use('/practice',    require('./routes/practice'));
app.use('/leaderboard', require('./routes/leaderboard'));
app.use('/reports',     require('./routes/reports'));
app.use('/chatbot',     require('./routes/chatbot').router);
app.use('/ai',          require('./routes/ai')); // v4 AI routes

app.get('/', (req, res) => res.send('TrustHire AI – Secure Assessment API Running'));

const server = require('http').createServer(app);
const io = require('./socket'); // Fix: Import the socket module directly
io.init(server); // Fix: Initialize the socket module

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected');
    server.listen(PORT, () => console.log(`🚀 Server on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.log('❌ MongoDB error:', err.message);
    process.exit(1);
  });
