import crypto from 'crypto';
import { Item, Merchant } from '../models/index.js';

function mapDish(dbItem, user) {
  const isPrivileged = user && (user.role === 'admin' || user.role === 'ambassadeur' || user.id === dbItem.merchant?.owner_id);
  return {
    id: dbItem.id,
    restaurantId: dbItem.merchant_id,
    merchantId: dbItem.merchant_id,
    categoryId: dbItem.category_id,
    name: dbItem.name,
    description: dbItem.description,
    priceGNF: dbItem.price_gnf,
    price: dbItem.price_gnf,
    priceWholesaleGNF: isPrivileged ? dbItem.price_wholesale_gnf : undefined,
    imageUrl: dbItem.image_url,
    available: dbItem.available,
    attributes: dbItem.attributes,
    createdAt: dbItem.created_at,
  };
}

export async function listDishes(user) {
  const items = await Item.findAll({
    order: [['created_at', 'DESC']],
    include: [{ model: Merchant, as: 'merchant' }]
  });
  return items.map(i => mapDish(i, user));
}

export async function createDish(body, user) {
  // Accepter restaurantId (frontend) ou merchantId (interne) comme identifiant du restaurant
  const merchantId = body.restaurantId || body.merchantId;

  if (!merchantId || !body.name || body.priceGNF == null) {
    throw Object.assign(new Error('restaurantId (ou merchantId), name et priceGNF sont requis.'), { status: 400 });
  }
  
  const merchant = await Merchant.findByPk(merchantId);
  if (!merchant) {
    throw Object.assign(new Error('Restaurant introuvable'), { status: 404 });
  }
  
  if (merchant.owner_id !== user.id && user.role !== 'admin') {
    throw Object.assign(new Error('Accès refusé'), { status: 403 });
  }

  const createdItem = await Item.create({
    id: crypto.randomUUID(),
    merchant_id: merchantId,
    category_id: merchant.category_id,
    name: body.name,
    description: body.description || '',
    price_gnf: body.priceGNF,
    price_wholesale_gnf: body.priceWholesaleGNF || null,
    image_url: body.imageUrl || '',
    available: Boolean(body.available ?? true),
  });
  
  // Inclure le merchant pour mapDish
  createdItem.merchant = merchant;
  
  return mapDish(createdItem, user);
}

export async function updateDish(id, body, user) {
  const dish = await Item.findByPk(id);
  if (!dish) return null;
  
  const merchant = await Merchant.findByPk(dish.merchant_id);
  if (!merchant) return null;
  
  if (merchant.owner_id !== user.id && user.role !== 'admin') return null;

  const updates = {};
  const allowed = ['name', 'description', 'price_gnf', 'price_wholesale_gnf', 'image_url', 'available'];
  
  for (const key of allowed) {
    // Map camelCase from body to snake_case for DB
    let bodyKey = key;
    if (key === 'price_gnf') bodyKey = 'priceGNF';
    if (key === 'price_wholesale_gnf') bodyKey = 'priceWholesaleGNF';
    if (key === 'image_url') bodyKey = 'imageUrl';
    
    if (body[bodyKey] !== undefined) {
      updates[key] = body[bodyKey];
    } else if (body[key] !== undefined) { // In case the frontend sends snake_case
      updates[key] = body[key];
    }
  }
  
  if (Object.keys(updates).length === 0) {
    throw Object.assign(new Error('Aucune modification détectée.'), { status: 400 });
  }
  
  await Item.update(updates, {
    where: { id },
  });
  
  const updatedDish = await Item.findByPk(id, { include: [{ model: Merchant, as: 'merchant' }] });
  return updatedDish ? mapDish(updatedDish, user) : null;
}

export async function deleteDish(id, user) {
  const dish = await Item.findByPk(id);
  if (!dish) return false;
  
  const merchant = await Merchant.findByPk(dish.merchant_id);
  if (!merchant) return false;
  
  if (merchant.owner_id !== user.id && user.role !== 'admin') return false;
  
  await dish.destroy();
  return true;
}
