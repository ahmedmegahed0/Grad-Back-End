const express = require('express');
const router = express.Router();
const { getAllMedia, uploadMedia, updateMedia, deleteMedia } = require('../controllers/mediaController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

/**
 * @swagger
 * tags:
 *   name: Media
 *   description: Media uploads and management
 */

/**
 * @swagger
 * /api/media:
 *   get:
 *     summary: Get all media files
 *     tags: [Media]
 *     responses:
 *       200:
 *         description: List of media files
 */
router.get('/', getAllMedia);

/**
 * @swagger
 * /api/media:
 *   post:
 *     summary: Upload a new media file
 *     tags: [Media]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               caption:
 *                 type: string
 *     responses:
 *       201:
 *         description: File uploaded
 */
router.post('/', protect, authorize('super_admin'), upload.single('file'), uploadMedia);

/**
 * @swagger
 * /api/media/{id}:
 *   put:
 *     summary: Update media metadata (caption, type)
 *     tags: [Media]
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
 *               caption:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [image, video]
 *     responses:
 *       200:
 *         description: Media updated
 *       404:
 *         description: Media not found
 */
router.put('/:id', protect, authorize('super_admin'), updateMedia);

/**
 * @swagger
 * /api/media/{id}:
 *   delete:
 *     summary: Delete a media file
 *     tags: [Media]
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
 *         description: File deleted
 */
router.delete('/:id', protect, authorize('super_admin'), deleteMedia);

module.exports = router;
