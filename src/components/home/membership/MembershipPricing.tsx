import { PricingCards } from "@/components/home/membership/PricingCards";
import { membershipNotes, trial } from "@/content/membership";

/**
 * The trial line, the three plans compared, and the reassurance notes. Sits on
 * a dark (navy) background. Used on the Home page and the Membership page.
 */
export function MembershipPricing({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      {trial.enabled && (
        <p className="flex items-center gap-3 rounded-[3px] border border-[#ef7873]/40 bg-accent/10 px-4 py-3 text-sm font-semibold text-white">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-[1px] bg-accent" />
          {trial.text}
        </p>
      )}

      <div className="mt-8">
        <PricingCards />
      </div>

      <ul className="mt-10 grid gap-x-6 gap-y-3 text-sm text-white/65 sm:grid-cols-2 lg:grid-cols-4">
        {membershipNotes.map((n) => (
          <li key={n} className="flex items-start gap-2.5">
            <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-[1px] bg-[#ef7873]" />
            {n}
          </li>
        ))}
      </ul>
    </div>
  );
}
