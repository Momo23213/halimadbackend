import { DataTypes } from 'sequelize';
import { sequelize } from '../db.js';

export const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  email: {
    type: DataTypes.TEXT,
    allowNull: false,
    unique: true,
  },
  password_hash: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  name: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  whatsapp: {
    type: DataTypes.TEXT,
  },
  city: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: 'Labé',
  },
  role: {
    type: DataTypes.ENUM('admin', 'restaurant', 'ambassadeur', 'livreur', 'client'),
    allowNull: false,
    defaultValue: 'client',
  },
  status: {
    type: DataTypes.ENUM('en_attente', 'approuve', 'suspendu'),
    allowNull: false,
    defaultValue: 'approuve',
  },
  ref_code: {
    type: DataTypes.TEXT,
    unique: true,
    allowNull: true,
  },
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

export function mapUser(dbUser) {
  if (!dbUser) return null;
  return {
    id: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    whatsapp: dbUser.whatsapp,
    city: dbUser.city,
    role: dbUser.role,
    status: dbUser.status,
    refCode: dbUser.ref_code || null,
    createdAt: dbUser.created_at,
  };
}
