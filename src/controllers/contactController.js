const pool = require('../config/db');

// POST /api/contact
const submitContact = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'name, email, and message are required' });
    }

    await pool.execute(
      `INSERT INTO contact_messages (name, email, subject, message)
       VALUES (?, ?, ?, ?)`,
      [name, email, subject || null, message]
    );

    res.status(200).json({ message: 'Your message has been received. We will contact you shortly.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { submitContact };
