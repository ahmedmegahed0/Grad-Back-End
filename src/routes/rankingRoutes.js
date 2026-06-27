const express = require('express');
const router = express.Router();
const {
  getAllRankings,
  getRankingBySlug,
  createRanking,
  updateRanking,
  deleteRanking,
} = require('../controllers/rankingController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Rankings
 *   description: University rankings management
 */

/**
 * @swagger
 * /api/rankings:
 *   get:
 *     summary: Get all rankings
 *     tags: [Rankings]
 *     responses:
 *       200:
 *         description: List of rankings
 */
router.get('/', getAllRankings);

/**
 * @swagger
 * /api/rankings/{slug}:
 *   get:
 *     summary: Get ranking by slug
 *     tags: [Rankings]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Ranking details
 */
router.get('/:slug', getRankingBySlug);

/**
 * @swagger
 * /api/rankings:
 *   post:
 *     summary: Create new ranking
 *     tags: [Rankings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, slug]
 *             properties:
 *               title:
 *                 type: string
 *               slug:
 *                 type: string
 *               description:
 *                 type: string
 *               year:
 *                 type: integer
 *               university_id:
 *                 type: integer
 *               rank_value:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Ranking created
 */
router.post('/', protect, authorize('super_admin'), createRanking);

/**
 * @swagger
 * /api/rankings/{id}:
 *   put:
 *     summary: Update ranking
 *     tags: [Rankings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               slug:
 *                 type: string
 *               description:
 *                 type: string
 *               year:
 *                 type: integer
 *               university_id:
 *                 type: integer
 *               rank_value:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Ranking updated
 */
router.put('/:id', protect, authorize('super_admin'), updateRanking);

/**
 * @swagger
 * /api/rankings/{id}:
 *   delete:
 *     summary: Delete ranking
 *     tags: [Rankings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Ranking deleted
 */
router.delete('/:id', protect, authorize('super_admin'), deleteRanking);

module.exports = router;
