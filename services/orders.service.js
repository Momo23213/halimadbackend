import crypto from 'crypto';
import { Order, Merchant, Item, User } from '../models/index.js';
import { findUserByRefCodeOrEmail } from './auth.service.js';

function mapOrder(dbOrder) {
  return {
    id: dbOrder.id,
    code: dbOrder.code,
    restaurantId: dbOrder.merchant_id,
    restaurantName: dbOrder.restaurant_name,
    dishId: dbOrder.item_id,
    dishName: dbOrder.item_name,
    dishImage: dbOrder.image_url,
    quantity: dbOrder.qty,
    unitPriceGNF: dbOrder.unit_price_gnf,
    unitPriceWholesaleGNF: dbOrder.unit_price_wholesale_gnf || 0,
    totalGNF: dbOrder.total_gnf,
    buyerId: dbOrder.buyer_id,
    buyerName: dbOrder.buyer_name,
    buyerPhone: dbOrder.buyer_phone,
    buyerEmail: dbOrder.buyer_email,
    address: dbOrder.address,
    city: dbOrder.city,
    payment: dbOrder.payment_method,
    ambassadorId: dbOrder.ambassador_id,
    ambassadorEmail: dbOrder.ambassador_email,
    driverId: dbOrder.driver_id,
    driverEmail: dbOrder.driver_email,
    status: dbOrder.status,
    archived: dbOrder.archived || false,
    feeLivreurGNF: dbOrder.fee_livreur_gnf,
    commissionHalimadPct: Number(dbOrder.commission_halimad_pct),
    commissionAmbassadeurPct: Number(dbOrder.commission_ambassadeur_pct),
    notes: dbOrder.notes,
    history: typeof dbOrder.history === 'string' ? JSON.parse(dbOrder.history) : dbOrder.history,
    createdAt: dbOrder.created_at,
  };
}

export async function listOrders(user) {
  let orders = [];

  if (user.role === 'admin') {
    orders = await Order.findAll({ order: [['created_at', 'DESC']] });
  } else if (user.role === 'restaurant') {
    // Find all merchants owned by the user
    const merchants = await Merchant.findAll({ where: { owner_id: user.id } });
    const merchantIds = merchants.map((m) => m.id);
    
    orders = await Order.findAll({
      where: { merchant_id: merchantIds },
      order: [['created_at', 'DESC']],
    });
  } else if (user.role === 'livreur') {
    // Note: Sequelize requires Op.or for this, but we can also use plain where
    const { Op } = await import('sequelize');
    orders = await Order.findAll({
      where: {
        [Op.or]: [
          { driver_id: user.id },
          { driver_id: null }
        ]
      },
      order: [['created_at', 'DESC']],
    });
  } else {
    orders = await Order.findAll({
      where: { buyer_id: user.id },
      order: [['created_at', 'DESC']],
    });
  }

  return orders.map(mapOrder);
}

export async function createOrder(body, user) {
  if (!body.restaurantId || !body.dishId || !body.quantity || !body.unitPriceGNF || !body.totalGNF || !body.buyerName || !body.buyerPhone || !body.address || !body.payment) {
    throw Object.assign(new Error('Données de commande incomplètes.'), { status: 400 });
  }

  const dish = await Item.findByPk(body.dishId);
  if (!dish) {
    throw Object.assign(new Error('Plat introuvable'), { status: 404 });
  }

  const merchant = await Merchant.findByPk(body.restaurantId);
  if (!merchant) {
    throw Object.assign(new Error('Restaurant introuvable'), { status: 404 });
  }

  const orderId = crypto.randomUUID();
  const code = body.code || `C${Date.now()}`;
  const ambassador = body.ambassadorEmail ? await findUserByRefCodeOrEmail(body.ambassadorEmail) : null;
  const driver = null;
  const history = [{ status: 'en_attente', at: Date.now() }];

  const createdOrder = await Order.create({
    id: orderId,
    code,
    merchant_id: body.restaurantId,
    item_id: body.dishId,
    buyer_id: user.id,
    buyer_email: user.email,
    buyer_name: body.buyerName,
    buyer_phone: body.buyerPhone,
    address: body.address,
    city: body.city || 'Labé',
    notes: body.notes || '',
    payment_method: body.payment,
    ambassador_id: ambassador?.id || null,
    driver_id: driver,
    status: 'en_attente',
    total_gnf: body.totalGNF,
    fee_livreur_gnf: body.feeLivreurGNF || 0,
    commission_halimad_pct: body.commissionHalimadPct || 10,
    commission_ambassadeur_pct: body.commissionAmbassadeurPct || 0,
    restaurant_name: body.restaurantName || merchant.name,
    item_name: body.dishName || dish.name,
    image_url: body.dishImage || dish.image_url,
    qty: body.quantity,
    unit_price_gnf: body.unitPriceGNF,
    history,
  });

  return { success: true, id: orderId, code };
}

export async function updateOrder(id, body, user) {
  const order = await Order.findByPk(id);
  if (!order) return null;
  
  const merchant = await Merchant.findByPk(order.merchant_id);
  
  const canManage =
    user.role === 'admin' ||
    (user.role === 'restaurant' && merchant && merchant.owner_id === user.id) ||
    (user.role === 'livreur' && (order.driver_id === user.id || order.driver_id === null));

  if (!canManage) return null;

  const updates = {};
  
  const fieldMapping = {
    status: 'status',
    driverId: 'driver_id',
    driver_id: 'driver_id',
    ambassadorId: 'ambassador_id',
    ambassador_id: 'ambassador_id',
    driverEmail: 'driver_email',
    driver_email: 'driver_email',
    ambassadorEmail: 'ambassador_email',
    ambassador_email: 'ambassador_email',
    archived: 'archived',
  };

  for (const [bodyKey, dbKey] of Object.entries(fieldMapping)) {
    if (body[bodyKey] !== undefined) {
      updates[dbKey] = body[bodyKey];
    }
  }

  if (body.history !== undefined) {
    updates.history = typeof body.history === 'string' ? body.history : JSON.stringify(body.history);
  }

  if (Object.keys(updates).length === 0) {
    throw Object.assign(new Error('Aucune modification détectée.'), { status: 400 });
  }

  await Order.update(updates, {
    where: { id },
  });
  
  const updatedOrder = await Order.findByPk(id);
  return updatedOrder ? mapOrder(updatedOrder) : null;
}

// Archive toutes les commandes livrées (vider le tableau de bord)
export async function archiveDeliveredOrders() {
  const [count] = await Order.update(
    { archived: true },
    { where: { status: 'livree', archived: false } }
  );
  return count;
}
