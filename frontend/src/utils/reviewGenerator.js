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
  if (/(perfume|attar|fragrance|boutique|fashion|cloth|saree|garment|jewel|shoe|footwear|gift|store|mart|shop)/.test(text)) return "retail";
  return "other";
}

function parseServices(rawServices) {
  return String(rawServices || "")
    .split(/[,/|]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 45);
}

const CATEGORY_DATA = {
  salon: {
    noun: "salon",
    services: ["hair styling", "bridal makeup", "skin care", "haircuts", "beauty treatments"],
    craftLines: [
      (s) => `The ${s} here is truly exceptional, polished, and thoughtfully tailored to suit every look and occasion. Every detail is handled with real finesse and care.`,
      (s) => `I was genuinely impressed by the quality of their ${s}—the precision, hygiene, and finishing touch really stand out from start to finish.`,
      (s) => `Their expertise in ${s} is remarkable, offering a wonderful blend of modern trends and personal attention so you leave feeling confident.`
    ]
  },
  food: {
    noun: "spot",
    services: ["freshly prepared dishes", "coffee and snacks", "signature flavors", "the menu"],
    craftLines: [
      (s) => `The ${s} here is truly delightful—rich in flavor, freshly made, and remarkably diverse with something special for every palate.`,
      (s) => `Every bite of ${s} had its own distinctive charm and comforting taste, served hot and presented with genuine care.`,
      (s) => `Their ${s} really stands out for quality and consistency, making it a wonderful place to unwind with friends or family.`
    ]
  },
  clinic: {
    noun: "clinic",
    services: ["consultation", "treatment", "care and diagnosis", "checkup"],
    craftLines: [
      (s) => `The ${s} was thorough, reassuring, and handled with remarkable professionalism. Everything was explained patiently and clearly without any rush.`,
      (s) => `From the hygienic setup to the thoughtful ${s}, every step felt well-organized and centered around patient comfort.`,
      (s) => `Their approach to ${s} is truly commendable—attentive, transparent, and deeply reassuring from the moment you walk in.`
    ]
  },
  fitness: {
    noun: "fitness studio",
    services: ["training sessions", "workouts", "guided coaching", "equipment and floor"],
    craftLines: [
      (s) => `The ${s} here is exceptional, well-maintained, and thoughtfully structured to support every fitness level and goal.`,
      (s) => `With top-notch ${s} and an energizing atmosphere, every session feels motivating, focused, and genuinely rewarding.`,
      (s) => `Their ${s} stands out for cleanliness, proper guidance, and steady encouragement that keeps you consistent.`
    ]
  },
  education: {
    noun: "academy",
    services: ["classes", "practical training", "mentorship", "sessions"],
    craftLines: [
      (s) => `The ${s} here is truly exceptional, well-structured, and remarkably thorough—making even complex topics easy to grasp.`,
      (s) => `What stands out most is the quality of ${s} and the personal attention given to every learner's progress and confidence.`,
      (s) => `Their ${s} combines clear fundamentals with hands-on guidance, creating an inspiring environment to learn and grow.`
    ]
  },
  repair: {
    noun: "service center",
    services: ["repair work", "diagnostics and servicing", "technical support", "maintenance"],
    craftLines: [
      (s) => `The ${s} here is truly dependable, thorough, and remarkably prompt—the issue was diagnosed honestly and fixed with precision.`,
      (s) => `I was really impressed by the neatness of their ${s} and transparent communication at every step, with zero unnecessary delays.`,
      (s) => `Their ${s} stands out for genuine craftsmanship, fair pricing, and getting everything running smoothly again.`
    ]
  },
  retail: {
    noun: "store",
    services: ["collection", "range of products", "selection", "designs"],
    craftLines: [
      (s) => `The ${s} is truly exceptional, exquisite, and remarkably diverse, with an impressive variety to suit every personality and occasion.`,
      (s) => `Each piece in their ${s} has its own distinctive charm and standout quality, making it a joy to explore.`,
      (s) => `Their curated ${s} reflects real taste and attention to quality, with thoughtful options across every style and budget.`
    ]
  },
  other: {
    noun: "place",
    services: ["service", "work", "offerings", "experience"],
    craftLines: [
      (s) => `The ${s} here is truly exceptional, thoughtful, and remarkably consistent, with real attention paid to every detail.`,
      (s) => `I was genuinely impressed by the quality of their ${s}—everything felt well-crafted, smooth, and tailored to what we needed.`,
      (s) => `Their ${s} stands out for reliability and care, making the entire visit effortless and memorable.`
    ]
  }
};

const OPENERS = [
  (name, noun) => `Had an absolutely delightful experience at ${name}!`,
  (name, noun) => `Visited ${name} recently and had a truly wonderful experience!`,
  (name, noun) => `Such a memorable and pleasant visit to this ${noun}, ${name}!`,
  (name, noun) => `Had a genuinely great experience at ${name} from the moment I walked in!`,
  (name, noun) => `Really impressed with everything at ${name}!`,
  (name, noun) => `One of the best visits I've had recently—${name} truly exceeded my expectations!`
];

const HOSPITALITY_LINES = [
  "What made the experience even more special was the team's warm, amiable, and hospitable nature.",
  "What truly stood out was how welcoming, patient, and genuinely helpful everyone was throughout the visit.",
  "The warm hospitality and polite, attentive attitude of the staff made the whole visit feel effortless.",
  "Everyone was so courteous, approachable, and eager to help—it really added a personal touch.",
  "Their warm, respectful, and hospitable nature made the experience all the more enjoyable."
];

const CLOSERS = [
  (s) => `A truly commendable experience! Highly recommended to anyone who appreciates quality ${s} and exceptional hospitality.`,
  (s) => `A wonderful place all around! Would gladly recommend it to anyone looking for standout ${s} and warm service.`,
  (s) => `Truly worth five stars! Highly recommended for anyone who values great ${s} and genuine customer care.`,
  (s) => `Will definitely be coming back again—a top choice for quality ${s} and welcoming hospitality.`
];

/**
 * Generates a warm, expressive, 4-part review tailored to the shop's
 * category, specific services, and name, avoiding repeats per businessId.
 */
export function generateShopReview(business) {
  const fullName = String(business?.name || "this place").trim();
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
    const opener = pickRandom(OPENERS)(fullName, data.noun);
    const craft = pickRandom(data.craftLines)(service);
    const hospitality = pickRandom(HOSPITALITY_LINES);
    const closer = pickRandom(CLOSERS)(service);
    review = `${opener} ${craft} ${hospitality} ${closer}`;
    if (review !== lastReview) break;
  }

  try {
    if (storageKey) sessionStorage.setItem(storageKey, review);
  } catch {
    // Ignore storage errors.
  }

  return review;
}
