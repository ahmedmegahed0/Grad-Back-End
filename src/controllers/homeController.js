const pool = require('../config/db');

// Helper: serialize content_json safely (accepts object or JSON string)
const serializeJson = (val) => {
  if (val === null || val === undefined) return null;
  if (typeof val === 'object') return JSON.stringify(val);
  return val; // already a string
};

// GET /api/home
const getAllSections = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM home_content ORDER BY section');
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/home/:section
const getSection = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM home_content WHERE section = ?',
      [req.params.section]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Section not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/home/:section  (upsert single section — super_admin only)
const updateSection = async (req, res, next) => {
  try {
    const { content_json } = req.body;
    if (!content_json) return res.status(400).json({ message: 'content_json is required' });

    await pool.execute(
      `INSERT INTO home_content (section, content_json, updated_at, updated_by)
       VALUES (?, ?, NOW(), ?)
       ON DUPLICATE KEY UPDATE content_json=VALUES(content_json), updated_at=NOW(), updated_by=VALUES(updated_by)`,
      [req.params.section, serializeJson(content_json), req.user.id]
    );
    const [rows] = await pool.execute('SELECT * FROM home_content WHERE section = ?', [req.params.section]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/home  (bulk upsert all sections — super_admin only)
// Body: { hero: {...}, about_us: {...}, statistics: {...}, ... }
const updateAllSections = async (req, res, next) => {
  try {
    const sections = req.body;
    if (!sections || typeof sections !== 'object' || Array.isArray(sections)) {
      return res.status(400).json({ message: 'Body must be a { section: content_json } object' });
    }

    const entries = Object.entries(sections);
    if (entries.length === 0) {
      return res.status(400).json({ message: 'No sections provided' });
    }

    for (const [section, content_json] of entries) {
      await pool.execute(
        `INSERT INTO home_content (section, content_json, updated_at, updated_by)
         VALUES (?, ?, NOW(), ?)
         ON DUPLICATE KEY UPDATE content_json=VALUES(content_json), updated_at=NOW(), updated_by=VALUES(updated_by)`,
        [section, serializeJson(content_json), req.user.id]
      );
    }

    const [rows] = await pool.execute('SELECT * FROM home_content ORDER BY section');
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllSections, getSection, updateSection, updateAllSections };
