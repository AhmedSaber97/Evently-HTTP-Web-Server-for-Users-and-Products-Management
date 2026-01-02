"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const prisma_1 = __importDefault(require("../prisma"));
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.use(auth_1.authMiddleware, (0, auth_1.requireRole)('admin'));
router.post('/products', (0, express_validator_1.body)('name').isString(), (0, express_validator_1.body)('priceCents').isInt({ min: 0 }), async (req, res) => {
    const { name, description, priceCents } = req.body;
    const p = await prisma_1.default.product.create({ data: { name, description, priceCents } });
    res.json(p);
});
router.put('/products/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { name, description, priceCents } = req.body;
    const p = await prisma_1.default.product.update({ where: { id }, data: { name, description, priceCents } });
    res.json(p);
});
router.delete('/products/:id', async (req, res) => {
    const id = Number(req.params.id);
    await prisma_1.default.product.delete({ where: { id } });
    res.json({ ok: true });
});
// sales report: filters by from,to,user_name
router.get('/sales', async (req, res) => {
    const { from, to, user_name } = req.query;
    const where = {};
    if (from || to)
        where.createdAt = {};
    if (from)
        where.createdAt.gte = new Date(from);
    if (to)
        where.createdAt.lte = new Date(to);
    if (user_name) {
        const user = await prisma_1.default.user.findUnique({ where: { email: user_name } });
        if (user)
            where.userId = user.id;
    }
    const orders = await prisma_1.default.order.findMany({ where, include: { items: { include: { product: true } }, user: true } });
    res.json(orders);
});
exports.default = router;
