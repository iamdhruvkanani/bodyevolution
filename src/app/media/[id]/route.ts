import { store } from "@/server/store";

/** Photos uploaded in the admin. A new photo gets a new address, so they can be kept for good by browsers. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const file = /^[a-z0-9]{16,40}\.webp$/.test(id) ? await store.getFile(id) : undefined;
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
