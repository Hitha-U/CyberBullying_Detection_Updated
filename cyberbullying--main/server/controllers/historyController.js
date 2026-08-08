const History = require('../models/History');
const { getDBStatus } = require('../config/db');

global.inMemoryHistory = global.inMemoryHistory || [];

// @desc    Get user prediction history
// @route   GET /api/history
// @access  Private
const getHistory = async (req, res) => {
  try {
    const { label, search } = req.query;

    if (getDBStatus()) {
      let query = { user: req.user._id };

      if (label && label !== 'All') {
        query.label = label;
      }

      if (search) {
        query.text = { $regex: search, $options: 'i' };
      }

      const history = await History.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, count: history.length, data: history });
    } else {
      let userHistory = global.inMemoryHistory.filter(item => String(item.user) === String(req.user._id));

      if (label && label !== 'All') {
        userHistory = userHistory.filter(item => item.label === label);
      }

      if (search) {
        const searchLower = search.toLowerCase();
        userHistory = userHistory.filter(item => item.text.toLowerCase().includes(searchLower));
      }

      return res.json({ success: true, count: userHistory.length, data: userHistory });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get stats for dashboard
// @route   GET /api/history/stats
// @access  Private
const getHistoryStats = async (req, res) => {
  try {
    let userHistory = [];

    if (getDBStatus()) {
      userHistory = await History.find({ user: req.user._id });
    } else {
      userHistory = global.inMemoryHistory.filter(item => String(item.user) === String(req.user._id));
    }

    const total = userHistory.length;
    const normalCount = userHistory.filter(h => h.label === 'Normal').length;
    const cyberbullyingCount = userHistory.filter(h => h.label === 'Cyberbullying').length;
    const hateSpeechCount = userHistory.filter(h => h.label === 'Hate Speech').length;

    const stats = {
      total,
      normalCount,
      cyberbullyingCount,
      hateSpeechCount,
      cyberbullyingPercentage: total ? Math.round((cyberbullyingCount / total) * 100) : 0,
      hateSpeechPercentage: total ? Math.round((hateSpeechCount / total) * 100) : 0,
      recent: userHistory.slice(0, 5)
    };

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete single history item
// @route   DELETE /api/history/:id
// @access  Private
const deleteHistoryItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (getDBStatus()) {
      const historyItem = await History.findById(id);

      if (!historyItem) {
        return res.status(404).json({ success: false, message: 'History record not found' });
      }

      if (String(historyItem.user) !== String(req.user._id)) {
        return res.status(401).json({ success: false, message: 'Not authorized to delete this record' });
      }

      await historyItem.deleteOne();
      return res.json({ success: true, message: 'History record removed' });
    } else {
      const index = global.inMemoryHistory.findIndex(item => String(item._id) === String(id) && String(item.user) === String(req.user._id));

      if (index === -1) {
        return res.status(404).json({ success: false, message: 'History record not found' });
      }

      global.inMemoryHistory.splice(index, 1);
      return res.json({ success: true, message: 'History record removed' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Clear all user history
// @route   DELETE /api/history
// @access  Private
const clearAllHistory = async (req, res) => {
  try {
    if (getDBStatus()) {
      await History.deleteMany({ user: req.user._id });
    } else {
      global.inMemoryHistory = global.inMemoryHistory.filter(item => String(item.user) !== String(req.user._id));
    }

    res.json({ success: true, message: 'All history records cleared successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getHistory,
  getHistoryStats,
  deleteHistoryItem,
  clearAllHistory
};
