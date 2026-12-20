"use client";

import { useEffect } from "react";
import { writeStoredDraft } from "@/components/today/answer-composer";

export function ClearDraftOnMount({ questionId }: { questionId: string }) {
  useEffect(() => {
    writeStoredDraft(questionId, "");
  }, [questionId]);

  return null;
}
