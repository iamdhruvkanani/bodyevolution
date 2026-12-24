/** @jsxImportSource react */
import type { ComponentProps } from "react";
import type { Metadata } from "next";
import { Head } from "@/components/admin/kit";
import { VerseEditor } from "@/components/admin/Verses";
import { gate } from "@/server/gate";
import { loaded } from "@/server/loaded";

export const metadata: Metadata = { title: "Sanskrit verses" };

export default gate("site", async () => {
  const { value, ...rest } = await loaded("verses");
  return (
    <>
      <Head title="Sanskrit verses" sub="A different verse for every section, faint in the background. No meaning is ever shown." />
      <VerseEditor start={value as ComponentProps<typeof VerseEditor>["start"]} {...rest} />
    </>
  );
});
