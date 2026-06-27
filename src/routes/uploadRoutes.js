const express = require('express');
const router = express.Router();
const { uploadFile } = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

/**
 * @swagger
 * tags:
 *   name: Upload
 *   description: Centralized file upload endpoint
 */

/**
 * @swagger
 * /api/upload:
 *   post:
 *     summary: Upload a file (image or PDF)
 *     tags: [Upload]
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
 *     responses:
 *       200:
 *         description: File uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                 fileType:
 *                   type: string
 *                 originalName:
 *                   type: string
 *       400:
 *         description: No file provided
 */
router.post('/', protect, upload.single('file'), uploadFile);

module.exports = router;
