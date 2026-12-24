import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";

/**
 * CONTINUE WITH GOOGLE. Works once GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are
 * set where the website is hosted; until then the button is not shown.
 * Steps: docs/SIGN-IN.md. We ask only for a name and an email address.
 */
export const googleOn = () => !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET;
const base = () => (process.env.NODE_ENV !== "production" || process.env.GOOGLE_TEST_URL?.startsWith("http://localhost:") ? process.env.GOOGLE_TEST_URL : undefined);
const authUrl = () => (base() ? `${base()}/auth` : "https://accounts.google.com/o/oauth2/v2/auth");
const tokenUrl = () => (base() ? `${base()}/token` : "https://oauth2.googleapis.com/token");

export type Purpose = "in" | "add" | "join";
type Trip = { state: string; nonce: string; verifier: string; purpose: Purpose; invite: string; lang?: string };
const TRIP = "be_go", PATH = "/auth/google";
const random = () => randomBytes(24).toString("base64url");

/** Where Google sends people back to: the address they are on now. Google only accepts the ones you listed there. */
async function returnTo() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost";
  return `${/^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? "http" : "https"}://${host}${PATH}/back`;
}

/** Remembers this trip in the browser that starts it, and gives the address to go to */
export async function goToGoogle(purpose: Purpose, invite = "", lang = "en") {
  const trip: Trip = { state: random(), nonce: random(), verifier: random() + random(), purpose, invite, lang };
  (await cookies()).set(TRIP, JSON.stringify(trip), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: PATH, maxAge: 600 });
  return `${authUrl()}?${new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!, redirect_uri: await returnTo(), response_type: "code", scope: "openid email profile", state: trip.state, nonce: trip.nonce, prompt: "select_account",
    code_challenge: createHash("sha256").update(trip.verifier).digest("base64url"), code_challenge_method: "S256",
  })}`;
}

export type GooglePerson = { sub: string; email: string; name: string; /** Google runs this mailbox, so the address is certainly theirs */ sure: boolean };
/** Finishes the trip. null = it was cancelled, too old, or not started in this browser. */
export async function backFromGoogle(q: URLSearchParams): Promise<{ person: GooglePerson; purpose: Purpose; invite: string; lang?: string } | null> {
  const jar = await cookies();
  let trip: Trip;
  try { trip = JSON.parse(jar.get(TRIP)?.value ?? "") as Trip; } catch { return null; }
  jar.delete({ name: TRIP, path: PATH });
  const code = q.get("code");
  if (!code || !trip.state || q.get("state") !== trip.state) return null;
  const r = await fetch(tokenUrl(), {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, cache: "no-store", signal: AbortSignal.timeout(10_000),
    body: new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, code, code_verifier: trip.verifier, grant_type: "authorization_code", redirect_uri: await returnTo() }),
  });
  if (!r.ok) { console.error("Google sign-in refused:", r.status, ((await r.json().catch(() => ({}))) as { error?: string }).error ?? ""); return null; }
  // Straight from Google over a secure connection, so the token is Google's. Who it is for and when still need checking.
  const token = ((await r.json()) as { id_token?: string }).id_token ?? "";
  const c = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8") || "{}") as Record<string, unknown>;
  const ok = (c.iss === "https://accounts.google.com" || c.iss === "accounts.google.com") && c.aud === process.env.GOOGLE_CLIENT_ID && c.nonce === trip.nonce && Number(c.exp) * 1000 > Date.now() - 60_000;
  if (!ok || typeof c.sub !== "string" || typeof c.email !== "string" || c.email_verified !== true) return null;
  const email = c.email.trim().toLowerCase();
  return { person: { sub: c.sub, email, name: String(c.name ?? email.split("@")[0]).slice(0, 80), sure: email.endsWith("@gmail.com") || typeof c.hd === "string" }, purpose: trip.purpose, invite: trip.invite, lang: trip.lang };
}
