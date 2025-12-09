require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const { connectDB } = require('./config/database');
const botService = require('./services/botService');
const authRoutes = require('./routes/auth');
const applicationRoutes = require('./routes/applications');
const authMiddleware = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Juda ko\'p so\'rov yuborildi. Keyinroq urinib ko\'ring.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, '../client')));
app.use('/submissions', express.static(path.join(__dirname, '../public/submissions')));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - ${req.ip}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);

// Serve admin panel as main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/admin.html'));
});

// Also serve admin panel at /admin route
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/admin.html'));
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Ichki server xatosi',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Sahifa topilmadi'
  });
});

// Initialize database and start server
async function startServer() {
  try {
    await connectDB();
    console.log('MongoDB ga muvaffaqiyatli ulandi');
    
    // Initialize Telegram bot
    botService.initializeBot();
    console.log('Telegram bot ishga tushdi');
    
    app.listen(PORT, () => {
      console.log(`Server ${PORT} portda ishlamoqda`);
      console.log(`Admin panel: http://localhost:${PORT}/admin`);
    });
  } catch (error) {
    console.error('Serverni ishga tushirishda xato:', error);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Server o\'chmoqda...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('Server o\'chmoqda...');
  process.exit(0);
});