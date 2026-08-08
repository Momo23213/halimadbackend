import crypto from 'crypto';
import { Op } from 'sequelize';
import { Merchant, Category, Item, User } from '../models/index.js';

function mapRestaurant(dbRestaurant) {
  return {
    id: dbRestaurant.id,
    ownerId: dbRestaurant.owner_id,
    ownerEmail: dbRestaurant.owner?.email || '',
    name: dbRestaurant.name,
    description: dbRestaurant.description,
    phone: dbRestaurant.phone,
    city: dbRestaurant.city,
    address: dbRestaurant.address,
    imageUrl: dbRestaurant.cover_url,
    coverUrl: dbRestaurant.cover_url,
    hours: dbRestaurant.hours,
    status: dbRestaurant.status,
    createdAt: dbRestaurant.created_at || dbRestaurant.createdAt,
  };
}

function mapItem(dbItem) {
  return {
    id: dbItem.id,
    merchantId: dbItem.merchant_id,
    categoryId: dbItem.category_id,
    name: dbItem.name,
    description: dbItem.description,
    priceGNF: dbItem.price_gnf,
    price: dbItem.price_gnf,
    imageUrl: dbItem.image_url,
    available: dbItem.available,
    attributes: dbItem.attributes,
    createdAt: dbItem.created_at,
  };
}

function mapRestaurantDetail(dbRestaurant, dbItems) {
  return {
    ...mapRestaurant(dbRestaurant),
    items: dbItems.map(mapItem),
  };
}

export async function listRestaurants(user) {
  const where = {};
  
  if (!user || user.role !== 'admin') {
    if (user && user.role === 'restaurant') {
      where[Op.or] = [
        { status: 'approuve' },
        { owner_id: user.id }
      ];
    } else {
      where.status = 'approuve';
    }
  }
  
  const restaurants = await Merchant.findAll({
    include: [{ model: User, as: 'owner', attributes: ['email'] }],
    where,
    order: [['created_at', 'DESC']],
  });
  return restaurants.map(mapRestaurant);
}

export async function getRestaurant(id) {
  const restaurant = await Merchant.findByPk(id, {
    include: [{ model: User, as: 'owner', attributes: ['email'] }],
  });
  if (!restaurant) return null;
  
  const items = await Item.findAll({
    where: { merchant_id: id },
    order: [['created_at', 'DESC']],
  });
  
  return mapRestaurantDetail(restaurant, items);
}

export async function createRestaurant(body, ownerId) {
  const categoryId = await getRestaurantCategoryId();
  
  const createdRestaurant = await Merchant.create({
    id: crypto.randomUUID(),
    owner_id: ownerId,
    category_id: categoryId,
    name: body.name,
    description: body.description || '',
    phone: body.phone || '',
    city: body.city || 'Labé',
    address: body.address || '',
    cover_url: body.imageUrl || body.coverUrl || '',
    hours: body.hours || '',
    status: 'en_attente',
  });
  
  await createdRestaurant.reload({
    include: [{ model: User, as: 'owner', attributes: ['email'] }],
  });
  
  return mapRestaurant(createdRestaurant);
}

async function getRestaurantCategoryId() {
  let category = await Category.findOne({ where: { slug: 'restaurants' } });
  if (!category) {
    category = await Category.create({
      slug: 'restaurants',
      name: 'Restaurants',
      active: true,
      icon: 'utensils',
    });
  }
  return category.id;
}

export async function updateRestaurant(id, body, user) {
  const restaurant = await Merchant.findByPk(id);
  if (!restaurant) return null;
  
  if (restaurant.owner_id !== user.id && user.role !== 'admin') return null;
  
  const updates = {};
  const allowed = ['name', 'description', 'phone', 'city', 'address', 'cover_url', 'hours', 'status'];
  
  for (const key of allowed) {
    if (key === 'cover_url') {
      const val = body.imageUrl !== undefined ? body.imageUrl : body.coverUrl;
      if (val !== undefined) {
        updates.cover_url = val;
      }
    } else if (body[key] !== undefined) {
      updates[key] = body[key];
    }
  }
  
  if (Object.keys(updates).length === 0) {
    throw Object.assign(new Error('Aucune modification détectée.'), { status: 400 });
  }
  
  await Merchant.update(updates, {
    where: { id },
  });
  
  const updatedRestaurant = await Merchant.findByPk(id, {
    include: [{ model: User, as: 'owner', attributes: ['email'] }],
  });
  
  return mapRestaurant(updatedRestaurant);
}

export async function deleteRestaurant(id, user) {
  const restaurant = await Merchant.findByPk(id);
  if (!restaurant) return false;
  
  if (restaurant.owner_id !== user.id && user.role !== 'admin') return false;
  
  await restaurant.destroy();
  return true;
}
