import sharp from "sharp";
import { log, newId } from "@/server/auth";
import { door } from "@/server/door";
import type { Media } from "@/server/loaded";
import { store, StorageError } from "@/server/store";

const MAX = 20 * 1024 * 1024;

/** Takes a photo, turns it upright, makes it web-sized and drops hidden details such as where it was taken */
export async function POST(request: Request) {
  const me = await door("site", request);
  if (me instanceof Response) return me;
  if (Number(request.headers.get("content-length") ?? 0) > MAX + 100_000) return Response.json({ error: "Choose a photo under 20 MB." }, { status: 413 });
  const file = (await request.formData().catch(() => null))?.get("photo");
  if (!(file instanceof File) || file.size === 0) return Response.json({ error: "Choose a photo." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Choose a photo under 20 MB." }, { status: 413 });
  let out: { data: Buffer; info: { width: number; height: number } };
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 80_000_000 });
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp", "avif", "heif"].includes(String(format))) throw new Error("not a photo");
    out = await image.rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toBuffer({ resolveWithObject: true });
  } catch {
    return Response.json({ error: "Use a JPG, PNG or WebP photo." }, { status: 415 });
  }
  const id = `${newId(12)}.webp`;
  const name = file.name.replace(/\.\w+$/, "").replace(/[-_]+/g, " ").slice(0, 120) || "Photo";
  try {
    await store.putFile(id, out.data);
    await store.put<Media>("media", id, { id, name, at: Date.now(), by: me.name, w: out.info.width, h: out.info.height, kb: Math.round(out.data.length / 1024) });
  } catch (e) {
    return Response.json({ error: e instanceof StorageError ? e.message : "The photo could not be saved." }, { status: 500 });
  }
  await log(me.name, `Added the photo "${name.slice(0, 60)}"`);
  return Response.json({ src: `/media/${id}`, name });
}
