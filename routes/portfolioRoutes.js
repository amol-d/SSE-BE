const express = require('express');
const router = express.Router();
const {
  getPortfolioProjects,
  getPortfolioProjectById,
  getPortfolioProjectBySlug,
  createPortfolioProject,
  updatePortfolioProject,
  deletePortfolioProject,
} = require('../controllers/portfolioController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { validationRules, handleValidationErrors } = require('../utils/validation');

/**
 * @route   GET /api/portfolio
 * @desc    Get all portfolio projects
 * @access  Public
 */
router.get('/', getPortfolioProjects);

/**
 * @route   GET /api/portfolio/slug/:slug
 * @desc    Get portfolio project by slug (public endpoint)
 * @access  Public
 */
router.get('/slug/:slug', getPortfolioProjectBySlug);

/**
 * @route   GET /api/portfolio/:id
 * @desc    Get portfolio project by ID
 * @access  Public
 */
router.get('/:id', getPortfolioProjectById);

/**
 * @route   POST /api/portfolio
 * @desc    Create portfolio project
 * @access  Private (Admin)
 */
router.post(
  '/',
  authenticate,
  requireAdmin,
  validationRules.portfolio,
  handleValidationErrors,
  createPortfolioProject
);

/**
 * @route   PUT /api/portfolio/:id
 * @desc    Update portfolio project
 * @access  Private (Admin)
 */
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validationRules.portfolio,
  handleValidationErrors,
  updatePortfolioProject
);

/**
 * @route   DELETE /api/portfolio/:id
 * @desc    Delete portfolio project
 * @access  Private (Admin)
 */
router.delete('/:id', authenticate, requireAdmin, deletePortfolioProject);

module.exports = router;

