import crypto from "crypto";
import Business from "../models/Business.js";

export async function generateBusinessId() {
  let id;
  do { id = "BUS-" + crypto.randomBytes(5).toString("hex").toUpperCase(); }
  while (await Business.exists({ businessId: id }));
  return id;
}
export async function generateShopCode() {
  for (let i = 0; i < 100; i++) {
    const code = String(crypto.randomInt(0, 10000)).padStart(4, "0");
    if (!(await Business.exists({ shopCode: code }))) return code;
  }
  throw new Error("Unable to allocate a unique 4-digit code. Try again.");
}
