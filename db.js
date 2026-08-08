import { Sequelize } from 'sequelize';

if (!process.env.DATABASE_URL) {
  throw new Error('Missing DATABASE_URL environment variable.');
}

// Supprimer les params SSL de l'URL (Sequelize les gère mal) et les passer via dialectOptions
const dbUrl = process.env.DATABASE_URL
  .replace(/[&?]sslmode=[^&]*/g, '')
  .replace(/[&?]channel_binding=[^&]*/g, '');

// Résoudre l'hostname en une seule IPv4 pour éviter que pg essaie les adresses IPv6
import dns from 'dns/promises';

const parsedUrl = new URL(dbUrl);
let resolvedHost = parsedUrl.hostname;
try {
  const [ip] = await dns.resolve4(parsedUrl.hostname);
  resolvedHost = ip;
} catch { /* garde le hostname original si la résolution échoue */ }

// Initialisation de Sequelize — on passe l'IP directement pour forcer IPv4
export const sequelize = new Sequelize(
  parsedUrl.pathname.slice(1),
  parsedUrl.username,
  decodeURIComponent(parsedUrl.password),
  {
    host: resolvedHost,
    port: Number(parsedUrl.port) || 5432,
    dialect: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
        servername: parsedUrl.hostname, // SNI indispensable pour Neon
      },
    },
    pool: {
      max: 3,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    logging: false,
  }
);

// Test de connexion non-bloquant
sequelize.authenticate()
  .then(() => console.log('✅ Connexion à la base de données réussie.'))
  .catch((err) => console.warn('⚠️  Connexion à la BD échouée au démarrage:', err));

export async function query(text, params = []) {
  const [results] = await sequelize.query(text, { bind: params });
  return { rows: results, rowCount: results.length };
}

