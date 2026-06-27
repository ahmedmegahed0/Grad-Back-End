const pool = require('../config/db');

// GET /api/universities
const getAllUniversities = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM universities ORDER BY name');
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/universities/category/:category  — handled via query param route
// NOTE: Express route order matters — register /:category before /:id OR use a query param
// GET /api/universities/:category  (when param is not a number, treat as category)
const getUniversityByIdOrCategory = async (req, res, next) => {
  try {
    const param = req.params.id;
    // If numeric → find by id; otherwise → find by category
    if (/^\d+$/.test(param)) {
      const [rows] = await pool.execute('SELECT * FROM universities WHERE id = ?', [param]);
      if (!rows[0]) return res.status(404).json({ message: 'University not found' });
      return res.json(rows[0]);
    } else {
      const [rows] = await pool.execute(
        'SELECT * FROM universities WHERE LOWER(category) LIKE LOWER(?) ORDER BY name',
        [param]
      );
      return res.json(rows);
    }
  } catch (err) {
    next(err);
  }
};

// POST /api/universities
const createUniversity = async (req, res, next) => {
  try {
    const { name, category, country, location, description, logo_url, website } = req.body;
    if (!name) return res.status(400).json({ message: 'name is required' });

    const [result] = await pool.execute(
      `INSERT INTO universities (name, category, country, location, description, logo_url, website)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, category ?? null, country ?? null, location ?? null, description ?? null, logo_url ?? null, website ?? null]
    );
    const [rows] = await pool.execute('SELECT * FROM universities WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/universities/:id
const updateUniversity = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM universities WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'University not found' });

    const { name, category, country, location, description, logo_url, website } = req.body;
    await pool.execute(
      `UPDATE universities
       SET name=?, category=?, country=?, location=?, description=?, logo_url=?, website=?
       WHERE id=?`,
      [name, category ?? null, country ?? null, location ?? null, description ?? null, logo_url ?? null, website ?? null, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM universities WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/universities/:id
const deleteUniversity = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM universities WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'University not found' });

    await pool.execute('DELETE FROM universities WHERE id = ?', [req.params.id]);
    res.json({ message: 'University deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllUniversities,
  getUniversityByIdOrCategory,
  createUniversity,
  updateUniversity,
  deleteUniversity,
};
