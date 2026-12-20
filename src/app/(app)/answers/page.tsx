import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Surface } from "@/components/ui";

export default function AnswersPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
        Friends&apos; answers
      </h1>
      <Surface tone="soft" className="space-y-4 p-6">
        <p className="text-[15px] text-ink">
          Your private circle&apos;s answers feed (`D09`, `D27`, `D30`, `D41`)
          will be wired up in Milestone 5 once Friend requests and exact ID
          lookup are connected.
        </p>
        <Link
          href="/today"
          className="fr-focus-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-field text-[15px] font-semibold text-accent hover:text-hover"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
          <span>Back to Today</span>
        </Link>
      </Surface>
    </div>
  );
}
