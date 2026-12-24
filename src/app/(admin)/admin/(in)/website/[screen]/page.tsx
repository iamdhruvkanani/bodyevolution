/** @jsxImportSource react */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { screens } from "@/admin/screens";
import { ScreenEditor } from "@/components/admin/Editor";
import { Head } from "@/components/admin/kit";
import { features } from "@/config/features";
import { can } from "@/server/auth";
import { readyPart } from "@/server/content";
import { gate } from "@/server/gate";
import { loaded, photoShelf } from "@/server/loaded";

type Props = { params: Promise<{ screen: string }> };
export const metadata: Metadata = { title: "Website" };

export default gate<Props>("site", async (me, { params }) => {
  const id = (await params).screen;
  const s = screens.find((x) => x.id === id);
  if (!s) notFound();
  const [parts, pics] = await Promise.all([Promise.all(s.parts.map(async (p) => ({ part: readyPart(p), ...(await loaded(p.key)) }))), photoShelf()]);
  const off = s.id === "plans" && !features.dietPlans;
  return (
    <>
      <Head title={s.title} back={["/admin/website", "Website"]} right={!off && <a href={s.path} target="_blank" rel="noopener" className="btn-brick btn-brick--outline">See the page</a>} />
      {off && <p className="mb-6 rounded-[3px] bg-foreground/[0.05] p-4">Diet plans are not on sale, so visitors do not see any of this. {can(me, "settings") ? <>Get them ready here, then turn them on in <Link href="/admin/settings" className="font-bold text-accent-text underline underline-offset-4">Settings</Link>.</> : "The owner can turn them on in Settings."}</p>}
      <ScreenEditor key={s.id} parts={parts} pics={pics} />
    </>
  );
});
