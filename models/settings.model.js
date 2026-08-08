import { DataTypes } from 'sequelize';
import { sequelize } from '../db.js';

export const Setting = sequelize.define('Setting', {
  id: {
    type: DataTypes.BOOLEAN,
    primaryKey: true,
    defaultValue: true,
  },
  whatsapp_principal: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '224620000000',
  },
  whatsapp_secours: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
  message_auto: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: 'Bonjour HaliMad, je souhaite commander : {plat} x{qty}. Total : {total}. Adresse : {adresse}. Client : {client} ({phone}). Code: {code}',
  },
  frais_livraison_gnf: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 10000,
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
  marge_halimad_pct: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 20,
  },
  om_number: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '620000000',
  },
  support_whatsapp: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '224620000000',
  },
  zones_livraison: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: [],
  },
  whatsapp_mode: {
    type: DataTypes.SMALLINT,
    allowNull: false,
    defaultValue: 1,
  },
  whatsapp_agents: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: [],
  },
  delivery_fee_gnf: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  free_delivery_threshold_gnf: {
    type: DataTypes.INTEGER,
  },
}, {
  tableName: 'settings',
  timestamps: true,
  createdAt: false,
  updatedAt: 'updated_at',
});
