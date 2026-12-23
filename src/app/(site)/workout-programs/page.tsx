import type { Metadata } from "next";
import { MembershipV2 } from "@/components/home-v2/MembershipV2";
import { ProgramsBrowser } from "@/components/programs-page/ProgramsBrowser";
import { PageHero } from "@/components/ui/PageHero";
import { whispers } from "@/content/quotes";
import { alternatesFor } from "@/i18n/config";

export const metadata: Metadata = {
  title: "Workout programs",
  description: "Follow-along workout video programs for home and gym, from beginner to advanced. Week by week, day by day. Instant access after payment.",
  alternates: alternatesFor("/workout-programs"),
};

/** The Workout Programs catalogue. Programs: src/content/programs.ts. Filters: ProgramsBrowser. */
export default function WorkoutProgramsPage() {
  return (
    <>
      <PageHero crumb="Workout programs" title="Know exactly what to do today." intro="Follow-along videos for every session, at home or in the gym." verse={whispers.programs.sa} />
      <ProgramsBrowser />
      <MembershipV2 />
    </>
  );
}
