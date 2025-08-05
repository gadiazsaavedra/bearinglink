const mongoose = require('mongoose');

const bearingSchema = new mongoose.Schema(
  {
    articulo: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    estado: {
      type: String,
      enum: ['activo', 'descontinuado', 'archivado'],
      default: 'activo',
    },
    marca: {
      type: String,
    },
    familia: {
      type: String,
    },
    precioLista: {
      type: Number,
      default: 0,
    },
    precioCpa: {
      type: Number,
      default: 0,
    },
    stock: {
      type: Number,
      default: 0,
    },
    // Mantenemos estos campos para compatibilidad
    code: {
      type: String,
      index: true,
    },
    barcode: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    description: {
      type: String,
    },
    brand: {
      type: String,
    },
    category: {
      type: String,
    },
    location: {
      type: String,
    },
    minStock: {
      type: Number,
      default: 1,
    },
    lastMovement: {
      type: Date,
    },
    centralStock: {
      type: Number,
      default: 0,
    },
    lastSyncDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Índice para búsquedas por texto
bearingSchema.index({ description: 'text', code: 'text', brand: 'text' });

module.exports = mongoose.model('Bearing', bearingSchema);