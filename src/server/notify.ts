import "server-only";
import type { Booking, Client, Thread } from "@/admin/types";
import { rupee } from "@/admin/types";
import { when } from "@/admin/when";
import { coach } from "@/content/coach";
import { reminders } from "@/content/reminders";
import type { EmailId } from "@/content/emails";
import { clock, longDay } from "@/i18n/dates";
import { getSiteUrl } from "@/config/site";
import { calendarFile } from "@/lib/reminders";
import { slotEnd } from "@/lib/slots";
import { can, tooMany, type Staff } from "@/server/auth";
import { allBookings } from "@/server/business";
import { getLink, type Account } from "@/server/clients";
import { greet, mailAddress, mailOn, mailSwitches, sendLetter, sendNote, sendVisitorMessage } from "@/server/mail";
import { store } from "@/server/store";

/**
 * WHO GETS WHICH EMAIL, AND WHEN. Sample clients never get any. Every letter
 * about a call is marked on the booking before it is sent, so two people (or two
 * reminder runs) at the same moment cannot send it twice. If it does not go, the
 * mark is taken off again.
 */
type Once = keyof NonNullable<Booking["mailed"]>;
const HOUR = 3_600_000;

const langOf = async (b: Booking) => (await store.get<Client>("client", b.client))?.lang ?? "en";
async function callLetter(b: Booking, id: EmailId, box = true) {
  const lang = await langOf(b), at = b.slot ? Date.parse(b.slot) : 0;
  const values = { coach: coach.name, deposit: rupee(b.deposit), day: at ? longDay(at, lang) : "", time: at ? clock(at, lang) : "" };
  const link = id !== "received" && id !== "cancelled" ? b.meet : "";
  const calendar = id === "booked" || id === "changed" ? calendarFile(b.slot, `Call with ${coach.name}, Body Evolution`, b.meet) : undefined;
  return sendLetter(id, { email: b.email, name: b.name, lang }, values, { link, box, calendar, ...(id === "received" && !b.slot && { text: "Hi {name}, thank you. We have your answers. {coach} will message you to agree on a time and about the {deposit} deposit." }) });
}
/** Marks, sends, and takes the mark off if it did not go. undefined = someone else is on it or it went before. */
async function once(id: string, mark: Once, may: (b: Booking) => boolean, send: (b: Booking) => Promise<{ ok: boolean; problem?: string }>) {
  let won = false, before: Booking | undefined;
  const now = Date.now();
  await store.change<Booking>("booking", id, (o) => {
    won = !!o && may(o);
    if (!won) return undefined;
    before = o;
    return { ...o!, sent: o!.sent.includes(mark) ? o!.sent : [...o!.sent, mark], mailed: { ...o!.mailed, [mark]: now } };
  });
  if (!won || !before) return undefined;
  const r = await send(before).catch(() => ({ ok: false, problem: "It did not go." }));
  if (!r.ok) await store.change<Booking>("booking", id, (o) => (o && o.mailed?.[mark] === now ? { ...o, sent: before!.sent.includes(mark) ? o.sent : o.sent.filter((s) => s !== mark), mailed: { ...o.mailed, [mark]: before!.mailed?.[mark] } } : undefined));
  return r;
}
const open = (b: Booking) => !b.sample && !!b.email;
const ready = (b: Booking) => open(b) && b.state === "confirmed" && !!b.slot && !!b.meet && slotEnd(b.slot) > Date.now();

/**
 * After anything about a call changes: tells the client what they need to know.
 * Gives back what to say on screen, or nothing when there was nothing to send.
 */
export async function tellAboutCall(id: string, said: string): Promise<string | undefined> {
  const b = await store.get<Booking>("booking", id);
  if (!b || !open(b) || !mailOn() || !(await mailSwitches()).calls) return undefined;
  const first = b.name.split(" ")[0];
  const outcome = (r?: { ok: boolean; problem?: string }) => (!r ? undefined : r.ok ? `${said}. ${first} has it by email` : `${said}, but the email to ${first} did not go. ${r.problem ?? ""}`.trim());
  if (b.state === "cancelled") {
    if (!b.mailed?.received && !b.mailed?.booked) return undefined;
    return outcome(await once(id, "cancelled", (o) => o.state === "cancelled" && !o.mailed?.cancelled, (o) => callLetter(o, "cancelled")));
  }
  if (ready(b)) return outcome(await once(id, "booked", (o) => ready(o) && !o.sent.includes("booked"), (o) => callLetter(o, o.mailed?.booked ? "changed" : "booked")));
  if (b.state === "confirmed" && b.slot && !b.meet && Date.parse(b.slot) > Date.now()) return `${said}. Add the Google Meet link and ${first} gets it by email`;
  return undefined;
}
/** The coach presses "Email" beside a reminder */
export async function emailReminder(id: string, reminder: string) {
  const mark = (["booked", "day", "hour"] as const).find((m) => m === reminder);
  return mark && once(id, mark, ready, (o) => callLetter(o, mark));
}

/** A new form from the website. Runs after the visitor has their answer. */
export async function formArrived(b: Booking) {
  if (!mailOn()) return;
  const s = await mailSwitches();
  // Anyone can type any address into a form, so one address never gets many of these
  if (s.calls && open(b) && !(await tooMany(`mailto:${b.email}`, 4, 24 * HOUR))) await once(b.id, "received", (o) => !o.mailed?.received, (o) => callLetter(o, "received", !!o.slot));
  await tellTeam(`New booking form from ${b.name}`, `${b.slot ? `They picked ${when(b.slot)}.` : "No time suited them, so they wrote when they can."}\nTheir answers are in the admin.`, `/admin/bookings/${b.id}`, "Open the booking");
}

const team = async () => (await store.all<Staff>("staff")).filter((p) => p.active && can(p, "business")).slice(0, 10);
/** The contact page. It goes to the team, or to the mailbox itself while team emails are off: a visitor's message must land somewhere. */
export async function visitorWrote(v: Parameters<typeof sendVisitorMessage>[1]) {
  const to = (await mailSwitches()).team ? (await team()).map((p) => p.email) : [];
  const sent = await Promise.all((to.length ? to : [mailAddress()]).map((e) => sendVisitorMessage(e, v)));
  return sent.some((r) => r.ok);
}

/** A note to everyone who looks after clients */
export async function tellTeam(subject: string, text: string, link: string, button: string) {
  if (!mailOn() || !(await mailSwitches()).team) return;
  await Promise.all((await team()).map((p) => sendNote(p.email, subject, text, link, button)));
}
/** At most one an hour for each client, however much they write */
export async function clientWrote(client: string, name: string) {
  if (mailOn() && !(await tooMany(`mailteam:${client}`, 1, HOUR))) await tellTeam(`New message from ${name}`, "Open the conversation to read it and reply.", `/admin/messages?client=${client}`, "Read the message");
}
export async function coachWrote(c: Client) {
  if (!mailOn() || c.sample || !c.account || !(await mailSwitches()).messages) return;
  const [a, talk] = await Promise.all([store.get<Account>("account", c.account), store.get<Thread>("thread", c.id)]);
  // Not while they are reading along, and at most one an hour
  if (!a || a.off || (talk?.seen ?? 0) > Date.now() - 3 * 60_000 || (await tooMany(`mailmsg:${c.id}`, 1, HOUR))) return;
  await sendLetter("message", { email: a.email, name: a.name, lang: c.lang }, { coach: coach.name }, { link: `${getSiteUrl()}/dashboard/messages` });
}

/* ------------------------------------------------------ private links */
export async function mailPassword(a: Account, lang: Client["lang"]) {
  return sendLetter("password", { email: a.email, name: a.name, lang }, { valid: "1 hour" }, { link: `${getSiteUrl()}/reset#${await getLink("pass", a.id, HOUR)}`, secret: true });
}
export async function mailConfirm(a: Account, lang: Client["lang"]) {
  return sendLetter("confirm", { email: a.email, name: a.name, lang }, { valid: "7 days" }, { link: `${getSiteUrl()}/confirm#${await getLink("mail", a.id, 7 * 24 * HOUR)}`, secret: true });
}
/** Someone made an account by themselves: with a password, or with Google (then the address is often proven already) */
export async function accountMade(a: Account, lang: Client["lang"], how = "") {
  if (!mailOn()) return;
  if (!a.proven && !(await tooMany(`mailto:${a.email}`, 4, 24 * HOUR))) await mailConfirm(a, lang);
  await tellTeam(`${a.name} made an account${how}`, "They signed up on the website. Say hello, or see who they are.", `/admin/clients/${a.client}`, "Open their page");
}
/** So nobody's password changes without them knowing */
export async function passwordChanged(a: Account, lang: Client["lang"]) {
  if (mailOn() && !(await tooMany(`mailpass:${a.id}`, 5, 24 * HOUR))) await sendLetter("changed-password", { email: a.email, name: a.name, lang }, {}, { link: `${getSiteUrl()}/forgot` });
}
/** The coach's private link, by email. For someone who has an account it is a new password. */
export async function mailInvite(c: Client, to: string, token: string) {
  return sendLetter(c.account ? "password" : "invite", { email: to, name: greet(c.name), lang: c.lang }, { coach: coach.name, valid: "7 days" }, { link: `${getSiteUrl()}/join#${token}`, secret: true });
}

/* ---------------------------------------------------------- reminders */
/** How late a reminder may still go. "Your call is tomorrow" must be true when it arrives. */
const late = (hours: number) => (hours >= 12 ? 2 * HOUR : (hours * HOUR * 3) / 4);

/** Sends the reminders that are due now. Called every few minutes: src/app/tasks/reminders/route.ts */
export async function sendDueReminders() {
  await store.put("setting", "email-clock", { at: Date.now() });
  const s = await mailSwitches();
  if (!mailOn()) return { sent: 0, failed: 0 };
  let sent = 0, failed = 0;
  const now = Date.now(), soon = (await allBookings()).filter((b) => !b.sample && b.state === "confirmed" && b.slot && Date.parse(b.slot) > now && Date.parse(b.slot) - now < 25 * HOUR);
  for (const b of soon) {
    const start = Date.parse(b.slot);
    if (!b.meet) {
      await once(b.id, "nolink", (o) => !o.meet && !o.mailed?.nolink, async () => { await tellTeam(`${b.name}'s call has no Meet link`, `The call is ${when(b.slot)}. Save the link and they get it by email.`, `/admin/bookings/${b.id}`, "Add the link"); return { ok: true }; });
      continue;
    }
    if (!s.reminders || !b.remind.includes("email") || !ready(b)) continue;
    for (const r of reminders) {
      const mark = r.id === "day" || r.id === "hour" ? r.id : null, at = start - (r.hoursBefore ?? 0) * HOUR;
      if (!mark || !r.hoursBefore || now < at || now > at + late(r.hoursBefore) || (b.mailed?.booked ?? 0) > at) continue;
      const done = await once(b.id, mark, (o) => ready(o) && o.slot === b.slot && !o.sent.includes(mark), (o) => callLetter(o, mark));
      if (done) { if (done.ok) sent++; else failed++; }
    }
  }
  return { sent, failed };
}
