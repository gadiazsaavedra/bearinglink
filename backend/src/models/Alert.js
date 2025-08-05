const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    bearingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bearing',
      required: true,
    },
    type: {
      type: String,
      enum: ['low_stock', 'central_stock_available', 'price_change', 'other'],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'resolved', 'ignored'],
      default: 'active',
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
    },
    resolvedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Índice para búsquedas eficientes
alertSchema.index({ bearingId: 1, type: 1, status: 1 });

const Alert = mongoose.model('Alert', alertSchema);

module.exports = Alert;