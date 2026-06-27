const pool = require('../config/db');

// GET /api/centers
const getAllCenters = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.*, u.name AS created_by_name
       FROM centers c
       LEFT JOIN users u ON u.id = c.created_by
       ORDER BY c.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/centers/:id
const getCenterById = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.*, u.name AS created_by_name
       FROM centers c
       LEFT JOIN users u ON u.id = c.created_by
       WHERE c.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Center not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/centers
const createCenter = async (req, res, next) => {
  try {
    const { name, name_ar, description, image_url, status } = req.body;
    if (!name) return res.status(400).json({ message: 'name is required' });

    const [result] = await pool.execute(
      `INSERT INTO centers (name, name_ar, description, image_url, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, name_ar ?? null, description ?? null, image_url ?? null, status || 'active', req.user.id]
    );
    const [rows] = await pool.execute('SELECT * FROM centers WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/centers/:id
const updateCenter = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM centers WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Center not found' });

    const { name, name_ar, description, image_url, status } = req.body;
    await pool.execute(
      `UPDATE centers
       SET name=?, name_ar=?, description=?, image_url=?, status=?, updated_at=NOW()
       WHERE id=?`,
      [name, name_ar ?? null, description ?? null, image_url ?? null, status, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM centers WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/centers/:id
const deleteCenter = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM centers WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Center not found' });

    await pool.execute('DELETE FROM centers WHERE id = ?', [req.params.id]);
    res.json({ message: 'Center deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/centers/:id/status
const toggleCenterStatus = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id, status FROM centers WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Center not found' });

    const newStatus = existingRows[0].status === 'active' ? 'inactive' : 'active';
    await pool.execute(
      'UPDATE centers SET status=?, updated_at=NOW() WHERE id=?',
      [newStatus, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM centers WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllCenters, getCenterById, createCenter, updateCenter, deleteCenter, toggleCenterStatus };
