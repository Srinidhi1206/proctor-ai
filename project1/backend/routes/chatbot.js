const express = require('express');
const router = express.Router();

// Safe math evaluator — handles expressions like "2+2", "10 * 5", "(3+4)*2"
function safeMath(expr) {
  try {
    const clean = expr.replace(/[^0-9+\-*/().% ]/g, '');
    if (!clean.trim()) return null;
    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict"; return (${clean})`)();
    if (typeof result === 'number' && isFinite(result)) return result;
  } catch { /* not a math expression */ }
  return null;
}

// Simple keyword-based response engine
function getResponse(msg) {
  const m = msg.toLowerCase().trim();

  // MATH first
  const mathResult = safeMath(m);
  if (mathResult !== null) return `The answer is **${mathResult}**.`;

  // PLATFORM FAQs
  if (m.includes('assessment id') || m.includes('assessmentid'))
    return 'Assessment IDs are shown in the Recruiter Dashboard next to each test. Share the ID or link with candidates.';
  if (m.includes('share') && m.includes('test'))
    return 'Go to Recruiter Dashboard → My Tests → copy the shareable link (e.g. http://localhost:3000/test/TECH01).';
  if (m.includes('integrity score'))
    return 'Integrity Score = 100 − (Tab switches × 10) − (Eye warnings × 5) − (Face absent × 10) − (Multiple faces × 20). Minimum is 0.';
  if (m.includes('proctoring') || m.includes('proctor'))
    return 'Proctoring monitors: 1) Tab switching 2) Eye/head movement 3) Face absence 4) Multiple faces using TensorFlow.js.';
  if (m.includes('practice test') || m.includes('practice'))
    return 'Go to Practice in the nav. Choose a topic like DSA, Python, Java, etc. 20 questions per topic, one at a time.';
  if (m.includes('leaderboard'))
    return 'The Leaderboard tracks practice test scores. After submitting a practice test, your score is ranked by topic.';
  if (m.includes('pdf') || m.includes('report'))
    return 'Recruiters can download PDF reports from the Submissions tab → click PDF on any submission row.';
  if (m.includes('register') || m.includes('sign up'))
    return 'Use the Home page to register. Recruiters need: name, company, email, password. Candidates need: name, email, password.';

  // PROGRAMMING / CS TOPICS
  if (m.includes('what is java') || (m.includes('java') && (m.includes('what') || m.includes('explain'))))
    return 'Java is a high-level, object-oriented programming language developed by Sun Microsystems (now Oracle). It follows the "Write Once, Run Anywhere" philosophy thanks to the JVM.';
  if (m.includes('what is python') || (m.includes('python') && (m.includes('what') || m.includes('explain'))))
    return 'Python is a high-level, interpreted programming language known for its clean syntax and readability. Great for web dev, AI/ML, automation, and data science.';
  if (m.includes('what is c++') || (m.includes('c++') && m.includes('what')))
    return 'C++ is a general-purpose programming language that extends C with object-oriented features. Used in systems programming, game development, and high-performance applications.';
  if (m.includes('what is c') && !m.includes('c++'))
    return 'C is a general-purpose, procedural programming language created in the 1970s. It is close to hardware and used for OS kernels, embedded systems, and performance-critical apps.';
  if (m.includes('what is sql') || (m.includes('sql') && m.includes('what')))
    return 'SQL (Structured Query Language) is used to manage and query relational databases. Common commands: SELECT, INSERT, UPDATE, DELETE, JOIN.';
  if (m.includes('what is javascript') || m.includes('what is js'))
    return 'JavaScript is the primary language of the web — used for interactive frontends. Node.js extends it to server-side development.';
  if (m.includes('what is react'))
    return 'React is a JavaScript library by Meta for building user interfaces using reusable components and a virtual DOM for fast updates.';
  if (m.includes('what is mongodb') || m.includes('mongodb'))
    return 'MongoDB is a NoSQL document database that stores data in JSON-like BSON format. Great for flexible schemas and horizontal scaling.';
  if (m.includes('what is node') || m.includes('node.js') || m.includes('nodejs'))
    return 'Node.js is a JavaScript runtime built on Chrome\'s V8 engine. It lets you run JavaScript on the server, ideal for real-time and API applications.';
  if (m.includes('what is dsa') || m.includes('data structure'))
    return 'Data Structures & Algorithms (DSA) covers how to organize data (arrays, trees, graphs, etc.) and solve problems efficiently. Essential for coding interviews.';
  if (m.includes('recursion'))
    return 'Recursion is when a function calls itself. It needs a base case to stop and a recursive case that moves toward it. Example: Fibonacci, factorial.';
  if (m.includes('big o') || m.includes('time complexity'))
    return 'Big-O notation describes algorithm efficiency. Common: O(1) constant, O(log n) binary search, O(n) linear, O(n²) nested loops, O(2ⁿ) exponential.';
  if (m.includes('sorting'))
    return 'Common sorting algorithms: Bubble (O(n²)), Selection (O(n²)), Insertion (O(n²)), Merge (O(n log n)), Quick (O(n log n) avg), Heap (O(n log n)).';
  if (m.includes('oop') || m.includes('object orient'))
    return 'OOP is a paradigm based on 4 pillars: 1) Encapsulation 2) Inheritance 3) Polymorphism 4) Abstraction. Java, C++, Python are OOP languages.';

  // GENERAL MATH/SCIENCE
  if (m.includes('what is') && m.includes('prime'))
    return 'A prime number is divisible only by 1 and itself. Examples: 2, 3, 5, 7, 11, 13, 17...';
  if (m.includes('fibonacci'))
    return 'Fibonacci sequence: 0, 1, 1, 2, 3, 5, 8, 13, 21... Each number is the sum of the two before it.';
  if (m.includes('factorial'))
    return 'Factorial of n (n!) = n × (n−1) × ... × 1. E.g. 5! = 120.';

  // GREETINGS (remaining old ones)
  if (m.includes('thanks') || m.includes('thank you'))
    return 'You\'re welcome! Anything else I can help with?';
  if (m === 'bye' || m === 'goodbye')
    return 'Goodbye! Good luck with your assessment! 🚀';

  // NEW: EXPANDED GENERAL KNOWLEDGE (GEOGRAPHY/HISTORY/SCIENCE)
  if (m.includes('capital of france')) return 'The capital of France is **Paris**.';
  if (m.includes('capital of india')) return 'The capital of India is **New Delhi**.';
  if (m.includes('capital of usa') || m.includes('capital of united states')) return 'The capital of the USA is **Washington, D.C.**';
  if (m.includes('tallest mountain')) return 'The tallest mountain in the world is **Mount Everest** (8,848 meters).';
  if (m.includes('largest ocean')) return 'The **Pacific Ocean** is the largest and deepest ocean on Earth.';
  if (m.includes('first man on moon')) return 'The first man on the moon was **Neil Armstrong** (Apollo 11, 1969).';
  if (m.includes('speed of light')) return 'The speed of light is approximately **299,792,458 meters per second** (c).';
  if (m.includes('gravity')) return 'Gravity is the force that pulls objects toward each other. On Earth, g ≈ **9.8 m/s²**.';
  if (m.includes('who is gandhi')) return 'Mahatma Gandhi was a leader of India\'s non-violent independence movement against British rule.';
  if (m.includes('who is einstein')) return 'Albert Einstein was a physicist who developed the theory of relativity (E=mc²).';
  if (m.includes('formula for circle area')) return 'Area of a circle = **πr²**.';
  if (m.includes('what is pi')) return 'Pi (π) is approximately **3.14159...**, the ratio of a circle\'s circumference to its diameter.';

  // FALLBACK
  return `I'm not sure about "${msg}" specifically, but I can help with platform questions, programming topics (Java, Python, C++, SQL...) or general knowledge like basic science, geography, and math. Try asking: "What is React?" or "Sum of 45 and 23".`;
}

// POST /chatbot
router.post('/', (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ message: 'No message provided.' });
  const reply = getResponse(message);
  res.json({ reply });
});

module.exports = { router, getResponse };
