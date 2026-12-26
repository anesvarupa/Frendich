import { and, desc, eq, inArray, or } from "drizzle-orm";
import type { AvatarTone } from "@/components/ui/avatar";
import { getDb } from "@/db";
import {
  answers,
  friendships,
  user as userTable,
  type FriendshipRow,
} from "@/db/schema";
import {
  DEMO_DIRECTORY,
  DEMO_SAMPLE_ANSWERS,
  getDemoSampleTimestamps,
  isDemoUserId,
} from "@/lib/demo-mode";
import { extractAcceptedFriendIds } from "@/lib/friends-data";
import {
  formatSarajevoDateLabel,
  getActiveDailyQuestion,
  type ActiveDailyQuestion,
} from "@/lib/today-data";

export interface FriendAnswerEntry {
  id: string;
  authorId: string;
  authorName: string;
  authorTone: AvatarTone;
  authorImage: string | null;
  body: string;
  createdAt: Date;
}

export interface CircleAnswersPageData {
  question: ActiveDailyQuestion;
  formattedDate: string;
  friendCount: number;
  myAnswer: {
    id: string;
    body: string;
    createdAt: Date;
  } | null;
  hasOwnAnswer: boolean;
  entries: FriendAnswerEntry[];
}

/**
 * Pure privacy filter verifying that only answers authored by users with an
 * accepted friendship to the viewer can ever appear in the circle feed.
 */
export function filterVisibleCircleAnswers<T extends { authorId: string }>(
  viewerId: string,
  edges: readonly Pick<FriendshipRow, "requesterId" | "addresseeId" | "status">[],
  allAnswersForQuestion: readonly T[]
): T[] {
  const acceptedSet = new Set(extractAcceptedFriendIds(viewerId, edges));
  return allAnswersForQuestion.filter(
    (entry) => entry.authorId !== viewerId && acceptedSet.has(entry.authorId)
  );
}

export async function getCircleAnswersPageData(
  viewerId: string
): Promise<CircleAnswersPageData> {
  const now = new Date();
  const question = await getActiveDailyQuestion(now);

  if (isDemoUserId(viewerId)) {
    const timestamps = getDemoSampleTimestamps(now);
    const amar = DEMO_DIRECTORY.find((p) => p.id === "demo_person_amar");
    const lejla = DEMO_DIRECTORY.find((p) => p.id === "demo_person_lejla");
    const demoEntries: FriendAnswerEntry[] = [];

    if (amar) {
      demoEntries.push({
        id: "demo_answer_amar",
        authorId: amar.id,
        authorName: amar.name,
        authorTone: amar.avatarTone,
        authorImage: amar.image,
        body: DEMO_SAMPLE_ANSWERS.amar,
        createdAt: timestamps.amarAnswerAt,
      });
    }

    if (lejla) {
      demoEntries.push({
        id: "demo_answer_lejla",
        authorId: lejla.id,
        authorName: lejla.name,
        authorTone: lejla.avatarTone,
        authorImage: lejla.image,
        body: DEMO_SAMPLE_ANSWERS.lejla,
        createdAt: timestamps.lejlaAnswerAt,
      });
    }

    return {
      question,
      formattedDate: formatSarajevoDateLabel(now),
      friendCount: demoEntries.length,
      myAnswer: {
        id: "demo_answer_viewer",
        body: DEMO_SAMPLE_ANSWERS.viewer,
        createdAt: timestamps.viewerAnswerAt,
      },
      hasOwnAnswer: true,
      entries: demoEntries,
    };
  }

  const db = getDb();

  const [edges, ownAnswerRows] = await Promise.all([
    db
      .select({
        requesterId: friendships.requesterId,
        addresseeId: friendships.addresseeId,
        status: friendships.status,
      })
      .from(friendships)
      .where(
        or(
          eq(friendships.requesterId, viewerId),
          eq(friendships.addresseeId, viewerId)
        )
      ),
    db
      .select({
        id: answers.id,
        body: answers.body,
        createdAt: answers.createdAt,
      })
      .from(answers)
      .where(
        and(eq(answers.userId, viewerId), eq(answers.questionId, question.id))
      )
      .limit(1),
  ]);

  const acceptedFriendIds = extractAcceptedFriendIds(viewerId, edges);

  const friendAnswerRows =
    acceptedFriendIds.length > 0
      ? await db
          .select({
            id: answers.id,
            authorId: answers.userId,
            authorName: userTable.name,
            authorTone: userTable.avatarTone,
            authorImage: userTable.image,
            body: answers.body,
            createdAt: answers.createdAt,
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
      : [];

  const myAnswer = ownAnswerRows[0] ?? null;

  return {
    question,
    formattedDate: formatSarajevoDateLabel(now),
    friendCount: acceptedFriendIds.length,
    myAnswer,
    hasOwnAnswer: myAnswer !== null,
    entries: filterVisibleCircleAnswers(viewerId, edges, friendAnswerRows),
  };
}
