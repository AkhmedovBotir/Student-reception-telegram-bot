const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const verifyBotToken = (req, res, next) => {
  const token = req.headers['x-bot-token'];
  
  if (!token || token !== process.env.BOT_API_KEY) {
    return res.status(401).json({
      success: false,
      message: 'Ruxsat berilmagan'
    });
  }
  
  next();
};

const verifyToken = (req, res, next) => {
  // Allow admin access without authentication
  // This bypasses all authentication for admin panel
  req.user = { username: 'admin', role: 'admin' };
  next();
};

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'default-secret', { expiresIn: '24h' });
};

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

const comparePasswords = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

module.exports = {
  verifyBotToken,
  verifyToken,
  generateToken,
  hashPassword,
  comparePasswords
};