const bcrypt = require('bcryptjs');
const { pool } = require('../database/connection');
require('dotenv').config();

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('Seeding database...');
    
    // Create default admin user
    const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';
    const passwordHash = await bcrypt.hash(defaultPassword, 10);
    
    const adminResult = await client.query(
      `INSERT INTO users (email, password_hash, full_name, role, is_active)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING *`,
      ['admin@construction.com', passwordHash, 'Administrator', 'admin', true]
    );
    
    if (adminResult.rows.length > 0) {
      console.log('Default admin user created:');
      console.log('  Email: admin@construction.com');
      console.log(`  Password: ${defaultPassword}`);
    } else {
      console.log('Admin user already exists');
    }
    
    console.log('Seeding completed!');
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase();

