const colorSwatches = [
  { name: "paper", hex: "#FAF9F5", className: "bg-paper border border-line" },
  { name: "surface", hex: "#FFFFFF", className: "bg-surface border border-line" },
  { name: "forest", hex: "#213F33", className: "bg-forest" },
  { name: "accent", hex: "#3F6653", className: "bg-accent" },
  { name: "hover", hex: "#2C4B3B", className: "bg-hover" },
  { name: "soft", hex: "#E3ECE5", className: "bg-soft" },
  { name: "butter", hex: "#F5E6AB", className: "bg-butter" },
  { name: "ink", hex: "#1D3028", className: "bg-ink" },
  { name: "muted", hex: "#53635B", className: "bg-muted" },
  { name: "line", hex: "#CCD4C9", className: "bg-line" },
  { name: "border", hex: "#748578", className: "bg-border" },
  { name: "danger", hex: "#943D35", className: "bg-danger" },
  { name: "dangerSoft", hex: "#FAECE9", className: "bg-danger-soft" },
  { name: "focus", hex: "#376F9F", className: "bg-focus" },
] as const;

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-[1248px] px-5 py-10 md:px-8 lg:px-0 lg:py-14">
      <header className="flex items-baseline justify-between border-b border-line pb-6">
        <span className="font-display text-[35px] font-extrabold leading-[44px] tracking-[-0.05em] text-ink">
          frendich.
        </span>
        <span className="text-[13px] font-medium text-muted">
          Commit 03 · Design Tokens &amp; Typography
        </span>
      </header>

      <section className="mt-10 rounded-feature bg-forest p-7 text-on-dark md:p-11">
        <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-on-dark-muted">
          Daily Question
        </p>
        <h1 className="mt-4 max-w-[16ch] font-serif text-[42px] leading-[1.05] tracking-[-0.02em] md:text-[72px] md:leading-[74px]">
          What does your ideal Sunday look like?
        </h1>
        <p className="mt-6 text-[14px] leading-[21px] text-on-dark-muted">
          Bosnian diacritics check: Harun Bilić · č ć đ š ž · Č Ć Đ Š Ž
        </p>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink">
          Color tokens
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-7">
          {colorSwatches.map((swatch) => (
            <div key={swatch.name} className="space-y-1.5">
              <div className={`h-11 w-full rounded-field ${swatch.className}`} />
              <p className="text-[14px] font-semibold text-ink">{swatch.name}</p>
              <p className="text-[12px] text-muted">{swatch.hex}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
