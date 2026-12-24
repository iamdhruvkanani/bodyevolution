"use client";

import { useEffect, useState } from "react";
import type { MyReviews } from "@/client/types";
import { AuthWait } from "@/components/auth/AuthFrame";
import { Title } from "@/components/auth/Forms";
import { WriteReview } from "@/components/reviews/WriteReview";
import { useT } from "@/i18n/client";
import Link from "@/i18n/Link";
import { openReview } from "@/server/actions/reviews";

const KEY = "be-review";
/** The private link: /review#review-client.secret. The part after the # never reaches a server's log. Kept in this tab, so a reload works. */
export function ReviewLink() {
  const t = useT(), [token, setToken] = useState(""), [info, setInfo] = useState<{ name: string; reviews: MyReviews } | null | undefined>();
  useEffect(() => {
    const load = async () => {
      const hash = window.location.hash.slice(1);
      let k = hash;
      try { if (hash) sessionStorage.setItem(KEY, hash); else k = sessionStorage.getItem(KEY) ?? ""; } catch { /* private mode */ }
      if (hash) window.history.replaceState(null, "", window.location.pathname);
      setToken(k);
      setInfo(k ? await openReview(k).catch(() => null) : null);
    };
    void load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);
  if (info === undefined) return <AuthWait />;
  if (!info?.reviews.things.length) return (
    <div className="login-step" data-ready>
      <Title title="This link does not work." intro="It may have expired. If you have an account, you can write your review there." />
      <div className="mt-8 grid gap-3"><Link href="/dashboard/review" className="btn-brick !min-h-14">Open my account</Link><Link href="/contact" className="btn-brick btn-brick--outline !min-h-14">Ask for a new link</Link></div>
    </div>
  );
  return (
    <div className="login-step" data-ready>
      <Title title={t("Hello {name}.", { name: info.name })} intro="Good or bad, your honest words help people who are still deciding." />
      <div className="mt-8"><WriteReview start={info.reviews} token={token} /></div>
    </div>
  );
}
