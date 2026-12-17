import { Surface } from "@/components/ui";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
        Profile
      </h1>
      <Surface tone="soft" className="p-6">
        <p className="text-[15px] text-ink">
          Your permanent Friend ID, bio editing, and sign-out controls will be built in Milestone 6.
        </p>
      </Surface>
    </div>
  );
}
