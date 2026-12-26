"use server";

import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { answers, dailyQuestions } from "@/db/schema";
import { isQuestionOpen, validateAnswer } from "@/domain/answer";
import { getCurrentUser } from "@/lib/session";
import { getActiveDailyQuestion } from "@/lib/today-data";

export type SubmitAnswerState =
  | { status: "idle" }
  | { status: "validation_error"; code: "empty" | "too_long"; message: string }
  | { status: "question_closed"; message: string }
  | { status: "retry_error"; message: string };

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const record = error as { code?: unknown; cause?: { code?: unknown } };
  return record.code === "23505" || record.cause?.code === "23505";
}

export async function submitAnswerAction(
  _previousState: SubmitAnswerState,
  formData: FormData
): Promise<SubmitAnswerState> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/session-expired");
  }

  if (currentUser.isDemo) {
    return {
      status: "retry_error",
      message:
        "Demo mode is read-only. Create a free account to share your own daily answer.",
    };
  }

  const questionId = String(formData.get("questionId") ?? "").trim();
  const rawBody = String(formData.get("body") ?? "");

  const validated = validateAnswer(rawBody);
  if (!validated.ok) {
    return {
      status: "validation_error",
      code: validated.code,
      message: validated.message,
    };
  }

  try {
    const db = getDb();
    const now = new Date();
    const activeQuestion = await getActiveDailyQuestion(now);

    if (!questionId || questionId !== activeQuestion.id) {
      return {
        status: "question_closed",
        message:
          "This question closed while you were writing. You can still select and copy your draft.",
      };
    }

    const questionRows = await db
      .select({
        id: dailyQuestions.id,
        questionDate: dailyQuestions.questionDate,
        closesAt: dailyQuestions.closesAt,
      })
      .from(dailyQuestions)
      .where(eq(dailyQuestions.id, questionId))
      .limit(1);

    const dbQuestion = questionRows[0];
    if (!dbQuestion) {
      return {
        status: "retry_error",
        message: "Your draft is still here. Check your connection and try again.",
      };
    }

    const effectiveClosesAt =
      dbQuestion.questionDate === activeQuestion.questionDate
        ? dbQuestion.closesAt
        : activeQuestion.closesAt;

    if (!isQuestionOpen(effectiveClosesAt, now)) {
      return {
        status: "question_closed",
        message:
          "This question closed while you were writing. You can still select and copy your draft.",
      };
    }

    try {
      await db.insert(answers).values({
        id: `ans_${randomUUID()}`,
        userId: currentUser.id,
        questionId: dbQuestion.id,
        body: validated.value,
      });
    } catch (insertError: unknown) {
      if (!isUniqueViolation(insertError)) {
        throw insertError;
      }
    }
  } catch {
    return {
      status: "retry_error",
      message: "Your draft is still here. Check your connection and try again.",
    };
  }

  revalidatePath("/today");
  revalidatePath("/today/shared");
  revalidatePath("/answers");
  redirect("/answers?shared=1");
}
