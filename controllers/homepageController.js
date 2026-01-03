const { query } = require('../database/connection');

/**
 * Get all homepage sections
 * GET /api/homepage/sections
 */
const getHomepageSections = async (req, res, next) => {
  try {
    const { include_inactive } = req.query;
    
    let sql = `SELECT h.*, 
                      mi.file_path as image_path,
                      mv.file_path as video_path
               FROM homepage_sections h
               LEFT JOIN media mi ON h.image_id = mi.id
               LEFT JOIN media mv ON h.video_id = mv.id
               WHERE 1=1`;
    
    if (include_inactive !== 'true') {
      sql += ' AND h.is_active = true';
    }
    
    sql += ' ORDER BY h.order_index ASC, h.created_at ASC';
    
    const result = await query(sql);
    
    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single homepage section by key
 * GET /api/homepage/sections/:key
 */
const getHomepageSectionByKey = async (req, res, next) => {
  try {
    const { key } = req.params;
    
    const result = await query(
      `SELECT h.*, 
              mi.file_path as image_path,
              mv.file_path as video_path
       FROM homepage_sections h
       LEFT JOIN media mi ON h.image_id = mi.id
       LEFT JOIN media mv ON h.video_id = mv.id
       WHERE h.section_key = $1`,
      [key]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Homepage section not found',
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create or update homepage section
 * PUT /api/homepage/sections/:key
 */
const upsertHomepageSection = async (req, res, next) => {
  try {
    const { key } = req.params;
    const {
      title,
      content,
      image_id,
      video_id,
      order_index,
      is_active = true,
      additional_data,
    } = req.body;
    
    // Check if section exists
    const existing = await query('SELECT * FROM homepage_sections WHERE section_key = $1', [key]);
    
    if (existing.rows.length > 0) {
      // Update existing section
      const updates = [];
      const params = [];
      let paramCount = 1;
      
      if (title !== undefined) {
        updates.push(`title = $${paramCount++}`);
        params.push(title);
      }
      if (content !== undefined) {
        updates.push(`content = $${paramCount++}`);
        params.push(content);
      }
      if (image_id !== undefined) {
        updates.push(`image_id = $${paramCount++}`);
        params.push(image_id || null);
      }
      if (video_id !== undefined) {
        updates.push(`video_id = $${paramCount++}`);
        params.push(video_id || null);
      }
      if (order_index !== undefined) {
        updates.push(`order_index = $${paramCount++}`);
        params.push(order_index);
      }
      if (is_active !== undefined) {
        updates.push(`is_active = $${paramCount++}`);
        params.push(is_active);
      }
      if (additional_data !== undefined) {
        updates.push(`additional_data = $${paramCount++}`);
        params.push(JSON.stringify(additional_data));
      }
      
      if (updates.length === 0) {
        return res.json({
          success: true,
          data: existing.rows[0],
        });
      }
      
      params.push(key);
      const sql = `UPDATE homepage_sections SET ${updates.join(', ')} WHERE section_key = $${paramCount} RETURNING *`;
      
      const result = await query(sql, params);
      
      return res.json({
        success: true,
        message: 'Homepage section updated successfully',
        data: result.rows[0],
      });
    } else {
      // Create new section
      const result = await query(
        `INSERT INTO homepage_sections (section_key, title, content, image_id, video_id, order_index, is_active, additional_data)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          key,
          title || null,
          content || null,
          image_id || null,
          video_id || null,
          order_index || 0,
          is_active,
          additional_data ? JSON.stringify(additional_data) : null,
        ]
      );
      
      return res.status(201).json({
        success: true,
        message: 'Homepage section created successfully',
        data: result.rows[0],
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Delete homepage section
 * DELETE /api/homepage/sections/:key
 */
const deleteHomepageSection = async (req, res, next) => {
  try {
    const { key } = req.params;
    
    const result = await query('DELETE FROM homepage_sections WHERE section_key = $1 RETURNING *', [key]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Homepage section not found',
      });
    }
    
    res.json({
      success: true,
      message: 'Homepage section deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHomepageSections,
  getHomepageSectionByKey,
  upsertHomepageSection,
  deleteHomepageSection,
};

