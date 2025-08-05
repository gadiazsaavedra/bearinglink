const express = require('express');
const authController = require('../controllers/authController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/login', authController.login);

// Protected routes
router.post('/register', authenticate, authorize('admin'), authController.register);
router.get('/profile', authenticate, authController.getProfile);

module.exports = router;