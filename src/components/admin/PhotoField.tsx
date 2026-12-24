/** @jsxImportSource react */
"use client";

import Image from "next/image";
import { createContext, use, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Dialog, smallBtn, textBtn, toast } from "@/components/admin/kit";
import { Plus } from "@/components/ui/Icons";

export type Pic = { src: string; name: string };
type Shelf = { pics: Pic[]; add: (p: Pic) => void };
const Ctx = createContext<Shelf>({ pics: [], add: () => {} });
/** The photos every photo field on a page can choose from */
export function PhotoShelf({ start, children }: { start: Pic[]; children: ReactNode }) {
  const [mine, setMine] = useState<Pic[]>([]);
  const known = new Set(start.map((p) => p.src));
  return <Ctx value={{ pics: [...mine.filter((p) => !known.has(p.src)), ...start], add: (p) => setMine((m) => [p, ...m]) }}>{children}</Ctx>;
}

const SMALL = 3.5 * 1024 * 1024;
/** Hosts such as Vercel refuse anything over 4.5 MB, so a big photo is made web-sized here before it is sent */
async function lighter(file: File): Promise<File | null> {
  if (file.size <= SMALL) return file;
  try {
    const pic = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, 2400 / Math.max(pic.width, pic.height));
    const c = document.createElement("canvas");
    c.width = Math.round(pic.width * k);
    c.height = Math.round(pic.height * k);
    const g = c.getContext("2d")!;
    g.imageSmoothingQuality = "high";
    g.drawImage(pic, 0, 0, c.width, c.height);
    pic.close();
    for (const [type, quality] of [["image/webp", 0.92], ["image/webp", 0.75], ["image/webp", 0.5], ["image/jpeg", 0.85]] as const) {
      if (type === "image/jpeg") { g.globalCompositeOperation = "destination-over"; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); } // JPG has no see-through parts
      const b = await new Promise<Blob | null>((done) => c.toBlob(done, type, quality));
      if (b?.type === type && b.size <= SMALL) return new File([b], file.name, { type });
    }
  } catch { /* a kind this browser cannot open */ }
  return null;
}

export async function sendPhoto(file: File): Promise<Pic | null> {
  if (file.size > 40 * 1024 * 1024) { toast("Choose a photo under 40 MB.", true); return null; }
  const small = await lighter(file);
  if (!small) { toast("This photo could not be opened here. Save it as a JPG and try again.", true); return null; }
  const body = new FormData();
  body.set("photo", small);
  try {
    const r = await fetch("/admin/upload", { method: "POST", body });
    const d = (await r.json()) as Pic & { error?: string };
    if (!r.ok) { toast(d.error ?? "That photo did not upload.", true); return null; }
    return { src: d.src, name: d.name };
  } catch {
    toast("That photo did not upload. Please try again.", true);
    return null;
  }
}

export function UploadButton({ onDone, label = "Add a photo", many = false }: { onDone: (p: Pic) => void; label?: string; many?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/heic" multiple={many} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={async (e) => {
        const files = [...(e.target.files ?? [])];
        e.target.value = "";
        setBusy(true);
        for (const f of files) { const p = await sendPhoto(f); if (p) onDone(p); }
        setBusy(false);
      }} />
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className="btn-brick disabled:opacity-60"><Plus width={17} height={17} />{busy ? "Uploading" : label}</button>
    </>
  );
}

/** A photo on the website: pick or upload one, and tap the part that must stay in view */
export function PhotoField({ label, hint, error, value, onChange, focus, onFocus, required }: { label: string; hint?: string; error?: string; value?: string; onChange: (v: string | undefined) => void; focus?: string; onFocus?: (v: string) => void; required?: boolean }) {
  const { pics, add } = use(Ctx);
  const [open, setOpen] = useState(false);
  const point = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (e.detail === 0) return; // pressed with the keyboard: no place was pointed at
    const p = (v: number) => Math.round(Math.min(100, Math.max(0, v * 100)));
    onFocus?.(`${p((e.clientX - r.left) / r.width)}% ${p((e.clientY - r.top) / r.height)}%`);
  };
  const [x, y] = (focus ?? "50% 50%").split(" ");
  const pick = (src: string) => { onChange(src); setOpen(false); };
  return (
    <div className="min-w-0">
      <p className="mb-2 text-sm font-bold">{label}</p>
      <div className="flex flex-wrap items-start gap-4">
        {value ? (
          onFocus ? (
            <button type="button" onClick={point} aria-label="Tap the part that must stay in view" className="relative block w-48 cursor-crosshair overflow-hidden rounded-[3px] bg-panel">
              <Image src={value} alt="" width={384} height={288} className="h-auto w-full" />
              <span aria-hidden="true" className="absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-accent/50 shadow" style={{ left: x, top: y }} />
            </button>
          ) : <Image src={value} alt="" width={384} height={288} className="h-36 w-48 rounded-[3px] bg-panel object-cover" />
        ) : <span className="grid h-36 w-48 place-items-center rounded-[3px] border border-dashed border-line-strong text-sm text-muted">No photo yet</span>}
        <div className="flex flex-col items-start gap-1">
          <button type="button" onClick={() => setOpen(true)} className={smallBtn}>{value ? "Change" : "Choose a photo"}</button>
          {value && !required && <button type="button" onClick={() => onChange(undefined)} className={textBtn}>Remove</button>}
        </div>
      </div>
      {(error || hint || (value && onFocus)) && <p className={`mt-2 text-sm ${error ? "font-semibold text-accent-text" : "text-muted"}`}>{error ?? hint ?? "Tap the photo where the important part is."}</p>}
      {open && (
        <Dialog title="Choose a photo" wide onClose={() => setOpen(false)}>
          <UploadButton label="Upload from this device" onDone={(p) => { add(p); pick(p.src); }} />
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {pics.map((p) => (
              <li key={p.src}>
                <button type="button" aria-label={p.name} aria-pressed={p.src === value} onClick={() => pick(p.src)} className="relative block aspect-[4/3] w-full overflow-hidden rounded-[3px] bg-panel outline-offset-2 transition-opacity hover:opacity-80 aria-pressed:outline-3 aria-pressed:outline-accent">
                  <Image src={p.src} alt="" fill sizes="220px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </Dialog>
      )}
    </div>
  );
}
