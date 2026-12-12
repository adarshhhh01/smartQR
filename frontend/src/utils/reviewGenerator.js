function pickRandomIndex(max) {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % max;
  }
  return Math.floor(Math.random() * max);
}

export const NICHE_LABELS = {
  perfume: "Perfume & Attar",
  bakery: "Bakery & Patisserie",
  cafe: "Cafe & Coffee House",
  jewellery: "Fine Jewellery",
  dental: "Dental Care",
  clothing: "Boutique & Apparel",
  salon: "Salon & Beauty",
  food: "Food & Dining",
  clinic: "Clinic & Healthcare",
  fitness: "Gym & Fitness",
  education: "Academy & Coaching",
  repair: "Repair & Service",
  retail: "Curated Store",
  other: "Featured Business"
};

export function detectNiche(business) {
  const explicit = String(business?.category || "").trim().toLowerCase();
  const text = `${business?.name || ""} ${business?.description || ""} ${business?.services || ""}`.toLowerCase();

  const isPerfume = /\b(perfume|perfumes|attar|attars|itr|itrs|fragrance|fragrances|scent|scents|oud|ouds|cologne)\b/.test(text);
  const isBakery = /\b(bakery|cake|cakes|pastry|pastries|cupcake|cupcakes|bread|confectionery|brownie|brownies|cookie|cookies)\b/.test(text);
  const isCafe = /\b(cafe|coffee|espresso|latte|cappuccino|mocha|chai|tea|bistro|roaster|roasters)\b/.test(text);
  const isJewellery = /\b(jewel|jewellery|jewelry|jeweller|jewellers|gold|silver|diamond|ornament|ornaments|bangle|bangles)\b/.test(text);
  const isDental = /\b(dental|dentist|orthodontist|braces|tooth|teeth)\b/.test(text);
  const isClothing = /\b(boutique|saree|sarees|lehenga|ethnic|apparel|clothing|fashion|garment|garments|tailor)\b/.test(text);

  if (explicit && REVIEWS_BY_NICHE[explicit]) {
    if (explicit === "food") {
      if (isBakery) return "bakery";
      if (isCafe) return "cafe";
      return "food";
    }
    if (explicit === "retail") {
      if (isPerfume) return "perfume";
      if (isJewellery) return "jewellery";
      if (isClothing) return "clothing";
      return "retail";
    }
    if (explicit === "clinic") {
      if (isDental) return "dental";
      return "clinic";
    }
    return explicit;
  }

  if (isPerfume) return "perfume";
  if (isBakery) return "bakery";
  if (isCafe) return "cafe";
  if (isJewellery) return "jewellery";
  if (isDental) return "dental";
  if (isClothing) return "clothing";

  if (/\b(salon|parlour|parlor|beauty|makeup|hair|haircut|bridal|spa|nail|nails|grooming|barber|keratin|facial|facials)\b/.test(text)) return "salon";
  if (/\b(restaurant|food|pizza|burger|burgers|kitchen|dhaba|sweet|sweets|dine|dining|biryani|chinese|thali|pasta)\b/.test(text)) return "food";
  if (/\b(clinic|doctor|hospital|medical|pharmacy|physio|skin|derma|eye\s+care|healthcare|therapy)\b/.test(text)) return "clinic";
  if (/\b(gym|fitness|yoga|crossfit|pilates|workout|workouts|zumba)\b/.test(text)) return "fitness";
  if (/\b(academy|classes|coaching|tuition|institute|school|course|courses)\b/.test(text)) return "education";
  if (/\b(repair|mobile\s+repair|laptop\s+repair|service\s+center|garage|mechanic|auto\s+care)\b/.test(text)) return "repair";
  if (/\b(store|mart|shop|emporium|showroom|gift|gifts)\b/.test(text)) return "retail";
  return "other";
}

function parseServices(rawServices) {
  return String(rawServices || "")
    .split(/[,/|]+/)
    .map((s) => s.trim().replace(/^and\s+/i, ""))
    .filter((s) => s.length >= 2 && s.length <= 40 && !/^(as|the|a|an|in|on|for|with|to|of)\b/i.test(s));
}

// Only extract known clean noun phrases from prose descriptions—never raw sentence fragments.
const KNOWN_DESCRIPTION_TOPICS = [
  // Cafe & Food
  "specialty coffee", "cold coffee", "espresso", "cappuccino", "latte", "artisanal coffee",
  "brewed coffee", "matcha", "chai", "pastries", "sandwiches", "pasta", "pizza", "burgers",
  "snacks", "desserts", "cakes", "custom cakes", "fresh bakes", "brownies", "cookies",
  // Perfume & Retail
  "luxury perfumes", "Arabian ouds", "traditional itrs", "attar", "fragrances",
  "long-lasting scents", "gift sets", "ethnic wear", "sarees", "lehengas",
  "bridal jewellery", "gold jewellery", "silver jewellery",
  // Salon & Wellness
  "bridal makeup", "hair styling", "haircuts", "keratin treatments", "hair spa",
  "facials", "skin care", "nail art", "grooming",
  // Clinic / Fitness / Education / Repair
  "dental checkups", "teeth cleaning", "root canal treatment", "skin consultation",
  "personal training", "yoga classes", "coaching", "practical training", "mobile repair", "laptop repair"
];

function extractKnownTopics(description) {
  const text = String(description || "").toLowerCase();
  if (!text) return [];
  return KNOWN_DESCRIPTION_TOPICS.filter((topic) => {
    const escaped = topic.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(text);
  });
}

const DEFAULT_SERVICES = {
  perfume: ["fragrances", "attar", "perfume collection", "long-lasting scents", "gift sets"],
  bakery: ["cakes", "pastries", "fresh bakes", "custom cakes", "snacks"],
  cafe: ["coffee", "cold coffee", "snacks", "chai", "sandwiches"],
  jewellery: ["designs", "jewellery collection", "earrings and sets", "bridal jewellery"],
  dental: ["dental checkup", "teeth cleaning", "treatment", "consultation"],
  clothing: ["collection", "ethnic wear", "outfits", "fabrics and designs"],
  salon: ["haircut", "hair styling", "bridal makeup", "facials", "hair spa", "grooming"],
  food: ["food", "snacks", "lunch", "dinner", "desserts"],
  clinic: ["consultation", "checkups", "treatment", "care"],
  fitness: ["workouts", "personal training", "gym sessions", "fitness"],
  education: ["classes", "training", "coaching", "practical sessions"],
  repair: ["repair work", "servicing", "diagnostics", "checkups"],
  retail: ["collection", "products", "designs", "selection"],
  other: ["service", "work", "experience"]
};

const REVIEWS_BY_NICHE = {
  perfume: [
    ({ name, s }) => `Had a lovely experience at ${name}. Their ${s} has so much variety, and every scent feels distinct and long-lasting. The warm, patient hospitality made picking one really enjoyable.`,
    ({ s }) => `Stopped by to check out their ${s} and ended up finding a great everyday scent. They let you test calmly without rushing or pushing anything.`,
    ({ shortName, s }) => `If you appreciate good ${s}, ${shortName} is well worth a visit. Nice range for both daily wear and gifting, plus genuinely helpful guidance.`,
    ({ s }) => `Really impressed with the ${s} here. Clean presentation, authentic notes that actually stay, and very friendly people running the store.`,
    ({ name }) => `Visited ${name} for the first time today—such a pleasant store. Warm hospitality and a thoughtfully curated fragrance range.`
  ],
  bakery: [
    ({ name, s }) => `Picked up ${s} from ${name} and everything tasted super fresh and light. Not overly sweet either, just well balanced.`,
    ({ s }) => `Loved the ${s} here. Smells amazing the moment you walk in, and the staff packs everything neatly.`,
    ({ shortName, s }) => `Ordered ${s} from ${shortName} for a family occasion and everyone asked where it was from. Freshly made and right on time.`,
    ({ s }) => `Great ${s} and a very clean display. Easily one of the better bakeries around here.`
  ],
  cafe: [
    ({ name, s }) => `Dropped into ${name} for ${s} and ended up staying longer because the vibe is so relaxed. Good music, cozy seating, and polite staff.`,
    ({ s }) => `Really good ${s}—prepared properly and served fresh. Nice spot to catch up with friends or get a little work done.`,
    ({ shortName, s }) => `Stopped by ${shortName} for ${s} and loved it. Friendly service, fair prices, and zero rush.`,
    ({ s }) => `Clean cafe with genuinely tasty ${s}. Definitely coming back soon.`,
    ({ name }) => `Really liked the atmosphere at ${name}. Warm service, comfortable seating, and a great spot to unwind.`
  ],
  jewellery: [
    ({ name, s }) => `Visited ${name} to look at their ${s} and really liked the finishing and variety. Staff showed designs patiently without any pressure.`,
    ({ s }) => `Beautiful ${s} with both subtle daily pieces and festive options. Transparent pricing and a very welcoming store.`,
    ({ shortName, s }) => `Found just what we were looking for at ${shortName}. Neat ${s} and courteous, trustworthy service.`
  ],
  dental: [
    ({ name, s }) => `Visited ${name} for ${s} and felt completely comfortable. The dentist explained everything calmly and kept the visit gentle.`,
    ({ s }) => `Very hygienic clinic and minimal wait time for ${s}. Appreciated the honest advice without unnecessary treatments.`,
    ({ shortName, s }) => `Had a smooth ${s} visit at ${shortName}. Clean equipment, patient doctor, and reassuring staff.`
  ],
  clothing: [
    ({ name, s }) => `Checked out ${name} for ${s} and really liked the fabric quality and colors. Staff was patient showing different sizes and styles.`,
    ({ s }) => `Nice ${s} with fresh designs and reasonable pricing. Comfortable trial room and helpful team.`,
    ({ shortName, s }) => `Picked up a couple of outfits from ${shortName}. Great ${s} and a relaxed shopping experience.`
  ],
  salon: [
    ({ name, s }) => `Went to ${name} for ${s} and really liked how it turned out. They actually listen to what you want instead of rushing through it.`,
    ({ s }) => `Got ${s} done here today. Clean space, polite staff, and the finishing was really neat.`,
    ({ shortName, s }) => `Tried ${shortName} for ${s} after a friend suggested it. Glad I went—everything felt relaxed and well done.`,
    ({ s }) => `Honestly had a very comfortable experience here with ${s}. They use good products and explain things clearly without pushing extras.`,
    ({ name, s }) => `Visited ${name} recently for ${s}. Didn't have to wait long, pricing felt fair, and I walked out happy with the result.`
  ],
  food: [
    ({ name, s }) => `Stopped by ${name} for ${s} and everything tasted fresh. Service was quick even with a few tables full.`,
    ({ s }) => `Really enjoyed the ${s} here. Good portions for the price and a nice, easygoing vibe.`,
    ({ shortName, s }) => `Dropped into ${shortName} over the weekend for ${s}. Hot, fresh, and friendly staff—would definitely go again.`,
    ({ s }) => `Loved the ${s}. Clean seating, polite service, and consistent taste.`
  ],
  clinic: [
    ({ name, s }) => `Visited ${name} for ${s} and felt very comfortable. The doctor listened properly and explained everything clearly without hurrying.`,
    ({ s }) => `Clean clinic and smooth appointment handling for ${s}. Minimal wait time and helpful staff.`,
    ({ shortName, s }) => `Appreciate how patient and reassuring the team at ${shortName} was during my ${s}. Honest advice and a calm setup.`
  ],
  fitness: [
    ({ name, s }) => `Been going to ${name} for ${s} and really like the atmosphere. Equipment is well kept and trainers pay attention to form.`,
    ({ s }) => `Good place for regular ${s}. Clean floor, decent crowd, and doesn't feel overly crowded.`,
    ({ shortName, s }) => `Joined ${shortName} for ${s} recently. Coaches are approachable and guide beginners well.`
  ],
  education: [
    ({ name, s }) => `Joined ${name} for ${s} and found the teaching very clear and practical. Doubts are answered patiently.`,
    ({ s }) => `What I liked most about their ${s} is the personal attention. Teachers actually check if you've understood before moving on.`,
    ({ shortName, s }) => `${shortName} is a good place if you're looking for structured ${s}. Supportive faculty and a focused environment.`
  ],
  repair: [
    ({ name, s }) => `Took my device to ${name} for ${s} and they sorted it out quicker than I expected. Fair quote upfront and no hidden charges.`,
    ({ s }) => `Honest ${s}. They explained what the actual issue was instead of pushing unnecessary parts.`,
    ({ shortName, s }) => `Got ${s} done at ${shortName}. Neat work, polite technician, and delivered on time.`
  ],
  retail: [
    ({ name, s }) => `Had a really lovely visit to ${name}. Their ${s} has great variety, and the owner's warm, helpful nature made it even nicer.`,
    ({ s }) => `Stopped in to check out their ${s} and found exactly what I needed. Good quality, fair prices, and no pushy sales talk.`,
    ({ shortName, s }) => `If you're looking for good ${s}, ${shortName} is worth checking out. Patient staff who happily show options.`
  ],
  other: [
    ({ name, s }) => `Had a smooth experience at ${name}. Good ${s}, polite staff, and everything was handled on time.`,
    ({ s }) => `Visited here recently and really liked their ${s}. Friendly people and fair pricing.`,
    ({ shortName }) => `${shortName} is a very welcoming place. Clean setup, attentive service, and easy to deal with.`
  ]
};

/**
 * Generates an organic, grammatically clean review tailored to the shop's
 * niche, explicit services, and matched topics from Short description.
 */
export function generateShopReview(business) {
  const name = String(business?.name || "this place").trim();
  const shortName = name.split(/\s+/).slice(0, 2).join(" ");
  const niche = detectNiche(business);
  const templates = REVIEWS_BY_NICHE[niche] || REVIEWS_BY_NICHE.other;

  const customServices = parseServices(business?.services);
  const matchedTopics = extractKnownTopics(business?.description);
  const combinedPool = [...new Set([...customServices, ...matchedTopics])];
  const servicePool = combinedPool.length ? combinedPool : DEFAULT_SERVICES[niche] || DEFAULT_SERVICES.other;

  const deckKey = business?.businessId ? `smartqr_review_deck_${business.businessId}` : null;
  let seen = [];
  try {
    if (deckKey) {
      const raw = sessionStorage.getItem(deckKey);
      if (raw) seen = JSON.parse(raw);
      if (!Array.isArray(seen) || seen.length >= templates.length) seen = [];
    }
  } catch {
    seen = [];
  }

  const available = templates.map((_, idx) => idx).filter((idx) => !seen.includes(idx));
  const chosenIdx = available[pickRandomIndex(available.length)];
  const chosenService = servicePool[pickRandomIndex(servicePool.length)];

  try {
    if (deckKey) {
      sessionStorage.setItem(deckKey, JSON.stringify([...seen, chosenIdx]));
    }
  } catch {
    // Ignore storage errors.
  }

  return templates[chosenIdx]({ name, shortName, s: chosenService });
}
