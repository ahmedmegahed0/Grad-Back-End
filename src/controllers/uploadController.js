const path = require('path');
const pool = require('../config/db');

// POST /api/upload
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file provided' });

    const ext = path.extname(req.file.originalname).toLowerCase();
    const fileType = ext === '.pdf' ? 'pdf' : 'image';
    const fileUrl = `/uploads/${req.file.filename}`;

    await pool.execute(
      `INSERT INTO uploads (url, file_type, original_name, size_bytes, uploaded_by)
       VALUES (?, ?, ?, ?, ?)`,
      [fileUrl, fileType, req.file.originalname, req.file.size, req.user.id]
    );

    res.json({
      url: fileUrl,
      fileType,
      originalName: req.file.originalname,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadFile };
