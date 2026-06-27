const bcrypt = require('bcryptjs');
const pool = require('../config/db');

// GET /api/admins
const getAllAdmins = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, email, role, college_id, created_at, updated_at
       FROM users
       WHERE role IN ('super_admin', 'college_admin')
       ORDER BY name`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// POST /api/admins
const createAdmin = async (req, res, next) => {
  try {
    const { name, email, password, role, college_id } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email, and password are required' });
    }
    const allowedRoles = ['super_admin', 'college_admin'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'role must be super_admin or college_admin' });
    }

    const [existsRows] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existsRows[0]) return res.status(400).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      `INSERT INTO users (name, email, password, role, college_id)
       VALUES (?, ?, ?, ?, ?)`,
      [name, email, hashed, role, college_id || null]
    );
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, college_id, created_at FROM users WHERE id = ?',
      [result.insertId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/admins/:id
const updateAdmin = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute(
      "SELECT id FROM users WHERE id=? AND role IN ('super_admin','college_admin')",
      [req.params.id]
    );
    if (!existingRows[0]) return res.status(404).json({ message: 'Admin not found' });

    const { name, email, role, college_id } = req.body;

    // Validate role if provided
    const allowedRoles = ['super_admin', 'college_admin'];
    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'role must be super_admin or college_admin' });
    }

    await pool.execute(
      `UPDATE users
       SET name=?, email=?, role=?, college_id=?, updated_at=NOW()
       WHERE id=?`,
      [name, email, role, college_id || null, req.params.id]
    );
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, college_id, updated_at FROM users WHERE id = ?',
      [req.params.id]
    );
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admins/:id
const deleteAdmin = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute(
      "SELECT id FROM users WHERE id=? AND role IN ('super_admin','college_admin')",
      [req.params.id]
    );
    if (!existingRows[0]) return res.status(404).json({ message: 'Admin not found' });

    await pool.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'Admin deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllAdmins, createAdmin, updateAdmin, deleteAdmin };
