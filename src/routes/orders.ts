import express from 'express';
import prisma from '../prisma';
import stripeLib from 'stripe';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = express.Router();
const stripe = new stripeLib(process.env.STRIPE_SECRET || '', { apiVersion: '2022-11-15' });

router.use(authMiddleware);

/*
 Expected body: { items: [{ productId, quantity }], payment_method_id }
*/
router.post('/', async (req: AuthRequest, res) => {
  const { items, payment_method_id } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'items required' });
  // fetch products and compute total
  const productIds = items.map((i: any) => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
  const productMap: any = {};
  products.forEach(p => { productMap[p.id] = p; });
  let total = 0;
  for (const it of items) {
    const p = productMap[it.productId];
    if (!p) return res.status(400).json({ error: `Product ${it.productId} not found` });
    total += p.priceCents * (it.quantity || 1);
  }

  // create PaymentIntent
  try {
    const pi = await stripe.paymentIntents.create({
      amount: total,
      currency: 'usd',
      payment_method: payment_method_id,
      confirm: true
    });

    // store order
    const order = await prisma.order.create({ data: { userId: req.user.id, totalCents: total, stripeCharge: pi.id } });
    for (const it of items) {
      await prisma.orderItem.create({ data: { orderId: order.id, productId: it.productId, quantity: it.quantity || 1 } });
    }

    return res.json({ ok: true, orderId: order.id, stripe: pi.id });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || 'payment failed' });
  }
});

export default router;
