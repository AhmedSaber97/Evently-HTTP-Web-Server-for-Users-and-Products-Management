"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables before creating PrismaClient
dotenv_1.default.config();
const prisma = new client_1.PrismaClient({
    log: ['query', 'info', 'warn', 'error'], // optional, helps debug
});
exports.default = prisma;
