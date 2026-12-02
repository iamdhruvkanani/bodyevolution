import { Check, Download, Lock, Phone } from "@/components/ui/Icons";
import { planTrust } from "@/content/plans";

const trustIcons = { check: Check, download: Download, lock: Lock, phone: Phone };

/** Four short reassurances under the plan cards. */
export function PlanTrust({ className = "mt-8" }: { className?: string }) {
  return (
      <ul className={`${className} grid gap-4 sm:grid-cols-2 lg:grid-cols-4`}>
        {planTrust.map((t) => {
          const Icon = trustIcons[t.icon];
          return (
            <li key={t.label} className="flex items-center gap-3 text-sm font-semibold text-foreground/80">
              <span className="grid size-9 shrink-0 place-items-center rounded-[3px] bg-accent/12 text-accent-text">
                <Icon width={18} height={18} />
              </span>
              {t.label}
            </li>
          );
        })}
      </ul>
  );
}
