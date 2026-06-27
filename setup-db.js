const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setupDatabase() {
  // Connect without database first
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: process.env.DB_PORT || 3306
  });

  try {
    console.log('📦 Creating database...');
    await connection.execute('CREATE DATABASE IF NOT EXISTS sadat_university');
    console.log('✅ Database created');

    // Switch to the new database
    await connection.changeUser({ database: 'sadat_university' });

    console.log('📋 Running init.sql...');
    const sqlPath = path.join(__dirname, 'init.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');

    // Split by semicolon and execute each statement
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt && !stmt.startsWith('--'));

    for (const statement of statements) {
      try {
        await connection.execute(statement);
      } catch (err) {
        if (!err.message.includes('already exists')) {
          console.error('Error executing statement:', statement.substring(0, 100));
          console.error('Error:', err.message);
        }
      }
    }

    console.log('✅ All tables created successfully!');
    console.log('🚀 You can now start the server with: npm run dev');
  } catch (err) {
    console.error('❌ Error setting up database:', err.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

setupDatabase();
