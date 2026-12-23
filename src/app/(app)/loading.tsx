export default function AppSegmentLoading() {
  return (
    <div
      aria-label="Loading page"
      aria-busy="true"
      className="fr-delayed-skeleton space-y-8"
    >
      <div className="flex items-baseline justify-between gap-4">
        <div className="h-12 w-40 rounded-field bg-soft/75 md:h-14 md:w-52" />
        <div className="h-5 w-32 rounded-field bg-soft/60" />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.35fr_410px] lg:gap-12">
        <div className="space-y-4">
          <div className="h-44 w-full rounded-feature bg-soft/60" />
          <div className="h-24 w-full rounded-surface bg-soft/50" />
        </div>
        <div className="h-40 w-full rounded-surface bg-soft/60" />
      </div>
    </div>
  );
}
