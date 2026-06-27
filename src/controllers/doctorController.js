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

// GET /api/doctors/profile
const getDoctorProfile = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT s.*, u.name, u.email AS user_email, c.name AS college_name
       FROM staff s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN colleges c ON c.id = s.college_id
       WHERE s.user_id = ?`,
      [req.user.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Doctor profile not found' });

    const staff = rows[0];
    staff.languages = await getStaffLanguages(staff.id);
    staff.affiliated_colleges = await getStaffColleges(staff.id);

    res.json(staff);
  } catch (err) {
    next(err);
  }
};

// PUT /api/doctors/profile
const updateDoctorProfile = async (req, res, next) => {
  try {
    const { title, specialization, bio, photo_url, email,
            cv_url, portfolio_url, office_hours, position, languages, college_ids } = req.body;

    const [existingRows] = await pool.execute('SELECT id FROM staff WHERE user_id = ?', [req.user.id]);

    let staffId;
    if (existingRows[0]) {
      await pool.execute(
        `UPDATE staff
         SET title=?, specialization=?, bio=?, photo_url=?, email=?,
             cv_url=?, portfolio_url=?, office_hours=?, position=?
         WHERE user_id=?`,
        [title, specialization, bio, photo_url, email,
         cv_url, portfolio_url, office_hours, position, req.user.id]
      );
      staffId = existingRows[0].id;
    } else {
      const [insertResult] = await pool.execute(
        `INSERT INTO staff (user_id, title, specialization, bio, photo_url, email,
                            cv_url, portfolio_url, office_hours, position)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.id, title, specialization, bio, photo_url, email,
         cv_url, portfolio_url, office_hours, position]
      );
      staffId = insertResult.insertId;
    }

    const [rows] = await pool.execute('SELECT * FROM staff WHERE id = ?', [staffId]);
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

// GET /api/doctors/dashboard
const getDoctorDashboard = async (req, res, next) => {
  try {
    const [userRows] = await pool.execute(
      'SELECT id, name, email, role, college_id, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    const [staffRows] = await pool.execute(
      'SELECT * FROM staff WHERE user_id = ?',
      [req.user.id]
    );
    res.json({
      user: userRows[0],
      profile: staffRows[0] || null,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDoctorProfile, updateDoctorProfile, getDoctorDashboard };

