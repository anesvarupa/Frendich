import { and, asc, desc, eq, inArray, or } from "drizzle-orm";
import type { AvatarTone } from "@/components/ui/avatar";
import { getDb } from "@/db";
import {
  answers,
  dailyQuestions,
  friendships,
  user as userTable,
  type DailyQuestionRow,
} from "@/db/schema";
import {
  DEMO_DIRECTORY,
  DEMO_SAMPLE_ANSWERS,
  getDemoSampleTimestamps,
  isDemoUserId,
} from "@/lib/demo-mode";

export const APP_TIMEZONE = "Europe/Sarajevo";

export interface ActiveDailyQuestion {
  id: string;
  questionDate: string;
  prompt: string;
  artworkTitle: string;
  artworkCredit: string;
  artworkUrl: string;
  opensAt: Date;
  closesAt: Date;
}

export interface UserAnswerSummary {
  id: string;
  body: string;
  createdAt: Date;
}

export interface CircleAnswerPreview {
  id: string;
  authorName: string;
  authorTone: AvatarTone;
  authorImage: string | null;
  body: string;
  createdAt: Date;
}

export interface IncomingRequestPreview {
  friendshipId: string;
  requesterName: string;
  requesterTone: AvatarTone;
  requesterImage: string | null;
}

export interface TodayDashboardData {
  question: ActiveDailyQuestion;
  myAnswer: UserAnswerSummary | null;
  friendCount: number;
  latestCircleAnswer: CircleAnswerPreview | null;
  pendingRequest: IncomingRequestPreview | null;
  pendingRequestCount: number;
  formattedDate: string;
}

export function getSarajevoIsoDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function formatSarajevoDateLabel(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: APP_TIMEZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function formatSarajevoTimeLabel(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: APP_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function isoDateToDayNumber(isoDate: string): number {
  const parts = isoDate.split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return 0;
  }

  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

export function selectActiveQuestion(
  allQuestions: readonly DailyQuestionRow[],
  todayIso: string,
  now: Date = new Date()
): ActiveDailyQuestion | null {
  if (allQuestions.length === 0) {
    return null;
  }

  const exactMatch = allQuestions.find((q) => q.questionDate === todayIso);
  if (exactMatch) {
    return {
      id: exactMatch.id,
      questionDate: exactMatch.questionDate,
      prompt: exactMatch.prompt,
      artworkTitle: exactMatch.artworkTitle,
      artworkCredit: exactMatch.artworkCredit,
      artworkUrl: exactMatch.artworkUrl ?? "/art/monet-bennecourt.png",
      opensAt: exactMatch.opensAt,
      closesAt: exactMatch.closesAt,
    };
  }

  // Deterministic Sarajevo calendar-day rotation so questions and paintings
  // rotate cleanly at midnight Europe/Sarajevo even after the initial 100 days.
  const dayNumber = isoDateToDayNumber(todayIso);
  const picked = allQuestions[Math.abs(dayNumber) % allQuestions.length];
  if (!picked) {
    return null;
  }

  const endOfToday = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      23,
      59,
      59,
      999
    )
  );

  return {
    id: picked.id,
    questionDate: todayIso,
    prompt: picked.prompt,
    artworkTitle: picked.artworkTitle,
    artworkCredit: picked.artworkCredit,
    artworkUrl: picked.artworkUrl ?? "/art/monet-bennecourt.png",
    opensAt: picked.opensAt,
    closesAt: endOfToday,
  };
}

export async function getActiveDailyQuestion(
  now: Date = new Date()
): Promise<ActiveDailyQuestion> {
  const db = getDb();
  const todayIso = getSarajevoIsoDate(now);

  const allQuestions = await db
    .select()
    .from(dailyQuestions)
    .orderBy(asc(dailyQuestions.questionDate));

  const selected = selectActiveQuestion(allQuestions, todayIso, now);
  if (selected) {
    return selected;
  }

  // Safe default if the database has not been seeded yet.
  const endOfToday = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      23,
      59,
      59,
      999
    )
  );

  return {
    id: "q_sunday_ideal",
    questionDate: todayIso,
    prompt: "What does your ideal Sunday look like?",
    artworkTitle: "On the Bank of the Seine, Bennecourt",
    artworkCredit:
      "Claude Monet, 1868. The Art Institute of Chicago, Potter Palmer Collection, 1922.427.",
    artworkUrl: "/art/monet-bennecourt.png",
    opensAt: now,
    closesAt: endOfToday,
  };
}

export async function getTodayDashboardData(
  userId: string
): Promise<TodayDashboardData> {
  const now = new Date();
  const question = await getActiveDailyQuestion(now);

  if (isDemoUserId(userId)) {
    const timestamps = getDemoSampleTimestamps(now);
    const accepted = DEMO_DIRECTORY.filter((p) => p.connection === "accepted");
    const incoming = DEMO_DIRECTORY.filter(
      (p) => p.connection === "incoming_pending"
    );
    const amar = accepted[0];
    const harun = incoming[0];

    return {
      question,
      myAnswer: {
        id: "demo_answer_viewer",
        body: DEMO_SAMPLE_ANSWERS.viewer,
        createdAt: timestamps.viewerAnswerAt,
      },
      friendCount: accepted.length,
      latestCircleAnswer: amar
        ? {
            id: "demo_answer_amar",
            authorName: amar.name,
            authorTone: amar.avatarTone,
            authorImage: amar.image,
            body: DEMO_SAMPLE_ANSWERS.amar,
            createdAt: timestamps.amarAnswerAt,
          }
        : null,
      pendingRequest: harun
        ? {
            friendshipId: harun.friendshipId,
            requesterName: harun.name,
            requesterTone: harun.avatarTone,
            requesterImage: harun.image,
          }
        : null,
      pendingRequestCount: incoming.length,
      formattedDate: formatSarajevoDateLabel(now),
    };
  }

  const db = getDb();

  const [myAnswerRows, userFriendships] = await Promise.all([
    db
      .select({
        id: answers.id,
        body: answers.body,
        createdAt: answers.createdAt,
      })
      .from(answers)
      .where(
        and(eq(answers.userId, userId), eq(answers.questionId, question.id))
      )
      .limit(1),
    db
      .select({
        id: friendships.id,
        requesterId: friendships.requesterId,
        addresseeId: friendships.addresseeId,
        status: friendships.status,
      })
      .from(friendships)
      .where(
        or(
          eq(friendships.requesterId, userId),
          eq(friendships.addresseeId, userId)
        )
      ),
  ]);

  const acceptedFriendIds = userFriendships
    .filter((edge) => edge.status === "accepted")
    .map((edge) =>
      edge.requesterId === userId ? edge.addresseeId : edge.requesterId
    );

  const incomingPending = userFriendships.filter(
    (edge) => edge.status === "pending" && edge.addresseeId === userId
  );

  const [circleAnswerRows, pendingRequesterRows] = await Promise.all([
    acceptedFriendIds.length > 0
      ? db
          .select({
            id: answers.id,
            body: answers.body,
            createdAt: answers.createdAt,
            authorName: userTable.name,
            authorTone: userTable.avatarTone,
            authorImage: userTable.image,
          })
          .from(answers)
          .innerJoin(userTable, eq(answers.userId, userTable.id))
          .where(
            and(
              eq(answers.questionId, question.id),
              inArray(answers.userId, acceptedFriendIds)
            )
          )
          .orderBy(desc(answers.createdAt))
          .limit(1)
      : Promise.resolve([]),
    incomingPending.length > 0 && incomingPending[0]
      ? db
          .select({
            name: userTable.name,
            avatarTone: userTable.avatarTone,
            image: userTable.image,
          })
          .from(userTable)
          .where(eq(userTable.id, incomingPending[0].requesterId))
          .limit(1)
      : Promise.resolve([]),
  ]);

  const firstCircle = circleAnswerRows[0] ?? null;
  const firstPending = incomingPending[0];
  const firstRequester = pendingRequesterRows[0];

  return {
    question,
    myAnswer: myAnswerRows[0] ?? null,
    friendCount: acceptedFriendIds.length,
    latestCircleAnswer: firstCircle
      ? {
          id: firstCircle.id,
          authorName: firstCircle.authorName,
          authorTone: firstCircle.authorTone,
          authorImage: firstCircle.authorImage,
          body: firstCircle.body,
          createdAt: firstCircle.createdAt,
        }
      : null,
    pendingRequest:
      firstPending && firstRequester
        ? {
            friendshipId: firstPending.id,
            requesterName: firstRequester.name,
            requesterTone: firstRequester.avatarTone,
            requesterImage: firstRequester.image,
          }
        : null,
    pendingRequestCount: incomingPending.length,
    formattedDate: formatSarajevoDateLabel(now),
  };
}
