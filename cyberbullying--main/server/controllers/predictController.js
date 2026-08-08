const { runPythonPredictor } = require('../utils/pythonPredictor');
const History = require('../models/History');
const { getDBStatus } = require('../config/db');

global.inMemoryHistory = global.inMemoryHistory || [];

// @desc    Predict text cyberbullying/hate speech classification
// @route   POST /api/predict
// @access  Public (Optionally authenticated to save history)
const predictText = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide valid text for analysis' });
    }

    const prediction = await runPythonPredictor(text.trim());

    // Normalize probabilities object
    const probabilities = {
      Normal: prediction.probabilities ? (prediction.probabilities['Normal'] || 0) : 0,
      Cyberbullying: prediction.probabilities ? (prediction.probabilities['Cyberbullying'] || 0) : 0,
      "Hate Speech": prediction.probabilities ? (prediction.probabilities['Hate Speech'] || 0) : 0
    };

    let historyItem = null;

    // If user is authenticated, save prediction into history log
    if (req.user) {
      const historyData = {
        user: req.user._id,
        text: text.trim(),
        label: prediction.label,
        labelCode: prediction.label_code !== undefined ? prediction.label_code : (prediction.labelCode || 0),
        confidence: prediction.confidence || 0.90,
        probabilities,
        createdAt: new Date().toISOString()
      };

      if (getDBStatus()) {
        const savedDoc = await History.create(historyData);
        historyItem = savedDoc;
      } else {
        const memDoc = {
          _id: 'hist_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
          ...historyData
        };
        global.inMemoryHistory.unshift(memDoc);
        historyItem = memDoc;
      }
    }

    return res.json({
      success: true,
      data: {
        text: text.trim(),
        label: prediction.label,
        labelCode: prediction.label_code !== undefined ? prediction.label_code : (prediction.labelCode || 0),
        confidence: prediction.confidence || 0.90,
        probabilities,
        historySaved: Boolean(historyItem),
        historyId: historyItem ? historyItem._id : null
      }
    });
  } catch (error) {
    console.error('Predict controller error:', error.message);
    res.status(500).json({ success: false, message: error.message || 'Error executing text prediction' });
  }
};

module.exports = { predictText };
