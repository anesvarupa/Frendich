import { Sun } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/page-transition";
import { RevealItem } from "@/components/motion/reveal";
import { Surface } from "@/components/ui";
import { getActiveDailyQuestion } from "@/lib/today-data";

async function DailyQuestionPreview() {
  await connection();
  const question = await getActiveDailyQuestion();

  return (
    <RevealItem delay={0.12}>
      <Surface tone="forest" radius="feature" className="group overflow-hidden">
        <div className="relative aspect-[574/330] w-full overflow-hidden">
          <Image
            src={question.artworkUrl}
            alt={`${question.artworkTitle} — ${question.artworkCredit}`}
            title={`${question.artworkTitle} — ${question.artworkCredit}`}
            fill
            priority
            sizes="(min-width: 1024px) 560px, 100vw"
            className="fr-art-zoom object-cover object-[center_42%]"
          />
        </div>

        <div className="space-y-3 p-7">
          <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-on-dark-muted">
            <Sun aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
            <span>Today&apos;s question</span>
          </p>
          <p className="font-serif text-[34px] leading-[1.12] tracking-[-0.015em] text-on-dark">
            {question.prompt}
          </p>
        </div>
      </Surface>
    </RevealItem>
  );
}

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-pill focus:bg-forest focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-dark"
      >
        Skip to content
      </a>

      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center px-5 md:h-[92px] md:px-8 xl:px-24">
          <Link
            href="/sign-in"
            className="fr-focus-paper inline-flex min-h-[44px] items-center rounded-field font-display text-[30px] font-extrabold leading-none tracking-[-0.05em] text-ink md:text-[35px]"
          >
            frendich.
          </Link>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto grid w-full max-w-[1440px] flex-1 items-start gap-12 px-5 py-10 focus:outline-none md:px-8 md:py-16 lg:grid-cols-[minmax(0,460px)_minmax(0,560px)] lg:justify-between xl:px-24"
      >
        <div className="w-full">
          <PageTransition>{children}</PageTransition>
        </div>

        <aside aria-label="Today's question preview" className="hidden lg:block">
          <Suspense fallback={null}>
            <DailyQuestionPreview />
          </Suspense>
        </aside>
      </main>
    </div>
  );
}
