import { User } from './user.model.js';
import { Category } from './category.model.js';
import { Merchant } from './restaurant.model.js';
import { Item } from './dish.model.js';
import { Order } from './order.model.js';
import { Setting } from './settings.model.js';

// User <-> Merchant
User.hasMany(Merchant, { foreignKey: 'owner_id', as: 'merchants' });
Merchant.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// Category <-> Category (parent/child)
Category.hasMany(Category, { foreignKey: 'parent_id', as: 'subcategories' });
Category.belongsTo(Category, { foreignKey: 'parent_id', as: 'parent' });

// Category <-> Merchant
Category.hasMany(Merchant, { foreignKey: 'category_id', as: 'merchants' });
Merchant.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// Category <-> Item
Category.hasMany(Item, { foreignKey: 'category_id', as: 'items' });
Item.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// Merchant <-> Item
Merchant.hasMany(Item, { foreignKey: 'merchant_id', as: 'items' });
Item.belongsTo(Merchant, { foreignKey: 'merchant_id', as: 'merchant' });

// Order associations
Order.belongsTo(Merchant, { foreignKey: 'merchant_id', as: 'merchant' });
Order.belongsTo(Item, { foreignKey: 'item_id', as: 'item' });
Order.belongsTo(User, { foreignKey: 'buyer_id', as: 'buyer' });
Order.belongsTo(User, { foreignKey: 'ambassador_id', as: 'ambassador' });
Order.belongsTo(User, { foreignKey: 'driver_id', as: 'driver' });

export { User, Category, Merchant, Item, Order, Setting };
