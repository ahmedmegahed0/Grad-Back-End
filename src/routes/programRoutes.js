const express = require('express');
const router = express.Router();
const {
  getAllPrograms,
  getProgramById,
  createProgram,
  updateProgram,
  deleteProgram,
} = require('../controllers/programController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Programs
 *   description: Programs management routes
 */

/**
 * @swagger
 * /api/programs:
 *   get:
 *     summary: Get all programs
 *     tags: [Programs]
 *     responses:
 *       200:
 *         description: List of programs
 */
router.get('/', getAllPrograms);

/**
 * @swagger
 * /api/programs/{id}:
 *   get:
 *     summary: Get single program
 *     tags: [Programs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Program details
 *       404:
 *         description: Program not found
 */
router.get('/:id', getProgramById);

/**
 * @swagger
 * /api/programs:
 *   post:
 *     summary: Create program
 *     tags: [Programs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [college_id, name]
 *             properties:
 *               college_id:
 *                 type: integer
 *               department_id:
 *                 type: integer
 *               name:
 *                 type: string
 *               name_ar:
 *                 type: string
 *               duration_years:
 *                 type: integer
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Program created
 */
router.post('/', protect, authorize('college_admin', 'super_admin'), createProgram);

/**
 * @swagger
 * /api/programs/{id}:
 *   put:
 *     summary: Update program
 *     tags: [Programs]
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
 *               college_id:
 *                 type: integer
 *               department_id:
 *                 type: integer
 *               name:
 *                 type: string
 *               name_ar:
 *                 type: string
 *               duration_years:
 *                 type: integer
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Program updated
 */
router.put('/:id', protect, authorize('college_admin', 'super_admin'), updateProgram);

/**
 * @swagger
 * /api/programs/{id}:
 *   delete:
 *     summary: Delete program
 *     tags: [Programs]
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
 *         description: Program deleted
 */
router.delete('/:id', protect, authorize('college_admin', 'super_admin'), deleteProgram);

module.exports = router;
