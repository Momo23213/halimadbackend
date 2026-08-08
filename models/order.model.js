import { DataTypes } from 'sequelize';
import { sequelize } from '../db.js';

export const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  code: {
    type: DataTypes.TEXT,
    allowNull: false,
    unique: true,
  },
  merchant_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  item_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  buyer_id: {
    type: DataTypes.UUID,
  },
  buyer_email: {
    type: DataTypes.TEXT,
  },
  buyer_name: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  buyer_phone: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  city: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: 'Labé',
  },
  notes: {
    type: DataTypes.TEXT,
  },
  payment_method: {
    type: DataTypes.ENUM('cash', 'orange_money'),
    allowNull: false,
    defaultValue: 'cash',
  },
  ambassador_id: {
    type: DataTypes.UUID,
  },
  driver_id: {
    type: DataTypes.UUID,
  },
  driver_email: {
    type: DataTypes.TEXT,
  },
  ambassador_email: {
    type: DataTypes.TEXT,
  },
  status: {
    type: DataTypes.ENUM('en_attente', 'preparation', 'en_livraison', 'livree', 'annulee'),
    allowNull: false,
    defaultValue: 'en_attente',
  },
  total_gnf: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  fee_livreur_gnf: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  commission_halimad_pct: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 10,
  },
  commission_ambassadeur_pct: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 5,
  },
  restaurant_name: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  item_name: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  image_url: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '',
  },
  qty: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  unit_price_gnf: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  history: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: [],
  },
}, {
  tableName: 'orders',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});
