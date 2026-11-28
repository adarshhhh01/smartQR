import { Router } from "express";
import rateLimit from "express-rate-limit";
import Business from "../models/Business.js";
import Scan from "../models/Scan.js";

const router = Router();
const codeLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { message: "Too many attempts. Please try again later." } });

async function recordAndReturn(req, res, business, method) {
  if (!business || !business.active) return res.status(404).json({ message: "Business not found or inactive" });
  business.scans = (business.scans || 0) + 1;
  await business.save();
  await Scan.create({ businessId: business.businessId, method, userAgent: req.get("user-agent") || "" });
  res.json({
    businessId: business.businessId,
    name: business.name,
    logoUrl: business.logoUrl,
    address: business.address,
    description: business.description,
    links: business.links.filter(link => link.active).map(({ label, type, url }) => ({ label, type, url }))
  });
}

// QR code contains a shop-specific URL pointing to the frontend /qr/:businessId.
router.get("/qr/:businessId", async (req, res) => {
  const business = await Business.findOne({ businessId: req.params.businessId });
  return recordAndReturn(req, res, business, "qr");
});

// NFC tag contains a shop-specific URL pointing to the frontend /nfc/:businessId.
router.get("/nfc/:businessId", async (req, res) => {
  const business = await Business.findOne({ businessId: req.params.businessId });
  return recordAndReturn(req, res, business, "nfc");
});

// Read-only profile fetch used when a customer refreshes a code-lookup page.
// It does not increment scan analytics again.
router.get("/business/:businessId", async (req, res) => {
  const business = await Business.findOne({ businessId: req.params.businessId, active: true });
  if (!business) return res.status(404).json({ message: "Business not found or inactive" });
  return res.json({
    businessId: business.businessId, name: business.name, logoUrl: business.logoUrl,
    address: business.address, description: business.description,
    links: business.links.filter(link => link.active).map(({ label, type, url }) => ({ label, type, url }))
  });
});

router.post("/verify-code", codeLimiter, async (req, res) => {
  const code = String(req.body.code || "").trim();
  if (!/^\d{4}$/.test(code)) return res.status(400).json({ message: "Enter a valid 4-digit shop code" });
  const business = await Business.findOne({ shopCode: code });
  return recordAndReturn(req, res, business, "code");
});

export default router;
