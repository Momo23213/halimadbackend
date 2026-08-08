import { DataTypes } from 'sequelize';
import { sequelize } from '../db.js';

export const Merchant = sequelize.define('Merchant', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  owner_id: {
    type: DataTypes.UUID,
  },
  category_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  name: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '',
  },
  phone: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '',
  },
  city: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: 'Labé',
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '',
  },
  cover_url: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '',
  },
  hours: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '',
  },
  status: {
    type: DataTypes.ENUM('en_attente', 'approuve', 'suspendu'),
    allowNull: false,
    defaultValue: 'en_attente',
  },
  commission_pct: {
    type: DataTypes.DECIMAL(5, 2),
  },
}, {
  tableName: 'merchants',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});
