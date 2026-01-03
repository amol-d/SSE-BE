const { query } = require('../database/connection');

/**
 * Get all pages
 * GET /api/pages
 */
const getPages = async (req, res, next) => {
  try {
    const { published_only, limit, offset } = req.query;
    
    let sql = 'SELECT p.*, m.file_path as featured_image_path FROM pages p LEFT JOIN media m ON p.featured_image_id = m.id WHERE 1=1';
    const params = [];
    let paramCount = 1;
    
    if (published_only === 'true') {
      sql += ' AND p.is_published = true';
    }
    
    sql += ' ORDER BY p.created_at DESC';
    
    if (limit) {
      sql += ` LIMIT $${paramCount++}`;
      params.push(parseInt(limit));
      
      if (offset) {
        sql += ` OFFSET $${paramCount++}`;
        params.push(parseInt(offset));
      }
    }
    
    const result = await query(sql, params);
    
    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get page by ID
 * GET /api/pages/:id
 */
const getPageById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const result = await query(
      `SELECT p.*, m.file_path as featured_image_path, m.alt_text as featured_image_alt
       FROM pages p
       LEFT JOIN media m ON p.featured_image_id = m.id
       WHERE p.id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Page not found',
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
 * Get page by slug
 * GET /api/pages/slug/:slug
 */
const getPageBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    
    const result = await query(
      `SELECT p.*, m.file_path as featured_image_path, m.alt_text as featured_image_alt
       FROM pages p
       LEFT JOIN media m ON p.featured_image_id = m.id
       WHERE p.slug = $1 AND p.is_published = true`,
      [slug]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Page not found',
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
 * Create page
 * POST /api/pages
 */
const createPage = async (req, res, next) => {
  try {
    const {
      title,
      slug,
      content,
      excerpt,
      meta_title,
      meta_description,
      featured_image_id,
      is_published = false,
    } = req.body;
    
    // Generate slug if not provided
    const finalSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    // Check if slug exists
    const existingSlug = await query('SELECT id FROM pages WHERE slug = $1', [finalSlug]);
    if (existingSlug.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Slug already exists',
      });
    }
    
    const publishedAt = is_published ? new Date() : null;
    
    const result = await query(
      `INSERT INTO pages (title, slug, content, excerpt, meta_title, meta_description, featured_image_id, is_published, published_at, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        title,
        finalSlug,
        content || null,
        excerpt || null,
        meta_title || null,
        meta_description || null,
        featured_image_id || null,
        is_published,
        publishedAt,
        req.user.id,
      ]
    );
    
    res.status(201).json({
      success: true,
      message: 'Page created successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update page
 * PUT /api/pages/:id
 */
const updatePage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      slug,
      content,
      excerpt,
      meta_title,
      meta_description,
      featured_image_id,
      is_published,
    } = req.body;
    
    // Check if page exists
    const existing = await query('SELECT * FROM pages WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Page not found',
      });
    }
    
    // Check slug uniqueness if changed
    if (slug && slug !== existing.rows[0].slug) {
      const slugCheck = await query('SELECT id FROM pages WHERE slug = $1 AND id != $2', [slug, id]);
      if (slugCheck.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Slug already exists',
        });
      }
    }
    
    // Build update query dynamically
    const updates = [];
    const params = [];
    let paramCount = 1;
    
    if (title !== undefined) {
      updates.push(`title = $${paramCount++}`);
      params.push(title);
    }
    if (slug !== undefined) {
      updates.push(`slug = $${paramCount++}`);
      params.push(slug);
    }
    if (content !== undefined) {
      updates.push(`content = $${paramCount++}`);
      params.push(content);
    }
    if (excerpt !== undefined) {
      updates.push(`excerpt = $${paramCount++}`);
      params.push(excerpt);
    }
    if (meta_title !== undefined) {
      updates.push(`meta_title = $${paramCount++}`);
      params.push(meta_title);
    }
    if (meta_description !== undefined) {
      updates.push(`meta_description = $${paramCount++}`);
      params.push(meta_description);
    }
    if (featured_image_id !== undefined) {
      updates.push(`featured_image_id = $${paramCount++}`);
      params.push(featured_image_id || null);
    }
    if (is_published !== undefined) {
      updates.push(`is_published = $${paramCount++}`);
      params.push(is_published);
      
      // Set published_at if publishing for the first time
      if (is_published && !existing.rows[0].published_at) {
        updates.push(`published_at = $${paramCount++}`);
        params.push(new Date());
      }
    }
    
    if (updates.length === 0) {
      return res.json({
        success: true,
        data: existing.rows[0],
      });
    }
    
    params.push(id);
    const sql = `UPDATE pages SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    
    const result = await query(sql, params);
    
    res.json({
      success: true,
      message: 'Page updated successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete page
 * DELETE /api/pages/:id
 */
const deletePage = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const result = await query('DELETE FROM pages WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Page not found',
      });
    }
    
    res.json({
      success: true,
      message: 'Page deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPages,
  getPageById,
  getPageBySlug,
  createPage,
  updatePage,
  deletePage,
};

