/** @jsxImportSource react */
import "server-only";
import { Awake } from "@/components/admin/Awake";
import { Suspense, type ReactNode } from "react";
import { need, type Area, type Me } from "@/server/auth";
import { loadSiteNow } from "@/server/site";

const Waiting = () => <div aria-hidden="true" className="min-h-[70vh]"><div className="h-10 w-56 max-w-full animate-pulse rounded-[3px] bg-foreground/10 motion-reduce:animate-none" /></div>;

/**
 * Every admin page is made with this: gate("business", async (me, props) => ...).
 * Nothing inside runs, and no data is read, until the person is known and allowed.
 */
export function gate<P extends object>(area: Area | undefined, body: (me: Me, props: P) => ReactNode | Promise<ReactNode>) {
  async function Inside(props: P) {
    const me = await need(area);
    await loadSiteNow();
    return <Awake>{await body(me, props)}</Awake>;
  }
  return function AdminPage(props: P) {
    return <Suspense fallback={<Waiting />}><Inside {...props} /></Suspense>;
  };
}
