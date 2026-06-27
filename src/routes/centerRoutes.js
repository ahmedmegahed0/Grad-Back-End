const express = require('express');
const router = express.Router();
const {
  getAllCenters,
  getCenterById,
  createCenter,
  updateCenter,
  deleteCenter,
  toggleCenterStatus,
} = require('../controllers/centerController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Centers
 *   description: Research & Training Centers management
 */

/**
 * @swagger
 * /api/centers:
 *   get:
 *     summary: Get all centers (public)
 *     tags: [Centers]
 *     responses:
 *       200:
 *         description: List of centers
 */
router.get('/', getAllCenters);

/**
 * @swagger
 * /api/centers/{id}:
 *   get:
 *     summary: Get single center
 *     tags: [Centers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Center details
 *       404:
 *         description: Center not found
 */
router.get('/:id', getCenterById);

/**
 * @swagger
 * /api/centers:
 *   post:
 *     summary: Create center
 *     tags: [Centers]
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
 *               name_ar:
 *                 type: string
 *               description:
 *                 type: string
 *               image_url:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [active, inactive]
 *     responses:
 *       201:
 *         description: Center created
 */
router.post('/', protect, authorize('super_admin'), createCenter);

/**
 * @swagger
 * /api/centers/{id}:
 *   put:
 *     summary: Update center
 *     tags: [Centers]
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
 *         description: Center updated
 */
router.put('/:id', protect, authorize('super_admin'), updateCenter);

/**
 * @swagger
 * /api/centers/{id}:
 *   delete:
 *     summary: Delete center
 *     tags: [Centers]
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
 *         description: Center deleted
 */
router.delete('/:id', protect, authorize('super_admin'), deleteCenter);

/**
 * @swagger
 * /api/centers/{id}/status:
 *   patch:
 *     summary: Toggle center status (active/inactive)
 *     tags: [Centers]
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
 *         description: Status toggled
 */
router.patch('/:id/status', protect, authorize('super_admin'), toggleCenterStatus);

module.exports = router;
