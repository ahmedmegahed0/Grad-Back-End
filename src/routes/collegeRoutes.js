const express = require('express');
const router = express.Router();
const {
  getAllColleges,
  getCollegeById,
  getCollegeDepartments,
  getCollegePrograms,
  getCollegeStaff,
  getCollegeDean,
  updateCollegeDean,
  createCollege,
  updateCollege,
  deleteCollege,
} = require('../controllers/collegeController');
const { protect, authorize, restrictToOwnCollege } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Colleges
 *   description: College management routes
 */

/**
 * @swagger
 * /api/colleges:
 *   get:
 *     summary: Get all colleges
 *     tags: [Colleges]
 *     responses:
 *       200:
 *         description: List of colleges
 */
router.get('/', getAllColleges);

/**
 * @swagger
 * /api/colleges/{id}:
 *   get:
 *     summary: Get single college by ID
 *     tags: [Colleges]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: College details
 *       404:
 *         description: College not found
 */
router.get('/:id', getCollegeById);
/**
 * @swagger
 * /api/colleges/{id}/departments:
 *   get:
 *     summary: Get departments of a college
 *     tags: [Colleges]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of departments
 */
router.get('/:id/departments', getCollegeDepartments);

/**
 * @swagger
 * /api/colleges/{id}/programs:
 *   get:
 *     summary: Get programs of a college
 *     tags: [Colleges]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of programs
 */
router.get('/:id/programs', getCollegePrograms);

/**
 * @swagger
 * /api/colleges/{id}/staff:
 *   get:
 *     summary: Get staff of a college
 *     tags: [Colleges]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of staff
 */
router.get('/:id/staff', getCollegeStaff);

/**
 * @swagger
 * /api/colleges/{id}/dean:
 *   get:
 *     summary: Get dean info of a college (from dean_sections)
 *     tags: [Colleges]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Dean info
 */
router.get('/:id/dean', getCollegeDean);

/**
 * @swagger
 * /api/colleges/{id}/dean:
 *   put:
 *     summary: Update dean section of a college
 *     tags: [Colleges]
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
 *             required: [dean_name]
 *             properties:
 *               dean_name:
 *                 type: string
 *               dean_name_ar:
 *                 type: string
 *               message:
 *                 type: string
 *               message_ar:
 *                 type: string
 *               photo_url:
 *                 type: string
 *     responses:
 *       200:
 *         description: Dean section updated
 *       404:
 *         description: College not found
 */
router.put('/:id/dean', protect, authorize('college_admin', 'super_admin'), restrictToOwnCollege((req) => parseInt(req.params.id)), updateCollegeDean);

// super_admin only
/**
 * @swagger
 * /api/colleges:
 *   post:
 *     summary: Create a new college
 *     tags: [Colleges]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, slug]
 *             properties:
 *               name:
 *                 type: string
 *               name_ar:
 *                 type: string
 *               slug:
 *                 type: string
 *               icon:
 *                 type: string
 *               description:
 *                 type: string
 *               dean_id:
 *                 type: integer
 *     responses:
 *       201:
 *         description: College created
 */
router.post('/', protect, authorize('super_admin'), createCollege);

/**
 * @swagger
 * /api/colleges/{id}:
 *   put:
 *     summary: Update college (super_admin or own college_admin)
 *     tags: [Colleges]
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
 *               name_ar:
 *                 type: string
 *               slug:
 *                 type: string
 *               icon:
 *                 type: string
 *               description:
 *                 type: string
 *               dean_id:
 *                 type: integer
 *     responses:
 *       200:
 *         description: College updated
 */
router.put('/:id', protect, authorize('college_admin', 'super_admin'), restrictToOwnCollege((req) => parseInt(req.params.id)), updateCollege);

/**
 * @swagger
 * /api/colleges/{id}:
 *   delete:
 *     summary: Delete college
 *     tags: [Colleges]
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
 *         description: College deleted
 */
router.delete('/:id', protect, authorize('super_admin'), deleteCollege);

module.exports = router;
