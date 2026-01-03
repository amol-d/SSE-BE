const { query } = require('../database/connection');

/**
 * Get all menus
 * GET /api/menus
 */
const getMenus = async (req, res, next) => {
  try {
    const { menu_type, include_inactive } = req.query;
    
    let sql = 'SELECT * FROM menus WHERE 1=1';
    const params = [];
    let paramCount = 1;
    
    if (menu_type) {
      sql += ` AND menu_type = $${paramCount++}`;
      params.push(menu_type);
    }
    
    if (include_inactive !== 'true') {
      sql += ' AND is_active = true';
    }
    
    sql += ' ORDER BY order_index ASC, created_at ASC';
    
    const result = await query(sql, params);
    
    // Build hierarchy
    const menus = result.rows;
    const menuMap = new Map();
    const rootMenus = [];
    
    // First pass: create map
    menus.forEach(menu => {
      menu.children = [];
      menuMap.set(menu.id, menu);
    });
    
    // Second pass: build hierarchy
    menus.forEach(menu => {
      if (menu.parent_id && menuMap.has(menu.parent_id)) {
        menuMap.get(menu.parent_id).children.push(menu);
      } else {
        rootMenus.push(menu);
      }
    });
    
    res.json({
      success: true,
      data: rootMenus,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single menu by ID
 * GET /api/menus/:id
 */
const getMenuById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const result = await query('SELECT * FROM menus WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Menu not found',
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
 * Create menu
 * POST /api/menus
 */
const createMenu = async (req, res, next) => {
  try {
    const {
      title,
      slug,
      menu_type = 'main',
      order_index = 0,
      parent_id,
      link_url,
      is_external = false,
      is_active = true,
    } = req.body;
    
    // Generate slug if not provided
    const finalSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    // Check if slug exists
    const existingSlug = await query('SELECT id FROM menus WHERE slug = $1', [finalSlug]);
    if (existingSlug.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Slug already exists',
      });
    }
    
    const result = await query(
      `INSERT INTO menus (title, slug, menu_type, order_index, parent_id, link_url, is_external, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [title, finalSlug, menu_type, order_index, parent_id || null, link_url || null, is_external, is_active]
    );
    
    res.status(201).json({
      success: true,
      message: 'Menu created successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update menu
 * PUT /api/menus/:id
 */
const updateMenu = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      slug,
      menu_type,
      order_index,
      parent_id,
      link_url,
      is_external,
      is_active,
    } = req.body;
    
    // Check if menu exists
    const existing = await query('SELECT * FROM menus WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Menu not found',
      });
    }
    
    // Check slug uniqueness if changed
    if (slug && slug !== existing.rows[0].slug) {
      const slugCheck = await query('SELECT id FROM menus WHERE slug = $1 AND id != $2', [slug, id]);
      if (slugCheck.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Slug already exists',
        });
      }
    }
    
    // Prevent circular references
    if (parent_id === id) {
      return res.status(400).json({
        success: false,
        message: 'Menu cannot be its own parent',
      });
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
    if (menu_type !== undefined) {
      updates.push(`menu_type = $${paramCount++}`);
      params.push(menu_type);
    }
    if (order_index !== undefined) {
      updates.push(`order_index = $${paramCount++}`);
      params.push(order_index);
    }
    if (parent_id !== undefined) {
      updates.push(`parent_id = $${paramCount++}`);
      params.push(parent_id || null);
    }
    if (link_url !== undefined) {
      updates.push(`link_url = $${paramCount++}`);
      params.push(link_url || null);
    }
    if (is_external !== undefined) {
      updates.push(`is_external = $${paramCount++}`);
      params.push(is_external);
    }
    if (is_active !== undefined) {
      updates.push(`is_active = $${paramCount++}`);
      params.push(is_active);
    }
    
    if (updates.length === 0) {
      return res.json({
        success: true,
        data: existing.rows[0],
      });
    }
    
    params.push(id);
    const sql = `UPDATE menus SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    
    const result = await query(sql, params);
    
    res.json({
      success: true,
      message: 'Menu updated successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete menu
 * DELETE /api/menus/:id
 */
const deleteMenu = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const result = await query('DELETE FROM menus WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Menu not found',
      });
    }
    
    res.json({
      success: true,
      message: 'Menu deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMenus,
  getMenuById,
  createMenu,
  updateMenu,
  deleteMenu,
};

