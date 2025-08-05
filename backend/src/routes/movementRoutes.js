const express = require('express');
const movementController = require('../controllers/movementController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all movements with pagination and filters
router.get('/', movementController.getAllMovements);

// Get movement by ID
router.get('/:id', movementController.getMovementById);

// Create stock movement
router.post('/', movementController.createMovement);

// Get stock alerts (items below minimum stock)
router.get('/alerts/stock', movementController.getStockAlerts);

// Get stock movement statistics
router.get('/stats/summary', movementController.getMovementStats);

module.exports = router;