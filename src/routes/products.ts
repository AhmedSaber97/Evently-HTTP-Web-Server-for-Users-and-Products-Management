import express from 'express';
import prisma from '../prisma';

const router = express.Router();

router.get('/', async (req, res) => {
  const products = await prisma.product.findMany();
  res.json(products.map(p => ({ id: p.id, name: p.name, description: p.description, priceCents: p.priceCents })));
});

export default router;
