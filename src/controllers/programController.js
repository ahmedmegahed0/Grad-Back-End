const pool = require('../config/db');

// GET /api/programs
const getAllPrograms = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS college_name, d.name AS department_name
       FROM programs p
       LEFT JOIN colleges c ON c.id = p.college_id
       LEFT JOIN departments d ON d.id = p.department_id
       ORDER BY p.name`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/programs/:id
const getProgramById = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS college_name, d.name AS department_name
       FROM programs p
       LEFT JOIN colleges c ON c.id = p.college_id
       LEFT JOIN departments d ON d.id = p.department_id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Program not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/programs
const createProgram = async (req, res, next) => {
  try {
    const { college_id, department_id, name, name_ar, type, duration_years, description } = req.body;
    if (!college_id || !name) return res.status(400).json({ message: 'college_id and name are required' });

    const [result] = await pool.execute(
      `INSERT INTO programs (college_id, department_id, name, name_ar, type, duration_years, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [college_id, department_id ?? null, name, name_ar ?? null, type ?? null, duration_years ?? null, description ?? null]
    );
    const [rows] = await pool.execute('SELECT * FROM programs WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/programs/:id
const updateProgram = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM programs WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Program not found' });

    const { college_id, department_id, name, name_ar, type, duration_years, description } = req.body;
    await pool.execute(
      `UPDATE programs
       SET college_id=?, department_id=?, name=?, name_ar=?, type=?, duration_years=?, description=?
       WHERE id=?`,
      [college_id, department_id ?? null, name, name_ar ?? null, type ?? null, duration_years ?? null, description ?? null, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM programs WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/programs/:id
const deleteProgram = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM programs WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Program not found' });

    await pool.execute('DELETE FROM programs WHERE id = ?', [req.params.id]);
    res.json({ message: 'Program deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllPrograms, getProgramById, createProgram, updateProgram, deleteProgram };
