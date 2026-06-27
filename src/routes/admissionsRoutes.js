const express = require('express');
const router = express.Router();
const { getAllAdmissions, updateAdmissions } = require('../controllers/admissionsController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Admissions
 *   description: Admissions information management
 */

/**
 * @swagger
 * /api/admissions:
 *   get:
 *     summary: Get admissions info
 *     tags: [Admissions]
 *     responses:
 *       200:
 *         description: Admissions info retrieved
 */
router.get('/', getAllAdmissions);

/**
 * @swagger
 * /api/admissions/{id}:
 *   put:
 *     summary: Update admissions info
 *     tags: [Admissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               requirements:
 *                 type: string
 *               deadline:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Admissions info updated
 */
router.put('/:id', protect, authorize('super_admin'), updateAdmissions);

module.exports = router;
