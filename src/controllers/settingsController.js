const pool = require('../config/db');

// GET /api/settings  — public
const getAllSettings = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT `key`, value, updated_at FROM settings ORDER BY `key`');
    // Return as flat key→value map for easier frontend consumption
    const map = {};
    rows.forEach(r => { map[r.key] = r.value; });
    res.json(map);
  } catch (err) {
    next(err);
  }
};

// PUT /api/settings/:key  (upsert single key — super_admin only)
const updateSetting = async (req, res, next) => {
  try {
    const { value } = req.body;
    if (value === undefined) return res.status(400).json({ message: 'value is required' });

    await pool.execute(
      `INSERT INTO settings (\`key\`, value, updated_at)
       VALUES (?, ?, NOW())
       ON DUPLICATE KEY UPDATE value=VALUES(value), updated_at=NOW()`,
      [req.params.key, value]
    );
    const [rows] = await pool.execute('SELECT * FROM settings WHERE `key` = ?', [req.params.key]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/settings  (bulk upsert — super_admin only)
// Body: { site_name: 'X', contact_email: 'Y', ... }
const updateAllSettings = async (req, res, next) => {
  try {
    const settings = req.body;
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
      return res.status(400).json({ message: 'Body must be a flat key/value object' });
    }

    const entries = Object.entries(settings);
    if (entries.length === 0) {
      return res.status(400).json({ message: 'No settings provided' });
    }

    // Upsert each key/value pair
    for (const [key, value] of entries) {
      await pool.execute(
        `INSERT INTO settings (\`key\`, value, updated_at)
         VALUES (?, ?, NOW())
         ON DUPLICATE KEY UPDATE value=VALUES(value), updated_at=NOW()`,
        [key, value]
      );
    }

    // Return updated settings as flat map
    const [rows] = await pool.execute('SELECT `key`, value, updated_at FROM settings ORDER BY `key`');
    const map = {};
    rows.forEach(r => { map[r.key] = r.value; });
    res.json(map);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllSettings, updateSetting, updateAllSettings };
