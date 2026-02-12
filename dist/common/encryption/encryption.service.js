"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EncryptionService = void 0;
const crypto_1 = __importDefault(require("crypto"));
const algorithm = "aes-256-gcm";
const key = Buffer.from(process.env.ENCRYPTION_KEY, "base64");
class EncryptionService {
    static encrypt(value) {
        const iv = crypto_1.default.randomBytes(12);
        const cipher = crypto_1.default.createCipheriv(algorithm, key, iv);
        const encrypted = Buffer.concat([
            cipher.update(value, "utf8"),
            cipher.final(),
        ]);
        const tag = cipher.getAuthTag();
        return Buffer.concat([iv, tag, encrypted]).toString("base64");
    }
    static decrypt(payload) {
        const buffer = Buffer.from(payload, "base64");
        const iv = buffer.subarray(0, 12);
        const tag = buffer.subarray(12, 28);
        const text = buffer.subarray(28);
        const decipher = crypto_1.default.createDecipheriv(algorithm, key, iv);
        decipher.setAuthTag(tag);
        return decipher.update(text) + decipher.final("utf8");
    }
    static generateSearchHash(value) {
        return crypto_1.default
            .createHmac("sha256", process.env.HASH_SECRET)
            .update(value.toLowerCase())
            .digest("hex");
    }
}
exports.EncryptionService = EncryptionService;
