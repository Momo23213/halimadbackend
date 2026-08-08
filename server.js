import dns from 'dns';
// Force Node.js à privilégier l'IPv4 pour toutes les requêtes réseau (pg, ws, fetch)
dns.setDefaultResultOrder('ipv4first');

import app from './app.js';

const PORT = process.env.PORT || 3000;

process.on('uncaughtException', (err) => {
  if (err.message && (err.message.includes('ETIMEDOUT') || err.message.includes('ENETUNREACH'))) {
    console.error('Erreur réseau asynchrone interceptée (ignorée pour éviter le crash) :', err.message);
  } else {
    console.error('Uncaught Exception:', err);
    process.exit(1);
  }
});

app.listen(PORT, () => {
  console.log(`Backend Node.js en écoute sur http://localhost:${PORT}`);
});
