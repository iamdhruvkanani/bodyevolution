/**
 * REFER A FRIEND. A client shares a code or link; the friend gets money off
 * their first order, and the client gets the same off their next renewal or program.
 *
 * SAMPLE AMOUNTS for design review: decide the real ones before launch.
 * The server must check every code when payments go live: that it exists, that
 * the friend is new, and that people are not referring themselves.
 */
import { derive, live } from "@/lib/live";
export const referral = live("referral", {
  /** Rupees off the friend's first order */
  friendGets: 200,
  /** Rupees off for the client who referred them */
  youGet: 200,
});

/** Codes that work in this preview. Real ones belong to real accounts. */
export const sampleCodes = ["ASHA200"];

export const referSteps = derive(() => [
  { title: "Share your code", body: "Send your link on WhatsApp, or give a friend the code." },
  { title: "They start", body: `They get ₹${referral.friendGets} off their first program or membership.` },
  { title: "You both save", body: `You get ₹${referral.youGet} off your next renewal or program.` },
]);

/** The sample client's friends on the Refer page */
export const sampleInvites = derive(() => [
  { name: "Priya", state: "Joined", reward: referral.youGet },
  { name: "Dev", state: "Opened your link", reward: 0 },
]);
