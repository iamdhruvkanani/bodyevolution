import Image from "next/image";
import Link from "@/i18n/Link";
import type { CSSProperties } from "react";
import { LevelBricks } from "@/components/home/programs/LevelBricks";
import { ArrowRight, Dumbbell, House, Lock, Play } from "@/components/ui/Icons";
import { saving } from "@/content/plans";
import type { Program } from "@/content/programs";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];
/** Three-letter codes for the week strip, like a training log */
const CODE: Record<string, string> = {
  "Full body": "FUL",
  "Upper body": "UPP",
  "Lower body": "LOW",
  "Core and mobility": "COR",
  Core: "COR",
  Cardio: "CAR",
  Conditioning: "CON",
  Skills: "SKL",
  Push: "PSH",
  Pull: "PUL",
  Legs: "LEG",
};
const code = (session: string) => CODE[session] ?? session.slice(0, 3).toUpperCase();

/** One program: trailer thumbnail, level bricks, key facts, the week at a glance, price. */
export function ProgramCard({ program, index }: { program: Program; index: number }) {
  const WhereIcon = program.where === "home" ? House : Dumbbell;
  return (
    <article
      className="plan-in overflow-hidden rounded-2xl border border-white/10 bg-panel text-white shadow-card"
      style={{ ["--i" as string]: index } as CSSProperties}
    >
      {/* Trailer thumbnail */}
      <Link
        href={`/workout-programs/${program.id}`}
        aria-label={`Watch the trailer: ${program.name}`}
        className="group relative block aspect-video overflow-hidden"
      >
        {program.photo ? (
          <Image src={program.photo} alt="" fill sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 90vw" className="object-cover" style={{ objectPosition: program.photoPosition }} />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: "radial-gradient(70% 90% at 80% 10%, rgb(219 70 66 / 0.4), transparent 70%), linear-gradient(160deg, rgb(255 255 255 / 0.07), transparent 55%)" }}
          />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" aria-hidden="true" />

        <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-[3px] bg-white/95 px-2.5 py-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.1em] text-[#071c37]">
          <WhereIcon width={14} height={14} />
          {program.where === "home" ? "Home" : "Gym"}
        </span>
        {program.tag && (
          <span className="absolute right-4 top-4 rounded-[3px] bg-accent px-2.5 py-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.1em] text-white">
            {program.tag}
          </span>
        )}

        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-16 place-items-center rounded-full bg-accent text-white shadow-[0_12px_30px_-8px_rgb(219_70_66/0.9)] transition-transform duration-300 group-hover:scale-110">
            <Play width={24} height={24} className="ml-0.5" />
          </span>
        </span>

        <span className="absolute bottom-3.5 left-4 text-[0.6875rem] font-extrabold uppercase tracking-[0.18em] text-white/80">Trailer</span>
        <span className="absolute bottom-3.5 right-4 text-[0.6875rem] font-extrabold uppercase tracking-[0.18em] text-white/80">{program.weeks} weeks</span>
      </Link>

      <div className="p-5 md:p-6">
        <LevelBricks level={program.level} />
        <h3 className="mt-3 font-display text-xl font-extrabold leading-tight tracking-tight">{program.name}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-white/65 md:min-h-[2.8rem]">{program.blurb}</p>

        {/* Key facts */}
        <dl className="mt-5 grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-3 text-center">
          {[
            ["Days / week", String(program.daysPerWeek)],
            ["Per session", `${program.minutes} min`],
            ["You need", program.equipment],
          ].map(([k, v]) => (
            <div key={k} className="px-1">
              <dt className="text-[0.625rem] font-bold uppercase tracking-[0.12em] text-white/50">{k}</dt>
              <dd className="mt-1 text-sm font-bold">{v}</dd>
            </div>
          ))}
        </dl>

        {/* Week at a glance */}
        <div className="mt-4">
          <p className="text-[0.625rem] font-bold uppercase tracking-[0.14em] text-white/50">A typical week</p>
          <ol className="mt-2 grid grid-cols-7 gap-1">
            {program.week.map((session, i) => (
              <li key={i} className="text-center">
                <span
                  title={session ?? "Rest"}
                  className={`grid h-9 place-items-center rounded-[3px] text-[0.625rem] font-extrabold tracking-wide ${
                    session ? "bg-accent text-white" : "border border-white/15 text-white/25"
                  }`}
                >
                  {session ? code(session) : "·"}
                </span>
                <span className="mt-1 block text-[0.625rem] font-semibold text-white/45">{LETTERS[i]}</span>
                <span className="sr-only">
                  {DAYS[i]}: {session ?? "rest"}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {program.weeklyUnlock && (
          <p className="mt-3 flex items-center gap-2 text-xs text-white/55">
            <Lock width={14} height={14} className="shrink-0 text-[#ef7873]" />A new week unlocks every Monday
          </p>
        )}

        <div className="mt-5 flex flex-col gap-4 border-t border-white/10 pt-5 md:flex-row md:items-end md:justify-between md:gap-3">
          <div>
            <p className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-extrabold leading-none">{rupee(program.price)}</span>
              {program.was > program.price && <span className="text-sm text-white/50 line-through">{rupee(program.was)}</span>}
            </p>
            {program.was > program.price && <p className="mt-1.5 text-xs font-extrabold uppercase tracking-[0.1em] text-[#ef7873]">Save {saving(program)}%</p>}
          </div>
          <Link href={`/workout-programs/${program.id}`} className="btn-brick !min-h-11 !px-4 md:shrink-0">
            View program <ArrowRight width={15} height={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
