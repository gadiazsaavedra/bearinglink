const express = require('express');
const centralController = require('../controllers/centralController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Verificar conexión con casa central
router.get('/check', centralController.checkConnection);

// Buscar un producto en casa central por código
router.get('/search', centralController.searchProductByCode);

// Obtener todos los productos de casa central
router.get('/products', centralController.getAllProducts);

// Sincronizar un producto específico con casa central
router.post('/sync/:id', centralController.syncProduct);

// Endpoint de prueba para buscar en casa central
router.get('/test-search', centralController.testSearch);

module.exports = router;