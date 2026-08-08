import { User } from '../models/index.js';
import { mapUser } from '../models/user.model.js';
import { hashPassword } from './auth.service.js';
import crypto from 'crypto';

export async function listUsers() {
  const users = await User.findAll({
    attributes: ['id', 'email', 'name', 'whatsapp', 'city', 'role', 'status', 'ref_code', 'created_at'],
    order: [['created_at', 'DESC']],
  });
  return users.map(mapUser);
}

export async function createUser(body) {
  if (!body.email || !body.password || !body.name || !body.role) {
    throw Object.assign(new Error('email, password, name, et role sont requis.'), { status: 400 });
  }

  const existing = await User.findOne({ where: { email: body.email.toLowerCase() } });
  if (existing) {
    throw Object.assign(new Error('Cet email est déjà utilisé.'), { status: 409 });
  }

  const passwordHash = await hashPassword(body.password);
  
  let refCode;
  let isUnique = false;
  while (!isUnique) {
    refCode = 'AMB-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const existingRef = await User.findOne({ where: { ref_code: refCode } });
    if (!existingRef) isUnique = true;
  }
  
  const createdUser = await User.create({
    email: body.email.toLowerCase(),
    password_hash: passwordHash,
    name: body.name,
    whatsapp: body.whatsapp || '',
    city: body.city || 'Labé',
    role: body.role,
    status: body.status || 'approuve',
    ref_code: refCode,
  });

  return mapUser(createdUser);
}

export async function updateUser(id, body) {
  const updates = {};
  if (body.role) updates.role = body.role;
  if (body.status) updates.status = body.status;

  if (Object.keys(updates).length === 0) {
    throw Object.assign(new Error('role ou status requis.'), { status: 400 });
  }

  await User.update(updates, {
    where: { id },
  });

  const updatedUser = await User.findByPk(id, {
    attributes: ['id', 'email', 'name', 'whatsapp', 'city', 'role', 'status', 'ref_code', 'created_at'],
  });

  return updatedUser ? mapUser(updatedUser) : null;
}
