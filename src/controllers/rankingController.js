const pool = require('../config/db');

// GET /api/rankings
const getAllRankings = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT r.*, u.name AS university_name
       FROM rankings r
       LEFT JOIN universities u ON u.id = r.university_id
       ORDER BY r.year DESC, r.rank_value ASC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/rankings/:slug
const getRankingBySlug = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT r.*, u.name AS university_name
       FROM rankings r
       LEFT JOIN universities u ON u.id = r.university_id
       WHERE r.slug = ?`,
      [req.params.slug]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Ranking not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/rankings
const createRanking = async (req, res, next) => {
  try {
    const { title, slug, description, year, university_id, rank_value, metrics_json } = req.body;
    if (!title || !slug) return res.status(400).json({ message: 'title and slug are required' });

    const [result] = await pool.execute(
      `INSERT INTO rankings (title, slug, description, year, university_id, rank_value, metrics_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, slug, description, year, university_id || null, rank_value, metrics_json ? JSON.stringify(metrics_json) : null]
    );
    const [rows] = await pool.execute('SELECT * FROM rankings WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Slug already exists' });
    next(err);
  }
};

// PUT /api/rankings/:id
const updateRanking = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM rankings WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Ranking not found' });

    const { title, slug, description, year, university_id, rank_value, metrics_json } = req.body;
    await pool.execute(
      `UPDATE rankings
       SET title=?, slug=?, description=?, year=?, university_id=?, rank_value=?, metrics_json=?
       WHERE id=?`,
      [title, slug, description, year, university_id || null, rank_value, metrics_json ? JSON.stringify(metrics_json) : null, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM rankings WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Slug already exists' });
    next(err);
  }
};

// DELETE /api/rankings/:id
const deleteRanking = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM rankings WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Ranking not found' });

    await pool.execute('DELETE FROM rankings WHERE id = ?', [req.params.id]);
    res.json({ message: 'Ranking deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllRankings, getRankingBySlug, createRanking, updateRanking, deleteRanking };
