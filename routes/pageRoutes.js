const express = require('express');
const router = express.Router();
const {
  getPages,
  getPageById,
  getPageBySlug,
  createPage,
  updatePage,
  deletePage,
} = require('../controllers/pageController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { validationRules, handleValidationErrors } = require('../utils/validation');

/**
 * @route   GET /api/pages
 * @desc    Get all pages
 * @access  Public
 */
router.get('/', getPages);

/**
 * @route   GET /api/pages/slug/:slug
 * @desc    Get page by slug (public endpoint)
 * @access  Public
 */
router.get('/slug/:slug', getPageBySlug);

/**
 * @route   GET /api/pages/:id
 * @desc    Get page by ID
 * @access  Public
 */
router.get('/:id', getPageById);

/**
 * @route   POST /api/pages
 * @desc    Create page
 * @access  Private (Admin)
 */
router.post(
  '/',
  authenticate,
  requireAdmin,
  validationRules.page,
  handleValidationErrors,
  createPage
);

/**
 * @route   PUT /api/pages/:id
 * @desc    Update page
 * @access  Private (Admin)
 */
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validationRules.page,
  handleValidationErrors,
  updatePage
);

/**
 * @route   DELETE /api/pages/:id
 * @desc    Delete page
 * @access  Private (Admin)
 */
router.delete('/:id', authenticate, requireAdmin, deletePage);

module.exports = router;

