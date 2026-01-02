"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const stripe_1 = __importDefault(require("stripe"));
const prisma_1 = __importDefault(require("../prisma"));
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
const stripe = new stripe_1.default(process.env.STRIPE_SECRET || '', { apiVersion: '2022-11-15' });
router.use(auth_1.authMiddleware);
router.post('/me/payment-methods', (0, express_validator_1.body)('payment_method_id').isString(), async (req, res) => {
    const { payment_method_id, label } = req.body;
    // In real app, attach to customer; here we store the payment method id
    const pm = await prisma_1.default.paymentMethod.create({ data: { stripeId: payment_method_id, label, userId: req.user.id } });
    return res.json(pm);
});
router.delete('/me/payment-methods/:id', async (req, res) => {
    const id = Number(req.params.id);
    const pm = await prisma_1.default.paymentMethod.findUnique({ where: { id } });
    if (!pm || pm.userId !== req.user.id)
        return res.status(404).json({ error: 'Not found' });
    await prisma_1.default.paymentMethod.delete({ where: { id } });
    return res.json({ ok: true });
});
router.get('/me/orders', async (req, res) => {
    const orders = await prisma_1.default.order.findMany({ where: { userId: req.user.id }, include: { items: { include: { product: true } } } });
    res.json(orders);
});
exports.default = router;
