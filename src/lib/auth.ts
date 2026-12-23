/**
 * THE PLACE TO CONNECT SIGN-IN. Both functions only say "preview" today:
 * nothing is sent, checked or stored, and nobody is signed in.
 *
 * With the backend (Supabase, see docs/PLAN.md):
 *  - sendCode   asks the server to text or email a 6-digit code. Give the same
 *               answer whether or not an account exists, and limit how often a
 *               number, address or visitor can ask.
 *  - verifyCode checks the code on the server and sets a secure, http-only
 *               session cookie. Limit wrong tries per code.
 * The /dashboard pages must then check that session on the server.
 */
export type Contact = { by: "mobile" | "email"; value: string };
export type SendResult = { status: "preview" | "sent" } | { status: "error"; message: string };
export type VerifyResult = { status: "preview" | "ok" } | { status: "error"; message: string };

export async function sendCode(to: Contact): Promise<SendResult> {
  void to;
  return { status: "preview" };
}

export async function verifyCode(to: Contact, code: string): Promise<VerifyResult> {
  void to;
  void code;
  return { status: "preview" };
}
