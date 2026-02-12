import crypto from "crypto";

const algorithm = "aes-256-gcm";
const key = Buffer.from(process.env.ENCRYPTION_KEY!, "base64");

export class EncryptionService {
  static encrypt(value: string): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(algorithm, key, iv);

    const encrypted = Buffer.concat([
      cipher.update(value, "utf8"),
      cipher.final(),
    ]);

    const tag = cipher.getAuthTag();

    return Buffer.concat([iv, tag, encrypted]).toString("base64");
  }

  static decrypt(payload: string): string {
    const buffer = Buffer.from(payload, "base64");

    const iv = buffer.subarray(0, 12);
    const tag = buffer.subarray(12, 28);
    const text = buffer.subarray(28);

    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    decipher.setAuthTag(tag);

    return decipher.update(text) + decipher.final("utf8");
  }

  static generateSearchHash(value: string): string {
    return crypto
      .createHmac("sha256", process.env.HASH_SECRET!)
      .update(value.toLowerCase())
      .digest("hex");
  }
}
