const express = require('express');
const router = express.Router();
const {
  getAllNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
} = require('../controllers/newsController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: News
 *   description: University news management
 */

/**
 * @swagger
 * /api/news:
 *   get:
 *     summary: Get all news articles
 *     tags: [News]
 *     responses:
 *       200:
 *         description: List of news articles
 */
router.get('/', getAllNews);

/**
 * @swagger
 * /api/news/{id}:
 *   get:
 *     summary: Get single news article
 *     tags: [News]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: News article details
 *       404:
 *         description: News not found
 */
router.get('/:id', getNewsById);

/**
 * @swagger
 * /api/news:
 *   post:
 *     summary: Create news article
 *     tags: [News]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, content]
 *             properties:
 *               title:
 *                 type: string
 *               title_ar:
 *                 type: string
 *               content:
 *                 type: string
 *               content_ar:
 *                 type: string
 *               image_url:
 *                 type: string
 *     responses:
 *       201:
 *         description: News created
 */
router.post('/', protect, authorize('super_admin'), createNews);

/**
 * @swagger
 * /api/news/{id}:
 *   put:
 *     summary: Update news article
 *     tags: [News]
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
 *               title:
 *                 type: string
 *               title_ar:
 *                 type: string
 *               content:
 *                 type: string
 *               content_ar:
 *                 type: string
 *               image_url:
 *                 type: string
 *     responses:
 *       200:
 *         description: News updated
 */
router.put('/:id', protect, authorize('super_admin'), updateNews);

/**
 * @swagger
 * /api/news/{id}:
 *   delete:
 *     summary: Delete news article
 *     tags: [News]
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
 *         description: News deleted
 */
router.delete('/:id', protect, authorize('super_admin'), deleteNews);

module.exports = router;
