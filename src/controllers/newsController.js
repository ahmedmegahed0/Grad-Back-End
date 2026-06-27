const pool = require('../config/db');

// GET /api/news
const getAllNews = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT n.*, n.published_at AS date, u.name AS author
       FROM news n
       LEFT JOIN users u ON u.id = n.created_by
       ORDER BY n.published_at DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/news/:id
const getNewsById = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT n.*, n.published_at AS date, u.name AS author
       FROM news n
       LEFT JOIN users u ON u.id = n.created_by
       WHERE n.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'News article not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/news
const createNews = async (req, res, next) => {
  try {
    const { title, title_ar, content, content_ar, image_url, published_at, date } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'title and content are required' });

    const publishDate = date || published_at || new Date();

    const [result] = await pool.execute(
      `INSERT INTO news (title, title_ar, content, content_ar, image_url, published_at, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, title_ar, content, content_ar, image_url, publishDate, req.user.id]
    );
    const [rows] = await pool.execute('SELECT *, published_at AS date FROM news WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/news/:id
const updateNews = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id, published_at FROM news WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'News article not found' });

    const { title, title_ar, content, content_ar, image_url, published_at, date } = req.body;
    const publishDate = date || published_at || existingRows[0].published_at;

    await pool.execute(
      `UPDATE news
       SET title=?, title_ar=?, content=?, content_ar=?, image_url=?, published_at=?
       WHERE id=?`,
      [title, title_ar, content, content_ar, image_url, publishDate, req.params.id]
    );
    const [rows] = await pool.execute('SELECT *, published_at AS date FROM news WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/news/:id
const deleteNews = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM news WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'News article not found' });

    await pool.execute('DELETE FROM news WHERE id = ?', [req.params.id]);
    res.json({ message: 'News article deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllNews, getNewsById, createNews, updateNews, deleteNews };
