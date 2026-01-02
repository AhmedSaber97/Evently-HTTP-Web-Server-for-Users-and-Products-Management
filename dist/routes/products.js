"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const prisma_1 = __importDefault(require("../prisma"));
const router = express_1.default.Router();
router.get('/', async (req, res) => {
    const products = await prisma_1.default.product.findMany();
    res.json(products.map(p => ({ id: p.id, name: p.name, description: p.description, priceCents: p.priceCents })));
});
exports.default = router;
