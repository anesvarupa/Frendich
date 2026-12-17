import { Surface } from "@/components/ui";

export default function ActivityPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
        Activity
      </h1>
      <Surface tone="soft" className="p-6">
        <p className="text-[15px] text-ink">
          Incoming friend requests (accept &amp; decline) will be built in Milestone 5.
        </p>
      </Surface>
    </div>
  );
}
