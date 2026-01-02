import express from 'express';
import { body } from 'express-validator';
import prisma from '../prisma';
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth';

const router = express.Router();
router.use(authMiddleware, requireRole('admin'));

router.post('/products',
  body('name').isString(),
  body('priceCents').isInt({ min: 0 }),
  async (req: AuthRequest, res) => {
    const { name, description, priceCents } = req.body;
    const p = await prisma.product.create({ data: { name, description, priceCents } });
    res.json(p);
  }
);

router.put('/products/:id', async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  const { name, description, priceCents } = req.body;
  const p = await prisma.product.update({ where: { id }, data: { name, description, priceCents } });
  res.json(p);
});

router.delete('/products/:id', async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  await prisma.product.delete({ where: { id } });
  res.json({ ok: true });
});

// sales report: filters by from,to,user_name
router.get('/sales', async (req: AuthRequest, res) => {
  const { from, to, user_name } = req.query as any;
  const where: any = {};
  if (from || to) where.createdAt = {};
  if (from) where.createdAt.gte = new Date(from);
  if (to) where.createdAt.lte = new Date(to);
  if (user_name) {
    const user = await prisma.user.findUnique({ where: { email: user_name } });
    if (user) where.userId = user.id;
  }

  const orders = await prisma.order.findMany({ where, include: { items: { include: { product: true } }, user: true } });
  res.json(orders);
});

export default router;
