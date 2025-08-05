const express = require('express');
const alertController = require('../controllers/alertController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Obtener todas las alertas activas
router.get('/', alertController.getActiveAlerts);

// Generar alertas de stock bajo
router.post(
  '/generate/low-stock',
  authorize('admin'),
  alertController.generateLowStockAlerts
);

// Generar alertas de stock disponible en casa central
router.post(
  '/generate/central-stock',
  authorize('admin'),
  alertController.generateCentralStockAlerts
);

// Marcar una alerta como resuelta
router.put('/:id/resolve', alertController.resolveAlert);

// Marcar una alerta como ignorada
router.put('/:id/ignore', alertController.ignoreAlert);

module.exports = router;