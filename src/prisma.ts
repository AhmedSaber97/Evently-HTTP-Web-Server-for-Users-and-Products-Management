import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

// Load environment variables before creating PrismaClient
dotenv.config();

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'], // optional, helps debug

});

export default prisma;