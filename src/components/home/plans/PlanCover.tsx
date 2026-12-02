import Image from "next/image";
import { Chart, Dumbbell, Heart, Leaf } from "@/components/ui/Icons";
import { DietMark } from "@/components/home/plans/DietMark";
import type { GoalId, Plan } from "@/content/plans";

const icons: Record<GoalId, typeof Chart> = {
  "fat-loss": Chart,
  "muscle-gain": Dumbbell,
  pcos: Heart,
  diabetes: Leaf,
};

/**
 * The card's top. Without a photo it is a designed cover: the plan length as a
 * big outlined number on navy, a coral goal icon, a tag, and the veg / non-veg
 * markers. With `photo` set in content/plans.ts it shows the photo instead.
 */
export function PlanCover({ plan }: { plan: Plan }) {
  const Icon = icons[plan.goal];
  return (
    <div className="relative aspect-[16/10] overflow-hidden bg-panel">
      {plan.photo ? (
        <>
          <Image src={plan.photo} alt="" fill sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 92vw" className="object-cover" style={{ objectPosition: plan.photoPosition }} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071c37]/80 via-transparent to-[#071c37]/35" />
          <p className="absolute bottom-4 left-5 font-display text-xs font-extrabold uppercase tracking-[0.22em] text-white">
            {plan.weeks} {plan.weeks === 1 ? "week" : "weeks"}
          </p>
        </>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: "radial-gradient(60% 80% at 85% 0%, rgb(219 70 66 / 0.38), transparent 70%), linear-gradient(160deg, rgb(255 255 255 / 0.06), transparent 50%)" }}
          />
          <p
            aria-hidden="true"
            className="plan-numeral absolute -bottom-4 right-4 select-none font-display text-[8.5rem] font-extrabold leading-none"
          >
            {plan.weeks}
          </p>
          <p className="absolute bottom-4 left-5 font-display text-xs font-extrabold uppercase tracking-[0.22em] text-white/70">
            {plan.weeks === 1 ? "Week" : "Weeks"}
          </p>
        </>
      )}

      <span className="absolute left-5 top-4 grid size-9 place-items-center rounded-[3px] bg-accent text-white">
        <Icon width={18} height={18} />
      </span>

      {plan.tag && (
        <span className="absolute right-4 top-4 rounded-[3px] bg-white px-2.5 py-1 text-[0.6875rem] font-extrabold uppercase tracking-[0.1em] text-[#071c37]">
          {plan.tag}
        </span>
      )}

      <span className="absolute bottom-12 left-5 flex items-center gap-1.5 rounded-[3px] bg-white/95 px-2 py-1.5">
        {plan.diet.map((d) => (
          <DietMark key={d} kind={d} />
        ))}
      </span>
    </div>
  );
}
