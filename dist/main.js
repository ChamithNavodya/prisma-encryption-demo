"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const client_1 = require("@prisma/client");
const encryption_extension_1 = require("./prisma/extensions/encryption.extension");
const encryption_service_1 = require("./common/encryption/encryption.service");
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use(express_1.default.json());
const basePrisma = new client_1.PrismaClient();
const prisma = (0, encryption_extension_1.withEncryption)(basePrisma);
// CREATE USER
app.post("/users", async (req, res) => {
    const user = await prisma.user.create({
        data: req.body,
    });
    res.json(user);
});
// SEARCH USER BY EMAIL
app.get("/users/search", async (req, res) => {
    const { email } = req.query;
    const user = await prisma.user.findUnique({
        where: {
            email_hash: encryption_service_1.EncryptionService.generateSearchHash(email),
        },
    });
    if (!user)
        return res.json(null);
    res.json({
        id: user.id,
        firstName: encryption_service_1.EncryptionService.decrypt(user.firstName_enc),
        email: encryption_service_1.EncryptionService.decrypt(user.email_enc),
    });
});
app.listen(process.env.PORT, () => {
    console.log("Server running on port 3000");
});
