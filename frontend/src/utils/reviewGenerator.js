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
  if (/(salon|parlour|parlor|beauty|makeup|hair|bridal|spa|nail|grooming|barber)/.test(text)) return "salon";
  if (/(cafe|coffee|tea|chai|restaurant|bakery|cake|food|pizza|burger|bistro|kitchen|dhaba|sweet|dine)/.test(text)) return "food";
  if (/(clinic|dental|dentist|doctor|hospital|medical|pharmacy|physio|skin|derma|eye|care)/.test(text)) return "clinic";
  if (/(gym|fitness|yoga|crossfit|pilates|workout|training)/.test(text)) return "fitness";
  if (/(academy|classes|coaching|tuition|institute|school|course|learn)/.test(text)) return "education";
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

const DEFAULT_SERVICES = {
  salon: ["hair styling", "bridal makeup", "haircut", "facial", "grooming", "hair spa"],
  food: ["coffee", "snacks", "lunch", "desserts", "fresh food", "dinner"],
  clinic: ["consultation", "checkup", "treatment", "dental care"],
  fitness: ["workouts", "personal training", "gym sessions", "fitness"],
  education: ["classes", "training", "coaching", "practical sessions"],
  repair: ["repair", "servicing", "checkup", "diagnostics"],
  retail: ["collection", "fragrances", "designs", "products"],
  other: ["service", "work", "experience"]
};

// Each entry is a structurally distinct review (varying length, opening, focus, and tone)
// so consecutive reviews never read like the same Mad-Lib template.
const REVIEWS_BY_CATEGORY = {
  salon: [
    ({ name, s }) => `Dropped by ${name} for ${s} and couldn't be happier with how it turned out. The staff actually took time to understand what I wanted instead of rushing. Super clean setup and warm vibe too.`,
    ({ s }) => `Had an absolutely delightful experience here! Their ${s} is top-notch—neat finishing, quality products, and zero shortcuts. What made it even better was how welcoming and patient everyone was.`,
    ({ s }) => `Honestly one of the best places I've visited for ${s}. Everything felt hygienic, relaxed, and reasonably priced for the level of care they put in.`,
    ({ shortName, s }) => `If you're thinking of getting ${s} done, ${shortName} is well worth a visit. Friendly team, calm atmosphere, and you walk out feeling genuinely taken care of.`,
    ({ s }) => `Came in a little unsure about what style to pick for ${s}, and they guided me so well. Really appreciate the honest suggestions and the clean, comfortable space.`,
    ({ name, s }) => `Visited ${name} on a friend's recommendation for ${s} and I'm glad I did. No long waiting, polite staff, and great attention to detail from start to finish.`,
    ({ s }) => `My go-to spot for ${s} now. Consistently good work, pleasant people, and they never try to push unnecessary add-ons.`,
    ({ name }) => `Really lovely experience at ${name}. Clean, well-organized, and the team's warm, hospitable nature makes you feel right at home. Easily five stars.`
  ],
  food: [
    ({ name, s }) => `Stopped by ${name} for ${s} and everything tasted so fresh. Even with a busy crowd, the service was quick and polite. Definitely coming back with friends.`,
    ({ s }) => `Had a really pleasant time here! The ${s} had great flavor and generous portions, and the whole place has a cozy, welcoming vibe.`,
    ({ shortName, s }) => `Tried ${shortName} for ${s} over the weekend and zero complaints. Freshly made, fair prices, and super courteous staff.`,
    ({ s }) => `Loved the ${s} here—honestly much better than I expected. Clean seating, warm hospitality, and everything arrived hot and well-presented.`,
    ({ name }) => `One of my favorite spots to unwind around here. ${name} always delivers consistent taste and friendly service without any fuss.`,
    ({ s }) => `Great ${s} and a relaxed atmosphere. You can tell they care about quality ingredients and keeping customers happy.`,
    ({ shortName }) => `Dropped in at ${shortName} after work and left with a full stomach and a smile. Simple, clean, and genuinely good hospitality.`
  ],
  clinic: [
    ({ name, s }) => `Visited ${name} for ${s} and felt completely at ease. The doctor listened patiently and explained everything in plain, reassuring terms without rushing.`,
    ({ s }) => `Clean, hygienic clinic and very well-managed appointments. Got my ${s} done smoothly with barely any wait time.`,
    ({ shortName, s }) => `Really appreciate how kind and attentive the team at ${shortName} is during ${s}. Honest advice, transparent care, and zero unnecessary stress.`,
    ({ s }) => `Had a great experience with my ${s} here. From the reception desk to the consultation room, everyone was respectful and calm.`,
    ({ name }) => `Finding a trustworthy place like ${name} is rare. Thoughtful care, spotless rooms, and a genuinely warm approach to patients.`,
    ({ s }) => `Came in for ${s} and felt well looked after from start to finish. Clear guidance and very fair fees.`
  ],
  fitness: [
    ({ name, s }) => `Been coming to ${name} for ${s} and love the energy here. Machines are clean and well-maintained, and trainers actually watch your form.`,
    ({ s }) => `Great environment for ${s}—never feels cramped, good ventilation, and a respectful crowd. Makes staying consistent so much easier.`,
    ({ shortName, s }) => `Joined ${shortName} for ${s} recently and the coaches are super supportive. They push you just enough without making beginners feel awkward.`,
    ({ s }) => `Solid spot for regular ${s}. Clean floor, organized weights, and helpful staff always around when you need a spot.`,
    ({ name }) => `Really happy with ${name}. Good equipment, zero nonsense, and a motivating vibe every morning.`
  ],
  education: [
    ({ name, s }) => `Joined ${name} for ${s} and learned so much practical stuff, not just textbook theory. Teachers explain doubts patiently until everyone gets it.`,
    ({ s }) => `What stands out here is the personal attention during ${s}. Small batch feel, encouraging mentors, and a really positive learning atmosphere.`,
    ({ shortName, s }) => `If you're looking for serious ${s}, ${shortName} is a great pick. Very structured approach and genuinely supportive faculty.`,
    ({ s }) => `Great experience with their ${s}. Concepts are broken down clearly, and the environment keeps you motivated to improve.`,
    ({ name }) => `Really grateful for the guidance at ${name}. Warm teachers, disciplined schedule, and real results.`
  ],
  repair: [
    ({ name, s }) => `Took my device to ${name} for ${s} and they fixed it faster than expected. Honest diagnosis, fair quote upfront, and no hidden charges.`,
    ({ s }) => `Really reliable ${s} service. They explained what actually needed fixing, kept me updated, and handed it back working like new.`,
    ({ shortName, s }) => `Used ${shortName} for ${s} and had a smooth, stress-free experience. Polite technician and neat workmanship.`,
    ({ s }) => `Hard to find an honest place for ${s} these days, so this was a relief. Transparent pricing and quick turnaround.`,
    ({ name }) => `Quick, dependable, and courteous service at ${name}. Would gladly bring things back here anytime.`
  ],
  retail: [
    ({ name, s }) => `Had an absolutely delightful experience at ${name}! The ${s} is truly impressive and diverse, with options to suit every taste and occasion. What made it even more special was the owner's warm, hospitable nature.`,
    ({ s }) => `Dropped in just to browse their ${s} and ended up finding pieces I loved. Great quality, fair pricing, and zero pushy sales talk—just genuine, helpful guidance.`,
    ({ shortName, s }) => `If you appreciate quality ${s}, ${shortName} is a hidden gem. Every item feels thoughtfully picked, and the staff makes you feel completely welcome.`,
    ({ s }) => `Loved the variety in their ${s} here. Clean display, patient staff who show options happily, and a really pleasant shopping experience overall.`,
    ({ name }) => `Visited ${name} for the first time today and was genuinely impressed. Warm hospitality, neat collection, and worth every rupee.`,
    ({ s }) => `Each item in their ${s} has its own charm and solid quality. Friendly people running the store—glad I stopped by!`
  ],
  other: [
    ({ name, s }) => `Had a really smooth experience at ${name}. Great ${s}, polite people, and everything was handled on time without any hassle.`,
    ({ s }) => `Visited here recently and was genuinely impressed by the ${s}. Warm, approachable team and honest pricing throughout.`,
    ({ shortName }) => `${shortName} is one of those places where you immediately feel welcome. Clean setup, attentive service, and worth recommending.`,
    ({ s }) => `Quick, courteous, and dependable ${s}. They really care about getting things right for the customer.`,
    ({ name }) => `Five stars for ${name}! Thoughtful service, zero stress, and a very hospitable team.`
  ]
};

/**
 * Generates a distinct, organic review tailored to the shop's category and services.
 * Cycles through a shuffled deck per businessId in sessionStorage so consecutive
 * taps always produce a structurally different review.
 */
export function generateShopReview(business) {
  const name = String(business?.name || "this place").trim();
  const shortName = name.split(/\s+/).slice(0, 2).join(" ");
  const category = detectCategory(business);
  const templates = REVIEWS_BY_CATEGORY[category] || REVIEWS_BY_CATEGORY.other;
  const customServices = parseServices(business?.services);
  const servicePool = customServices.length ? customServices : DEFAULT_SERVICES[category] || DEFAULT_SERVICES.other;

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
