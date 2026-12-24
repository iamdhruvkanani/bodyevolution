"use client";

import { useMine } from "@/client/Mine";
import { Card, DashHeading, Skeleton } from "@/components/dashboard/ui";
import { WriteReview } from "@/components/reviews/WriteReview";
import Link from "@/i18n/Link";

/** Your own review: write it, change it, take it down */
export function ReviewView() {
  const { now, reviews, sample } = useMine();
  if (!now) return <Skeleton />;
  return (
    <>
      <DashHeading title="Your review" sub={reviews.things.length ? "Good or bad, your honest words help people who are still deciding." : undefined} />
      {reviews.things.length ? <Card i={1} className="max-w-2xl"><WriteReview start={reviews} /></Card> : (
        <Card i={1} className="max-w-2xl"><p className="text-muted">{sample ? "This is a sample client, so there is nothing to review." : "You can write one after your first call, or once you have a program."}</p>{!sample && <Link href="/book-consultation" className="btn-brick mt-5 !min-h-12">Book a call</Link>}</Card>
      )}
    </>
  );
}
