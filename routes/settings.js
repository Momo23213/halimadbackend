import express from 'express';
import * as settingsController from '../controllers/settings.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';

const router = express.Router();
router.get('/', settingsController.getSettings);
router.put('/', requireAuth, requireRole('admin'), settingsController.updateSettings);

export default router;
