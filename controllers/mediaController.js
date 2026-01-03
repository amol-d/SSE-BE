const { query } = require('../database/connection');
const { getFileType, uploadDir, imageDir, videoDir, pdfDir } = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

/**
 * Get all media
 * GET /api/media
 */
const getMedia = async (req, res, next) => {
  try {
    const { file_type, limit, offset } = req.query;
    
    let sql = 'SELECT * FROM media WHERE 1=1';
    const params = [];
    let paramCount = 1;
    
    if (file_type) {
      sql += ` AND file_type = $${paramCount++}`;
      params.push(file_type);
    }
    
    sql += ' ORDER BY created_at DESC';
    
    if (limit) {
      sql += ` LIMIT $${paramCount++}`;
      params.push(parseInt(limit));
      
      if (offset) {
        sql += ` OFFSET $${paramCount++}`;
        params.push(parseInt(offset));
      }
    }
    
    const result = await query(sql, params);
    
    // Add full URL to file_path
    const media = result.rows.map(item => ({
      ...item,
      url: `/api/media/file/${item.id}`,
    }));
    
    res.json({
      success: true,
      data: media,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single media by ID
 * GET /api/media/:id
 */
const getMediaById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const result = await query('SELECT * FROM media WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Media not found',
      });
    }
    
    const media = {
      ...result.rows[0],
      url: `/api/media/file/${id}`,
    };
    
    res.json({
      success: true,
      data: media,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Upload media file
 * POST /api/media/upload
 */
const uploadMedia = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }
    
    const file = req.file;
    const { alt_text } = req.body;
    
    const fileType = getFileType(file.mimetype);
    if (!fileType) {
      // Delete uploaded file
      fs.unlinkSync(file.path);
      return res.status(400).json({
        success: false,
        message: 'Invalid file type',
      });
    }
    
    // Determine relative path for database storage (normalize to forward slashes for cross-platform compatibility)
    let relativePath;
    if (fileType === 'image') {
      relativePath = path.relative(uploadDir, path.join(imageDir, file.filename)).replace(/\\/g, '/');
    } else if (fileType === 'video') {
      relativePath = path.relative(uploadDir, path.join(videoDir, file.filename)).replace(/\\/g, '/');
    } else {
      relativePath = path.relative(uploadDir, path.join(pdfDir, file.filename)).replace(/\\/g, '/');
    }
    
    const result = await query(
      `INSERT INTO media (filename, original_filename, file_path, file_type, mime_type, file_size, alt_text, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        file.filename,
        file.originalname,
        relativePath,
        fileType,
        file.mimetype,
        file.size,
        alt_text || null,
        req.user.id,
      ]
    );
    
    const media = {
      ...result.rows[0],
      url: `/api/media/file/${result.rows[0].id}`,
    };
    
    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: media,
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }
    next(error);
  }
};

/**
 * Serve media file
 * GET /api/media/file/:id
 */
const serveMediaFile = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const result = await query('SELECT * FROM media WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Media not found',
      });
    }
    
    const media = result.rows[0];
    const filePath = path.join(uploadDir, media.file_path);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on disk',
      });
    }
    
    // Set appropriate headers
    res.setHeader('Content-Type', media.mime_type);
    res.setHeader('Content-Disposition', `inline; filename="${media.original_filename}"`);
    
    // Send file
    res.sendFile(path.resolve(filePath));
  } catch (error) {
    next(error);
  }
};

/**
 * Update media metadata
 * PUT /api/media/:id
 */
const updateMedia = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { alt_text } = req.body;
    
    // Check if media exists
    const existing = await query('SELECT * FROM media WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Media not found',
      });
    }
    
    const result = await query(
      'UPDATE media SET alt_text = $1 WHERE id = $2 RETURNING *',
      [alt_text || null, id]
    );
    
    const media = {
      ...result.rows[0],
      url: `/api/media/file/${id}`,
    };
    
    res.json({
      success: true,
      message: 'Media updated successfully',
      data: media,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete media
 * DELETE /api/media/:id
 */
const deleteMedia = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Get media info before deletion
    const result = await query('SELECT * FROM media WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Media not found',
      });
    }
    
    const media = result.rows[0];
    const filePath = path.join(uploadDir, media.file_path);
    
    // Delete from database
    await query('DELETE FROM media WHERE id = $1', [id]);
    
    // Delete file from disk
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
        // Continue even if file deletion fails
      }
    }
    
    res.json({
      success: true,
      message: 'Media deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMedia,
  getMediaById,
  uploadMedia,
  serveMediaFile,
  updateMedia,
  deleteMedia,
};

