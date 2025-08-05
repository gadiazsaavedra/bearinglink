const express = require('express');
const bearingController = require('../controllers/bearingController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', bearingController.getAllBearings);
router.get('/:id', bearingController.getBearingById);
router.get('/barcode/:barcode', bearingController.getBearingByBarcode);

// Protected routes
router.post('/', authenticate, bearingController.createBearing);
router.put('/:id', authenticate, bearingController.updateBearing);
router.delete('/:id', authenticate, bearingController.deleteBearing);
router.patch('/:id/status', authenticate, bearingController.changeBearingStatus);
router.post('/movement', authenticate, bearingController.registerMovement);

module.exports = router;