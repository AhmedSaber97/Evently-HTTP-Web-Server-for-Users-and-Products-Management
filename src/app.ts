import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import productsRoutes from './routes/products';
import usersRoutes from './routes/users';
import ordersRoutes from './routes/orders';
import adminRoutes from './routes/admin';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/products', productsRoutes);
app.use('/users', usersRoutes);
app.use('/orders', ordersRoutes);
app.use('/admin', adminRoutes);

app.get('/', (req, res) => res.json({ ok: true }));

// basic error handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error(err);
  res.status(500).json({ error: 'internal' });
});

export default app;
