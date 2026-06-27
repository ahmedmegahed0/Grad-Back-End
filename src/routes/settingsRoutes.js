const express = require('express');
const router = express.Router();
const { getAllSettings, updateSetting, updateAllSettings } = require('../controllers/settingsController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Settings
 *   description: System settings management
 */

/**
 * @swagger
 * /api/settings:
 *   get:
 *     summary: Get all settings as a flat key/value map (public)
 *     tags: [Settings]
 *     responses:
 *       200:
 *         description: Settings map
 */
router.get('/', getAllSettings);

/**
 * @swagger
 * /api/settings:
 *   put:
 *     summary: Bulk update all settings (SUPER_ADMIN only)
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             example:
 *               site_name: "Sadat City University"
 *               contact_email: "info@scuegypt.edu.eg"
 *               contact_phone: "+20 48 2605459"
 *               social_facebook: "https://facebook.com/..."
 *     responses:
 *       200:
 *         description: Updated settings map
 */
router.put('/', protect, authorize('super_admin'), updateAllSettings);

/**
 * @swagger
 * /api/settings/{key}:
 *   put:
 *     summary: Update a specific setting by key (SUPER_ADMIN only)
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [value]
 *             properties:
 *               value:
 *                 type: string
 *     responses:
 *       200:
 *         description: Setting updated
 */
router.put('/:key', protect, authorize('super_admin'), updateSetting);

module.exports = router;
