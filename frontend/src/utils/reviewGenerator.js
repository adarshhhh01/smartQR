function pickRandom(items) {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return items[buf[0] % items.length];
  }
  return items[Math.floor(Math.random() * items.length)];
}

function detectCategory(business) {
  const explicit = String(business?.category || "").trim().toLowerCase();
  if (explicit && CATEGORY_DATA[explicit]) return explicit;

  const text = `${business?.name || ""} ${business?.description || ""} ${business?.services || ""}`.toLowerCase();
  if (/(salon|parlour|parlor|beauty|makeup|hair|bridal|spa|nail|grooming|barber)/.test(text)) return "salon";
  if (/(cafe|coffee|tea|chai|restaurant|bakery|cake|food|pizza|burger|bistro|kitchen|dhaba|sweet|dine)/.test(text)) return "food";
  if (/(clinic|dental|dentist|doctor|hospital|medical|pharmacy|physio|skin|derma|eye|care)/.test(text)) return "clinic";
  if (/(gym|fitness|yoga|crossfit|pilates|workout|training)/.test(text)) return "fitness";
  if (/(academy|classes|coaching|tuition|institute|school|course|learn)/.test(text)) return "education";
  if (/(repair|mobile|laptop|phone|computer|auto|car|bike|garage|service center|electronic)/.test(text)) return "repair";
  if (/(boutique|fashion|cloth|saree|garment|jewel|shoe|footwear|gift|store|mart|shop)/.test(text)) return "retail";
  return "other";
}

function parseServices(rawServices) {
  return String(rawServices || "")
    .split(/[,/|]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 40);
}

const CATEGORY_DATA = {
  salon: {
    services: ["haircut", "styling", "makeup", "facial", "hair spa", "grooming"],
    templates: [
      (s, n) => `Went in for ${s} and honestly loved how it turned out. Staff actually listens to what you want.`,
      (s, n) => `Got ${s} done here today. Super neat work, clean setup, and didn't feel rushed at all.`,
      (s, n) => `Tried ${n} for ${s} on a friend's suggestion and I'm glad I did. Very happy with the result.`,
      (s, n) => `Clean place and polite staff. My ${s} came out really well and pricing is fair too.`,
      (s, n) => `Had a relaxing session for ${s}. They use good products and explain everything nicely.`,
      (s, n) => `Best spot around for ${s}. Booking was easy and the team is warm and professional.`
    ]
  },
  food: {
    services: ["food", "coffee", "snacks", "lunch", "dinner", "desserts"],
    templates: [
      (s, n) => `Stopped by for ${s} and everything tasted fresh. Service was quick even though it was busy.`,
      (s, n) => `Really good ${s} and a nice chill vibe. Portions are generous for the price.`,
      (s, n) => `Tried ${n} with friends for ${s}—zero complaints, we'll definitely be back.`,
      (s, n) => `Loved the ${s} here. Clean seating, polite staff, and everything came out hot and fresh.`,
      (s, n) => `One of my favorite spots for ${s}. Consistent taste every time I visit.`,
      (s, n) => `Great ${s} and cozy atmosphere. Worth dropping by if you're nearby.`
    ]
  },
  clinic: {
    services: ["consultation", "checkup", "treatment", "care"],
    templates: [
      (s, n) => `Visited for a ${s} and felt very comfortable. The doctor explains everything clearly without rushing.`,
      (s, n) => `Clean clinic and well-managed appointments. Got my ${s} done smoothly with minimal wait time.`,
      (s, n) => `Really appreciate how patient and caring the team at ${n} is during ${s}.`,
      (s, n) => `Had a good experience with my ${s}. Hygienic setup and helpful staff at the desk.`,
      (s, n) => `Honest advice and proper ${s}. Felt well taken care of from start to finish.`
    ]
  },
  fitness: {
    services: ["workouts", "training", "gym sessions", "fitness"],
    templates: [
      (s, n) => `Great equipment and clean floor for ${s}. Trainers actually pay attention to your form.`,
      (s, n) => `Joined ${n} for ${s} a while back and love the energy here. Never feels overcrowded.`,
      (s, n) => `Well-maintained machines, hygienic washrooms, and supportive coaches for ${s}.`,
      (s, n) => `Solid place for regular ${s}. Good crowd and motivating atmosphere.`
    ]
  },
  education: {
    services: ["classes", "training", "coaching", "sessions"],
    templates: [
      (s, n) => `Teachers here explain concepts really well during ${s} and clear doubts patiently.`,
      (s, n) => `Joined ${n} for ${s} and learned a lot of practical things, not just theory.`,
      (s, n) => `Supportive faculty and a good learning environment for ${s}. Glad I joined here.`,
      (s, n) => `Very structured ${s} and personal attention to every student. Definitely recommend.`
    ]
  },
  repair: {
    services: ["repair", "servicing", "checkup", "fixing"],
    templates: [
      (s, n) => `Got my ${s} done quickly and at a fair price. No unnecessary add-ons or delays.`,
      (s, n) => `Honest diagnosis and neat ${s} work. Everything is working smoothly now.`,
      (s, n) => `Took it to ${n} for ${s}—they explained the issue upfront and delivered on time.`,
      (s, n) => `Reliable ${s} service. Transparent pricing and polite staff.`
    ]
  },
  retail: {
    services: ["collection", "shopping", "designs", "quality"],
    templates: [
      (s, n) => `Nice ${s} and reasonable prices. Staff showed options patiently without pushing.`,
      (s, n) => `Found exactly what I was looking for at ${n}. Good ${s} and helpful service.`,
      (s, n) => `Good variety in their ${s} and neat quality. Worth visiting before buying elsewhere.`,
      (s, n) => `Friendly store and fresh ${s}. Had a smooth shopping experience.`
    ]
  },
  other: {
    services: ["service", "visit", "experience"],
    templates: [
      (s, n) => `Had a really good ${s} here. Polite people and everything was handled smoothly.`,
      (s, n) => `Visited ${n} today and had a great ${s}. Fair pricing and helpful staff.`,
      (s, n) => `Quick, friendly, and no-hassle ${s}. Would happily come back again.`,
      (s, n) => `Clean place and genuine service. Glad I chose ${n}.`
    ]
  }
};

const SHORT_FOLLOWUPS = [
  "",
  "",
  "Would definitely recommend.",
  "Will visit again soon.",
  "5 stars from me.",
  "Really appreciate the service.",
  "Totally worth it."
];

/**
 * Generates a natural, casual, service-specific Google review for a shop.
 * Uses business.services + category (or auto-detects from name/description)
 * and avoids repeating the previous output per businessId.
 */
export function generateShopReview(business) {
  const fullName = String(business?.name || "this place").trim();
  // Use a shorter natural name if the business name is long (e.g. "Muskan Salon" or "here")
  const shortName = fullName.split(/\s+/).slice(0, 2).join(" ");
  const category = detectCategory(business);
  const data = CATEGORY_DATA[category] || CATEGORY_DATA.other;
  const customServices = parseServices(business?.services);
  const servicePool = customServices.length ? customServices : data.services;

  const storageKey = business?.businessId ? `smartqr_last_review_${business.businessId}` : null;
  let lastReview = "";
  try {
    if (storageKey) lastReview = sessionStorage.getItem(storageKey) || "";
  } catch {
    // Ignore storage errors.
  }

  let review = "";
  for (let attempt = 0; attempt < 8; attempt++) {
    const service = pickRandom(servicePool);
    const template = pickRandom(data.templates);
    const base = template(service, shortName);
    const followup = pickRandom(SHORT_FOLLOWUPS);
    review = followup ? `${base} ${followup}` : base;
    if (review !== lastReview) break;
  }

  try {
    if (storageKey) sessionStorage.setItem(storageKey, review);
  } catch {
    // Ignore storage errors.
  }

  return review;
}
