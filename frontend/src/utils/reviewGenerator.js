function pickRandomIndex(max) {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function detectCategory(business) {
  const explicit = String(business?.category || "").trim().toLowerCase();
  if (explicit && REVIEWS_BY_CATEGORY[explicit]) return explicit;

  const text = `${business?.name || ""} ${business?.description || ""} ${business?.services || ""}`.toLowerCase();
  if (/(salon|parlour|parlor|beauty|makeup|hair|bridal|spa|nail|grooming|barber|keratin|facial)/.test(text)) return "salon";
  if (/(cafe|coffee|tea|chai|restaurant|bakery|cake|food|pizza|burger|bistro|kitchen|dhaba|sweet|dine|pastry)/.test(text)) return "food";
  if (/(clinic|dental|dentist|doctor|hospital|medical|pharmacy|physio|skin|derma|eye|care|therapy)/.test(text)) return "clinic";
  if (/(gym|fitness|yoga|crossfit|pilates|workout|training|zumba)/.test(text)) return "fitness";
  if (/(academy|classes|coaching|tuition|institute|school|course|learn|training)/.test(text)) return "education";
  if (/(repair|mobile|laptop|phone|computer|auto|car|bike|garage|service center|electronic)/.test(text)) return "repair";
  if (/(perfume|attar|fragrance|boutique|fashion|cloth|saree|garment|jewel|shoe|footwear|gift|store|mart|shop)/.test(text)) return "retail";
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
    .replace(/^(we\s+(offer|provide|specialize\s+in)|specializing\s+in|known\s+for|offering|welcome\s+to\s+[^,.]+[,.\s]*)/i, "");

  if (!cleaned) return [];

  return cleaned
    .split(/[.,;|/]+|\band\b/i)
    .map((part) => part.trim().replace(/^(a|an|the|for|with|in|of)\s+/i, ""))
    .filter((part) => part.length >= 3 && part.length <= 42)
    .map((part) => part.charAt(0).toLowerCase() + part.slice(1));
}

const DEFAULT_SERVICES = {
  salon: ["haircut", "hair styling", "bridal makeup", "facial", "hair spa", "grooming"],
  food: ["coffee", "snacks", "lunch", "desserts", "fresh food", "dinner"],
  clinic: ["consultation", "checkup", "treatment", "dental care"],
  fitness: ["workouts", "personal training", "gym sessions", "fitness"],
  education: ["classes", "training", "coaching", "practical sessions"],
  repair: ["repair", "servicing", "checkup", "diagnostics"],
  retail: ["collection", "products", "designs", "selection"],
  other: ["service", "work", "experience"]
};

// Structurally distinct, conversational reviews with varied lengths and angles.
// {s} = specific service or highlight from Short description; {name} / {shortName} = shop name.
const REVIEWS_BY_CATEGORY = {
  salon: [
    ({ name, s }) => `Went to ${name} for ${s} and really liked how it turned out. They actually listen to what you want instead of rushing through it.`,
    ({ s }) => `Got ${s} done here today. Clean space, polite staff, and the finishing was really neat.`,
    ({ shortName, s }) => `Tried ${shortName} for ${s} after a friend suggested it. Glad I went—everything felt relaxed and well done.`,
    ({ s }) => `Honestly had a very comfortable experience here for ${s}. They use good products and explain things clearly without pushing extras.`,
    ({ name, s }) => `Visited ${name} recently for ${s}. Didn't have to wait long, pricing felt fair, and I walked out happy with the result.`,
    ({ s }) => `My sister and I came in for ${s} and both of us loved the work. Warm people and a very tidy place.`,
    ({ name }) => `Really pleasant visit to ${name}. Everyone was courteous and patient, and the whole atmosphere feels welcoming.`
  ],
  food: [
    ({ name, s }) => `Stopped by ${name} for ${s} and everything tasted fresh. Service was quick even with a few tables full.`,
    ({ s }) => `Really enjoyed the ${s} here. Good portions for the price and a nice, easygoing vibe to sit and chat.`,
    ({ shortName, s }) => `Dropped into ${shortName} over the weekend for ${s}. Hot, fresh, and friendly staff—would definitely go again.`,
    ({ s }) => `Loved the ${s}. Clean seating, polite service, and consistent taste.`,
    ({ name }) => `${name} is a solid spot when you want good food without any fuss. Always consistent and welcoming.`,
    ({ s }) => `Tried their ${s} today and was pleasantly surprised. Simple, fresh, and worth the visit.`
  ],
  clinic: [
    ({ name, s }) => `Visited ${name} for ${s} and felt very comfortable. The doctor listened properly and explained everything clearly without hurrying.`,
    ({ s }) => `Clean clinic and smooth appointment handling. Got my ${s} done without a long wait.`,
    ({ shortName, s }) => `Appreciate how patient and reassuring the team at ${shortName} was during my ${s}. Honest advice and a calm setup.`,
    ({ s }) => `Had a good experience here for ${s}. Hygienic rooms and helpful staff at the desk.`,
    ({ name }) => `Always reassuring visiting ${name}. Clear guidance, gentle care, and fair fees.`
  ],
  fitness: [
    ({ name, s }) => `Been going to ${name} for ${s} and really like the atmosphere. Equipment is well kept and trainers pay attention to form.`,
    ({ s }) => `Good place for regular ${s}. Clean floor, decent crowd, and doesn't feel overly crowded.`,
    ({ shortName, s }) => `Joined ${shortName} for ${s} recently. Coaches are approachable and guide beginners well without any pressure.`,
    ({ name }) => `Solid gym with everything you need for a proper workout. Neat washrooms and helpful staff.`
  ],
  education: [
    ({ name, s }) => `Joined ${name} for ${s} and found the teaching very clear and practical. Doubts are answered patiently.`,
    ({ s }) => `What I liked most about their ${s} is the personal attention. Teachers actually check if you've understood before moving on.`,
    ({ shortName, s }) => `${shortName} is a good place if you're looking for structured ${s}. Supportive faculty and a focused environment.`,
    ({ name }) => `Very helpful mentors at ${name}. Good learning environment and consistent guidance.`
  ],
  repair: [
    ({ name, s }) => `Took my stuff to ${name} for ${s} and they sorted it out quicker than I expected. Fair quote upfront and no hidden charges.`,
    ({ s }) => `Honest ${s} work. They explained what the actual issue was instead of pushing unnecessary parts.`,
    ({ shortName, s }) => `Got my ${s} done at ${shortName}. Neat work, polite technician, and delivered on time.`,
    ({ name }) => `Dependable place. Clear communication, reasonable pricing, and everything works smoothly now.`
  ],
  retail: [
    ({ name, s }) => `Had a really lovely visit to ${name}. Their ${s} has great variety, and the owner's warm, helpful nature made it even nicer.`,
    ({ s }) => `Stopped in to check out their ${s} and found exactly what I needed. Good quality, fair prices, and no pushy sales talk.`,
    ({ shortName, s }) => `If you're looking for good ${s}, ${shortName} is worth checking out. Patient staff who happily show options.`,
    ({ s }) => `Nice variety in their ${s}. Clean display, honest pricing, and a very pleasant shopping experience.`,
    ({ name }) => `First time visiting ${name} and really liked the vibe. Warm hospitality and a well-picked collection.`
  ],
  other: [
    ({ name, s }) => `Had a smooth experience at ${name}. Good ${s}, polite staff, and everything was handled on time.`,
    ({ s }) => `Visited here recently and really liked their ${s}. Friendly people and fair pricing.`,
    ({ shortName }) => `${shortName} is a very welcoming place. Clean setup, attentive service, and easy to deal with.`,
    ({ s }) => `Quick, courteous, and dependable ${s}. Glad I stopped by.`,
    ({ name }) => `Really good experience at ${name}. Helpful team and zero hassle.`
  ]
};

/**
 * Generates an organic, non-repeating review tailored to the shop's
 * category, services, and Short description.
 */
export function generateShopReview(business) {
  const name = String(business?.name || "this place").trim();
  const shortName = name.split(/\s+/).slice(0, 2).join(" ");
  const category = detectCategory(business);
  const templates = REVIEWS_BY_CATEGORY[category] || REVIEWS_BY_CATEGORY.other;

  const customServices = parseServices(business?.services);
  const descHighlights = extractDescriptionHighlights(business?.description);
  const combinedPool = [...customServices, ...descHighlights];
  const servicePool = combinedPool.length ? combinedPool : DEFAULT_SERVICES[category] || DEFAULT_SERVICES.other;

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
