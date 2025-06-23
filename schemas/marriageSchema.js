const mongoose = require('mongoose');

const marriageSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  partnerId: { type: String, required: true },
  marriedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Marriage', marriageSchema);
