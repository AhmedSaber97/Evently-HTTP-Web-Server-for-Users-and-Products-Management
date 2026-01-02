import express from 'express';
import { body } from 'express-validator';
import stripeLib from 'stripe';
import prisma from '../prisma';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = express.Router();
const stripe = new stripeLib(process.env.STRIPE_SECRET || '', { apiVersion: '2022-11-15' });

router.use(authMiddleware);

router.post('/me/payment-methods',
  body('payment_method_id').isString(),
  async (req: AuthRequest, res) => {
    const { payment_method_id, label } = req.body;
    // In real app, attach to customer; here we store the payment method id
    const pm = await prisma.paymentMethod.create({ data: { stripeId: payment_method_id, label, userId: req.user.id } });
    return res.json(pm);
  }
);

router.delete('/me/payment-methods/:id', async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  const pm = await prisma.paymentMethod.findUnique({ where: { id } });
  if (!pm || pm.userId !== req.user.id) return res.status(404).json({ error: 'Not found' });
  await prisma.paymentMethod.delete({ where: { id } });
  return res.json({ ok: true });
});

router.get('/me/orders', async (req: AuthRequest, res) => {
  const orders = await prisma.order.findMany({ where: { userId: req.user.id }, include: { items: { include: { product: true } } } });
  res.json(orders);
});

export default router;
