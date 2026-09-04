import express from 'express';
import * as ctrl from '../controllers/share_tokens.controller.js';
import { requireAuth, optionalAuth } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/', optionalAuth, ctrl.createRequest);           // client connecté ou non
router.get('/', requireAuth, ctrl.listRequests);              // admin uniquement

export default router;
