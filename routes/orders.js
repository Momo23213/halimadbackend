import express from 'express';
import * as ordersController from '../controllers/orders.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(requireAuth);
router.get('/', ordersController.listOrders);
router.post('/', ordersController.createOrder);
router.patch('/:id', ordersController.updateOrder);
router.post('/archive', ordersController.archiveOrders);

export default router;
