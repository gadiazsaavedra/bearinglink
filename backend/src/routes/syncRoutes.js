const express = require('express');
const syncController = require('../controllers/syncController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Iniciar sincronización manual (solo admin)
router.post(
  '/start',
  authorize('admin'),
  syncController.startSync
);

// Obtener historial de sincronizaciones
router.get('/history', syncController.getSyncHistory);

// Obtener estado de la última sincronización
router.get('/last', syncController.getLastSync);

module.exports = router;