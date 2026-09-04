import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User } from '../models/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';
const JWT_EXPIRES_IN = '7d';

if (!process.env.JWT_SECRET) {
  console.warn('Warning: JWT_SECRET is not set. Using default development secret.');
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function createToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, status: user.status }, 
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN },
  );
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

export async function findUserByEmail(email) {
  return User.findOne({
    where: { email: email.toLowerCase() },
    attributes: ['id', 'email', 'name', 'whatsapp', 'city', 'role', 'status', 'ref_code'],
  });
}

export async function findUserByRefCodeOrEmail(identifier) {
  if (!identifier) return null;
  const { Op } = await import('sequelize');
  return User.findOne({
    where: {
      [Op.or]: [
        { email: identifier.toLowerCase() },
        { ref_code: identifier }
      ]
    },
    attributes: ['id', 'email', 'name', 'whatsapp', 'city', 'role', 'status', 'ref_code'],
  });
}

export async function findUserWithPassword(email) {
  return User.findOne({
    where: { email: email.toLowerCase() },
    attributes: ['id', 'email', 'name', 'whatsapp', 'city', 'role', 'status', 'password_hash', 'ref_code'],
  });
}

export async function createUser({ email, password, name, whatsapp, role }) {
  const existing = await User.findOne({ where: { email: email.toLowerCase() } });
  if (existing) {
    throw new Error('Cet email est déjà utilisé.');
  }

  const count = await User.count();
  let assignedRole = role || 'client';
  if (count === 0) {
    assignedRole = 'admin';
  } else if (assignedRole === 'admin') {
    assignedRole = 'client';
  }

  const passwordHash = await hashPassword(password);
  
  // Generate a unique 6-character alphanumeric reference code
  let refCode;
  let isUnique = false;
  while (!isUnique) {
    refCode = 'AMB-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const existingRef = await User.findOne({ where: { ref_code: refCode } });
    if (!existingRef) isUnique = true;
  }
  
  const createdUser = await User.create({
    email: email.toLowerCase(),
    password_hash: passwordHash,
    name,
    whatsapp: whatsapp || '',
    city: 'Labé',
    role: assignedRole,
    status: 'approuve',
    ref_code: refCode,
  });

  return createdUser;
}

export async function getUserById(id) {
  return User.findByPk(id, {
    attributes: ['id', 'email', 'name', 'whatsapp', 'city', 'role', 'status', 'ref_code'],
  });
}
