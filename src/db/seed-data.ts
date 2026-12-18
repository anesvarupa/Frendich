import {
  canonicalFriendPairKey,
  type NewAnswerRow,
  type NewDailyQuestionRow,
  type NewFriendshipRow,
  type NewUserRow,
} from "@/db/schema";

export interface SeedDataset {
  users: NewUserRow[];
  questions: NewDailyQuestionRow[];
  friendships: NewFriendshipRow[];
  answers: NewAnswerRow[];
}

export const DEMO_USER_IDS = {
  anes: "demo_user_anes",
  amar: "demo_user_amar",
  lejla: "demo_user_lejla",
  harun: "demo_user_harun",
} as const;

function formatIsoDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0)
  );
}

function endOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      23,
      59,
      59,
      999
    )
  );
}

const QUESTION_TEMPLATES = [
  {
    id: "q_sunday_ideal",
    dayOffset: 0,
    prompt: "What does your ideal Sunday look like?",
    artworkTitle: "On the Bank of the Seine, Bennecourt",
    artworkCredit:
      "Claude Monet, 1868. The Art Institute of Chicago, Potter Palmer Collection, 1922.427.",
    artworkUrl: null,
  },
  {
    id: "q_small_ritual",
    dayOffset: 1,
    prompt: "Which small daily habit quietly makes your week better?",
    artworkTitle: "On the Bank of the Seine, Bennecourt",
    artworkCredit:
      "Claude Monet, 1868. The Art Institute of Chicago, Potter Palmer Collection, 1922.427.",
    artworkUrl: null,
  },
  {
    id: "q_place_to_revisit",
    dayOffset: 2,
    prompt: "What place would you revisit for an afternoon if you could?",
    artworkTitle: "On the Bank of the Seine, Bennecourt",
    artworkCredit:
      "Claude Monet, 1868. The Art Institute of Chicago, Potter Palmer Collection, 1922.427.",
    artworkUrl: null,
  },
  {
    id: "q_song_memory",
    dayOffset: 3,
    prompt: "What song immediately brings back a specific memory for you?",
    artworkTitle: "On the Bank of the Seine, Bennecourt",
    artworkCredit:
      "Claude Monet, 1868. The Art Institute of Chicago, Potter Palmer Collection, 1922.427.",
    artworkUrl: null,
  },
  {
    id: "q_good_advice",
    dayOffset: 4,
    prompt: "What piece of advice actually stuck with you this year?",
    artworkTitle: "On the Bank of the Seine, Bennecourt",
    artworkCredit:
      "Claude Monet, 1868. The Art Institute of Chicago, Potter Palmer Collection, 1922.427.",
    artworkUrl: null,
  },
] as const;

export function buildSeedDataset(
  referenceDate: Date = new Date()
): SeedDataset {
  const users: NewUserRow[] = [
    {
      id: DEMO_USER_IDS.anes,
      name: "Anes Varupa",
      email: "anes@frendich.demo",
      emailVerified: true,
      friendCode: "FR-7K2M9P",
      bio: "Building Frendich and keeping evenings calm.",
      avatarTone: "sage",
    },
    {
      id: DEMO_USER_IDS.amar,
      name: "Amar",
      email: "amar@frendich.demo",
      emailVerified: true,
      friendCode: "FR-4N8T3C",
      bio: "Weekend football and long lunches.",
      avatarTone: "clay",
    },
    {
      id: DEMO_USER_IDS.lejla,
      name: "Lejla Hadžić",
      email: "lejla@frendich.demo",
      emailVerified: true,
      friendCode: "FR-8P4D6R",
      bio: "Morning coffee, books, and quiet walks.",
      avatarTone: "blush",
    },
    {
      id: DEMO_USER_IDS.harun,
      name: "Harun Bilić",
      email: "harun@frendich.demo",
      emailVerified: true,
      friendCode: "FR-6V9X2W",
      bio: "Kafa u gradu i partija bilijara.",
      avatarTone: "soft",
    },
  ];

  const questions: NewDailyQuestionRow[] = QUESTION_TEMPLATES.map((item) => {
    const day = addDays(referenceDate, item.dayOffset);
    return {
      id: item.id,
      questionDate: formatIsoDate(day),
      prompt: item.prompt,
      artworkTitle: item.artworkTitle,
      artworkCredit: item.artworkCredit,
      artworkUrl: item.artworkUrl,
      opensAt: startOfUtcDay(day),
      closesAt: endOfUtcDay(day),
    };
  });

  const friendships: NewFriendshipRow[] = [
    {
      id: "demo_friendship_anes_amar",
      requesterId: DEMO_USER_IDS.anes,
      addresseeId: DEMO_USER_IDS.amar,
      pairKey: canonicalFriendPairKey(DEMO_USER_IDS.anes, DEMO_USER_IDS.amar),
      status: "accepted",
    },
    {
      id: "demo_friendship_lejla_anes",
      requesterId: DEMO_USER_IDS.lejla,
      addresseeId: DEMO_USER_IDS.anes,
      pairKey: canonicalFriendPairKey(DEMO_USER_IDS.lejla, DEMO_USER_IDS.anes),
      status: "pending",
    },
  ];

  const answers: NewAnswerRow[] = [
    {
      id: "demo_answer_amar_today",
      userId: DEMO_USER_IDS.amar,
      questionId: "q_sunday_ideal",
      body: "Football with friends, then a lunch that lasts all afternoon.",
    },
    {
      id: "demo_answer_lejla_today",
      userId: DEMO_USER_IDS.lejla,
      questionId: "q_sunday_ideal",
      body: "Morning coffee on the balcony, a slow walk by the river, and zero alarms.",
    },
    {
      id: "demo_answer_harun_today",
      userId: DEMO_USER_IDS.harun,
      questionId: "q_sunday_ideal",
      body: "Kafa u gradu, partija bilijara i duga šetnja predvečer.",
    },
  ];

  return { users, questions, friendships, answers };
}
