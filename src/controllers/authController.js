const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const generateToken = (user) => {
  let mappedRole = user.role;
  if (mappedRole === 'super_admin') mappedRole = 'SUPER_ADMIN';
  if (mappedRole === 'college_admin') mappedRole = 'admin';

  return jwt.sign(
    { id: user.id, email: user.email, role: mappedRole, college_id: user.college_id || user.collegeId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const mapUserForFrontend = (user) => {
  let mappedRole = user.role;
  if (mappedRole === 'super_admin') mappedRole = 'SUPER_ADMIN';
  if (mappedRole === 'college_admin') mappedRole = 'admin';

  return {
    ...user,
    role: mappedRole,
    collegeId: user.college_id,
    college_id: undefined // Remove original snake_case if preferred
  };
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, college_id, college_slug, college } = req.body;

    // Security: Public registration is restricted to 'student' role only.
    // Other roles (doctor, college_admin, super_admin) must be created
    // via /api/admins by a super_admin.
    const role = 'student';

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required' });
    }

    // Resolve college: accept college_id directly or resolve from slug
    let resolvedCollegeId = college_id || null;
    let slugToSearch = college_slug || college;
    if (!resolvedCollegeId && slugToSearch) {
      const [slugRows] = await pool.execute('SELECT id FROM colleges WHERE slug = ?', [slugToSearch]);
      if (!slugRows[0]) {
        return res.status(400).json({ message: `College with slug '${slugToSearch}' not found` });
      }
      resolvedCollegeId = slugRows[0].id;
    }

    const [existsRows] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existsRows.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      `INSERT INTO users (name, email, password, role, college_id)
       VALUES (?, ?, ?, ?, ?)`,
      [name, email, hashed, role, resolvedCollegeId]
    );

    const [createdRows] = await pool.execute('SELECT id, name, email, role, college_id, created_at FROM users WHERE id = ?', [result.insertId]);
    const user = createdRows[0];
    const token = generateToken(user);
    const safeUser = mapUserForFrontend(user);
    delete safeUser.password;
    res.status(201).json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const { password: _pw, ...safeUser } = user;
    const token = generateToken(user);
    const frontendUser = mapUserForFrontend(safeUser);
    res.json({ token, user: frontendUser });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, college_id, created_at, updated_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: 'User not found' });
    }
    const frontendUser = mapUserForFrontend(rows[0]);
    res.json(frontendUser);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
const logout = (_req, res) => {
  // JWT is stateless — client should discard the token
  res.json({ message: 'Logged out successfully' });
};

module.exports = { register, login, getMe, logout };
