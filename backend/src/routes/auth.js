import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import Admin from "../models/Admin.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many failed login attempts. Try again in 15 minutes." }
});

router.post("/login", loginLimiter, async (req, res) => {
  const { email: rawEmail = "", password: rawPassword = "" } = req.body || {};
  const email = String(rawEmail).toLowerCase().trim();
  const password = String(rawPassword);
  const admin = await Admin.findOne({ email });
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  const token = jwt.sign({ id: admin._id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: "12h" });
  res.json({ token, admin: { email: admin.email } });
});

router.get("/me", requireAdmin, (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({ admin: { email: req.admin.email } });
});

export default router;
