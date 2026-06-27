const pool = require('../config/db');

// GET /api/students/profile  (own profile)
const getStudentProfile = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT sp.*, u.name, u.email, c.name AS college_name
       FROM student_profiles sp
       JOIN users u ON u.id = sp.user_id
       LEFT JOIN colleges c ON c.id = sp.college_id
       WHERE sp.user_id = ?`,
      [req.user.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Student profile not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// GET /api/students/:id  (any student by profile id — public for admins, ownership-checked)
const getStudentById = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT sp.*, u.name, u.email, c.name AS college_name
       FROM student_profiles sp
       JOIN users u ON u.id = sp.user_id
       LEFT JOIN colleges c ON c.id = sp.college_id
       WHERE sp.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Student profile not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/students/profile  (own profile — legacy)
const updateStudentProfile = async (req, res, next) => {
  try {
    const { year_level, phone, address, photo_url, major, enrollment_year, completed_credits } = req.body;

    await pool.execute(
      `INSERT INTO student_profiles (user_id, year_level, phone, address, photo_url, major, enrollment_year, completed_credits, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE year_level=VALUES(year_level), phone=VALUES(phone), address=VALUES(address), photo_url=VALUES(photo_url), major=VALUES(major), enrollment_year=VALUES(enrollment_year), completed_credits=VALUES(completed_credits), updated_at=NOW()`,
      [req.user.id, year_level, phone, address, photo_url, major, enrollment_year, completed_credits]
    );
    const [rows] = await pool.execute('SELECT * FROM student_profiles WHERE user_id = ?', [req.user.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/students/:id  (by profile id — ownership validated in route)
const updateStudentById = async (req, res, next) => {
  try {
    const [existingRows] = await pool.execute('SELECT id, user_id FROM student_profiles WHERE id = ?', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ message: 'Student profile not found' });

    // Ownership check: only owner, college_admin, or super_admin
    const profile = existingRows[0];
    if (!['super_admin', 'college_admin'].includes(req.user.role) && req.user.id !== profile.user_id) {
      return res.status(403).json({ message: 'Forbidden: not your resource' });
    }

    const { year_level, phone, address, photo_url, major, enrollment_year, completed_credits } = req.body;
    await pool.execute(
      `UPDATE student_profiles
       SET year_level = COALESCE(?, year_level),
           phone = COALESCE(?, phone),
           address = COALESCE(?, address),
           photo_url = COALESCE(?, photo_url),
           major = COALESCE(?, major),
           enrollment_year = COALESCE(?, enrollment_year),
           completed_credits = COALESCE(?, completed_credits),
           updated_at = NOW()
       WHERE id = ?`,
      [year_level, phone, address, photo_url, major, enrollment_year, completed_credits, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM student_profiles WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// GET /api/students/dashboard
const getStudentDashboard = async (req, res, next) => {
  try {
    const [userRows] = await pool.execute(
      'SELECT id, name, email, role, college_id, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    const [profileRows] = await pool.execute(
      'SELECT * FROM student_profiles WHERE user_id = ?',
      [req.user.id]
    );
    res.json({
      user: userRows[0],
      profile: profileRows[0] || null,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStudentProfile, getStudentById, updateStudentProfile, updateStudentById, getStudentDashboard };
