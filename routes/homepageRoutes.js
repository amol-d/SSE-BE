const express = require('express');
const router = express.Router();
const {
  getHomepageSections,
  getHomepageSectionByKey,
  upsertHomepageSection,
  deleteHomepageSection,
} = require('../controllers/homepageController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { validationRules, handleValidationErrors } = require('../utils/validation');

/**
 * @route   GET /api/homepage/sections
 * @desc    Get all homepage sections
 * @access  Public
 */
router.get('/sections', getHomepageSections);

/**
 * @route   GET /api/homepage/sections/:key
 * @desc    Get homepage section by key
 * @access  Public
 */
router.get('/sections/:key', getHomepageSectionByKey);

/**
 * @route   PUT /api/homepage/sections/:key
 * @desc    Create or update homepage section
 * @access  Private (Admin)
 */
router.put(
  '/sections/:key',
  authenticate,
  requireAdmin,
  validationRules.homepageSection,
  handleValidationErrors,
  upsertHomepageSection
);

/**
 * @route   DELETE /api/homepage/sections/:key
 * @desc    Delete homepage section
 * @access  Private (Admin)
 */
router.delete('/sections/:key', authenticate, requireAdmin, deleteHomepageSection);

module.exports = router;

