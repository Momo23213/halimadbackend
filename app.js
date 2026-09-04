import 'dotenv/config';
import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/auth.js';
import settingsRoutes from './routes/settings.js';
import usersRoutes from './routes/users.js';
import restaurantsRoutes from './routes/restaurants.js';
import dishesRoutes from './routes/dishes.js';
import ordersRoutes from './routes/orders.js';
import storageRoutes from './routes/storage.js';
import shareTokensRoutes from './routes/share_tokens.js';
import productRequestsRoutes from './routes/product_requests.js';
import { errorHandler } from './middleware/error.middleware.js';

const app = express();

app.use(morgan('dev'));
app.use(express.json());
app.use(cors({
  origin: true,
  credentials: true
}));

app.get('/api/keepalive', (req, res) => res.send('OK'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/restaurants', restaurantsRoutes);
app.use('/api/dishes', dishesRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/storage', storageRoutes);
app.use('/api/share-tokens', shareTokensRoutes);
app.use('/api/product-requests', productRequestsRoutes);
app.use(errorHandler);

export default app;
