/** @jsxImportSource react */
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Empty, smallBtn, Sure, Tag, useAct } from "@/components/admin/kit";
import { UploadButton } from "@/components/admin/PhotoField";
import { deletePhoto } from "@/server/actions/content";

export function PhotoLibrary({ mine, stock }: { mine: { id: string; name: string; when: string; size: string; used: boolean }[]; stock: { src: string; name: string; used: boolean }[] }) {
  const router = useRouter();
  const [busy, run] = useAct();
  return (
    <>
      <UploadButton many label="Add photos" onDone={() => router.refresh()} />
      <h2 className="mb-4 mt-8 font-display text-xl font-extrabold tracking-tight md:text-2xl">Yours</h2>
      {mine.length === 0 ? <Empty>Photos you add appear here, and in every place on the website where you can choose one.</Empty> : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {mine.map((p) => (
            <li key={p.id}>
              <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-panel"><Image src={`/media/${p.id}`} alt={p.name} fill sizes="(min-width: 1280px) 280px, 45vw" className="object-cover" /></span>
              <p className="mt-2 truncate text-sm font-semibold">{p.name}</p>
              <p className="text-sm text-muted">{p.size}, {p.when}</p>
              <div className="mt-2">{p.used ? <Tag tone="good">On the website</Tag> : <Sure disabled={busy} className={smallBtn} ask="This photo is not on the website. Deleting it cannot be undone." yes="Delete it" onYes={() => run(() => deletePhoto(p.id), "Photo deleted")}>Delete</Sure>}</div>
            </li>
          ))}
        </ul>
      )}
      <h2 className="mb-1 mt-10 font-display text-xl font-extrabold tracking-tight md:text-2xl">Came with the website</h2>
      <p className="mb-4 text-muted">Stock photos. Replace them with your own as you get them.</p>
      <ul className="grid grid-cols-3 gap-3 md:grid-cols-5 xl:grid-cols-6">{stock.map((p) => <li key={p.src}><span className="relative block aspect-[4/3] overflow-hidden rounded-[3px] bg-panel"><Image src={p.src} alt={p.name} fill sizes="200px" className="object-cover" /></span></li>)}</ul>
    </>
  );
}
