const express = require('express');
const router = express.Router();
const {
  getStudentProfile,
  getStudentById,
  updateStudentProfile,
  updateStudentById,
  getStudentDashboard,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Students
 *   description: Student profile and dashboard management
 */

/**
 * @swagger
 * /api/students/profile:
 *   get:
 *     summary: Get own student profile
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student profile retrieved
 */
router.get('/profile', protect, authorize('student'), getStudentProfile);

/**
 * @swagger
 * /api/students/profile:
 *   put:
 *     summary: Update own student profile
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               year_level:
 *                 type: integer
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *               photo_url:
 *                 type: string
 *               major:
 *                 type: string
 *               enrollment_year:
 *                 type: integer
 *               completed_credits:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Student profile updated
 */
router.put('/profile', protect, authorize('student'), updateStudentProfile);

/**
 * @swagger
 * /api/students/dashboard:
 *   get:
 *     summary: Get student dashboard data
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved
 */
router.get('/dashboard', protect, authorize('student'), getStudentDashboard);

/**
 * @swagger
 * /api/students/{id}:
 *   get:
 *     summary: Get student profile by ID
 *     tags: [Students]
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
 *         description: Student profile retrieved
 *       404:
 *         description: Student profile not found
 */
router.get('/:id', protect, authorize('student', 'college_admin', 'super_admin'), getStudentById);

/**
 * @swagger
 * /api/students/{id}:
 *   put:
 *     summary: Update student profile by ID (owner or admin)
 *     tags: [Students]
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
 *               major:
 *                 type: string
 *               enrollment_year:
 *                 type: integer
 *               completed_credits:
 *                 type: integer
 *               year_level:
 *                 type: integer
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *               photo_url:
 *                 type: string
 *     responses:
 *       200:
 *         description: Student profile updated
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Student profile not found
 */
router.put('/:id', protect, authorize('student', 'college_admin', 'super_admin'), updateStudentById);

module.exports = router;
