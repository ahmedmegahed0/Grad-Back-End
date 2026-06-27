const express = require('express');
const router = express.Router();
const { getAllSections, getSection, updateSection } = require('../controllers/homeController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Home
 *   description: Home page content management
 */

/**
 * @swagger
 * /api/home:
 *   get:
 *     summary: Get all home content sections
 *     tags: [Home]
 *     responses:
 *       200:
 *         description: Home sections retrieved
 */
router.get('/', getAllSections);

/**
 * @swagger
 * /api/home/{section}:
 *   get:
 *     summary: Get a specific home section
 *     tags: [Home]
 *     parameters:
 *       - in: path
 *         name: section
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Section retrieved
 */
router.get('/:section', getSection);

/**
 * @swagger
 * /api/home/{section}:
 *   put:
 *     summary: Update a specific home section
 *     tags: [Home]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: section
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
 *               content_json:
 *                 type: object
 *     responses:
 *       200:
 *         description: Section updated
 */
router.put('/:section', protect, authorize('super_admin'), updateSection);

module.exports = router;
