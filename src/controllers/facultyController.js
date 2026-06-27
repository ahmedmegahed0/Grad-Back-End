const pool = require('../config/db');

// Helper: fetch languages for a staff member
const getStaffLanguages = async (staffId) => {
  const [rows] = await pool.execute(
    'SELECT language FROM staff_languages WHERE staff_id = ? ORDER BY language',
    [staffId]
  );
  return rows.map(r => r.language);
};

// Helper: fetch affiliated colleges for a staff member
const getStaffColleges = async (staffId) => {
  const [rows] = await pool.execute(
    `SELECT sc.college_id, c.name, c.slug
     FROM staff_colleges sc
     JOIN colleges c ON c.id = sc.college_id
     WHERE sc.staff_id = ?
     ORDER BY c.name`,
    [staffId]
  );
  return rows;
};

// Helper: sync staff_languages
const syncStaffLanguages = async (staffId, languages) => {
  if (!Array.isArray(languages)) return;
  await pool.execute('DELETE FROM staff_languages WHERE staff_id = ?', [staffId]);
  for (const lang of languages) {
    await pool.execute(
      'INSERT IGNORE INTO staff_languages (staff_id, language) VALUES (?, ?)',
      [staffId, lang]
    );
  }
};

// Helper: sync staff_colleges
const syncStaffColleges = async (staffId, collegeIds) => {
  if (!Array.isArray(collegeIds)) return;
  await pool.execute('DELETE FROM staff_colleges WHERE staff_id = ?', [staffId]);
  for (const cid of collegeIds) {
    await pool.execute(
      'INSERT IGNORE INTO staff_colleges (staff_id, college_id) VALUES (?, ?)',
      [staffId, cid]
    );
  }
};

// GET /api/faculty
const getAllFaculty = async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT s.*, u.name, u.email AS user_email, c.name AS college_name
       FROM staff s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN colleges c ON c.id = s.college_id
       ORDER BY u.name`
    );

    // Attach languages and affiliated colleges to each staff member
    const staff = await Promise.all(rows.map(async (s) => ({
      ...s,
      languages: await getStaffLanguages(s.id),
      affiliated_colleges: await getStaffColleges(s.id),
    })));

    res.json(staff);
  } catch (err) {
    next(err);
  }
};

// GET /api/faculty/:id
const getFacultyById = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT s.*, u.name, u.email AS user_email, c.name AS college_name
       FROM staff s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN colleges c ON c.id = s.college_id
       WHERE s.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Faculty member not found' });

    const staff = rows[0];
    staff.languages = await getStaffLanguages(staff.id);
    staff.affiliated_colleges = await getStaffColleges(staff.id);

    res.json(staff);
  } catch (err) {
    next(err);
  }
};

// GET /api/faculty/college/:id
const getFacultyByCollege = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT s.*, u.name, u.email AS user_email
       FROM staff s
       JOIN users u ON u.id = s.user_id
       WHERE s.college_id = ?
       ORDER BY u.name`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// POST /api/faculty
const createFaculty = async (req, res, next) => {
  try {
    const { user_id, college_id, title, specialization, bio, photo_url, email,
            cv_url, portfolio_url, office_hours, position, languages, college_ids } = req.body;
    if (!user_id) return res.status(400).json({ message: 'user_id is required' });

    const [result] = await pool.execute(
      `INSERT INTO staff (user_id, college_id, title, specialization, bio, photo_url, email,
                          cv_url, portfolio_url, office_hours, position)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user_id, college_id || null, title, specialization, bio, photo_url, email,
       cv_url, portfolio_url, office_hours, position]
    );

    const [rows] = await pool.execute('SELECT * FROM staff WHERE id = ?', [result.insertId]);
    const staff = rows[0];

    // Sync related tables
    if (languages) await syncStaffLanguages(staff.id, languages);
    if (college_ids) await syncStaffColleges(staff.id, college_ids);

    staff.languages = await getStaffLanguages(staff.id);
    staff.affiliated_colleges = await getStaffColleges(staff.id);

    res.status(201).json(staff);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Staff record already exists for this user' });
    next(err);
  }
};

// PUT /api/faculty/:id
const updateFaculty = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id, user_id FROM staff WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Faculty member not found' });

    // Attach user_id for ownership check in routes
    req.staffOwnerUserId = existingRows[0].user_id;

    const { college_id, title, specialization, bio, photo_url, email,
            cv_url, portfolio_url, office_hours, position, languages, college_ids } = req.body;
    await pool.execute(
      `UPDATE staff
       SET college_id=?, title=?, specialization=?, bio=?, photo_url=?, email=?,
           cv_url=?, portfolio_url=?, office_hours=?, position=?
       WHERE id=?`,
      [college_id || null, title, specialization, bio, photo_url, email,
       cv_url, portfolio_url, office_hours, position, req.params.id]
    );

    const [rows] = await pool.execute('SELECT * FROM staff WHERE id = ?', [req.params.id]);
    const staff = rows[0];

    // Sync related tables
    if (languages) await syncStaffLanguages(staff.id, languages);
    if (college_ids) await syncStaffColleges(staff.id, college_ids);

    staff.languages = await getStaffLanguages(staff.id);
    staff.affiliated_colleges = await getStaffColleges(staff.id);

    res.json(staff);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/faculty/:id
const deleteFaculty = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id FROM staff WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Faculty member not found' });

    await pool.execute('DELETE FROM staff WHERE id = ?', [req.params.id]);
    res.json({ message: 'Faculty member deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllFaculty, getFacultyById, getFacultyByCollege, createFaculty, updateFaculty, deleteFaculty };
