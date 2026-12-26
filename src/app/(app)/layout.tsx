import { Suspense, type ReactNode } from "react";
import { AppNavigation } from "@/components/layout/app-navigation";
import { DemoBanner } from "@/components/layout/demo-banner";
import { PageTransition } from "@/components/motion/page-transition";
import { getFirstName } from "@/domain/auth";
import { requireCurrentUser } from "@/lib/session";

async function AuthenticatedAppShell({ children }: { children: ReactNode }) {
  const currentUser = await requireCurrentUser();

  return (
    <>
      {currentUser.isDemo ? <DemoBanner /> : null}

      <AppNavigation
        userName={getFirstName(currentUser.name)}
        userFullName={currentUser.name}
        userTone={currentUser.avatarTone}
        userImage={currentUser.image}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1440px] flex-1 px-5 pt-7 pb-28 focus:outline-none md:px-8 md:pt-8 md:pb-14 xl:px-24"
      >
        <PageTransition>{children}</PageTransition>
      </main>
    </>
  );
}

function AppShellFallback() {
  return (
    <>
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between px-5 md:h-[92px] md:px-8 xl:px-24">
          <span className="font-display text-[30px] font-extrabold leading-none tracking-[-0.05em] text-ink md:text-[35px]">
            frendich.
          </span>
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1440px] flex-1 px-5 pt-7 pb-28 focus:outline-none md:px-8 md:pt-8 md:pb-14 xl:px-24"
      />
    </>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-pill focus:bg-forest focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-dark"
      >
        Skip to content
      </a>

      <Suspense fallback={<AppShellFallback />}>
        <AuthenticatedAppShell>{children}</AuthenticatedAppShell>
      </Suspense>
    </div>
  );
}
