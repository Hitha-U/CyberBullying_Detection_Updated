const express = require('express');
const router = express.Router();
const { getHistory, getHistoryStats, deleteHistoryItem, clearAllHistory } = require('../controllers/historyController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getHistory);
router.get('/stats', getHistoryStats);
router.delete('/:id', deleteHistoryItem);
router.delete('/', clearAllHistory);

module.exports = router;
