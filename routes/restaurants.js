import express from 'express';
import * as restaurantsController from '../controllers/restaurants.controller.js';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth.middleware.js';

const router = express.Router();
router.get('/', optionalAuth, restaurantsController.listRestaurants);
router.get('/:id', restaurantsController.getRestaurant);
router.post('/', requireAuth, requireRole('restaurant'), restaurantsController.createRestaurant);
router.put('/:id', requireAuth, restaurantsController.updateRestaurant);
router.delete('/:id', requireAuth, restaurantsController.deleteRestaurant);

export default router;
