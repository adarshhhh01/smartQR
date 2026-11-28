import mongoose from "mongoose";
const scanSchema = new mongoose.Schema({
  businessId: { type: String, required: true, index: true },
  method: { type: String, enum: ["nfc", "qr", "code"], required: true },
  userAgent: { type: String, default: "" }
}, { timestamps: true });
export default mongoose.model("Scan", scanSchema);
