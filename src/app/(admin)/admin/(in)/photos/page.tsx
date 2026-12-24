/** @jsxImportSource react */
import type { Metadata } from "next";
import { date } from "@/admin/when";
import { Head } from "@/components/admin/kit";
import { PhotoLibrary } from "@/components/admin/Photos";
import { photosInUse, stockPhotos } from "@/server/content";
import { gate } from "@/server/gate";
import type { Media } from "@/server/loaded";
import { store } from "@/server/store";

export const metadata: Metadata = { title: "Photos" };

export default gate("site", async () => {
  const [media, used] = await Promise.all([store.all<Media>("media"), photosInUse()]);
  return (
    <>
      <Head title="Photos" sub="Only use photos you own, and ask clients in writing before you show them." />
      <PhotoLibrary mine={media.sort((a, b) => b.at - a.at).map((m) => ({ id: m.id, name: m.name, when: date(m.at), size: `${m.w} by ${m.h}`, used: used(`/media/${m.id}`) }))} stock={stockPhotos().map((src) => ({ src, name: "", used: true }))} />
    </>
  );
});
