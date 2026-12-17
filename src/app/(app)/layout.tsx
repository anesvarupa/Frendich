import { AppNavigation } from "@/components/layout/app-navigation";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-pill focus:bg-forest focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-dark"
      >
        Skip to content
      </a>

      <AppNavigation userName="Anes" userFullName="Anes Varupa" />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1440px] flex-1 px-5 pt-7 pb-28 md:px-8 md:pt-8 md:pb-14 xl:px-24"
      >
        {children}
      </main>
    </div>
  );
}
