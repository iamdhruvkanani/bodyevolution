import { Stars } from "@/components/home/reviews/Stars";
import { Month } from "@/components/reviews/ReviewBits";
import { writtenIn, type ClientReview } from "@/content/client-reviews";
import { coach } from "@/content/coach";

/** One real review: stars, their words exactly as written, who, and what it is about. */
export function ReviewQuote({ r, big = false, clamp = "", reply = false, about = true }: { r: ClientReview; big?: boolean; /** Cut long ones on pages that must stay short */ clamp?: string; reply?: boolean; about?: boolean }) {
  return (
    <figure>
      <Stars value={r.stars} size={big ? 26 : 18} />
      <blockquote translate="no" lang={writtenIn(r.text)} className={`whitespace-pre-line [overflow-wrap:anywhere] ${big ? "mt-5 text-pretty font-display text-2xl font-extrabold leading-[1.3] tracking-tight md:mt-7 md:text-[2.125rem]" : "mt-3 text-lg leading-relaxed"} ${clamp}`}>{r.text}</blockquote>
      <figcaption className={big ? "mt-6 md:mt-8" : "mt-4"}>
        <span className="block font-bold">{r.who ? <span translate="no">{r.who}</span> : "A client"}{r.city && <span translate="no" className="font-normal text-muted">, {r.city}</span>}</span>
        <span className="mt-0.5 block text-sm text-muted">{about && <><span>{r.what}</span>, </>}<Month at={r.at} /></span>
      </figcaption>
      {reply && r.reply && <div className="mt-5 border-l-2 border-accent pl-4"><p className="text-sm font-bold">{coach.name}</p><p translate="no" className="mt-1 whitespace-pre-line leading-relaxed [overflow-wrap:anywhere]">{r.reply}</p></div>}
    </figure>
  );
}
