const pool = require('../config/db');

// GET /api/departments
const getAllDepartments = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT d.*, c.name AS college_name
       FROM departments d
       LEFT JOIN colleges c ON c.id = d.college_id
       ORDER BY d.name`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/departments/:id
const getDepartmentById = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT d.*, c.name AS college_name
       FROM departments d
       LEFT JOIN colleges c ON c.id = d.college_id
       WHERE d.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Department not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/departments
const createDepartment = async (req, res, next) => {
  try {
    const { college_id, name, name_ar, description } = req.body;
    if (!college_id || !name) return res.status(400).json({ message: 'college_id and name are required' });

    const [result] = await pool.execute(
      `INSERT INTO departments (college_id, name, name_ar, description)
       VALUES (?, ?, ?, ?)`,
      [college_id, name, name_ar ?? null, description ?? null]
    );
    const [rows] = await pool.execute('SELECT * FROM departments WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/departments/:id
const updateDepartment = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM departments WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Department not found' });

    const { college_id, name, name_ar, description } = req.body;
    await pool.execute(
      `UPDATE departments SET college_id=?, name=?, name_ar=?, description=?
       WHERE id=?`,
      [college_id, name, name_ar ?? null, description ?? null, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM departments WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/departments/:id
const deleteDepartment = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM departments WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Department not found' });

    await pool.execute('DELETE FROM departments WHERE id = ?', [req.params.id]);
    res.json({ message: 'Department deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment };
