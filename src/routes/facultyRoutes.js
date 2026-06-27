const express = require('express');
const router = express.Router();
const {
  getAllFaculty,
  getFacultyById,
  getFacultyByCollege,
  createFaculty,
  updateFaculty,
  deleteFaculty,
} = require('../controllers/facultyController');
const { protect, authorize } = require('../middleware/authMiddleware');

// IMPORTANT: static segment /college/:id must come before /:id
router.get('/college/:id', getFacultyByCollege);

/**
 * @swagger
 * tags:
 *   name: Faculty
 *   description: Faculty staff management
 */

/**
 * @swagger
 * /api/faculty:
 *   get:
 *     summary: Get all faculty staff
 *     tags: [Faculty]
 *     responses:
 *       200:
 *         description: List of faculty
 */
router.get('/', getAllFaculty);

/**
 * @swagger
 * /api/faculty/{id}:
 *   get:
 *     summary: Get specific faculty member
 *     tags: [Faculty]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Faculty details
 */
router.get('/:id', getFacultyById);

/**
 * @swagger
 * /api/faculty:
 *   post:
 *     summary: Add faculty member
 *     tags: [Faculty]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [user_id, college_id]
 *             properties:
 *               user_id:
 *                 type: integer
 *               college_id:
 *                 type: integer
 *               title:
 *                 type: string
 *               specialization:
 *                 type: string
 *               bio:
 *                 type: string
 *               photo_url:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       201:
 *         description: Faculty member created
 */
router.post('/', protect, authorize('college_admin', 'super_admin'), createFaculty);

/**
 * @swagger
 * /api/faculty/{id}:
 *   put:
 *     summary: Update faculty member
 *     tags: [Faculty]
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
 *               user_id:
 *                 type: integer
 *               college_id:
 *                 type: integer
 *               title:
 *                 type: string
 *               specialization:
 *                 type: string
 *               bio:
 *                 type: string
 *               photo_url:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Faculty member updated
 */
router.put('/:id', protect, authorize('doctor', 'college_admin', 'super_admin'), updateFaculty);

/**
 * @swagger
 * /api/faculty/{id}:
 *   delete:
 *     summary: Delete faculty member
 *     tags: [Faculty]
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
 *         description: Faculty deleted
 */
router.delete('/:id', protect, authorize('college_admin', 'super_admin'), deleteFaculty);

module.exports = router;
