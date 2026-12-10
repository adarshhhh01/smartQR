function pickRandomIndex(max) {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function detectNiche(business) {
  const explicit = String(business?.category || "").trim().toLowerCase();
  const text = `${business?.name || ""} ${business?.description || ""} ${business?.services || ""}`.toLowerCase();

  // Specific sub-niches detected from description, name, or services
  if (/(perfume|attar|fragrance|scent|oud|cologne|deodorant)/.test(text)) return "perfume";
  if (/(bakery|cake|pastry|pastries|cupcake|bread|confectionery)/.test(text)) return "bakery";
  if (/(cafe|coffee|espresso|latte|chai|tea|bistro)/.test(text)) return "cafe";
  if (/(jewel|gold|silver|diamond|ornament|bangle)/.test(text)) return "jewellery";
  if (/(dental|dentist|orthodont|braces|tooth|teeth)/.test(text)) return "dental";
  if (/(boutique|saree|lehenga|ethnic|apparel|clothing|fashion|garment|tailor)/.test(text)) return "clothing";

  if (explicit && REVIEWS_BY_NICHE[explicit]) return explicit;

  if (/(salon|parlour|parlor|beauty|makeup|hair|bridal|spa|nail|grooming|barber|keratin|facial)/.test(text)) return "salon";
  if (/(restaurant|food|pizza|burger|kitchen|dhaba|sweet|dine|biryani|chinese|thali)/.test(text)) return "food";
  if (/(clinic|doctor|hospital|medical|pharmacy|physio|skin|derma|eye|care|therapy)/.test(text)) return "clinic";
  if (/(gym|fitness|yoga|crossfit|pilates|workout|training|zumba)/.test(text)) return "fitness";
  if (/(academy|classes|coaching|tuition|institute|school|course|learn)/.test(text)) return "education";
  if (/(repair|mobile|laptop|phone|computer|auto|car|bike|garage|service center|electronic)/.test(text)) return "repair";
  if (/(store|mart|shop|emporium|showroom|gift)/.test(text)) return "retail";
  return "other";
}

function parseServices(rawServices) {
  return String(rawServices || "")
    .split(/[,/|]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 45);
}

function extractDescriptionHighlights(description) {
  const cleaned = String(description || "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(we\s+(are|offer|provide|specialize\s+in)|this\s+is\s+(a|an)|specializing\s+in|known\s+for|offering|welcome\s+to\s+[^,.]+[,.\s]*)/i, "");

  if (!cleaned) return [];

  return cleaned
    .split(/[.,;|/]+|\band\b/i)
    .map((part) => part.trim().replace(/^(a|an|the|for|with|in|of)\s+/i, ""))
    .filter(
      (part) =>
        part.length >= 3 &&
        part.length <= 42 &&
        !/^(perfume\s+shop|salon|cafe|bakery|clinic|gym|academy|store|shop|restaurant)$/i.test(part)
    )
    .map((part) => part.charAt(0).toLowerCase() + part.slice(1));
}

const DEFAULT_SERVICES = {
  perfume: ["fragrances", "attar", "perfume collection", "long-lasting scents", "gift sets"],
  bakery: ["cakes", "pastries", "fresh bakes", "custom cakes", "snacks"],
  cafe: ["coffee", "cold coffee", "snacks", "chai", "sandwiches"],
  jewellery: ["designs", "jewellery collection", "earrings and sets", "bridal jewellery"],
  dental: ["dental checkup", "cleaning", "treatment", "consultation"],
  clothing: ["collection", "ethnic wear", "outfits", "fabrics and designs"],
  salon: ["haircut", "hair styling", "bridal makeup", "facial", "hair spa", "grooming"],
  food: ["food", "snacks", "lunch", "dinner", "desserts"],
  clinic: ["consultation", "checkup", "treatment", "care"],
  fitness: ["workouts", "personal training", "gym sessions", "fitness"],
  education: ["classes", "training", "coaching", "practical sessions"],
  repair: ["repair", "servicing", "checkup", "diagnostics"],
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
    ({ name, s }) => `Picked up ${s} from ${name} and everything tasted super fresh and light. Not overly sweet either, just balanced.`,
    ({ s }) => `Loved the ${s} here. Smells amazing the moment you walk in, and the staff packs everything neatly.`,
    ({ shortName, s }) => `Ordered ${s} from ${shortName} for a family occasion and everyone asked where it was from. Freshly made and right on time.`,
    ({ s }) => `Great ${s} and very clean display. Easily one of the better bakeries around here.`
  ],
  cafe: [
    ({ name, s }) => `Dropped into ${name} for ${s} and ended up staying longer because the vibe is so relaxed. Good music, cozy seating, and polite staff.`,
    ({ s }) => `Really good ${s}—brewed properly and served hot. Nice spot to catch up with friends or get a little work done.`,
    ({ shortName, s }) => `Stopped by ${shortName} for ${s} and loved it. Friendly service, fair prices, and zero rush.`,
    ({ s }) => `Clean cafe with genuinely tasty ${s}. Definitely coming back soon.`
  ],
  jewellery: [
    ({ name, s }) => `Visited ${name} to look at their ${s} and really liked the finishing and variety. Staff showed designs patiently without any pressure.`,
    ({ s }) => `Beautiful ${s} with both subtle daily pieces and festive options. Transparent pricing and a very welcoming store.`,
    ({ shortName, s }) => `Found just what we were looking for at ${shortName}. Neat ${s} and courteous, trustworthy service.`
  ],
  dental: [
    ({ name, s }) => `Visited ${name} for ${s} and felt completely comfortable. The dentist explained everything calmly and kept the procedure gentle.`,
    ({ s }) => `Very hygienic clinic and minimal wait time for my ${s}. Appreciated the honest advice without unnecessary treatments.`,
    ({ shortName, s }) => `Had a smooth ${s} at ${shortName}. Clean equipment, patient doctor, and reassuring staff.`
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
    ({ s }) => `Honestly had a very comfortable experience here for ${s}. They use good products and explain things clearly without pushing extras.`,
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
    ({ s }) => `Clean clinic and smooth appointment handling. Got my ${s} done without a long wait.`,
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
    ({ name, s }) => `Took my stuff to ${name} for ${s} and they sorted it out quicker than I expected. Fair quote upfront and no hidden charges.`,
    ({ s }) => `Honest ${s} work. They explained what the actual issue was instead of pushing unnecessary parts.`,
    ({ shortName, s }) => `Got my ${s} done at ${shortName}. Neat work, polite technician, and delivered on time.`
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
 * Generates an organic, non-repeating review tailored to the shop's
 * detected niche (from Short description, name, or category) and services.
 */
export function generateShopReview(business) {
  const name = String(business?.name || "this place").trim();
  const shortName = name.split(/\s+/).slice(0, 2).join(" ");
  const niche = detectNiche(business);
  const templates = REVIEWS_BY_NICHE[niche] || REVIEWS_BY_NICHE.other;

  const customServices = parseServices(business?.services);
  const descHighlights = extractDescriptionHighlights(business?.description);
  const combinedPool = [...customServices, ...descHighlights];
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
