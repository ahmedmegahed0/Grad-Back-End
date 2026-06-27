const path = require('path');
const fs = require('fs');
const pool = require('../config/db');

// GET /api/media
const getAllMedia = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT m.*, u.name AS uploaded_by_name
       FROM media m
       LEFT JOIN users u ON u.id = m.uploaded_by
       ORDER BY m.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// POST /api/media  (Multer attaches file to req.file)
const uploadMedia = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const ext = path.extname(req.file.originalname).toLowerCase();
    const videoExts = ['.mp4', '.webm', '.ogg'];
    const type = videoExts.includes(ext) ? 'video' : 'image';

    const fileUrl = `/uploads/${req.file.filename}`;
    const { caption } = req.body;

    const [result] = await pool.execute(
      `INSERT INTO media (url, type, caption, uploaded_by)
       VALUES (?, ?, ?, ?)`,
      [fileUrl, type, caption, req.user.id]
    );
    const [rows] = await pool.execute('SELECT * FROM media WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/media/:id
const updateMedia = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM media WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Media not found' });

    const { caption, type } = req.body;
    await pool.execute(
      `UPDATE media SET caption = COALESCE(?, caption), type = COALESCE(?, type)
       WHERE id = ?`,
      [caption, type, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM media WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/media/:id
const deleteMedia = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id, url FROM media WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Media not found' });

    // Delete the physical file from disk
    const filePath = path.join(__dirname, '../../uploads', path.basename(existingRows[0].url));
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (fileErr) {
      console.error('Warning: Could not delete file from disk:', fileErr.message);
    }

    await pool.execute('DELETE FROM media WHERE id = ?', [req.params.id]);
    res.json({ message: 'Media deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllMedia, uploadMedia, updateMedia, deleteMedia };
