import { Router } from "express";
import mongoose from "mongoose";
import Business from "../models/Business.js";
import Scan from "../models/Scan.js";
import { requireAdmin } from "../middleware/auth.js";
import { generateBusinessId, generateShopCode } from "../utils/ids.js";

const router = Router();
const validUrl = (value) => {
  try { const u = new URL(value); return ["http:", "https:"].includes(u.protocol); }
  catch { return false; }
};

const DATA_IMAGE_RE = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const validImageValue = (value) => {
  if (validUrl(value)) return true;
  return DATA_IMAGE_RE.test(value) && value.length <= 450_000;
};

router.get("/stats/overview", requireAdmin, async (_req, res) => {
  const [businesses, active, scans] = await Promise.all([
    Business.countDocuments(), Business.countDocuments({ active: true }), Scan.countDocuments()
  ]);
  res.json({ businesses, active, scans });
});

router.get("/next-shop-code", requireAdmin, async (_req, res) => {
  res.json({ shopCode: await generateShopCode() });
});

router.get("/", requireAdmin, async (req, res) => {
  const q = String(req.query.q || "").trim();
  const filter = q ? { $or: [{ name: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") }, { shopCode: q }] } : {};
  const rows = await Business.find(filter).select("-coverImageUrl").sort({ createdAt: -1 });
  res.json(rows);
});

router.post("/", requireAdmin, async (req, res) => {
  const {
    name, logoUrl = "", address = "", description = "", category = "", services = "",
    accentColor = "", coverImageUrl = "", links = [], shopCode, active = true
  } = req.body || {};

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "Business name is required" });
  }
  if (name.trim().length > 120) return res.status(400).json({ message: "Business name must be 120 characters or fewer" });
  if (typeof active !== "boolean") return res.status(400).json({ message: "Activation status must be true or false" });
  if (typeof address !== "string" || address.length > 300) return res.status(400).json({ message: "Address must be 300 characters or fewer" });
  if (typeof description !== "string" || description.length > 500) return res.status(400).json({ message: "Description must be 500 characters or fewer" });
  if (typeof category !== "string" || category.length > 60) return res.status(400).json({ message: "Category must be 60 characters or fewer" });
  if (typeof services !== "string" || services.length > 200) return res.status(400).json({ message: "Services must be 200 characters or fewer" });
  if (typeof accentColor !== "string" || (accentColor.trim() && !/^#[0-9a-fA-F]{6}$/.test(accentColor.trim()))) {
    return res.status(400).json({ message: "Accent color must be a 6-digit hex color (e.g. #1B4332)" });
  }
  if (typeof logoUrl !== "string" || (logoUrl.trim() && !validImageValue(logoUrl.trim()))) {
    return res.status(400).json({ message: "Logo must be a valid http(s) URL or uploaded PNG/JPG/WebP image (max 300 KB)" });
  }
  if (typeof coverImageUrl !== "string" || (coverImageUrl.trim() && !validImageValue(coverImageUrl.trim()))) {
    return res.status(400).json({ message: "Cover image must be a valid http(s) URL or uploaded PNG/JPG/WebP image (max 300 KB)" });
  }
  if (!Array.isArray(links)) return res.status(400).json({ message: "Links must be an array" });
  if (links.length > 30) return res.status(400).json({ message: "A business can have at most 30 links" });

  const code = shopCode === undefined || shopCode === null || String(shopCode).trim() === ""
    ? await generateShopCode()
    : String(shopCode).trim();
  if (!/^\d{4}$/.test(code)) return res.status(400).json({ message: "Shop ID must be exactly 4 digits" });

  const allowedTypes = ["instagram", "whatsapp", "google_maps", "google_reviews", "website", "facebook", "youtube", "custom"];
  const normalizedLinks = [];
  for (const link of links) {
    if (!link || typeof link !== "object" || typeof link.label !== "string" || !link.label.trim()) {
      return res.status(400).json({ message: "Every business link needs a display name" });
    }
    if (link.label.trim().length > 80) return res.status(400).json({ message: "Link display names must be 80 characters or fewer" });
    if (typeof link.url !== "string" || !validUrl(link.url.trim())) {
      return res.status(400).json({ message: `Invalid URL for link: ${link.label}` });
    }
    const type = link.type || "custom";
    if (!allowedTypes.includes(type)) return res.status(400).json({ message: `Unsupported link type: ${type}` });
    normalizedLinks.push({ label: link.label.trim(), type, url: link.url.trim(), active: link.active !== false });
  }

  try {
    const business = await Business.create({
      businessId: await generateBusinessId(), shopCode: code,
      name: name.trim(), logoUrl: logoUrl.trim(),
      address: typeof address === "string" ? address.trim() : "",
      description: typeof description === "string" ? description.trim() : "",
      category: typeof category === "string" ? category.trim() : "",
      services: typeof services === "string" ? services.trim() : "",
      accentColor: typeof accentColor === "string" ? accentColor.trim() : "",
      coverImageUrl: typeof coverImageUrl === "string" ? coverImageUrl.trim() : "",
      links: normalizedLinks, active: active !== false
    });
    return res.status(201).json(business);
  } catch (error) {
    if (error?.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      return res.status(409).json({ message: field === "shopCode" ? "This shop ID is already assigned. Choose another 4-digit ID." : "A duplicate business identifier was generated. Please retry." });
    }
    throw error;
  }
});

router.get("/:id", requireAdmin, async (req, res) => {
  const business = await Business.findOne({ businessId: req.params.id });
  if (!business) return res.status(404).json({ message: "Business not found" });
  res.json(business);
});

router.put("/:id", requireAdmin, async (req, res) => {
  const business = await Business.findOne({ businessId: req.params.id });
  if (!business) return res.status(404).json({ message: "Business not found" });
  const { name, logoUrl, address, description, category, services, accentColor, coverImageUrl, links, active, shopCode } = req.body || {};
  if (name !== undefined && (typeof name !== "string" || !name.trim() || name.trim().length > 120)) return res.status(400).json({ message: "Business name must contain 1–120 characters" });
  if (address !== undefined && (typeof address !== "string" || address.length > 300)) return res.status(400).json({ message: "Address must be 300 characters or fewer" });
  if (description !== undefined && (typeof description !== "string" || description.length > 500)) return res.status(400).json({ message: "Description must be 500 characters or fewer" });
  if (category !== undefined && (typeof category !== "string" || category.length > 60)) return res.status(400).json({ message: "Category must be 60 characters or fewer" });
  if (services !== undefined && (typeof services !== "string" || services.length > 200)) return res.status(400).json({ message: "Services must be 200 characters or fewer" });
  if (accentColor !== undefined && (typeof accentColor !== "string" || (accentColor.trim() && !/^#[0-9a-fA-F]{6}$/.test(accentColor.trim())))) {
    return res.status(400).json({ message: "Accent color must be a 6-digit hex color (e.g. #1B4332)" });
  }
  if (active !== undefined && typeof active !== "boolean") return res.status(400).json({ message: "Activation status must be true or false" });
  if (shopCode !== undefined && String(shopCode) !== business.shopCode) {
    const nextCode = String(shopCode).trim();
    if (!/^\d{4}$/.test(nextCode)) return res.status(400).json({ message: "Shop ID must be exactly 4 digits" });
    if (await Business.exists({ shopCode: nextCode, _id: { $ne: business._id } })) return res.status(409).json({ message: "This shop ID is already assigned" });
    business.shopCode = nextCode;
  }
  if (name !== undefined) business.name = name.trim();
  if (logoUrl !== undefined) {
    if (typeof logoUrl !== "string" || (logoUrl.trim() && !validImageValue(logoUrl.trim()))) {
      return res.status(400).json({ message: "Logo must be a valid http(s) URL or uploaded PNG/JPG/WebP image (max 300 KB)" });
    }
    business.logoUrl = logoUrl.trim();
  }
  if (address !== undefined) business.address = address.trim();
  if (description !== undefined) business.description = description.trim();
  if (category !== undefined) business.category = category.trim();
  if (services !== undefined) business.services = services.trim();
  if (accentColor !== undefined) business.accentColor = accentColor.trim();
  if (coverImageUrl !== undefined) {
    if (typeof coverImageUrl !== "string" || (coverImageUrl.trim() && !validImageValue(coverImageUrl.trim()))) {
      return res.status(400).json({ message: "Cover image must be a valid http(s) URL or uploaded PNG/JPG/WebP image (max 300 KB)" });
    }
    business.coverImageUrl = coverImageUrl.trim();
  }
  if (active !== undefined) business.active = Boolean(active);
  if (links !== undefined) {
    if (!Array.isArray(links) || links.length > 30) return res.status(400).json({ message: "Links must be an array containing no more than 30 items" });
    const allowedTypes = ["instagram", "whatsapp", "google_maps", "google_reviews", "website", "facebook", "youtube", "custom"];
    const normalized = [];
    for (const link of links) {
      if (!link || typeof link.label !== "string" || !link.label.trim() || link.label.trim().length > 80) {
        return res.status(400).json({ message: "Every link needs a display name of 1–80 characters" });
      }
      if (typeof link.url !== "string" || !validUrl(link.url.trim())) {
        return res.status(400).json({ message: `Invalid URL for link: ${link.label}` });
      }
      const type = link.type || "custom";
      if (!allowedTypes.includes(type)) return res.status(400).json({ message: `Unsupported link type: ${type}` });
      const entry = { label: link.label.trim(), type, url: link.url.trim(), active: link.active !== false };
      if (link._id && mongoose.isValidObjectId(link._id)) entry._id = link._id;
      normalized.push(entry);
    }
    business.links = normalized;
  }
  try {
    await business.save();
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: "This shop ID is already assigned" });
    throw error;
  }
  res.json(business);
});

router.delete("/:id", requireAdmin, async (req, res) => {
  const deleted = await Business.findOneAndDelete({ businessId: req.params.id });
  if (!deleted) return res.status(404).json({ message: "Business not found" });
  await Scan.deleteMany({ businessId: req.params.id });
  res.json({ message: "Business deleted" });
});

export default router;
