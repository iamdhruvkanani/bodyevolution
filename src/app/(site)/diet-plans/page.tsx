import { redirect } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { features } from "@/config/features";
import { BundleBanner } from "@/components/home/plans/BundleBanner";
import { PlanTrust } from "@/components/home/plans/PlanTrust";
import { DietPlansBrowser } from "@/components/plans-page/DietPlansBrowser";
import { alternatesFor } from "@/i18n/config";
import { pageMeta } from "@/server/page-meta";

export const generateMetadata = pageMeta("/diet-plans", () => ({
  title: "Diet plans",
  description: "Ready-made Indian diet plans for fat loss, muscle gain, PCOS and diabetes-friendly eating. Veg or non-veg. Instant access after payment.",
  alternates: alternatesFor("/diet-plans"),
}));

/** The Diet Plans catalogue. Plans: src/content/plans.ts. Filters: DietPlansBrowser. */
export default function DietPlansPage() {
  if (!features.dietPlans) redirect("/book-consultation"); // switched off: see src/config/features.ts
  return (
    <>
      <PageHero crumb="Diet plans" title="Eat for your goal, the Indian way." intro="Ready-made meal plans built around dal, roti, sabzi and the food you already cook. Veg or non-veg." verse="plans" />
      <DietPlansBrowser />

      <section className="bg-surface py-14 md:py-20">
        <div className="container-page">
          <BundleBanner className="" />
          <PlanTrust className="mt-8" />
        </div>
      </section>
    </>
  );
}
