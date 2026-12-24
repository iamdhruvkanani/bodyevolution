import type { Thread } from "@/admin/types";
import { getAccount } from "@/server/clients";
import { unreadIn } from "@/server/mine";
import { store } from "@/server/store";

/** Is there a new message from the coach for whoever is signed in? Yes or no, never the message. */
export async function GET() {
  const a = await getAccount().catch(() => null);
  const talk = a && (await store.get<Thread>("thread", a.client).catch(() => null));
  return Response.json({ unread: unreadIn(talk) > 0 }, { headers: { "Cache-Control": "private, no-store" } });
}
