const express = require('express');
const router = express.Router();
const { predictText } = require('../controllers/predictController');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getDBStatus } = require('../config/db');

// Optional auth middleware so guest visitors can test prediction, but authenticated users automatically get history logged
const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberbullying_secret_key_123');

      if (getDBStatus()) {
        req.user = await User.findById(decoded.id).select('-password');
      } else {
        const memUser = (global.inMemoryUsers || []).find(u => u._id === decoded.id || u.id === decoded.id);
        if (memUser) {
          const { password, ...userWithoutPassword } = memUser;
          req.user = userWithoutPassword;
        }
      }
    } catch (e) {
      // Ignore token failure for optional auth
    }
  }
  next();
};

router.post('/', optionalAuth, predictText);

module.exports = router;
