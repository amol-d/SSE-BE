const { query } = require('../database/connection');

/**
 * Get all portfolio projects
 * GET /api/portfolio
 */
const getPortfolioProjects = async (req, res, next) => {
  try {
    const { published_only, featured_only, status, limit, offset } = req.query;
    
    let sql = `SELECT p.*, 
                      m.file_path as featured_image_path,
                      m.alt_text as featured_image_alt
               FROM portfolio_projects p
               LEFT JOIN media m ON p.featured_image_id = m.id
               WHERE 1=1`;
    const params = [];
    let paramCount = 1;
    
    if (published_only === 'true') {
      sql += ' AND p.is_published = true';
    }
    
    if (featured_only === 'true') {
      sql += ' AND p.is_featured = true';
    }
    
    if (status) {
      sql += ` AND p.status = $${paramCount++}`;
      params.push(status);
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
 * Get portfolio project by ID
 * GET /api/portfolio/:id
 */
const getPortfolioProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Get project
    const projectResult = await query(
      `SELECT p.*, 
              m.file_path as featured_image_path,
              m.alt_text as featured_image_alt
       FROM portfolio_projects p
       LEFT JOIN media m ON p.featured_image_id = m.id
       WHERE p.id = $1`,
      [id]
    );
    
    if (projectResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio project not found',
      });
    }
    
    const project = projectResult.rows[0];
    
    // Get associated media
    const mediaResult = await query(
      `SELECT m.*, ppm.order_index
       FROM portfolio_project_media ppm
       JOIN media m ON ppm.media_id = m.id
       WHERE ppm.project_id = $1
       ORDER BY ppm.order_index ASC`,
      [id]
    );
    
    project.media = mediaResult.rows.map(item => ({
      ...item,
      url: `/api/media/file/${item.id}`,
    }));
    
    res.json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get portfolio project by slug
 * GET /api/portfolio/slug/:slug
 */
const getPortfolioProjectBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    
    const projectResult = await query(
      `SELECT p.*, 
              m.file_path as featured_image_path,
              m.alt_text as featured_image_alt
       FROM portfolio_projects p
       LEFT JOIN media m ON p.featured_image_id = m.id
       WHERE p.slug = $1 AND p.is_published = true`,
      [slug]
    );
    
    if (projectResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio project not found',
      });
    }
    
    const project = projectResult.rows[0];
    
    // Get associated media
    const mediaResult = await query(
      `SELECT m.*, ppm.order_index
       FROM portfolio_project_media ppm
       JOIN media m ON ppm.media_id = m.id
       WHERE ppm.project_id = $1
       ORDER BY ppm.order_index ASC`,
      [project.id]
    );
    
    project.media = mediaResult.rows.map(item => ({
      ...item,
      url: `/api/media/file/${item.id}`,
    }));
    
    res.json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create portfolio project
 * POST /api/portfolio
 */
const createPortfolioProject = async (req, res, next) => {
  try {
    const {
      title,
      slug,
      description,
      content,
      location,
      project_date,
      status = 'completed',
      featured_image_id,
      is_featured = false,
      is_published = false,
      media_ids = [],
    } = req.body;
    
    // Generate slug if not provided
    const finalSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    // Check if slug exists
    const existingSlug = await query('SELECT id FROM portfolio_projects WHERE slug = $1', [finalSlug]);
    if (existingSlug.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Slug already exists',
      });
    }
    
    const publishedAt = is_published ? new Date() : null;
    
    const result = await query(
      `INSERT INTO portfolio_projects 
       (title, slug, description, content, location, project_date, status, featured_image_id, is_featured, is_published, published_at, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        title,
        finalSlug,
        description || null,
        content || null,
        location || null,
        project_date || null,
        status,
        featured_image_id || null,
        is_featured,
        is_published,
        publishedAt,
        req.user.id,
      ]
    );
    
    const project = result.rows[0];
    
    // Add media associations if provided
    if (Array.isArray(media_ids) && media_ids.length > 0) {
      for (let i = 0; i < media_ids.length; i++) {
        await query(
          'INSERT INTO portfolio_project_media (project_id, media_id, order_index) VALUES ($1, $2, $3)',
          [project.id, media_ids[i], i]
        );
      }
    }
    
    res.status(201).json({
      success: true,
      message: 'Portfolio project created successfully',
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update portfolio project
 * PUT /api/portfolio/:id
 */
const updatePortfolioProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      slug,
      description,
      content,
      location,
      project_date,
      status,
      featured_image_id,
      is_featured,
      is_published,
      media_ids,
    } = req.body;
    
    // Check if project exists
    const existing = await query('SELECT * FROM portfolio_projects WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio project not found',
      });
    }
    
    // Check slug uniqueness if changed
    if (slug && slug !== existing.rows[0].slug) {
      const slugCheck = await query('SELECT id FROM portfolio_projects WHERE slug = $1 AND id != $2', [slug, id]);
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
    if (description !== undefined) {
      updates.push(`description = $${paramCount++}`);
      params.push(description);
    }
    if (content !== undefined) {
      updates.push(`content = $${paramCount++}`);
      params.push(content);
    }
    if (location !== undefined) {
      updates.push(`location = $${paramCount++}`);
      params.push(location);
    }
    if (project_date !== undefined) {
      updates.push(`project_date = $${paramCount++}`);
      params.push(project_date || null);
    }
    if (status !== undefined) {
      updates.push(`status = $${paramCount++}`);
      params.push(status);
    }
    if (featured_image_id !== undefined) {
      updates.push(`featured_image_id = $${paramCount++}`);
      params.push(featured_image_id || null);
    }
    if (is_featured !== undefined) {
      updates.push(`is_featured = $${paramCount++}`);
      params.push(is_featured);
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
    
    if (updates.length > 0) {
      params.push(id);
      const sql = `UPDATE portfolio_projects SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;
      const result = await query(sql, params);
      
      // Update media associations if provided
      if (media_ids !== undefined && Array.isArray(media_ids)) {
        // Delete existing associations
        await query('DELETE FROM portfolio_project_media WHERE project_id = $1', [id]);
        
        // Add new associations
        if (media_ids.length > 0) {
          for (let i = 0; i < media_ids.length; i++) {
            await query(
              'INSERT INTO portfolio_project_media (project_id, media_id, order_index) VALUES ($1, $2, $3)',
              [id, media_ids[i], i]
            );
          }
        }
      }
      
      return res.json({
        success: true,
        message: 'Portfolio project updated successfully',
        data: result.rows[0],
      });
    }
    
    res.json({
      success: true,
      data: existing.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete portfolio project
 * DELETE /api/portfolio/:id
 */
const deletePortfolioProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const result = await query('DELETE FROM portfolio_projects WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio project not found',
      });
    }
    
    res.json({
      success: true,
      message: 'Portfolio project deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPortfolioProjects,
  getPortfolioProjectById,
  getPortfolioProjectBySlug,
  createPortfolioProject,
  updatePortfolioProject,
  deletePortfolioProject,
};

