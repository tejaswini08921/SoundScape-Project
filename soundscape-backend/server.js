const express = require('express');
const cors = require('cors');
require('dotenv').config();

const weatherRoutes = require('./routes/weather');
const musicRoutes = require('./routes/music');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting (simple in-memory)
const rateLimit = {};
app.use((req, res, next) => {
  const ip = req.ip;
  const now = Date.now();
  const windowStart = now - 60000; // 1 minute window
  
  if (!rateLimit[ip]) rateLimit[ip] = [];
  rateLimit[ip] = rateLimit[ip].filter(time => time > windowStart);
  
  if (rateLimit[ip].length >= 60) {
    return res.status(429).json({ error: 'Too many requests' });
  }
  
  rateLimit[ip].push(now);
  next();
});

// Routes
app.use('/api/weather', weatherRoutes);
app.use('/api/music', musicRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`SoundScape backend running on port ${PORT}`);
});