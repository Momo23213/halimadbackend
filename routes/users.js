import express from 'express';
import * as usersController from '../controllers/users.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(requireAuth);
router.get('/', requireRole('admin'), usersController.listUsers);
router.post('/', requireRole('admin'), usersController.createUser);
router.patch('/:id', requireRole('admin'), usersController.updateUser);

export default router;
