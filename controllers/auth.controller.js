import {
  createToken,
  createUser,
  findUserWithPassword,
  findUserByEmail,
  hashPassword,
  comparePassword,
} from '../services/auth.service.js';
import { mapUser } from '../models/user.model.js';

export async function signUp(req, res) {
  const { email, password, name, whatsapp, role } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ message: 'Email, mot de passe et nom sont requis.' });
  }

  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
  }

  const createdUser = await createUser({
    email: email.toLowerCase(),
    password,
    name,
    whatsapp,
    role,
  });

  const user = mapUser(createdUser);
  const token = createToken(user);
  res.json({ token, user });
}

export async function signIn(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email et mot de passe sont requis.' });
  }

  const userWithPassword = await findUserWithPassword(email);
  if (!userWithPassword) {
    return res.status(400).json({ message: 'Email ou mot de passe incorrect.' });
  }

  const valid = await comparePassword(password, userWithPassword.password_hash);
  if (!valid) {
    return res.status(400).json({ message: 'Email ou mot de passe incorrect.' });
  }

  const user = mapUser(userWithPassword);
  const token = createToken(user);
  res.json({ token, user });
}

export async function me(req, res) {
  const user = await findUserByEmail(req.user.email);
  if (!user) {
    return res.status(404).json({ message: 'Utilisateur introuvable' });
  }

  res.json({ user: mapUser(user) });
}
