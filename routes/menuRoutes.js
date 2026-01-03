const express = require('express');
const router = express.Router();
const {
  getMenus,
  getMenuById,
  createMenu,
  updateMenu,
  deleteMenu,
} = require('../controllers/menuController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { validationRules, handleValidationErrors } = require('../utils/validation');

/**
 * @route   GET /api/menus
 * @desc    Get all menus
 * @access  Public
 */
router.get('/', getMenus);

/**
 * @route   GET /api/menus/:id
 * @desc    Get menu by ID
 * @access  Public
 */
router.get('/:id', getMenuById);

/**
 * @route   POST /api/menus
 * @desc    Create menu
 * @access  Private (Admin)
 */
router.post(
  '/',
  authenticate,
  requireAdmin,
  validationRules.menu,
  handleValidationErrors,
  createMenu
);

/**
 * @route   PUT /api/menus/:id
 * @desc    Update menu
 * @access  Private (Admin)
 */
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validationRules.menu,
  handleValidationErrors,
  updateMenu
);

/**
 * @route   DELETE /api/menus/:id
 * @desc    Delete menu
 * @access  Private (Admin)
 */
router.delete('/:id', authenticate, requireAdmin, deleteMenu);

module.exports = router;

