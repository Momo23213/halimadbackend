import {
  createOrder as createOrderService,
  listOrders as listOrdersService,
  updateOrder as updateOrderService,
  archiveDeliveredOrders,
} from '../services/orders.service.js';

export async function listOrders(req, res) {
  const orders = await listOrdersService(req.user);
  res.json(orders);
}

export async function createOrder(req, res) {
  const created = await createOrderService(req.body, req.user);
  res.json(created);
}

export async function updateOrder(req, res) {
  const updated = await updateOrderService(req.params.id, req.body, req.user);
  if (!updated) {
    return res.status(404).json({ message: 'Commande introuvable ou accès refusé' });
  }
  res.json(updated);
}

export async function archiveOrders(req, res) {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Accès refusé' });
  const count = await archiveDeliveredOrders();
  res.json({ success: true, archivedCount: count });
}
