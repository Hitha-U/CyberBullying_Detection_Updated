const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { getDBStatus } = require('../config/db');

// Global memory store for when MongoDB is unavailable
global.inMemoryUsers = global.inMemoryUsers || [];

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'cyberbullying_secret_key_123', {
    expiresIn: '30d'
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please enter all required fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    }

    const emailLower = email.toLowerCase().trim();

    if (getDBStatus()) {
      const userExists = await User.findOne({ email: emailLower });
      if (userExists) {
        return res.status(400).json({ success: false, message: 'User with this email already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await User.create({
        name,
        email: emailLower,
        password: hashedPassword
      });

      return res.status(201).json({
        success: true,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          createdAt: user.createdAt
        },
        token: generateToken(user._id)
      });
    } else {
      // In-Memory Fallback
      const existingMem = global.inMemoryUsers.find(u => u.email === emailLower);
      if (existingMem) {
        return res.status(400).json({ success: false, message: 'User with this email already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const memUser = {
        _id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        name,
        email: emailLower,
        password: hashedPassword,
        role: 'user',
        avatar: '',
        createdAt: new Date().toISOString()
      };

      global.inMemoryUsers.push(memUser);

      return res.status(201).json({
        success: true,
        user: {
          _id: memUser._id,
          name: memUser.name,
          email: memUser.email,
          role: memUser.role,
          avatar: memUser.avatar,
          createdAt: memUser.createdAt
        },
        token: generateToken(memUser._id)
      });
    }
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({ success: false, message: error.message || 'Server registration error' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please enter email and password' });
    }

    const emailLower = email.toLowerCase().trim();

    if (getDBStatus()) {
      const user = await User.findOne({ email: emailLower }).select('+password');
      if (user && (await bcrypt.compare(password, user.password))) {
        return res.json({
          success: true,
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            createdAt: user.createdAt
          },
          token: generateToken(user._id)
        });
      } else {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
      }
    } else {
      // In-Memory Fallback
      const memUser = global.inMemoryUsers.find(u => u.email === emailLower);
      if (memUser && (await bcrypt.compare(password, memUser.password))) {
        return res.json({
          success: true,
          user: {
            _id: memUser._id,
            name: memUser.name,
            email: memUser.email,
            role: memUser.role,
            avatar: memUser.avatar,
            createdAt: memUser.createdAt
          },
          token: generateToken(memUser._id)
        });
      } else {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
      }
    }
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ success: false, message: error.message || 'Server login error' });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const { name, email, password, avatar } = req.body;

    if (getDBStatus()) {
      const user = await User.findById(req.user._id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      if (name) user.name = name;
      if (email) user.email = email.toLowerCase().trim();
      if (avatar !== undefined) user.avatar = avatar;
      if (password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
      }

      const updatedUser = await user.save();
      return res.json({
        success: true,
        user: {
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          avatar: updatedUser.avatar,
          createdAt: updatedUser.createdAt
        },
        token: generateToken(updatedUser._id)
      });
    } else {
      const memUser = global.inMemoryUsers.find(u => u._id === req.user._id);
      if (!memUser) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      if (name) memUser.name = name;
      if (email) memUser.email = email.toLowerCase().trim();
      if (avatar !== undefined) memUser.avatar = avatar;
      if (password) {
        const salt = await bcrypt.genSalt(10);
        memUser.password = await bcrypt.hash(password, salt);
      }

      return res.json({
        success: true,
        user: {
          _id: memUser._id,
          name: memUser.name,
          email: memUser.email,
          role: memUser.role,
          avatar: memUser.avatar,
          createdAt: memUser.createdAt
        },
        token: generateToken(memUser._id)
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile
};
