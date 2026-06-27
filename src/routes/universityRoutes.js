const express = require('express');
const router = express.Router();
const {
  getAllUniversities,
  getUniversityByIdOrCategory,
  createUniversity,
  updateUniversity,
  deleteUniversity,
} = require('../controllers/universityController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Universities
 *   description: Associated universities management
 */

/**
 * @swagger
 * /api/universities:
 *   get:
 *     summary: Get all universities
 *     tags: [Universities]
 *     responses:
 *       200:
 *         description: List of universities
 */
router.get('/', getAllUniversities);

/**
 * @swagger
 * /api/universities/{id}:
 *   get:
 *     summary: Get university by ID
 *     tags: [Universities]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: University details
 */
router.get('/:id', getUniversityByIdOrCategory);   // numeric → by id, string → by category

/**
 * @swagger
 * /api/universities:
 *   post:
 *     summary: Create new university
 *     tags: [Universities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *               category:
 *                 type: string
 *               country:
 *                 type: string
 *               description:
 *                 type: string
 *               logo_url:
 *                 type: string
 *               website:
 *                 type: string
 *     responses:
 *       201:
 *         description: University created
 */
router.post('/', protect, authorize('super_admin'), createUniversity);

/**
 * @swagger
 * /api/universities/{id}:
 *   put:
 *     summary: Update university
 *     tags: [Universities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               category:
 *                 type: string
 *               country:
 *                 type: string
 *               description:
 *                 type: string
 *               logo_url:
 *                 type: string
 *               website:
 *                 type: string
 *     responses:
 *       200:
 *         description: University updated
 */
router.put('/:id', protect, authorize('super_admin'), updateUniversity);

/**
 * @swagger
 * /api/universities/{id}:
 *   delete:
 *     summary: Delete university
 *     tags: [Universities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: University deleted
 */
router.delete('/:id', protect, authorize('super_admin'), deleteUniversity);

module.exports = router;
