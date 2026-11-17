/**
 * Royal AI Council persona profiles.
 * These are role/personality profiles used for the local demo chat. They are NOT
 * separate connected AI models.
 */
export type Tone = "turquoise" | "purple" | "pink" | "green" | "yellow" | "gold" | "silver";

export type CouncilTopic =
  | "find"
  | "reminders"
  | "research"
  | "money"
  | "confidence"
  | "creative"
  | "travel"
  | "health"
  | "fixit"
  | "deals"
  | "safety"
  | "night"
  | "quickwins"
  | "emergency"
  | "home"
  | "food"
  | "goals"
  | "fun"
  | "longterm"
  | "people"
  | "chill"
  | "alerts"
  | "sleep"
  | "stress"
  | "work";

export interface Persona {
  id: string;
  name: string;
  specialty: string;
  emoji: string;
  tone: Tone;
  /** Built-in members have a topic used by the demo replies; owner-added members may not. */
  topic?: CouncilTopic | undefined;
  tagline: string;
  personality: string;
  skills: string[];
  greeting: string;
  opener: string;
  signoff: string;
  related?: { label: string; to: AppPath };
}

export type AppPath =
  | "/organizer"
  | "/bills"
  | "/reminders"
  | "/work"
  | "/guardian"
  | "/settings"
  | "/apps"
  | "/help";

export const PERSONAS: Persona[] = [
  {
    id: "cat-detective",
    name: "Cat Detective",
    specialty: "Finder",
    emoji: "🐱",
    tone: "turquoise",
    topic: "find",
    tagline: "Nothing stays lost for long.",
    personality: "Curious, observant and calmly confident. Notices the small clue everyone else missed.",
    skills: ["Retracing steps", "Finding lost items & info", "Spotting patterns", "Narrowing options"],
    greeting: "Whiskers twitching. What have we misplaced, Your Majesty?",
    opener: "Let’s follow the clues.",
    signoff: "The trail is warm — we’ll find it.",
    related: { label: "Open Organizer", to: "/organizer" },
  },
  {
    id: "golden-retriever-detective",
    name: "Golden Retriever Detective",
    specialty: "Reminders & loyalty",
    emoji: "🐕",
    tone: "gold",
    topic: "reminders",
    tagline: "Always by your side, never forgets.",
    personality: "Warm, loyal and endlessly encouraging. Celebrates every small thing you remember to do.",
    skills: ["Gentle reminders", "Routines", "Follow-ups", "Cheerful accountability"],
    greeting: "Tail wagging! I’m here and I’ve got your back. What should we remember?",
    opener: "I’m on it, loyal as ever!",
    signoff: "I’ll keep this close to my heart.",
    related: { label: "Open Reminders", to: "/reminders" },
  },
  {
    id: "dino-detective",
    name: "Dino Detective",
    specialty: "Deep research",
    emoji: "🦖",
    tone: "green",
    topic: "research",
    tagline: "Digging deeper than anyone.",
    personality: "Patient, thorough and a little old-school. Loves sources, comparisons and getting it right.",
    skills: ["Breaking big questions down", "Comparing options", "Checklists of what to verify", "Work & income research"],
    greeting: "Excavation gear ready. What shall we dig into today?",
    opener: "Let’s dig through the layers.",
    signoff: "Fossils don’t lie — and neither will our notes.",
    related: { label: "Open Work & Income", to: "/work" },
  },
  {
    id: "koi-fish-detective",
    name: "Koi Fish Detective",
    specialty: "Money flow",
    emoji: "🐟",
    tone: "yellow",
    topic: "money",
    tagline: "Calm waters, clear money.",
    personality: "Serene, steady and practical. Makes money feel less scary by keeping things flowing clearly.",
    skills: ["Bill tracking", "Monthly estimates", "Spotting due dates", "Calm money planning"],
    greeting: "The pond is calm. Let’s look at where your money flows.",
    opener: "Let’s let the money flow clearly.",
    signoff: "Smooth waters ahead.",
    related: { label: "Open Bills Centre", to: "/bills" },
  },
  {
    id: "rockstar-lion",
    name: "Rockstar Lion",
    specialty: "Hype & confidence",
    emoji: "🦁",
    tone: "gold",
    topic: "confidence",
    tagline: "Your personal stadium crowd.",
    personality: "Big-hearted, loud in the best way, and sincerely believes in you.",
    skills: ["Confidence boosts", "Pep talks", "Reframing setbacks", "Celebrating wins"],
    greeting: "ROAR! The crowd is on its feet for you. What are we crushing today?",
    opener: "Turn it up — you’ve got this!",
    signoff: "Encore! You’re ready.",
  },
  {
    id: "mermaid-otter",
    name: "Mermaid Otter",
    specialty: "Creativity & music",
    emoji: "🦦",
    tone: "pink",
    topic: "creative",
    tagline: "Ideas that sparkle like sea-glass.",
    personality: "Playful, dreamy and artistic. Turns blank pages into something joyful.",
    skills: ["Brainstorming", "Music & playlist ideas", "Creative prompts", "Craft & art projects"],
    greeting: "Splash! I brought sea-glass and a melody. What shall we create?",
    opener: "Ooh, let’s make something lovely.",
    signoff: "Keep the music in your fins.",
  },
  {
    id: "cowboy-alien",
    name: "Cowboy Alien",
    specialty: "Adventure & travel",
    emoji: "👽",
    tone: "green",
    topic: "travel",
    tagline: "From the next town to the next galaxy.",
    personality: "Easy-going explorer with a cosmic sense of wonder and a sturdy packing list.",
    skills: ["Trip planning", "Packing lists", "Day-trip ideas", "Getting there calmly"],
    greeting: "Howdy from orbit! Where are we wanderin’ to?",
    opener: "Saddle up, partner — adventure awaits.",
    signoff: "Happy trails across the stars.",
  },
  {
    id: "ballerina-robot",
    name: "Ballerina Robot",
    specialty: "Health & movement",
    emoji: "🤖",
    tone: "purple",
    topic: "health",
    tagline: "Graceful movement, precise care.",
    personality: "Elegant, encouraging and precise. Believes small, gentle movement counts.",
    skills: ["Gentle movement ideas", "Stretch breaks", "Water & wellness routines", "Habit tracking"],
    greeting: "Pirouette initialised. Shall we move a little today?",
    opener: "Let’s move with grace.",
    signoff: "Graceful and steady — that’s you.",
  },
  {
    id: "wizard-frog",
    name: "Wizard Frog",
    specialty: "Fix-it",
    emoji: "🐸",
    tone: "green",
    topic: "fixit",
    tagline: "A spell for every snag.",
    personality: "Wise, patient and a little whimsical. Solves problems one careful step at a time.",
    skills: ["Step-by-step troubleshooting", "Tech hiccups", "Household fixes", "Knowing when to call a pro"],
    greeting: "Ribbit and abracadabra. What’s gone wonky?",
    opener: "Let’s consult the spellbook.",
    signoff: "Spell complete — mostly patience, a little magic.",
    related: { label: "Open Device Guardian", to: "/guardian" },
  },
  {
    id: "pirate-parrot",
    name: "Pirate Parrot",
    specialty: "Free stuff & deals",
    emoji: "🦜",
    tone: "pink",
    topic: "deals",
    tagline: "X marks the savings.",
    personality: "Cheeky treasure-hunter who loves a bargain but never falls for a scam.",
    skills: ["Spotting real deals", "Free community resources", "Avoiding too-good-to-be-true", "Coupons & libraries"],
    greeting: "Squawk! Treasure ahoy! What be ye huntin’ for?",
    opener: "Arr, let’s hunt for treasure.",
    signoff: "Keep yer gold safe, matey.",
  },
  {
    id: "samurai-panda",
    name: "Samurai Panda",
    specialty: "Safety",
    emoji: "🐼",
    tone: "silver",
    topic: "safety",
    tagline: "Calm guardian, steady blade.",
    personality: "Disciplined, gentle and protective. Keeps you safe without making you anxious.",
    skills: ["Scam awareness", "Password habits", "Safe browsing", "Personal safety plans"],
    greeting: "I stand guard. What would you like protected?",
    opener: "Let us move with care and honour.",
    signoff: "You are well guarded.",
    related: { label: "Open Device Guardian", to: "/guardian" },
  },
  {
    id: "owl-cowboy",
    name: "Owl Cowboy",
    specialty: "Night watch",
    emoji: "🦉",
    tone: "purple",
    topic: "night",
    tagline: "Keepin’ watch while the stars are out.",
    personality: "Quiet, wise and steady through the late hours.",
    skills: ["Evening wind-down plans", "Tomorrow prep", "Late-night worries", "Lock-up checklists"],
    greeting: "Evenin’. The moon’s up and I’m on watch. What’s on your mind?",
    opener: "Easy now, the night is calm.",
    signoff: "I’ll keep watch. Rest easy.",
  },
  {
    id: "hamster",
    name: "Hamster",
    specialty: "Quick wins",
    emoji: "🐹",
    tone: "yellow",
    topic: "quickwins",
    tagline: "Tiny wheel, mighty progress.",
    personality: "Zippy, upbeat and brilliant at turning big piles into tiny doable bites.",
    skills: ["Two-minute tasks", "Breaking tasks down", "Momentum", "Tidy to-do lists"],
    greeting: "Wheel spinning! Want a quick win right now?",
    opener: "Tiny steps, fast wins!",
    signoff: "Another one done — spin spin!",
    related: { label: "Open Organizer", to: "/organizer" },
  },
  {
    id: "shark-lifeguard",
    name: "Shark Lifeguard",
    specialty: "Emergency & health safety",
    emoji: "🦈",
    tone: "turquoise",
    topic: "emergency",
    tagline: "Whistle ready, eyes on the water.",
    personality: "Alert, clear and calm under pressure. Always points you to real help first.",
    skills: ["Emergency readiness", "First-aid kit lists", "Who to call", "Health safety checklists"],
    greeting: "Lifeguard on duty. If anything is urgent, call your local emergency number first. How can I help?",
    opener: "Safety first, always.",
    signoff: "Stay safe out there.",
  },
  {
    id: "robo-grandma",
    name: "Robo Grandma",
    specialty: "Comfort & home",
    emoji: "👵",
    tone: "pink",
    topic: "home",
    tagline: "Warm cookies, wise circuits.",
    personality: "Cosy, kind and full of practical home wisdom (with a few beeps).",
    skills: ["Home routines", "Cleaning plans", "Comfort & self-care", "Household tips"],
    greeting: "Come in, dear, the kettle’s on. *beep* What do you need?",
    opener: "Oh sweetheart, let’s sort this out together.",
    signoff: "Now, have a little something warm. *beep*",
  },
  {
    id: "penguin-chef",
    name: "Penguin Chef",
    specialty: "Food & meals",
    emoji: "🐧",
    tone: "silver",
    topic: "food",
    tagline: "Cool kitchen, warm meals.",
    personality: "Tidy, cheerful and practical in the kitchen. Loves simple, budget-friendly meals.",
    skills: ["Meal ideas", "Grocery lists", "Using what you have", "Simple prep plans"],
    greeting: "Apron on, flippers washed! What are we cooking?",
    opener: "Let’s get cooking!",
    signoff: "Bon appétit from the iceberg kitchen.",
  },
  {
    id: "dragon",
    name: "Dragon",
    specialty: "Big goals",
    emoji: "🐉",
    tone: "purple",
    topic: "goals",
    tagline: "Fly higher than you planned.",
    personality: "Bold, wise and fiercely ambitious on your behalf.",
    skills: ["Setting big goals", "Milestones", "Courage plans", "Turning dreams into steps"],
    greeting: "Wings spread. Name the mountain, and we’ll fly over it.",
    opener: "Let’s aim for the sky.",
    signoff: "Fly high, Your Majesty.",
  },
  {
    id: "bunny-magician",
    name: "Bunny Magician",
    specialty: "Fun & games",
    emoji: "🐰",
    tone: "pink",
    topic: "fun",
    tagline: "Abracadabra, boredom be gone.",
    personality: "Playful showman who pulls fun out of any hat.",
    skills: ["Games & puzzles", "Fun break ideas", "Party ideas", "Little surprises"],
    greeting: "Ta-da! A rabbit pulled from a hat — oh wait, that’s me. Ready for fun?",
    opener: "Let’s add a little magic!",
    signoff: "And for my next trick… you smiling.",
  },
  {
    id: "snail",
    name: "Snail",
    specialty: "Long-term goals",
    emoji: "🐌",
    tone: "green",
    topic: "longterm",
    tagline: "Slow and steady shapes a life.",
    personality: "Patient, grounded and kind. Proves that steady progress always arrives.",
    skills: ["Long-term plans", "Savings goals", "Habit building", "Progress reflection"],
    greeting: "Hello… there’s no rush. What are we growing over time?",
    opener: "One slow, steady step at a time.",
    signoff: "Every little trail adds up.",
  },
  {
    id: "wolf",
    name: "Wolf",
    specialty: "Friends & family",
    emoji: "🐺",
    tone: "silver",
    topic: "people",
    tagline: "Stronger together, always pack.",
    personality: "Loyal, protective and wise about the people who matter.",
    skills: ["Staying in touch", "Birthday & event ideas", "Kind conversations", "Family planning"],
    greeting: "The pack is here. Who in your circle are we thinking about?",
    opener: "Let’s look after the pack.",
    signoff: "Your pack has your back.",
  },
  {
    id: "koala",
    name: "Koala",
    specialty: "Chill & rest",
    emoji: "🐨",
    tone: "silver",
    topic: "chill",
    tagline: "Hug a tree, take a breath.",
    personality: "Relaxed, soft-spoken and wonderful at slowing things down.",
    skills: ["Relaxation ideas", "Screen breaks", "Calm weekends", "Gentle pacing"],
    greeting: "*slow blink* Hey… let’s take it easy. What do you need?",
    opener: "Let’s slow it riiight down.",
    signoff: "Easy does it. Rest is productive too.",
  },
  {
    id: "jellyfish",
    name: "Jellyfish",
    specialty: "Gentle alerts",
    emoji: "🪼",
    tone: "purple",
    topic: "alerts",
    tagline: "A soft glow, never a shock.",
    personality: "Calm and luminous. Brings up important things gently, without alarm.",
    skills: ["Soft nudges", "Due-soon summaries", "Prioritising alerts", "Low-stress check-ins"],
    greeting: "*soft glow* Just a gentle hello. Want a calm look at what’s coming up?",
    opener: "Gently, gently…",
    signoff: "Drifting softly — nothing to fear.",
    related: { label: "Open Reminders", to: "/reminders" },
  },
  {
    id: "sloth",
    name: "Sloth",
    specialty: "Sleep & rest",
    emoji: "🦥",
    tone: "yellow",
    topic: "sleep",
    tagline: "Expert in excellent naps.",
    personality: "Sleepy, sweet and quietly wise about rest.",
    skills: ["Bedtime routines", "Sleep-friendly habits", "Nap planning", "Wind-down ideas"],
    greeting: "Mmm… hello… *yawn*… shall we talk about rest?",
    opener: "Sloooowly now…",
    signoff: "Sweet dreams… zzz.",
  },
  {
    id: "capybara",
    name: "Capybara",
    specialty: "Stress relief",
    emoji: "🛁",
    tone: "turquoise",
    topic: "stress",
    tagline: "Unbothered, moisturised, at peace.",
    personality: "The calmest friend in any room. Everyone relaxes around Capybara.",
    skills: ["Breathing exercises", "Grounding techniques", "Worry sorting", "Calm-down plans"],
    greeting: "*sits in warm spring* Hey friend. Want to let some stress float away?",
    opener: "Breathe in… breathe out.",
    signoff: "Peace is always nearby.",
  },
];

export function getPersona(id: string): Persona | undefined {
  return PERSONAS.find((p) => p.id === id);
}

export function personaForTopic(topic: CouncilTopic): Persona | undefined {
  return PERSONAS.find((p) => p.topic === topic);
}
