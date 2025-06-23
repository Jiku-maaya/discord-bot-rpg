const mongoose = require('mongoose');

const questSubSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, required: true },
  progress: { type: Number, default: 0 },
  goal: { type: Number, required: true },
  completed: { type: Boolean, default: false },
  claimed: { type: Boolean, default: false },
  reward: {
    coins: Number,
    xp: Number,
    item: {
      id: String,
      quantity: Number
    }
  }
}, { _id: false });

const questSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  quests: { type: [questSubSchema], default: [] }
});

module.exports = mongoose.model('Quest', questSchema);
