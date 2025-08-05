const mongoose = require('mongoose');

const syncLogSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'failed'],
      required: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
    },
    stats: {
      total: Number,
      created: Number,
      updated: Number,
      errors: Number,
    },
    error: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const SyncLog = mongoose.model('SyncLog', syncLogSchema);

module.exports = SyncLog;