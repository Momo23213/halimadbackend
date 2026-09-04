import pg from 'pg';
import 'dotenv/config';

const { Client } = pg;
const url = process.env.DATABASE_URL
  .replace(/[&?]sslmode=[^&]*/g, '')
  .replace(/[&?]channel_binding=[^&]*/g, '');

const client = new Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();
console.log('✅ Connecté à la base de données');

const migrations = [
  {
    name: 'Colonne archived sur orders',
    sql: `ALTER TABLE orders ADD COLUMN IF NOT EXISTS archived BOOLEAN NOT NULL DEFAULT false`,
  },
  {
    name: 'Colonne unit_price_wholesale_gnf sur orders',
    sql: `ALTER TABLE orders ADD COLUMN IF NOT EXISTS unit_price_wholesale_gnf INTEGER NOT NULL DEFAULT 0`,
  },
  {
    name: 'Table share_tokens',
    sql: `
      CREATE TABLE IF NOT EXISTS share_tokens (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token TEXT NOT NULL UNIQUE,
        target_type TEXT NOT NULL,
        target_id TEXT NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `,
  },
  {
    name: 'Table product_requests',
    sql: `
      CREATE TABLE IF NOT EXISTS product_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        description TEXT NOT NULL,
        buyer_email TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `,
  },
  {
    name: "Valeur 'retournee' dans order_status",
    sql: `ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'retournee'`,
  },
];

for (const m of migrations) {
  try {
    await client.query(m.sql);
    console.log(`✅ ${m.name}`);
  } catch (e) {
    console.error(`❌ ${m.name}: ${e.message}`);
  }
}

await client.end();
console.log('\n✅ Migrations terminées');
