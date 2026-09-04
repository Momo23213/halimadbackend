import express from 'express';
import * as ctrl from '../controllers/share_tokens.controller.js';
import { requireAuth, optionalAuth } from '../middleware/auth.middleware.js';

const router = express.Router();

// Routes tokens de partage
router.get('/resolve/:token', ctrl.resolveToken);             // public
router.use(requireAuth);
router.get('/', ctrl.listTokens);
router.post('/', ctrl.createToken);
router.delete('/:id', ctrl.deleteToken);

export default router;
