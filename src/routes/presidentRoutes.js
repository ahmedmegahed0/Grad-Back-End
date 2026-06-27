const express = require('express');
const router = express.Router();
const { getPresident, updatePresident } = require('../controllers/presidentController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: President
 *   description: President info management
 */

/**
 * @swagger
 * /api/president:
 *   get:
 *     summary: Get president info
 *     tags: [President]
 *     responses:
 *       200:
 *         description: President info
 */
router.get('/', getPresident);

/**
 * @swagger
 * /api/president:
 *   put:
 *     summary: Update president info
 *     tags: [President]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               name_ar:
 *                 type: string
 *               title:
 *                 type: string
 *               bio:
 *                 type: string
 *               bio_ar:
 *                 type: string
 *               photo_url:
 *                 type: string
 *     responses:
 *       200:
 *         description: Info updated
 */
router.put('/', protect, authorize('super_admin'), updatePresident);

module.exports = router;
