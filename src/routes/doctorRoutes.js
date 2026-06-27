const express = require('express');
const router = express.Router();
const {
  getDoctorProfile,
  updateDoctorProfile,
  getDoctorDashboard,
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Doctors
 *   description: Doctor profile and dashboard management
 */

/**
 * @swagger
 * /api/doctors/profile:
 *   get:
 *     summary: Get doctor profile
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Doctor profile retrieved
 */
router.get('/profile', protect, authorize('doctor'), getDoctorProfile);

/**
 * @swagger
 * /api/doctors/profile:
 *   put:
 *     summary: Update doctor profile
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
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
 *         description: Doctor profile updated
 */
router.put('/profile', protect, authorize('doctor'), updateDoctorProfile);

/**
 * @swagger
 * /api/doctors/dashboard:
 *   get:
 *     summary: Get doctor dashboard data
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved
 */
router.get('/dashboard', protect, authorize('doctor'), getDoctorDashboard);

module.exports = router;
