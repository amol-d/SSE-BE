const { body, validationResult } = require('express-validator');

/**
 * Validation result handler
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }
  next();
};

/**
 * Validation rules
 */
const validationRules = {
  login: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
  ],
  
  menu: [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ max: 255 })
      .withMessage('Title must be less than 255 characters'),
    body('slug')
      .optional()
      .trim()
      .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .withMessage('Slug must be lowercase alphanumeric with hyphens'),
    body('menu_type')
      .optional()
      .isIn(['main', 'footer', 'sidebar'])
      .withMessage('Invalid menu type'),
    body('link_url')
      .optional()
      .isURL()
      .withMessage('Link URL must be valid'),
  ],
  
  page: [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ max: 255 })
      .withMessage('Title must be less than 255 characters'),
    body('slug')
      .optional()
      .trim()
      .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .withMessage('Slug must be lowercase alphanumeric with hyphens'),
    body('content')
      .optional()
      .isString()
      .withMessage('Content must be a string'),
  ],
  
  portfolio: [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ max: 255 })
      .withMessage('Title must be less than 255 characters'),
    body('slug')
      .optional()
      .trim()
      .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .withMessage('Slug must be lowercase alphanumeric with hyphens'),
    body('status')
      .optional()
      .isIn(['completed', 'ongoing', 'upcoming'])
      .withMessage('Invalid status'),
    body('project_date')
      .optional()
      .isISO8601()
      .withMessage('Project date must be a valid date'),
  ],
  
  homepageSection: [
    body('section_key')
      .trim()
      .notEmpty()
      .withMessage('Section key is required')
      .matches(/^[a-z0-9_]+$/)
      .withMessage('Section key must be lowercase alphanumeric with underscores'),
    body('title')
      .optional()
      .trim()
      .isLength({ max: 255 })
      .withMessage('Title must be less than 255 characters'),
  ],
};

module.exports = {
  handleValidationErrors,
  validationRules,
};

