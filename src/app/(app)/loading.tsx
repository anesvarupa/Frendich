export default function AppSegmentLoading() {
  return (
    <div
      aria-label="Loading page"
      aria-busy="true"
      className="space-y-8 animate-pulse"
    >
      <div className="flex items-baseline justify-between gap-4">
        <div className="h-12 w-44 rounded-field bg-soft md:h-16 md:w-56" />
        <div className="h-5 w-36 rounded-field bg-soft" />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.35fr_410px] lg:gap-12">
        <div className="space-y-4">
          <div className="h-44 w-full rounded-feature bg-soft" />
          <div className="h-28 w-full rounded-surface bg-soft" />
        </div>
        <div className="h-44 w-full rounded-surface bg-soft" />
      </div>
    </div>
  );
}
