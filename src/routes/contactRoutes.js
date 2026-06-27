const express = require('express');
const router = express.Router();
const { submitContact } = require('../controllers/contactController');

/**
 * @swagger
 * tags:
 *   name: Contact
 *   description: Public contact form
 */

/**
 * @swagger
 * /api/contact:
 *   post:
 *     summary: Submit contact form
 *     tags: [Contact]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, message]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               subject:
 *                 type: string
 *               message:
 *                 type: string
 *     responses:
 *       200:
 *         description: Message received
 */
router.post('/', submitContact);

module.exports = router;
