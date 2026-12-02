"use client";

import { useState } from "react";
import { BeforeAfter } from "@/components/ui/BeforeAfter";
import { ArrowRight, Chart, Dumbbell, Heart, Leaf, Shield } from "@/components/ui/Icons";
import { goals } from "@/content/plans";
import { stories } from "@/content/transformations";

const goalIcons = { chart: Chart, dumbbell: Dumbbell, heart: Heart, leaf: Leaf };

/** One featured story (slider + facts) and a switcher for the others. */
export function StoryViewer() {
  const [i, setI] = useState(0);
  const story = stories[i];
  const goal = goals.find((g) => g.id === story.goal)!;
  const GoalIcon = goalIcons[goal.icon];
  const go = (d: 1 | -1) => setI((n) => (n + d + stories.length) % stories.length);

  return (
    <div className="mt-10">
      <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div key={story.id} className="mx-auto w-full max-w-md lg:max-w-none">
          <BeforeAfter before={story.before} after={story.after} sample={story.sample} label={`${story.name}, before and after`} />
        </div>

        <div key={`${story.id}-text`} className="plan-in">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-[3px] bg-accent/12 px-3 py-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.12em] text-accent-text">
              <GoalIcon width={14} height={14} />
              {goal.label}
            </span>
            <span className="inline-flex items-center gap-2 rounded-[3px] border border-line-strong px-3 py-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.12em] text-muted">
              <Shield width={14} height={14} />
              Shared with permission
            </span>
          </div>

          <p className="mt-6 font-display text-6xl font-extrabold leading-none tracking-tight text-accent md:text-7xl">{story.value}</p>
          <p className="mt-2 text-lg font-semibold text-foreground/80">{story.note}</p>

          <dl className="mt-7 grid grid-cols-3 divide-x divide-line border-y border-line py-4 text-center">
            {story.stats.map(([k, v]) => (
              <div key={k} className="px-2">
                <dt className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted">{k}</dt>
                <dd className="mt-1 font-display text-lg font-extrabold">{v}</dd>
              </div>
            ))}
          </dl>

          <figure className="mt-7">
            <blockquote className="text-lg leading-relaxed md:text-xl">&ldquo;{story.quote}&rdquo;</blockquote>
            <figcaption className="mt-3 text-sm font-bold">
              {story.name}, {story.age} <span className="font-normal text-muted">· {story.city}</span>
            </figcaption>
          </figure>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">What they followed</span>
            {story.followed.map((f) => (
              <a key={f.label} href={f.href} className="chip !min-h-9 !px-3 text-[0.8125rem]">
                {f.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Story switcher */}
      <div className="mt-10 flex items-center justify-between gap-4">
        <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted" aria-live="polite">
          Story {i + 1} of {stories.length}
        </p>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous story" onClick={() => go(-1)} className="grid size-10 place-items-center rounded-[3px] border border-line-strong transition-colors hover:border-accent">
            <ArrowRight width={16} height={16} className="rotate-180" />
          </button>
          <button type="button" aria-label="Next story" onClick={() => go(1)} className="grid size-10 place-items-center rounded-[3px] border border-line-strong transition-colors hover:border-accent">
            <ArrowRight width={16} height={16} />
          </button>
        </div>
      </div>
      <ul className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-6 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
        {stories.map((s, n) => (
          <li key={s.id} className="w-36 shrink-0 md:w-auto">
            <button
              type="button"
              aria-pressed={n === i}
              onClick={() => setI(n)}
              className="group relative w-full rounded-[3px] border border-line-strong p-3 text-left transition-colors hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent/8"
            >
              <span className="block font-display text-xl font-extrabold leading-none text-accent-text">{s.value}</span>
              <span className="mt-1.5 block text-xs font-bold">{s.name}</span>
              <span className="block text-[0.6875rem] text-muted">{s.note}</span>
              <span className="absolute inset-x-0 -bottom-px h-[3px] origin-left scale-x-0 bg-accent transition-transform duration-300 group-aria-pressed:scale-x-100" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
