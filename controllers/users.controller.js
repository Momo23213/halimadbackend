import {
  listUsers as listUsersService,
  updateUser as updateUserService,
  createUser as createUserService,
} from '../services/users.service.js';

export async function listUsers(req, res) {
  const users = await listUsersService();
  res.json(users);
}

export async function createUser(req, res) {
  const created = await createUserService(req.body);
  res.status(201).json(created);
}

export async function updateUser(req, res) {
  const { id } = req.params;
  const updated = await updateUserService(id, req.body);
  res.json(updated);
}
