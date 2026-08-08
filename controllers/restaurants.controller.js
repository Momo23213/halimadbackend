import {
  createRestaurant as createRestaurantService,
  deleteRestaurant as deleteRestaurantService,
  getRestaurant as getRestaurantService,
  listRestaurants as listRestaurantsService,
  updateRestaurant as updateRestaurantService,
} from '../services/restaurants.service.js';

export async function listRestaurants(req, res) {
  const restaurants = await listRestaurantsService(req.user);
  res.json(restaurants);
}

export async function getRestaurant(req, res) {
  const restaurant = await getRestaurantService(req.params.id);
  if (!restaurant) {
    return res.status(404).json({ message: 'Restaurant introuvable' });
  }
  res.json(restaurant);
}

export async function createRestaurant(req, res) {
  const restaurant = await createRestaurantService(req.body, req.user.id);
  res.json(restaurant);
}

export async function updateRestaurant(req, res) {
  const restaurant = await updateRestaurantService(req.params.id, req.body, req.user);
  if (!restaurant) {
    return res.status(404).json({ message: 'Restaurant introuvable ou accès refusé' });
  }
  res.json(restaurant);
}

export async function deleteRestaurant(req, res) {
  const deleted = await deleteRestaurantService(req.params.id, req.user);
  if (!deleted) {
    return res.status(404).json({ message: 'Restaurant introuvable ou accès refusé' });
  }
  res.json({ success: true });
}
