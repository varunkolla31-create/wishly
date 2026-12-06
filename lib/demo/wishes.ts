import type { UnlockRitual } from "@/lib/repos/types";

export interface DemoWishData {
  id: string;
  receiverName: string;
  title: string;
  message: string;
  bonusNote?: string;
  milestoneDate?: string | null;
  milestoneLabel?: string | null;
  templateId: string;
  category: string;
  musicId: string;
  password: string;
  hint: string;
  /** Optional interactive ritual performed on the lock screen before the gate. */
  unlockRitual?: UnlockRitual | null;
  /** Explicit reel id; falls back to the category default when omitted. */
  reelTemplateId?: string | null;
  /** Label for the demo switcher. */
  demoLabel?: string;
  /** One-line description for the demo switcher. */
  demoBlurb?: string;
}

/**
 * Permanent, database-free demos. The receiver flow is exercised entirely in
 * the browser; the passwords are intentionally public.
 */
export const DEMO_WISHES: DemoWishData[] = [
  {
    id: "demo-birthday",
    receiverName: "you",
    title: "Happy birthday, you",
    message:
      "Another year of you. Another year of the good kind of trouble.\n\nI hope this one is full of the people who make you laugh until you can't breathe, the food you order twice, and the ordinary mornings you'll miss one day.\n\nBlow out the candle. Make it count.\n\nHappy birthday.",
    bonusNote:
      "Look in the freezer. The cake is real, and yes, I hid it from you successfully.",
    milestoneDate: "1998-06-14",
    milestoneLabel: "Years of you being wonderfully you",
    templateId: "confetti-pop",
    category: "birthday",
    musicId: "bright-pop",
    password: "birthday",
    hint: "The occasion on this card",
    demoLabel: "Birthday letter",
    demoBlurb: "A confetti letter that pops open.",
  },
  {
    id: "demo-love",
    receiverName: "you",
    title: "For you, always",
    message:
      "I kept trying to find a way to say this that didn't sound like a card.\n\nSo: I like the way you say my name when you're half asleep. I like that you leave a light on when I'm late. I like the ordinary Tuesdays more than I like most celebrations.\n\nThis page has a password because some things should be opened slowly. The word is on the front, and you've known it for years.\n\nAlways.",
    bonusNote:
      "Look under the blue tin on the kitchen shelf. There are two train tickets to the coast for Saturday. — always",
    milestoneDate: "2022-02-14",
    milestoneLabel: "Every second since we met",
    templateId: "romantic-rose",
    category: "love-valentine",
    musicId: "slow-guitar",
    password: "always",
    hint: "The word on the front of this card",
    demoLabel: "Love letter",
    demoBlurb: "A rose-toned letter for someone you love.",
  },
  {
    id: "demo-amma",
    receiverName: "Amma",
    title: "Happy birthday, Amma",
    message:
      "Every morning of my childhood had the same soundtrack: the pressure cooker, the radio, and you, humming something slightly off-key.\n\nYou taught me how to fold a sari, how to make rasam when nothing feels right, and how to be brave without announcing it. I notice all of it now.\n\nI hope this year is gentle with you. I hope you take the afternoon nap. I hope you let us spoil you for once.\n\nHappy birthday. We call you Amma every single day, so that seemed like a good password.",
    bonusNote:
      "Your flight to Kerala is booked for the 14th. Pack the green shawl. We'll handle everything else.",
    milestoneDate: "1972-11-08",
    milestoneLabel: "Years of your warmth & light",
    templateId: "golden-hour",
    category: "birthday",
    musicId: "warm-glow",
    password: "amma",
    hint: "What we call you every day",
    demoLabel: "Amma's birthday",
    demoBlurb: "A warm golden-hour letter for a mother.",
  },
  {
    id: "demo-midnight",
    receiverName: "you",
    title: "See you at midnight",
    message:
      "The year was loud. We made it through anyway.\n\nThank you for the night we missed the last train and walked home talking. Thank you for the message you sent when you didn't know I needed it. Thank you for staying.\n\nLet's do it again next year: the small dinners, the terrible jokes, the good music, the people we love.\n\nSee you at midnight.",
    bonusNote: "Gift code: MIDNIGHT-2027. Use it on the first dinner of the year.",
    milestoneDate: "2023-11-08",
    milestoneLabel: "Days of us",
    templateId: "midnight-glow",
    category: "new-year",
    musicId: "night-sky",
    password: "midnight",
    hint: "When the clock strikes 12",
    demoLabel: "Midnight letter",
    demoBlurb: "A golden letter that unfolds at midnight.",
  },
  {
    id: "demo-birthday",
    receiverName: "you",
    title: "Happy birthday, you",
    message:
      "Another year of you, and I still can't believe my luck.\n\nI hope this one is full of the people who make you laugh until you can't breathe, the food you order twice, and the ordinary mornings you'll miss one day.\n\nSo here's a cake, a candle, and a whole sky of our photos. Blow it out and make it count.\n\nHappy birthday.",
    bonusNote:
      "Look in the freezer. The cake is real, and yes, I hid it from you successfully.",
    milestoneDate: "1998-06-14",
    milestoneLabel: "Years of you being wonderfully you",
    templateId: "cake-celebration",
    category: "birthday",
    musicId: "bright-pop",
    password: "cake",
    hint: "Blow out the candles",
    unlockRitual: "blow-candles",
    reelTemplateId: "3d-memory-dome--classic",
    demoLabel: "Cake & candles",
    demoBlurb: "Blow the candles, then step into a dome of photos.",
  },
  {
    id: "demo-bouquet",
    receiverName: "you",
    title: "For you, always",
    message:
      "I kept trying to find a way to say this that didn't sound like a card.\n\nSo: I like the way you say my name when you're half asleep. I like that you leave a light on when I'm late. I like the ordinary Tuesdays more than I like most celebrations.\n\nThis page has a password because some things should be opened slowly. Break the seal, and let it bloom.\n\nAlways.",
    bonusNote:
      "Look under the blue tin on the kitchen shelf. Two train tickets to the coast for Saturday. — always",
    milestoneDate: "2022-02-14",
    milestoneLabel: "Every second since we met",
    templateId: "starry-bouquet",
    category: "love-valentine",
    musicId: "slow-guitar",
    password: "bloom",
    hint: "What the flowers do",
    unlockRitual: "wax-seal",
    reelTemplateId: "3d-orbit-rings--rose-quartz",
    demoLabel: "Starry bouquet",
    demoBlurb: "Break a wax seal and watch a bouquet bloom.",
  },
];

const DEMO_MAP = new Map(DEMO_WISHES.map((wish) => [wish.id, wish]));

export function getDemoWish(id: string): DemoWishData | null {
  return DEMO_MAP.get(id) ?? null;
}

/**
 * Demos whose category matches an occasion slug (e.g. "birthday",
 * "love-valentine"). A few occasions share a tone rather than a category —
 * anniversary is well served by the love demo — so those are mapped explicitly.
 */
const OCCASION_DEMOS: Record<string, string[]> = {
  anniversary: ["demo-love", "demo-bouquet"],
};

export function demoWishesFor(occasionSlug: string): DemoWishData[] {
  const extra = OCCASION_DEMOS[occasionSlug] ?? [];
  const ids = new Set([
    ...DEMO_WISHES.filter((wish) => wish.category === occasionSlug).map((w) => w.id),
    ...extra,
  ]);
  return DEMO_WISHES.filter((wish) => ids.has(wish.id));
}

/** Demos that showcase an interactive page, in switcher order. */
export const FEATURED_DEMO_IDS = [
  "demo-birthday",
  "demo-bouquet",
  "demo-midnight",
] as const;
