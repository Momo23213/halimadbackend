import {
  createDish as createDishService,
  deleteDish as deleteDishService,
  listDishes as listDishesService,
  updateDish as updateDishService,
} from '../services/dishes.service.js';

export async function listDishes(req, res) {
  const dishes = await listDishesService(req.user);
  res.json(dishes);
}

export async function createDish(req, res) {
  const dish = await createDishService(req.body, req.user);
  res.json(dish);
}

export async function updateDish(req, res) {
  const dish = await updateDishService(req.params.id, req.body, req.user);
  if (!dish) {
    return res.status(404).json({ message: 'Plat introuvable ou accès refusé' });
  }
  res.json(dish);
}

export async function deleteDish(req, res) {
  const deleted = await deleteDishService(req.params.id, req.user);
  if (!deleted) {
    return res.status(404).json({ message: 'Plat introuvable ou accès refusé' });
  }
  res.json({ success: true });
}
