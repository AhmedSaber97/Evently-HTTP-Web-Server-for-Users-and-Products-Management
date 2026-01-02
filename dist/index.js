"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const prisma_1 = __importDefault(require("./prisma"));
const PORT = Number(process.env.PORT || 4000);
async function main() {
    // ensure DB connection
    await prisma_1.default.$connect();
    app_1.default.listen(PORT, () => {
        console.log(`Server started on port ${PORT}`);
    });
}
main().catch(err => {
    console.error(err);
    process.exit(1);
});
