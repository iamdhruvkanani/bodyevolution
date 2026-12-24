/** @jsxImportSource react */
import type { ComponentProps } from "react";
import type { Metadata } from "next";
import { HoursEditor } from "@/components/admin/Hours";
import { Head } from "@/components/admin/kit";
import { indiaDate } from "@/lib/slots";
import { gate } from "@/server/gate";
import { loaded } from "@/server/loaded";

export const metadata: Metadata = { title: "Call times" };

export default gate("business", async () => {
  const { value, changed, past } = await loaded("availability");
  return (
    <>
      <Head title="Call times" sub="When people can book you. India time." back={["/admin/bookings", "Bookings"]} />
      <HoursEditor start={value as ComponentProps<typeof HoursEditor>["start"]} changed={changed} past={past} today={indiaDate(Date.now())} />
    </>
  );
});
