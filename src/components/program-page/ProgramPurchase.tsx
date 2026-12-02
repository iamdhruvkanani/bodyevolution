"use client";

import Link from "next/link";
import { ArrowRight, Calendar, Check, Lock } from "@/components/ui/Icons";
import { PurchaseBox } from "@/components/ui/PurchaseBox";
import { programCaution } from "@/content/program-detail";
import type { Program } from "@/content/programs";

/** The program's buy box: the shared PurchaseBox plus a "get it with membership" note. */
export function ProgramPurchase({ program }: { program: Program }) {
  return (
    <PurchaseBox
      price={program.price}
      was={program.was}
      weeks={program.weeks}
      buyLabel="Buy this program"
      href={`/cart?program=${program.id}`}
      caution={programCaution}
      bullets={[
        { Icon: Check, text: "Instant access after payment" },
        { Icon: Lock, text: "Videos stream here, for buyers only" },
        ...(program.weeklyUnlock ? [{ Icon: Calendar, text: "A new week unlocks every Monday" }] : []),
        { Icon: Lock, text: "Secure Razorpay checkout" },
      ]}
      after={
        <Link href="/membership" className="mt-5 flex items-center justify-between gap-3 rounded-[3px] border border-line-strong p-3 text-xs font-bold transition-colors hover:border-accent">
          <span>Also included in every membership, along with every other program</span>
          <ArrowRight width={15} height={15} className="shrink-0 text-accent" />
        </Link>
      }
    />
  );
}
