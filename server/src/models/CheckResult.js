const mongoose = require('mongoose');

const checkResultSchema = new mongoose.Schema(
  {
    monitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Monitor', required: true, index: true },
    status: { type: String, enum: ['up', 'down'], required: true },
    responseTimeMs: Number,
    statusCode: Number,
    error: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('CheckResult', checkResultSchema);