import 'dotenv/config';
import { sequelize } from './db.js';

async function migrate() {
  try {
    console.log('Applying DB schema migrations...');

    try {
      await sequelize.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS ref_code VARCHAR(255) UNIQUE;');
      console.log('Added ref_code to users');
    } catch (e) { console.error('Error adding ref_code:', e.message); }

    try {
      await sequelize.query('ALTER TABLE items ADD COLUMN IF NOT EXISTS price_wholesale_gnf INTEGER;');
      console.log('Added price_wholesale_gnf to items');
    } catch (e) { console.error('Error adding price_wholesale_gnf:', e.message); }

    try {
      await sequelize.query('ALTER TABLE settings ADD COLUMN IF NOT EXISTS marge_halimad_pct INTEGER DEFAULT 0;');
      console.log('Added marge_halimad_pct to settings');
    } catch (e) { console.error('Error adding marge_halimad_pct:', e.message); }

    // Provide default unique ref codes for existing ambassadors just in case
    try {
      await sequelize.query("UPDATE users SET ref_code = encode(gen_random_bytes(4), 'hex') WHERE ref_code IS NULL;");
      console.log('Updated existing users with ref_code');
    } catch (e) { console.error('Error updating existing ref_code:', e.message); }

    console.log('Migration complete');
  } catch (err) {
    console.error('Error during migration:', err);
  } finally {
    await sequelize.close();
  }
}

migrate();
