const pool = require('../config/db');

// GET /api/colleges
const getAllColleges = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.*, u.name AS dean_name
       FROM colleges c
       LEFT JOIN users u ON u.id = c.dean_id
       ORDER BY c.name`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/colleges/:id
const getCollegeById = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.*, u.name AS dean_name
       FROM colleges c
       LEFT JOIN users u ON u.id = c.dean_id
       WHERE c.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'College not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// GET /api/colleges/:id/departments
const getCollegeDepartments = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM departments WHERE college_id = ? ORDER BY name',
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/colleges/:id/programs
const getCollegePrograms = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM programs WHERE college_id = ? ORDER BY name',
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/colleges/:id/staff
const getCollegeStaff = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT s.*, u.name, u.email AS user_email
       FROM staff s
       JOIN users u ON u.id = s.user_id
       WHERE s.college_id = ?
       ORDER BY u.name`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/colleges/:id/dean  — reads from dean_sections first, falls back to legacy dean_id
const getCollegeDean = async (req, res, next) => {
  try {
    const [collegeRows] = await pool.execute('SELECT id, dean_id FROM colleges WHERE id = ?', [req.params.id]);
    if (!collegeRows[0]) return res.status(404).json({ message: 'College not found' });

    // Try dean_sections table first
    const [deanSectionRows] = await pool.execute(
      'SELECT * FROM dean_sections WHERE college_id = ?',
      [req.params.id]
    );
    if (deanSectionRows[0]) {
      return res.json(deanSectionRows[0]);
    }

    // Fallback: legacy dean_id on colleges table
    if (!collegeRows[0].dean_id) return res.json(null);
    const [rows] = await pool.execute(
      'SELECT id, name, email, role FROM users WHERE id = ?',
      [collegeRows[0].dean_id]
    );
    res.json(rows[0] || null);
  } catch (err) {
    next(err);
  }
};

// PUT /api/colleges/:id/dean  — upserts dean_sections
const updateCollegeDean = async (req, res, next) => {
  try {
    const [collegeRows] = await pool.execute('SELECT id FROM colleges WHERE id = ?', [req.params.id]);
    if (!collegeRows[0]) return res.status(404).json({ message: 'College not found' });

    const { dean_name, dean_name_ar, message, message_ar, photo_url } = req.body;
    if (!dean_name) return res.status(400).json({ message: 'dean_name is required' });

    await pool.execute(
      `INSERT INTO dean_sections (college_id, dean_name, dean_name_ar, message, message_ar, photo_url, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE dean_name=VALUES(dean_name), dean_name_ar=VALUES(dean_name_ar), message=VALUES(message), message_ar=VALUES(message_ar), photo_url=VALUES(photo_url), updated_at=NOW()`,
      [req.params.id, dean_name, dean_name_ar ?? null, message ?? null, message_ar ?? null, photo_url ?? null]
    );
    const [rows] = await pool.execute('SELECT * FROM dean_sections WHERE college_id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/colleges
const createCollege = async (req, res, next) => {
  try {
    const { name, name_ar, slug, icon, description, dean_id } = req.body;
    if (!name || !slug) return res.status(400).json({ message: 'name and slug are required' });

    const [result] = await pool.execute(
      `INSERT INTO colleges (name, name_ar, slug, icon, description, dean_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, name_ar ?? null, slug, icon ?? null, description ?? null, dean_id ?? null]
    );
    const [rows] = await pool.execute('SELECT * FROM colleges WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Slug already exists' });
    next(err);
  }
};

// PUT /api/colleges/:id
const updateCollege = async (req, res, next) => {
  try {
    const { name, name_ar, slug, icon, description, dean_id } = req.body;
    const [existingRows] = await pool.execute('SELECT id FROM colleges WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'College not found' });

    await pool.execute(
      `UPDATE colleges
       SET name=?, name_ar=?, slug=?, icon=?, description=?, dean_id=?
       WHERE id=?`,
      [name, name_ar ?? null, slug, icon ?? null, description ?? null, dean_id ?? null, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM colleges WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Slug already exists' });
    next(err);
  }
};

// DELETE /api/colleges/:id
const deleteCollege = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM colleges WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'College not found' });

    await pool.execute('DELETE FROM colleges WHERE id = ?', [req.params.id]);
    res.json({ message: 'College deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllColleges,
  getCollegeById,
  getCollegeDepartments,
  getCollegePrograms,
  getCollegeStaff,
  getCollegeDean,
  updateCollegeDean,
  createCollege,
  updateCollege,
  deleteCollege,
};
