import { levels, type Level } from "@/content/programs";

/** Level shown as bricks: 1 filled = beginner, 2 = intermediate, 3 = advanced. */
export function LevelBricks({ level }: { level: Level }) {
  const l = levels.find((x) => x.id === level)!;
  return (
    <span className="inline-flex items-center gap-2" role="img" aria-label={`Level: ${l.label}`}>
      <span aria-hidden="true" className="flex gap-1">
        {[1, 2, 3].map((n) => (
          <i key={n} className={`block h-2 w-5 rounded-[1px] ${n <= l.bricks ? "bg-accent" : "bg-white/20"}`} />
        ))}
      </span>
      <span className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-white/80">{l.label}</span>
    </span>
  );
}
