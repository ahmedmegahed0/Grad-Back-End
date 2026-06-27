const pool = require('../config/db');

// GET /api/president
const getPresident = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM president ORDER BY id DESC LIMIT 1');
    res.json(rows[0] || null);
  } catch (err) {
    next(err);
  }
};

// PUT /api/president  (upsert — always updates id=1, inserts if empty)
const updatePresident = async (req, res, next) => {
  try {
    const { name, name_ar, title, bio, bio_ar, photo_url } = req.body;
    if (!name) return res.status(400).json({ message: 'name is required' });

    // Try update first
    const [existingRows] = await pool.execute('SELECT id FROM president LIMIT 1');

    let presidentId;
    if (existingRows[0]) {
      await pool.execute(
        `UPDATE president
         SET name=?, name_ar=?, title=?, bio=?, bio_ar=?, photo_url=?, updated_at=NOW()
         WHERE id=?`,
        [name, name_ar, title, bio, bio_ar, photo_url, existingRows[0].id]
      );
      presidentId = existingRows[0].id;
    } else {
      const [insertResult] = await pool.execute(
        `INSERT INTO president (name, name_ar, title, bio, bio_ar, photo_url)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [name, name_ar, title, bio, bio_ar, photo_url]
      );
      presidentId = insertResult.insertId;
    }
    const [rows] = await pool.execute('SELECT * FROM president WHERE id = ?', [presidentId]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

module.exports = { getPresident, updatePresident };
