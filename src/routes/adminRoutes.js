const express = require('express');
const router = express.Router();
const { getAllAdmins, createAdmin, updateAdmin, deleteAdmin } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Admins
 *   description: Admin management routes
 */

/**
 * @swagger
 * /api/admins:
 *   get:
 *     summary: Get all admins
 *     tags: [Admins]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of admins
 */
router.get('/', protect, authorize('super_admin'), getAllAdmins);

/**
 * @swagger
 * /api/admins:
 *   post:
 *     summary: Create new admin
 *     tags: [Admins]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, role]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [super_admin, college_admin]
 *               college_id:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Admin created
 */
router.post('/', protect, authorize('super_admin'), createAdmin);

/**
 * @swagger
 * /api/admins/{id}:
 *   put:
 *     summary: Update admin
 *     tags: [Admins]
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
 *               email:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [super_admin, college_admin]
 *               college_id:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Admin updated
 */
router.put('/:id', protect, authorize('super_admin'), updateAdmin);

/**
 * @swagger
 * /api/admins/{id}:
 *   delete:
 *     summary: Delete admin
 *     tags: [Admins]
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
 *         description: Admin deleted
 */
router.delete('/:id', protect, authorize('super_admin'), deleteAdmin);

module.exports = router;
