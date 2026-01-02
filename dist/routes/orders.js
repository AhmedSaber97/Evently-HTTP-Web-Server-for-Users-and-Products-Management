"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const prisma_1 = __importDefault(require("../prisma"));
const stripe_1 = __importDefault(require("stripe"));
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
const stripe = new stripe_1.default(process.env.STRIPE_SECRET || '', { apiVersion: '2022-11-15' });
router.use(auth_1.authMiddleware);
/*
 Expected body: { items: [{ productId, quantity }], payment_method_id }
*/
router.post('/', async (req, res) => {
    const { items, payment_method_id } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0)
        return res.status(400).json({ error: 'items required' });
    // fetch products and compute total
    const productIds = items.map((i) => i.productId);
    const products = await prisma_1.default.product.findMany({ where: { id: { in: productIds } } });
    const productMap = {};
    products.forEach(p => { productMap[p.id] = p; });
    let total = 0;
    for (const it of items) {
        const p = productMap[it.productId];
        if (!p)
            return res.status(400).json({ error: `Product ${it.productId} not found` });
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
        const order = await prisma_1.default.order.create({ data: { userId: req.user.id, totalCents: total, stripeCharge: pi.id } });
        for (const it of items) {
            await prisma_1.default.orderItem.create({ data: { orderId: order.id, productId: it.productId, quantity: it.quantity || 1 } });
        }
        return res.json({ ok: true, orderId: order.id, stripe: pi.id });
    }
    catch (err) {
        return res.status(400).json({ error: err.message || 'payment failed' });
    }
});
exports.default = router;
