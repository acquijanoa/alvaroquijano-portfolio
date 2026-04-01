import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const authRouter = Router();

authRouter.post("/login", async (req, res) => {
  const { password } = req.body ?? {};
  const hash = process.env.ADMIN_PASSWORD_HASH;
  const plain = process.env.ADMIN_PASSWORD;
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).json({ error: "JWT_SECRET is not set" });
  }

  let ok = false;
  if (hash && password) {
    ok = await bcrypt.compare(password, hash);
  } else if (plain && password === plain) {
    ok = true;
  }

  if (!ok) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign({ role: "admin" }, secret, { expiresIn: "7d" });
  return res.json({ token, expiresIn: "7d" });
});
