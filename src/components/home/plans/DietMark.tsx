/** The standard Indian food marker: green = vegetarian, red = non-vegetarian. */
/** `decorative` = hidden from screen readers (use when a text label sits beside it) */
export function DietMark({ kind, className = "", decorative = false }: { kind: "veg" | "non-veg"; className?: string; decorative?: boolean }) {
  const color = kind === "veg" ? "#1a9a4a" : "#c4361b";
  return (
    <span
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": kind === "veg" ? "Vegetarian" : "Non-vegetarian", title: kind === "veg" ? "Vegetarian" : "Non-vegetarian" })}
      className={`grid size-[15px] shrink-0 place-items-center rounded-[2px] border-[1.5px] bg-white ${className}`}
      style={{ borderColor: color }}
    >
      <i className="block size-[7px] rounded-full" style={{ background: color }} />
    </span>
  );
}
