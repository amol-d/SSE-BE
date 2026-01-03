const express = require('express');
const router = express.Router();
const { login, validateToken } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validationRules, handleValidationErrors } = require('../utils/validation');

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', validationRules.login, handleValidationErrors, login);

/**
 * @route   GET /api/auth/validate
 * @desc    Validate JWT token
 * @access  Private
 */
router.get('/validate', authenticate, validateToken);

module.exports = router;

