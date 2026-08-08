const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  text: {
    type: String,
    required: true,
    trim: true
  },
  label: {
    type: String,
    required: true,
    enum: ['Normal', 'Cyberbullying', 'Hate Speech']
  },
  labelCode: {
    type: Number,
    required: true,
    enum: [0, 1, 2]
  },
  confidence: {
    type: Number,
    required: true
  },
  probabilities: {
    Normal: { type: Number, default: 0 },
    Cyberbullying: { type: Number, default: 0 },
    "Hate Speech": { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('History', historySchema);
