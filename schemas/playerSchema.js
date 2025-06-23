const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  class: { type: String, required: true },
  level: { type: Number, default: 1 },
  xp: { type: Number, default: 0 },
  coins: { type: Number, default: 100 },
  currentHP: { type: Number, default: 0 },
  lastWorked: { type: Number, default: 0 },
  lastDaily: { type: Number, default: 0 },
  lastWeekly: { type: Number, default: 0 },
  lastHunt: { type: Date, default: null },
  ascended: { type: Boolean, default: false },
  stats: {
    health: Number,
    power: Number,
    defense: Number,
    speed: Number,
    critChance: Number
  },
  weapon: {
  id: { type: String, default: null },
  name: String,
  powerBonus: Number,
  critBonus: Number,
  },
  inventory: { type: Map, of: Number, default: {} },
  skills: { type: [String], default: [] },
  statPoints: { type: Number, default: 0 }, 
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Player', playerSchema);
