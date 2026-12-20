import { LockKeyhole, Sun } from "lucide-react";
import Image from "next/image";
import { Surface } from "@/components/ui";
import type { ActiveDailyQuestion } from "@/lib/today-data";

export interface QuestionReferenceCardProps {
  question: ActiveDailyQuestion;
}

export function QuestionReferenceCard({
  question,
}: QuestionReferenceCardProps) {
  return (
    <Surface tone="soft" radius="feature" className="overflow-hidden">
      <div className="relative aspect-[410/196] w-full">
        <Image
          src={question.artworkUrl}
          alt={`${question.artworkTitle} — ${question.artworkCredit}`}
          fill
          sizes="(min-width: 1024px) 410px, 100vw"
          className="object-cover object-[center_42%]"
        />
      </div>

      <div className="space-y-4 p-6">
        <p className="inline-flex items-center gap-2 text-[13px] font-semibold leading-5 text-accent">
          <Sun aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
          <span>Daily question</span>
        </p>

        <h2 className="font-serif text-[32px] leading-[1.12] tracking-[-0.015em] text-ink">
          {question.prompt}
        </h2>

        <p className="inline-flex items-center gap-2 text-[14px] leading-[21px] text-muted">
          <LockKeyhole
            aria-hidden="true"
            className="h-[15px] w-[15px] shrink-0"
            strokeWidth={1.8}
          />
          <span>Only your friends can read your answer.</span>
        </p>
      </div>
    </Surface>
  );
}
