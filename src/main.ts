import "dotenv/config";
import express from "express";
import { PrismaClient } from "@prisma/client";
import { withEncryption } from "./prisma/extensions/encryption.extension";
import { EncryptionService } from "./common/encryption/encryption.service";
import "./modules/user/user.entity";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const app = express();
app.use(express.json());

const connectionString = process.env.DATABASE_URL;

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const basePrisma = new PrismaClient({ adapter });
const prisma = withEncryption(basePrisma);

// CREATE USER
app.post("/users", async (req, res) => {
  console.log(req.body);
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
      email: email as string,
    } as any,
  });
  if (!user) return res.json(null);

  // Return user directly - extension handle decryption
  res.json(user);
});

app.listen(process.env.PORT, () => {
  console.log("Server running on port 3000");
});
