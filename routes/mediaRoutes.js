const express = require('express');
const router = express.Router();
const {
  getMedia,
  getMediaById,
  uploadMedia,
  serveMediaFile,
  updateMedia,
  deleteMedia,
} = require('../controllers/mediaController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

/**
 * @route   GET /api/media
 * @desc    Get all media
 * @access  Public
 */
router.get('/', getMedia);

/**
 * @route   GET /api/media/file/:id
 * @desc    Serve media file
 * @access  Public
 */
router.get('/file/:id', serveMediaFile);

/**
 * @route   GET /api/media/:id
 * @desc    Get media by ID
 * @access  Public
 */
router.get('/:id', getMediaById);

/**
 * @route   POST /api/media/upload
 * @desc    Upload media file
 * @access  Private (Admin)
 */
router.post(
  '/upload',
  authenticate,
  requireAdmin,
  uploadSingle('file'),
  uploadMedia
);

/**
 * @route   PUT /api/media/:id
 * @desc    Update media metadata
 * @access  Private (Admin)
 */
router.put('/:id', authenticate, requireAdmin, updateMedia);

/**
 * @route   DELETE /api/media/:id
 * @desc    Delete media
 * @access  Private (Admin)
 */
router.delete('/:id', authenticate, requireAdmin, deleteMedia);

module.exports = router;

