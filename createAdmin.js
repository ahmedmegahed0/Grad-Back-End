const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function createSuperAdmin() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sadat_university',
  });

  try {
    const hashed = await bcrypt.hash('123456', 10);
    
    // Check if email already exists
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', ['admin@scuegypt.edu.eg']);
    
    if (rows.length > 0) {
      console.log('Admin user already exists! Updating password just in case...');
      await pool.execute('UPDATE users SET password = ?, role = ? WHERE email = ?', [hashed, 'super_admin', 'admin@scuegypt.edu.eg']);
    } else {
      await pool.execute(
        `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
        ['Super Admin', 'admin@scuegypt.edu.eg', hashed, 'super_admin']
      );
    }
    
    console.log('SUCCESS! Super admin created/updated.');
    console.log('Email: admin@scuegypt.edu.eg');
    console.log('Password: 123456');
    
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

createSuperAdmin();
