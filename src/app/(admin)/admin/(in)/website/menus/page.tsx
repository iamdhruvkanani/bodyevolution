/** @jsxImportSource react */
import type { Metadata } from "next";
import { MenuEditor } from "@/components/admin/SiteBits";
import { Head } from "@/components/admin/kit";
import { features } from "@/config/features";
import { menuPages } from "@/config/site";
import { gate } from "@/server/gate";
import { loaded } from "@/server/loaded";

export const metadata: Metadata = { title: "Menus" };

export default gate("site", async () => {
  const { value, ...rest } = await loaded("menus");
  return (
    <>
      <Head title="Menus" sub="Switch a page off to take it out of the menus, the footer and Google's list. Its address still opens." back={["/admin/website", "Website"]} />
      <MenuEditor start={value} {...rest} items={menuPages.map((p) => ({ ...p, off: p.href === "/diet-plans" && !features.dietPlans ? "Diet plans are not on sale" : undefined }))} />
    </>
  );
});
