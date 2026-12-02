import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { Bricks } from "@/components/ui/Bricks";
import { ArrowRight } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const swatches = [
  { name: "Navy", cls: "bg-[#071c37]", hex: "#071c37" },
  { name: "Coral", cls: "bg-accent", hex: "#db4642" },
  { name: "Surface", cls: "bg-surface border border-line", hex: "#f5f7fa" },
  { name: "Muted text", cls: "bg-muted", hex: "#4b5d75" },
];

/** Internal reference page for the visual language. Not linked, not indexed. */
export default function DesignSystem() {
  return (
    <div className="container-page space-y-16 py-14">
      <header>
        <p className="eyebrow">Internal</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight md:text-6xl">Design system</h1>
        <p className="mt-3 max-w-xl text-muted">The building blocks every page uses. Change here, and the whole site follows.</p>
      </header>

      <section aria-labelledby="c">
        <h2 id="c" className="eyebrow">Colour</h2>
        <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {swatches.map((s) => (
            <li key={s.name}><div className={`h-20 rounded-2xl ${s.cls}`} /><p className="mt-2 text-sm font-bold">{s.name}</p><p className="text-xs text-muted">{s.hex}</p></li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="t">
        <h2 id="t" className="eyebrow">Typography</h2>
        <div className="mt-4 space-y-4">
          <p className="font-display text-5xl font-extrabold leading-none tracking-tight md:text-7xl">Display 800</p>
          <p className="font-display text-3xl font-extrabold tracking-tight md:text-5xl">Section heading</p>
          <p className="font-display text-xl font-bold">Card title</p>
          <p className="max-w-xl text-base leading-relaxed text-muted">Body text is Inter, regular weight, with generous line height so long plans stay easy to read on a phone.</p>
          <p className="eyebrow">Eyebrow label</p>
        </div>
      </section>

      <section aria-labelledby="b">
        <h2 id="b" className="eyebrow">Buttons and badges</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="btn btn-primary">Primary <ArrowRight width={18} height={18} /></span>
          <span className="btn btn-ghost">Secondary</span>
          <Badge>Neutral</Badge><Badge tone="soft">Soft</Badge><Badge tone="accent">Accent</Badge><Badge tone="dark">Dark</Badge>
        </div>
      </section>

      <section aria-labelledby="f">
        <h2 id="f" className="eyebrow">Form fields</h2>
        <form className="mt-4 grid max-w-xl gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">Name<input className="mt-1 block min-h-12 w-full rounded-xl border border-line-strong bg-background px-4 font-normal" placeholder="Your name" /></label>
          <label className="text-sm font-semibold">Mobile<input inputMode="tel" className="mt-1 block min-h-12 w-full rounded-xl border border-line-strong bg-background px-4 font-normal" placeholder="+91" /></label>
        </form>
      </section>

      <section aria-labelledby="m">
        <h2 id="m" className="eyebrow">Brick motif</h2>
        <div className="mt-4"><Bricks /></div>
        <p className="mt-3 max-w-md text-sm text-muted">From the logo mark. Use as a quiet accent, never as wallpaper.</p>
      </section>
    </div>
  );
}
