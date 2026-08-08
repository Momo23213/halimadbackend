import express from 'express';
import * as authController from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = express.Router();
router.post('/signup', authController.signUp);
router.post('/login', authController.signIn);
router.get('/me', requireAuth, authController.me);

export default router;
