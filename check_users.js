import 'dotenv/config';
import { sequelize } from './db.js';
import { User } from './models/user.model.js';

async function checkUsers() {
  await sequelize.authenticate();
  const users = await User.findAll({ attributes: ['email', 'name', 'role'] });
  console.table(users.map(u => u.toJSON()));
  process.exit(0);
}

checkUsers();
