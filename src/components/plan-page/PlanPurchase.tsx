"use client";

import { useState } from "react";
import { DietMark } from "@/components/home/plans/DietMark";
import { Check, Download, Lock } from "@/components/ui/Icons";
import { PurchaseBox } from "@/components/ui/PurchaseBox";
import type { Plan } from "@/content/plans";

/** The plan's buy box: adds a veg / non-veg choice to the shared PurchaseBox. */
export function PlanPurchase({ plan, caution }: { plan: Plan; caution?: string }) {
  const [diet, setDiet] = useState(plan.diet[0]);
  return (
    <PurchaseBox
      price={plan.price}
      was={plan.was}
      weeks={plan.weeks}
      buyLabel="Buy this plan"
      href={`/cart?plan=${plan.id}&diet=${diet}`}
      caution={caution}
      bullets={[
        { Icon: Check, text: "Instant access after payment" },
        { Icon: Download, text: "Read online or download the PDF" },
        { Icon: Lock, text: "Secure Razorpay checkout" },
      ]}
    >
      {plan.diet.length > 1 && (
        <div className="mt-6">
          <p id="diet-choice" className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">Food style</p>
          <div role="radiogroup" aria-labelledby="diet-choice" className="mt-2 grid grid-cols-2 gap-2">
            {plan.diet.map((d) => (
              <button key={d} type="button" role="radio" aria-checked={diet === d} onClick={() => setDiet(d)} className="chip !min-h-12 justify-center aria-checked:!border-accent aria-checked:!bg-accent aria-checked:!text-white">
                <DietMark kind={d} decorative />
                {d === "veg" ? "Veg" : "Non-veg"}
              </button>
            ))}
          </div>
        </div>
      )}
    </PurchaseBox>
  );
}
