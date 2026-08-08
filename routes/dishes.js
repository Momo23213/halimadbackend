import express from 'express';
import * as dishesController from '../controllers/dishes.controller.js';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth.middleware.js';

const router = express.Router();
router.get('/', optionalAuth, dishesController.listDishes);
router.post('/', requireAuth, requireRole('restaurant'), dishesController.createDish);
router.put('/:id', requireAuth, dishesController.updateDish);
router.delete('/:id', requireAuth, dishesController.deleteDish);

export default router;
