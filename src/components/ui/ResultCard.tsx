import { BeforeAfter } from "@/components/ui/BeforeAfter";
import type { ClientResult } from "@/content/client-results";

/** One client's before and after. Until both photos are added it is an honest empty slot. */
export function ResultCard({ result: r }: { result: ClientResult }) {
  const ready = Boolean(r.before && r.after);
  return (
    <figure>
      <BeforeAfter before={r.before} after={r.after} label={r.name ? `${r.name}, before and after` : "Client before and after"} />
      <figcaption className="mt-4">
        {ready ? (
          <>
            <p className="font-display text-lg font-extrabold">{r.name}</p>
            {r.result && <p className="mt-0.5 font-semibold text-accent-text">{r.result}</p>}
            {r.quote && <p className="mt-2 text-sm leading-relaxed text-muted">&ldquo;{r.quote}&rdquo;</p>}
          </>
        ) : (
          <p className="text-sm text-muted">Client photos coming soon.</p>
        )}
      </figcaption>
    </figure>
  );
}
