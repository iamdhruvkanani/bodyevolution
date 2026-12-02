import { Star } from "@/components/ui/Icons";

/**
 * Five stars; `value` can be a decimal, shown by a partly filled row.
 * `emptyClass` is the colour of the unfilled stars (lighter on dark panels).
 */
export function Stars({ value, size = 16, emptyClass = "text-foreground/15" }: { value: number; size?: number; emptyClass?: string }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  const row = (cls: string) => (
    <span className={`flex gap-0.5 ${cls}`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} width={size} height={size} className="shrink-0" />
      ))}
    </span>
  );
  return (
    <span role="img" aria-label={`${value.toFixed(1)} out of 5 stars`} className="relative inline-block">
      {row(emptyClass)}
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${pct}%` }}>
        {row("text-accent")}
      </span>
    </span>
  );
}
