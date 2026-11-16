import { PERSONAS, personaForTopic, type AppPath, type CouncilTopic, type Persona } from "./personas";

/**
 * LOCAL DEMO reply generator. No AI model is called. Replies are assembled from
 * persona profiles and simple keyword matching so the chat experience can be
 * designed and tested before any free AI service is connected.
 */

const TOPIC_KEYWORDS: [CouncilTopic, RegExp][] = [
  ["emergency", /\b(emergency|911|ambulance|chest pain|can'?t breathe|overdose|suicid|hurt myself|bleeding)\b/i],
  ["money", /\b(bill|bills|pay|paid|money|budget|rent|cost|bank|debt|owe|\$)/i],
  ["work", /\b(job|jobs|work|income|gig|resume|cv|hire|hiring|interview|career)\b/i],
  ["reminders", /\b(remind|reminder|forget|forgot|appointment|remember)\b/i],
  ["quickwins", /\b(task|tasks|to-?do|chore|chores|organi[sz]e|list|overwhelm)/i],
  ["fixit", /\b(broken|fix|wifi|wi-fi|internet|computer|laptop|phone|printer|error|crash)/i],
  ["safety", /\b(scam|safe|safety|password|hacked|phish|suspicious)/i],
  ["food", /\b(meal|meals|dinner|lunch|breakfast|cook|recipe|grocer|food|hungry)/i],
  ["sleep", /\b(sleep|insomnia|nap|bedtime|tired)/i],
  ["stress", /\b(stress|stressed|anxious|anxiety|panic|worried|worry)/i],
  ["find", /\b(lost|find|missing|where is|misplaced)/i],
  ["travel", /\b(trip|travel|vacation|holiday|flight|road trip|pack)/i],
  ["health", /\b(exercise|walk|stretch|movement|workout|water|health)/i],
  ["creative", /\b(music|song|playlist|art|draw|create|creative|write)/i],
  ["deals", /\b(deal|deals|free|coupon|discount|sale|cheap)/i],
  ["people", /\b(friend|friends|family|mom|dad|sister|brother|birthday)/i],
  ["fun", /\b(fun|game|games|bored|party|play)/i],
  ["goals", /\b(goal|dream|ambition|big plan)/i],
  ["confidence", /\b(nervous|confidence|confident|hype|scared|believe)/i],
  ["home", /\b(clean|cleaning|home|house|laundry|cosy|cozy)/i],
  ["chill", /\b(relax|chill|rest|break|calm)/i],
];

const TOPIC_ADVICE: Partial<Record<CouncilTopic, { text: string; to?: AppPath; label?: string }>> = {
  money: {
    text: "A good first step is to list each bill with its amount and due date, then mark what’s already paid. The Bills Centre adds up what’s unpaid and estimates your monthly total.",
    to: "/bills",
    label: "Open Bills Centre",
  },
  work: {
    text: "Try saving each opportunity you find (with its link) and tracking its status. I can’t search live job listings yet, but you can keep everything organised in one place.",
    to: "/work",
    label: "Open Work & Income",
  },
  reminders: {
    text: "Let’s write it down with a date and time so it can’t slip away. Reminders here show as due-soon or overdue while you have the site open.",
    to: "/reminders",
    label: "Open Reminders",
  },
  quickwins: {
    text: "Pick the single smallest thing you could finish in two minutes and do just that. Then add the rest to your Organizer with a priority so the list stays calm.",
    to: "/organizer",
    label: "Open Organizer",
  },
  fixit: {
    text: "Start simple: save your work, restart the device or app, and check that other sites load. The Device & Network Guardian has a step-by-step checklist.",
    to: "/guardian",
    label: "Open Device Guardian",
  },
  safety: {
    text: "Never share passwords or codes with anyone who contacts you first. If something feels urgent and pushy, pause — that’s a classic scam sign.",
    to: "/guardian",
    label: "Open safety checklist",
  },
  food: {
    text: "Start with what’s already in your kitchen: one protein, one veggie, one grain. You could add a grocery list to your Organizer under Errands.",
    to: "/organizer",
    label: "Add a grocery task",
  },
  sleep: {
    text: "A steady wind-down helps: dim lights, screens away 30 minutes before bed, and the same wake-up time most days.",
  },
  stress: {
    text: "Let’s try a slow breath together: in for 4, hold for 4, out for 6. Then we can write the worry down so your mind can set it aside.",
  },
  find: {
    text: "Think back to the last time you definitely had it. Retrace that moment, then check the three spots things usually land: pockets, bags and the kitchen counter.",
  },
  travel: {
    text: "Let’s start with three basics: where, when and budget. Then a packing list in your Organizer keeps the details out of your head.",
  },
  health: {
    text: "Small counts! A five-minute stretch or a short walk is a great start. For medical questions, please check with a health professional.",
  },
  creative: {
    text: "Let’s set a tiny creative prompt: ten minutes, no judging, just play. Music, doodles or a few lines of writing all count.",
  },
  deals: {
    text: "Libraries, community centres and official government sites often have genuinely free resources. If a deal asks for card details to claim a ‘free’ prize, walk away.",
  },
  people: {
    text: "A short, warm message can mean a lot. Want to set a reminder to check in with someone this week?",
    to: "/reminders",
    label: "Set a check-in reminder",
  },
  fun: { text: "How about a five-minute fun break: a quick puzzle, a silly song, or a little dance between tasks?" },
  goals: {
    text: "Let’s name the big goal, then the first milestone, then one step you can take this week. Big dreams love small first steps.",
    to: "/organizer",
    label: "Add a goal step",
  },
  confidence: { text: "You’ve handled hard things before, and you’re still here. Name one thing you did well this week — that’s your proof." },
  home: { text: "Pick one small zone — a counter, a drawer, a chair — and give it ten minutes. Done is better than perfect." },
  chill: { text: "Permission granted to rest. Step away from screens, stretch, and have some water." },
};

export interface DemoReply {
  text: string;
  topic: CouncilTopic | null;
  action?: { label: string; to: AppPath } | undefined;
  /** A Council member whose specialty matches better, if not the current persona. */
  suggestedHelperId?: string | undefined;
  isEmergency: boolean;
}

export function detectTopic(message: string): CouncilTopic | null {
  for (const [topic, re] of TOPIC_KEYWORDS) if (re.test(message)) return topic;
  return null;
}

const GENERIC = [
  "Tell me a little more and I’ll help you break it into clear next steps.",
  "Let’s figure out the very next step together. What would make today feel lighter?",
  "I’m here for anything, even outside my specialty. What does ‘done’ look like for this?",
];

export function generateDemoReply(persona: Persona, message: string, turn = 0): DemoReply {
  const topic = detectTopic(message);

  if (topic === "emergency") {
    return {
      text:
        "If you or someone else may be in danger, please call 911 (Canada & US) or your local emergency number right now. " +
        "If you’re in Canada and struggling, you can call or text 9-8-8 any time. I’m a demo persona and cannot contact anyone for you.",
      topic,
      isEmergency: true,
      suggestedHelperId: persona.topic === "emergency" ? undefined : "shark-lifeguard",
    };
  }

  const owner = topic ? personaForTopic(topic === "work" ? "research" : topic) : undefined;
  const advice = topic ? TOPIC_ADVICE[topic] : undefined;
  const parts: string[] = [persona.opener];
  parts.push(advice ? advice.text : (GENERIC[Math.abs(turn) % GENERIC.length] ?? ""));

  let suggestedHelperId: string | undefined;
  if (owner && owner.id !== persona.id) {
    suggestedHelperId = owner.id;
    parts.push(
      `${owner.name} specialises in ${owner.specialty.toLowerCase()} — I can keep helping, or you can invite them to join.`,
    );
  }
  parts.push(persona.signoff);

  return {
    text: parts.join(" "),
    topic,
    action: advice?.to && advice.label ? { label: advice.label, to: advice.to } : undefined,
    suggestedHelperId,
    isEmergency: false,
  };
}

/** Sample reply when a user invites another Council member into a conversation. */
export function generateHandoffReply(helper: Persona, contextMessage: string | undefined): string {
  const about = contextMessage ? ` about “${contextMessage.slice(0, 80)}${contextMessage.length > 80 ? "…" : ""}”` : "";
  return `${helper.greeting} I’ve been asked to help${about}. ${helper.opener} My specialty is ${helper.specialty.toLowerCase()}, so I’d start with: ${(helper.skills[0] ?? helper.specialty).toLowerCase()}.`;
}

export const ALL_PERSONA_IDS = PERSONAS.map((p) => p.id);
