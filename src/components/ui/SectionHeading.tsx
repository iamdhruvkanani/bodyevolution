import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  invert = false,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: string;
  align?: "left" | "center";
  /** true on navy backgrounds */
  invert?: boolean;
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className={`eyebrow ${invert ? "!text-[#ef7873]" : ""}`}>{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">{title}</h2>
      {intro && (
        <p className={`mt-4 text-base leading-relaxed md:text-lg ${invert ? "text-white/70" : "text-muted"}`}>{intro}</p>
      )}
    </div>
  );
}
