"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState, type FormEvent } from "react";
import {
  submitAnswerAction,
  type SubmitAnswerState,
} from "@/app/(app)/today/actions";
import { Banner, Button } from "@/components/ui";
import {
  ANSWER_MAX_LENGTH,
  countUnicodeCodePoints,
  formatOverLimitMessage,
  validateAnswer,
} from "@/domain/answer";
import { cn } from "@/lib/cn";

export function draftStorageKey(questionId: string): string {
  return `frendich:draft:${questionId}`;
}

function readStoredDraft(questionId: string): string {
  if (typeof window === "undefined") {
    return "";
  }
  try {
    return window.sessionStorage.getItem(draftStorageKey(questionId)) ?? "";
  } catch {
    return "";
  }
}

export function writeStoredDraft(questionId: string, value: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    const key = draftStorageKey(questionId);
    if (value.length === 0) {
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota or private-mode failures.
  }
}

const initialActionState: SubmitAnswerState = {
  status: "idle",
};

export interface AnswerComposerProps {
  questionId: string;
}

export function AnswerComposer({ questionId }: AnswerComposerProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<string>(() => readStoredDraft(questionId));
  const [submittedEmpty, setSubmittedEmpty] = useState(false);
  const [offlineSubmitAttempted, setOfflineSubmitAttempted] = useState(false);

  const [actionState, formAction, isPending] = useActionState(
    submitAnswerAction,
    initialActionState
  );

  const trimmedLength = countUnicodeCodePoints(draft.trim());
  const rawLength = countUnicodeCodePoints(draft);
  const displayCount = rawLength === 0 ? 0 : trimmedLength;
  const overBy =
    trimmedLength > ANSWER_MAX_LENGTH ? trimmedLength - ANSWER_MAX_LENGTH : 0;
  const isOverLimit = overBy > 0;
  const isQuestionClosed = actionState.status === "question_closed";
  const isRetryError =
    actionState.status === "retry_error" || offlineSubmitAttempted;

  let errorMessage: string | undefined;
  if (isOverLimit) {
    errorMessage = formatOverLimitMessage(overBy);
  } else if (submittedEmpty && trimmedLength === 0) {
    errorMessage = "Write an answer before sharing.";
  } else if (actionState.status === "validation_error") {
    errorMessage = actionState.message;
  }

  function handleChange(nextValue: string) {
    setDraft(nextValue);
    writeStoredDraft(questionId, nextValue);
    if (submittedEmpty && countUnicodeCodePoints(nextValue.trim()) > 0) {
      setSubmittedEmpty(false);
    }
    if (offlineSubmitAttempted) {
      setOfflineSubmitAttempted(false);
    }
  }

  function handleCancel() {
    setDraft("");
    writeStoredDraft(questionId, "");
    router.push("/today");
  }

  function handleClientGuard(event: FormEvent<HTMLFormElement>) {
    const result = validateAnswer(draft);
    if (!result.ok) {
      event.preventDefault();
      if (result.code === "empty") {
        setSubmittedEmpty(true);
      }
      return;
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      event.preventDefault();
      setOfflineSubmitAttempted(true);
    }
  }

  const helperId = "answer-composer-feedback";

  return (
    <div className="space-y-5">
      {isQuestionClosed ? (
        <Banner
          tone="info"
          title="A new question is ready"
          description={actionState.message}
        />
      ) : isRetryError ? (
        <Banner
          tone="danger"
          title="Couldn't share your answer"
          description={
            actionState.status === "retry_error"
              ? actionState.message
              : "Your draft is still here. Check your connection and try again."
          }
        />
      ) : null}

      <form
        action={formAction}
        onSubmit={handleClientGuard}
        noValidate
        className="space-y-5"
      >
        <input type="hidden" name="questionId" value={questionId} />

        <div className="space-y-2.5">
          <label
            htmlFor="daily-answer-body"
            className="block text-[15px] font-semibold leading-5 text-ink"
          >
            Answer
          </label>

          <div
            className={cn(
              "relative rounded-field border bg-surface transition-colors focus-within:border-2",
              errorMessage
                ? "border-danger focus-within:border-danger"
                : "border-border focus-within:border-focus"
            )}
          >
            <textarea
              id="daily-answer-body"
              name="body"
              rows={5}
              value={draft}
              readOnly={isQuestionClosed}
              disabled={isPending}
              onChange={(event) => handleChange(event.target.value)}
              placeholder="Write your answer..."
              aria-invalid={errorMessage ? true : undefined}
              aria-describedby={helperId}
              className="min-h-[168px] w-full resize-none rounded-field bg-transparent px-4 pt-4 pb-10 text-[15px] leading-[24px] text-ink placeholder:text-muted focus:outline-none disabled:opacity-70"
            />

            <span
              aria-live="polite"
              className={cn(
                "pointer-events-none absolute right-4 bottom-3 text-[13px] font-medium tabular-nums",
                isOverLimit ? "text-danger" : "text-muted"
              )}
            >
              {displayCount} / {ANSWER_MAX_LENGTH}
            </span>
          </div>

          {!isQuestionClosed ? (
            errorMessage ? (
              <p
                id={helperId}
                role="alert"
                className="text-[14px] leading-[21px] text-danger"
              >
                {errorMessage}
              </p>
            ) : (
              <p id={helperId} className="text-[14px] leading-[21px] text-muted">
                Share once per question. You can write up to {ANSWER_MAX_LENGTH}{" "}
                characters.
              </p>
            )
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          {isQuestionClosed ? (
            <Link
              href="/today"
              className="fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-colors hover:bg-hover"
            >
              <span>Open today&apos;s question</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            </Link>
          ) : (
            <>
              <Button
                type="submit"
                variant="primary"
                loading={isPending}
                loadingLabel="Sharing..."
                trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={2} />}
              >
                {isRetryError ? "Try again" : "Share answer"}
              </Button>

              <Button
                type="button"
                variant="secondary"
                disabled={isPending}
                onClick={handleCancel}
              >
                Not now
              </Button>
            </>
          )}
        </div>
      </form>
    </div>
  );
}
