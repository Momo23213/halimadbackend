import { DataTypes } from 'sequelize';
import { sequelize } from '../db.js';

export const Item = sequelize.define('Item', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  merchant_id: {
    type: DataTypes.UUID,
    allowNull: false,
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
  price_gnf: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  price_wholesale_gnf: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: null,
  },
  image_url: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '',
  },
  available: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
  attributes: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {},
  },
}, {
  tableName: 'items',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});
