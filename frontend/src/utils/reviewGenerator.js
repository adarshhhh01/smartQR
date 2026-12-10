function pickRandom(items) {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return items[buf[0] % items.length];
  }
  return items[Math.floor(Math.random() * items.length)];
}

function cleanPlace(address) {
  const trimmed = String(address || "").trim().replace(/\s+/g, " ");
  if (!trimmed || trimmed.length > 70) return "";
  return trimmed;
}

function cleanDetail(description) {
  const trimmed = String(description || "").trim().replace(/\s+/g, " ");
  if (!trimmed || trimmed.length > 90) return "";
  return trimmed.replace(/[.!?]+$/, "");
}

/**
 * Generates a unique, natural review tailored to the specific shop.
 * Uses crypto randomness and tracks the previous output per businessId
 * in sessionStorage so consecutive taps never repeat the same text.
 */
export function generateShopReview(business) {
  const name = String(business?.name || "this place").trim();
  const place = cleanPlace(business?.address);
  const detail = cleanDetail(business?.description);
  const storageKey = business?.businessId ? `smartqr_last_review_${business.businessId}` : null;

  let lastReview = "";
  try {
    if (storageKey) lastReview = sessionStorage.getItem(storageKey) || "";
  } catch {
    // Ignore storage access errors in private browsing.
  }

  const openers = [
    `Had a great experience at ${name}.`,
    `Visited ${name} recently and really liked it.`,
    `Really impressed with ${name}.`,
    `Wonderful visit to ${name}!`,
    `Super happy with the service at ${name}.`,
    `Had a smooth and pleasant visit at ${name}.`,
    `Always a pleasure visiting ${name}.`,
    `Five-star experience at ${name}.`
  ];

  const middles = [
    "The staff was polite, attentive, and genuinely helpful.",
    "Everything was well-organized and handled with real care.",
    "The quality and attention to detail really stood out.",
    "Friendly team, clean setup, and prompt service throughout.",
    "They took the time to listen and made sure everything was right.",
    "Great atmosphere and consistent quality from start to finish.",
    "Very professional team and a comfortable experience overall.",
    "Service was quick, courteous, and exceeded expectations."
  ];

  const extras = detail
    ? [
        `Loved what they offer (${detail}).`,
        `Great spot for ${detail.charAt(0).toLowerCase() + detail.slice(1)}.`,
        ""
      ]
    : ["", "", ""];

  const closers = [
    place ? `Definitely worth checking out if you're near ${place}.` : "Definitely worth checking out.",
    "Would gladly recommend them to friends and family.",
    "Will certainly be coming back again soon.",
    "Highly recommended if you're looking for reliable quality.",
    place ? `A go-to spot in ${place}.` : "Easily one of my favorite spots around.",
    "Thank you for the wonderful service!"
  ];

  let review = "";
  for (let attempt = 0; attempt < 6; attempt++) {
    const parts = [pickRandom(openers), pickRandom(middles)];
    const extra = pickRandom(extras);
    if (extra) parts.push(extra);
    parts.push(pickRandom(closers));
    review = parts.join(" ");
    if (review !== lastReview) break;
  }

  try {
    if (storageKey) sessionStorage.setItem(storageKey, review);
  } catch {
    // Ignore storage access errors.
  }

  return review;
}
