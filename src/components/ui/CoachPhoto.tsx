import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { CtaArt } from "@/components/home/cta/CtaArt";
import { coach } from "@/content/coach";

/** The coach's portrait. Until a photo is set in src/content/coach.ts, the logo draws itself in its place. */
export function CoachPhoto() {
  return (
    <div className={`relative overflow-clip rounded-2xl bg-[#071c37] text-white ${coach.photo ? "aspect-[4/5]" : "aspect-[4/3] lg:aspect-[4/5]"}`}>
      {coach.photo ? (
        <ParallaxPhoto src={coach.photo} alt={`Photo of ${coach.name}`} sizes="(min-width: 1024px) 36vw, 92vw" />
      ) : (
        <div role="img" aria-label={`Photo of ${coach.name}, coming soon`} className="absolute inset-0 grid place-items-center bg-[radial-gradient(70%_55%_at_75%_12%,rgb(219_70_66/0.45),transparent_70%),linear-gradient(160deg,#103563,#071c37)]">
          <CtaArt className="w-[42%] lg:w-[56%]" />
          <p aria-hidden="true" className="absolute bottom-4 lg:bottom-6 text-sm font-semibold text-white/75">Photo coming soon</p>
        </div>
      )}
    </div>
  );
}
