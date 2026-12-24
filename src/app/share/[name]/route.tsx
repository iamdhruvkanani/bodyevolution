/** @jsxImportSource react */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { siteConfig } from "@/config/site";
import { posts } from "@/content/blog";
import { levels, programs } from "@/content/programs";
import { loadSite } from "@/server/site";
import { store } from "@/server/store";

/**
 * Link pictures: what WhatsApp, Instagram and Facebook show when a page is
 * shared. One for the site, one for each program and article, made
 * from the page's own name and photo. JPEG, because WhatsApp skips
 * pictures that are too heavy.
 */
type CardData = { title: string; small: string; photo: string; position?: string };
const cards = (): Record<string, CardData> => ({
  site: { title: siteConfig.tagline, small: "One-to-one online coaching", photo: "/images/stock/hero-coach.jpg" },
  ...Object.fromEntries(programs.map((p) => [`program-${p.id}`, { title: p.name, small: `${levels.find((l) => l.id === p.level)?.label}, ${p.weeks} weeks`, photo: p.photo ?? "/images/stock/hero-coach.jpg", position: p.photoPosition }])),
  ...Object.fromEntries(posts.map((p) => [`blog-${p.slug}`, { title: p.title, small: `${p.minutes} minute read`, photo: p.photo, position: p.photoPosition }])),
});

export async function generateStaticParams() {
  await loadSite();
  return Object.keys(cards()).map((k) => ({ name: `${k}.jpg` }));
}

const root = process.cwd();
/** A photo from /public/images, or one uploaded in the admin */
async function photoFile(src: string) {
  const uploaded = src.match(/^\/media\/([a-z0-9]+\.webp)$/);
  const file = uploaded ? await store.getFile(uploaded[1]) : undefined;
  const safe = /^\/images\/[\w/-]+\.(jpe?g|png|webp|avif)$/i.test(src) ? src : "/images/stock/hero-coach.jpg";
  return file ?? readFile(join(root, "public", safe));
}
const W = 1200, H = 630, PHOTO = 620;

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  await loadSite();
  const card = cards()[name.replace(/\.jpg$/, "")];
  if (!card) return new Response("Not found", { status: 404 });

  const [bold, semi] = await Promise.all(["Montserrat-800.ttf", "Montserrat-600.ttf"].map((f) => readFile(join(root, "assets/fonts", f))));
  // Crop the photo the way the page does, keeping its chosen part in view
  const source = sharp(await photoFile(card.photo));
  const { width = 1, height = 1 } = await source.metadata();
  const [px, py] = (card.position ?? "50% 50%").split(" ").map((v) => parseFloat(v) / 100);
  const scale = Math.max(PHOTO / width, H / height);
  const w = Math.max(PHOTO, Math.round(width * scale)), h = Math.max(H, Math.round(height * scale));
  const photo = await source.resize(w, h).extract({ left: Math.round((w - PHOTO) * px), top: Math.round((h - H) * py), width: PHOTO, height: H }).jpeg({ quality: 88 }).toBuffer();

  const brick = (bw: number) => <div style={{ width: bw, height: 16, borderRadius: 3, background: "#db4642" }} />;
  const png = await new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", background: "#071c37", color: "#fff", fontFamily: "Montserrat" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/jpeg;base64,${photo.toString("base64")}`} width={PHOTO} height={H} alt="" style={{ position: "absolute", right: 0, top: 0 }} />
        <div style={{ position: "absolute", right: 0, top: 0, width: PHOTO, height: H, background: "linear-gradient(90deg, #071c37 0%, rgba(7,28,55,0.55) 35%, rgba(7,28,55,0.05) 75%)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 760, height: H, padding: "64px 0 64px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30, fontWeight: 800 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <div style={{ display: "flex", gap: 5 }}>{brick(38)}{brick(18)}</div>
              <div style={{ display: "flex", gap: 5 }}>{brick(18)}{brick(38)}</div>
            </div>
            {siteConfig.name}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: card.title.length > 26 ? 66 : 84, fontWeight: 800, lineHeight: 1.06, letterSpacing: -2 }}>{card.title}</div>
            <div style={{ marginTop: 22, fontSize: 32, fontWeight: 600, color: "rgba(255,255,255,0.82)" }}>{card.small}</div>
          </div>
        </div>
      </div>
    ),
    { width: W, height: H, fonts: [{ name: "Montserrat", data: bold, weight: 800 }, { name: "Montserrat", data: semi, weight: 600 }] },
  ).arrayBuffer();

  const jpeg = await sharp(Buffer.from(png)).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" } });
}
