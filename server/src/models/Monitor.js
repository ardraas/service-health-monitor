const mongoose = require('mongoose');

const monitorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    intervalMinutes: { type: Number, default: 5, min: 1, max: 60 },
    status: { type: String, enum: ['up', 'down', 'unknown'], default: 'unknown' },
    lastCheckedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Monitor', monitorSchema);