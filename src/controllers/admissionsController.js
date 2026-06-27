const pool = require('../config/db');

// GET /api/admissions
const getAllAdmissions = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM admissions ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// PUT /api/admissions/:id 
const updateAdmissions = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM admissions WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Admissions record not found' });

    const { title, content, requirements, deadline } = req.body;
    await pool.execute(
      `UPDATE admissions SET title=?, content=?, requirements=?, deadline=?
       WHERE id=?`,
      [title, content, requirements, deadline || null, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM admissions WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllAdmissions, updateAdmissions };
