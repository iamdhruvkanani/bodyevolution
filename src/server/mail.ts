import "server-only";
import { randomBytes } from "node:crypto";
import nodemailer, { type Transporter } from "nodemailer";
import { getSiteUrl, siteConfig } from "@/config/site";
import { emails, type EmailId } from "@/content/emails";
import { reminders } from "@/content/reminders";
import type { Lang } from "@/i18n/config";
import { mailDict } from "@/i18n/dict";
import { fill, translate } from "@/i18n/translate";
import { store } from "@/server/store";

/**
 * SENDING EMAIL through your own mailbox (Hostinger unless EMAIL_HOST says
 * otherwise). Off until EMAIL_ADDRESS and EMAIL_PASSWORD are set. Steps: docs/EMAIL.md
 *
 * Nothing here throws: a letter that does not go must never undo a booking.
 * Who gets what, and when: src/server/notify.ts. The words: src/content/emails.ts
 */
const env = () => {
  const user = process.env.EMAIL_ADDRESS?.trim() ?? "", pass = process.env.EMAIL_PASSWORD ?? "";
  const host = process.env.EMAIL_HOST?.trim() || "smtp.hostinger.com", port = Number(process.env.EMAIL_PORT) || 465;
  return { user, pass, host, port };
};
export const mailOn = () => { const e = env(); return !!(e.user && e.pass); };
export const mailAddress = () => env().user;

/** What the owner can switch off in Settings */
export type MailSwitches = { calls: boolean; reminders: boolean; messages: boolean; reviews: boolean; team: boolean };
const allOn: MailSwitches = { calls: true, reminders: true, messages: true, reviews: true, team: true };
export const mailSwitches = async (): Promise<MailSwitches> => ({ ...allOn, ...(await store.get<Partial<MailSwitches>>("setting", "emails")) });
export const saveMailSwitches = (v: MailSwitches) => store.put("setting", "emails", v);

export type MailRow = { at: number; to: string; what: string; ok: boolean; problem?: string };
const KEEP = 150;
async function note(row: MailRow) {
  await store.put<MailRow>("mail", `${row.at}-${randomBytes(3).toString("hex")}`, row);
  if (Math.random() < 0.05) for (const [id] of (await store.entries<MailRow>("mail")).sort((a, b) => b[1].at - a[1].at).slice(KEEP)) await store.remove("mail", id);
}

let line: { key: string; t: Transporter } | undefined;
function transport() {
  const e = env(), key = JSON.stringify(e);
  if (line?.key === key) return line.t;
  const here = e.host === "localhost"; // only for trying it out on your own computer
  const t = nodemailer.createTransport({ host: e.host, port: e.port, secure: !here && e.port === 465, requireTLS: !here && e.port !== 465, ignoreTLS: here, auth: { user: e.user, pass: e.pass }, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 });
  line = { key, t };
  return t;
}

/** What went wrong, in plain words and without anything secret */
function plainly(e: unknown) {
  const { code = "", responseCode = 0, message = "" } = (e ?? {}) as { code?: string; responseCode?: number; message?: string };
  if (code === "EAUTH") return "The mailbox did not accept the address or password. Check EMAIL_ADDRESS and EMAIL_PASSWORD.";
  if (/limit|quota|too many|rate/i.test(message)) return "The mailbox has reached its sending limit. Try again later.";
  if (code === "EENVELOPE" || (responseCode >= 550 && responseCode < 560)) return "The address was refused. Check it for a typing mistake.";
  if (["ECONNECTION", "ETIMEDOUT", "ESOCKET", "EDNS", "ETLS"].includes(code)) return "The email server did not answer.";
  return "The email server refused it.";
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type Letter = { subject: string; text: string; button?: string; link?: string; /** Big lines in the dark box, such as the day and time */ box?: [string, string]; small?: string; /** Show the link as text too */ copy?: string; lang?: Lang };
/** One plain design that every mail app shows properly: tables and inline styles only */
function page(l: Letter) {
  const site = getSiteUrl(), font = "font-family:Montserrat,Inter,'Noto Sans Devanagari','Noto Sans Gujarati',Segoe UI,Arial,sans-serif", body = "font-family:Inter,'Noto Sans Devanagari','Noto Sans Gujarati',Segoe UI,Arial,sans-serif";
  return `<!doctype html><html lang="${l.lang ?? "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(l.subject)}</title></head>
<body style="margin:0;padding:0;background:#f4f6fa"><div style="display:none;max-height:0;overflow:hidden">${esc(l.text.slice(0, 110))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fa"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e2e6ee;border-radius:16px;overflow:hidden">
<tr><td style="background:#071c37;padding:24px 32px"><a href="${site}" style="color:#ffffff;text-decoration:none;${font};font-size:18px;font-weight:800"><img src="${site}/logo/Desktop_White.png" width="187" height="32" alt="${esc(siteConfig.name)}" style="display:block;border:0;height:32px;width:187px"></a></td></tr>
<tr><td style="padding:34px 32px 36px">
<h1 style="margin:0;${font};font-size:28px;line-height:1.2;font-weight:800;letter-spacing:-0.02em;color:#071c37">${esc(l.subject)}</h1>
<p style="margin:16px 0 0;${body};font-size:16px;line-height:1.65;color:#33425a;white-space:pre-line">${esc(l.text)}</p>
${l.box ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px"><tr><td style="background:#071c37;border-radius:12px;padding:22px 24px;${font};color:#ffffff"><div style="font-size:21px;line-height:1.3;font-weight:800">${esc(l.box[0])}</div><div style="margin-top:4px;font-size:16px;font-weight:600;color:#cfd8e6">${esc(l.box[1])}</div></td></tr></table>` : ""}
${l.button && l.link ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:26px"><tr><td style="background:#c53a37;border-radius:3px"><a href="${esc(l.link)}" style="display:inline-block;padding:16px 28px;${font};font-size:15px;font-weight:800;color:#ffffff;text-decoration:none">${esc(l.button)}</a></td></tr></table>` : ""}
${l.small ? `<p style="margin:20px 0 0;${body};font-size:14px;line-height:1.6;color:#5b6a80">${esc(l.small)}</p>` : ""}
${l.copy && l.link ? `<p style="margin:20px 0 0;${body};font-size:13px;line-height:1.6;color:#5b6a80">${esc(l.copy)}<br><a href="${esc(l.link)}" style="color:#b0302d;word-break:break-all">${esc(l.link)}</a></p>` : ""}
</td></tr></table>
<p style="margin:20px 0 0;${body};font-size:13px;color:#5b6a80"><a href="${site}" style="color:#5b6a80">${esc(siteConfig.name)}</a></p>
</td></tr></table></body></html>`;
}

type Extra = { calendar?: string; /** Where an answer goes, if not to you */ reply?: string };
/** Sends one letter and writes down how it went. `what` is for the list in Settings. */
async function send(to: string, what: string, l: Letter, x: Extra = {}): Promise<{ ok: boolean; problem?: string }> {
  if (!mailOn()) return { ok: false, problem: "Email is not set up yet." };
  let problem: string | undefined;
  try {
    const from = env().user, reply = x.reply || siteConfig.contactEmail || from;
    await transport().sendMail({
      from: { name: siteConfig.name, address: from }, to: { name: "", address: to }, replyTo: reply, subject: l.subject,
      text: [l.text, l.box?.join(", "), l.link && `${l.button}: ${l.link}`, l.small, `${siteConfig.name}, ${getSiteUrl()}`].filter(Boolean).join("\n\n"),
      html: page(l), headers: { "Auto-Submitted": "auto-generated" },
      ...(x.calendar && { attachments: [{ filename: "body-evolution-call.ics", content: x.calendar, contentType: "text/calendar; charset=utf-8" }] }),
    });
  } catch (e) {
    problem = plainly(e);
    console.error("Email not sent:", (e as { code?: string })?.code ?? "", (e as { responseCode?: number })?.responseCode ?? "");
  }
  await note({ at: Date.now(), to, what, ok: !problem, ...(problem && { problem }) }).catch(() => {});
  return { ok: !problem, problem };
}

/** A first name that is safe to put in a letter to an address somebody else may have typed */
export const greet = (name: string) => {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return /^[\p{L}\p{M}'’-]{1,30}$/u.test(first) ? first : "";
};

type Values = Partial<Record<"day" | "time" | "deposit" | "valid" | "coach", string>>;
/** One of the letters in src/content/emails.ts, in the reader's language */
export async function sendLetter(id: EmailId, who: { email: string; name: string; lang?: Lang }, v: Values, x: Extra & { link?: string; box?: boolean; text?: string; secret?: boolean } = {}) {
  const w = emails.find((e) => e.id === id);
  if (!w || !who.email) return { ok: false, problem: "There is no email address." };
  const lang = who.lang ?? "en", dict = await mailDict(lang), t = (s: string) => translate(s, dict), name = greet(who.name);
  const values = { ...v, name, coach: v.coach ? t(v.coach) : "", valid: v.valid ? t(v.valid) : "" };
  // Without a usable name "Hi {name}, thank you." becomes "Hi, thank you."
  const put = (s: string) => fill(name ? t(s) : t(s).replace(/ \{name\}/g, ""), values);
  const text = x.text || w.text || reminders.find((r) => r.id === id)?.text || "";
  return send(who.email, w.when, {
    lang, subject: put(w.subject), text: put(text), link: x.link, button: x.link ? put(w.button || "Join on Google Meet") : undefined,
    box: x.box && v.day ? [v.day, `${v.time}, ${t("India time")}`] : undefined,
    small: x.calendar ? t("Add it to your calendar with the attached file.") : undefined,
    copy: x.secret ? t("Button not working? Copy this address into your browser:") : undefined,
  }, x);
}

/** A message from the contact page. Pressing Reply answers the visitor. The text is only in the email: the list in Settings never keeps it. */
export const sendVisitorMessage = (to: string, v: { name: string; email: string; topic: string; text: string }) =>
  send(to, "To your team: a message from the contact page", { subject: `${v.topic}: message from ${v.name || "a visitor"}`, text: v.text, small: `From ${v.name ? `${v.name}, ` : ""}${v.email}. Press Reply to answer.`, link: `mailto:${v.email}?subject=${encodeURIComponent(`${v.topic}, ${siteConfig.name}`)}`, button: "Reply" }, { reply: v.email });

/** A short note to you and your team. English, and never with health answers in it. */
export const sendNote = (to: string, subject: string, text: string, link: string, button: string) => send(to, `To your team: ${subject}`, { subject, text, link: `${getSiteUrl()}${link}`, button });
