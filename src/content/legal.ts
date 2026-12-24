/**
 * LEGAL PAGES: /privacy, /terms, /refund-policy and /medical-disclaimer.
 *
 * These are DRAFTS written to match how this website works. They are not legal
 * advice. Before launch:
 *  1. Fill in `business` and the contact details in src/config/site.ts.
 *  2. Decide the points in `decisions` below.
 *  3. Have a lawyer in India read all four pages.
 *  4. Set `legalInfo.status` to "final" and the date. That removes the "Draft" notice
 *     and lets Google list the pages.
 *
 * Anything written as {like this} is filled from those settings. While it is
 * empty, the page shows a highlighted gap instead, so nothing is made up.
 */
import { live } from "@/lib/live";
import { business, siteConfig } from "@/config/site";
import { consultation } from "@/content/booking";

export const legalInfo = live("legalInfo", {
  status: "draft" as "draft" | "final",
  updated: "", // e.g. "2 January 2027"
});

/** YOUR DECISIONS. Write each as the end of the sentence shown beside it. */
export const decisions = live("decisions", {
  /** "If you go ahead with a plan, the deposit ..." */
  depositAfterwards: "", // e.g. "is taken off the plan's price" or "is separate from the plan's price"
  /** "You can move or cancel your call for free up to ... before it starts." */
  rescheduleNotice: "", // e.g. "24 hours"
  /** "If you cancel later than that or miss the call, ..." */
  lateCancel: "", // e.g. "the deposit is not returned"
  /** "Once a workout program is open in your account, ..." */
  programRefund: "", // e.g. "you can ask for your money back within 7 days"
  /** "If you cancel a membership part way through, ..." */
  membershipRefund: "", // e.g. "you keep access until the period ends and the payment is not returned"
  /** "Approved refunds go back to the way you paid within ..." */
  refundDays: "", // e.g. "7 working days"
  /** "We keep your health answers and progress for ... after your last plan or membership ends." */
  keepRecords: "", // e.g. "12 months"
});

const values = (): Record<string, [value: string, gap: string]> => ({
  legalName: [business.legalName, "your registered business name"],
  address: [business.address, "your address"],
  city: [business.city, "your city"],
  officer: [business.grievanceOfficer, "name of the person who handles complaints"],
  officerEmail: [business.grievanceEmail || siteConfig.contactEmail, "complaints email"],
  email: [siteConfig.contactEmail, "your email"],
  deposit: [String(consultation.deposit), "deposit"],
  where: [consultation.where, "where"],
  depositAfterwards: [decisions.depositAfterwards, "to decide: comes off the plan price, or is separate"],
  rescheduleNotice: [decisions.rescheduleNotice, "to decide: how much notice"],
  lateCancel: [decisions.lateCancel, "to decide: what happens to the deposit"],
  programRefund: [decisions.programRefund, "to decide: your refund rule for programs"],
  membershipRefund: [decisions.membershipRefund, "to decide: refund, or access until the period ends"],
  refundDays: [decisions.refundDays, "to decide: number of days"],
  keepRecords: [decisions.keepRecords, "to decide: how long"],
});

/** Splits a line into plain text and filled or empty gaps, for LegalPage to draw */
export function pieces(line: string): { text: string; gap?: boolean }[] {
  const all = values();
  return line.split(/(\{\w+\})/).filter(Boolean).map((part) => {
    const v = all[part.slice(1, -1)];
    if (!part.startsWith("{") || !v) return { text: part };
    return v[0] ? { text: v[0] } : { text: v[1], gap: true };
  });
}

export type LegalSection = { id: string; title: string; body?: string[]; list?: string[] };
export type LegalDoc = { href: string; title: string; name: string; description: string; short: string[]; sections: LegalSection[] };

const complaints: LegalSection = {
  id: "complaints",
  title: "Questions and complaints",
  body: [
    "Write to {officer}, our grievance officer, at {officerEmail}, or by post to {legalName}, {address}.",
    "We confirm that we have your complaint within 48 hours and settle it within one month.",
  ],
};

export const privacy: LegalDoc = live("legal.privacy", {
  href: "/privacy",
  name: "Privacy Policy",
  title: "Your details stay yours.",
  description: "What Body Evolution collects, why, who sees it, and how to have it corrected or deleted.",
  short: ["We ask only for what your coach needs.", "Your health answers are read by you and your coach.", "We never sell your details.", "You can ask us to correct or delete them at any time."],
  sections: [
    { id: "who", title: "Who we are", body: ["Body Evolution is run by {legalName}, {address}. We decide how your details are used, and we are responsible for them."] },
    {
      id: "collect", title: "What we collect",
      list: [
        "Your name, email, mobile number and city. If you continue with Google, Google gives us your name and email address, and nothing else.",
        "Your consultation answers: body measurements, goal, medical history, medicines, allergies, food, sleep, work and training.",
        "What you add to your account: workouts done, weight, check-ins, photos and messages to your coach.",
        "What you bought and when. Razorpay handles your card, UPI or bank details. We never see or store them.",
        "A review, if you write one: your stars, your words, and the name and city you choose to show. We only put it on the website after you agree, and you can take it down at any time.",
        "Your name, email and message, when you write to us on the contact page.",
        "If you agree to it, which pages you visit, so we can improve the website.",
      ],
    },
    { id: "calculators", title: "The free calculators", body: ["The calculators work on your own device. The numbers you type are not sent to us. If you choose to send your result by WhatsApp or email, it goes only where you send it."] },
    {
      id: "why", title: "Why we use it",
      list: [
        "To prepare your consultation and write a plan that is safe for you.",
        "To give you the programs, membership and support you paid for.",
        "To send your booking details, reminders and receipts.",
        "To meet our tax and legal duties.",
      ],
    },
    { id: "health", title: "Your health details", body: ["Health details are sensitive, so we ask for your clear agreement before you send them. Only you and your coach can read them. We do not use them for advertising, and we do not put them in website statistics."] },
    {
      id: "share", title: "Who else handles it",
      body: ["We do not sell or rent your details. We share only what is needed with companies that help us run the service:"],
      list: ["Razorpay, for payments.", "Google, for the video call and its link, and for signing in if you choose Continue with Google.", "The services that store our data and send our emails and WhatsApp messages.", "Authorities, when the law requires it."],
    },
    { id: "photos", title: "Your photos and story", body: ["Progress photos are private. We show a before and after photo, a name or a story in public only if you agree in writing first. You can change your mind later and we will take it down."] },
    { id: "cookies", title: "Cookies and saved settings", body: ["Your browser remembers your cart, your light or dark choice and your language, so the website works. When you sign in, a cookie keeps you signed in for up to 30 days.", "We count visits ourselves, without cookies: which pages are opened and for how long, which step of the booking form is reached, the kind of device, the language, a rough city, and the website or link you came from. The count holds no name, no internet address and none of your answers, and nobody is followed from one day to the next. If you book or make an account, we note with it how you found us. You can turn the count off below.", "If we also use Google Analytics, it starts only after you press Allow."] },
    { id: "keep", title: "How long we keep it", body: ["We keep your health answers and progress for {keepRecords} after your last plan or membership ends, then delete them. Payment records are kept for as long as tax law requires."] },
    { id: "safe", title: "How we protect it", body: ["Your details travel over an encrypted connection and only people who need them can open them. No website can promise perfect safety. If something goes wrong that affects you, we will tell you and the authorities as the law requires."] },
    {
      id: "rights", title: "Your choices", body: ["Write to {email} at any time to:"],
      list: ["See the details we hold about you.", "Correct or update them.", "Have them deleted.", "Withdraw your agreement. We may then be unable to continue coaching you, because we could not do it safely."],
    },
    { id: "age", title: "Adults only", body: ["Our coaching and programs are for people aged 18 and over. We do not knowingly collect details of anyone younger."] },
    { id: "changes", title: "Changes to this page", body: ["If we change something important, we will tell clients by email before it takes effect."] },
    complaints,
  ],
});

export const terms: LegalDoc = live("legal.terms", {
  href: "/terms",
  name: "Terms of Service",
  title: "The rules, in plain words.",
  description: "The terms for consultations, workout programs and membership at Body Evolution.",
  short: ["For adults, 18 and over.", "This is coaching, not medical care.", "Membership renews until you cancel.", "Your access is for you alone."],
  sections: [
    { id: "agree", title: "Our agreement", body: ["These terms are between you and {legalName}, which runs Body Evolution. By booking, buying or opening an account you agree to them, and to our Privacy Policy, Refund Policy and Medical Disclaimer."] },
    { id: "can", title: "Who can use it", body: ["You must be 18 or over. The details you give us, above all about your health, must be true and complete. Tell your coach if your health changes."] },
    {
      id: "consult", title: "Consultations",
      list: [
        "A deposit of ₹{deposit} books your time with the coach on {where}.",
        "If you go ahead with a plan, the deposit {depositAfterwards}.",
        "Please be on time. A late start does not make the call longer.",
        "The call may not be recorded by either side unless both agree.",
      ],
    },
    { id: "plans", title: "Plans and programs", body: ["Your plan is written for you and workout programs are for your own use. Some programs open one week at a time. We may improve or replace videos, but we will not take away something you have paid for without a fair alternative."] },
    {
      id: "membership", title: "Membership",
      list: [
        "Membership renews by itself at the end of each period, at the price shown when you joined, until you cancel.",
        "You get a reminder before each renewal payment.",
        "You can cancel from your account at any time. You keep access until the paid period ends.",
        "If a free trial is offered, cancel before it ends and you pay nothing.",
        "If a payment fails, access pauses until it goes through.",
        "If our price changes, we tell you before your next renewal, so you can cancel first.",
      ],
    },
    { id: "pay", title: "Prices and payment", body: ["Prices are in Indian rupees. Payments go through Razorpay. A discount or referral code cannot be exchanged for cash, and we may withdraw one that is misused."] },
    { id: "account", title: "Your account", body: ["Keep your password and private links to yourself. Do not share your account, or copy, record, resell or publish our videos and plans. We may close an account that does this."] },
    { id: "results", title: "Results", body: ["Results depend on your body, your health and how closely you follow the plan. We cannot promise a particular result, and the results of other clients are not a promise about yours."] },
    { id: "risk", title: "Our responsibility", body: ["Exercise and changes in diet carry some risk, and you take part by your own choice. We are responsible for doing our work with proper care. To the extent the law allows, we are not responsible for harm caused by wrong or missing health details, or by not following advice to see a doctor. Nothing here takes away rights that the law gives you as a consumer."] },
    { id: "law", title: "Which law applies", body: ["Indian law applies. If we cannot settle a matter together, the courts of {city} decide, unless consumer law lets you go to one nearer to you."] },
    complaints,
  ],
});

export const refunds: LegalDoc = live("legal.refunds", {
  href: "/refund-policy",
  name: "Refund Policy",
  title: "Cancelling and refunds.",
  description: "How cancellations and refunds work for consultations, workout programs and membership at Body Evolution.",
  short: ["If we cancel your call, you choose a new time or your money back.", "Cancel a membership any time, from your account.", "Charged twice by mistake? You get the extra back in full."],
  sections: [
    {
      id: "consult", title: "The ₹{deposit} consultation deposit",
      list: [
        "You can move or cancel your call for free up to {rescheduleNotice} before it starts.",
        "If you cancel later than that or miss the call, {lateCancel}.",
        "If your coach has to cancel, you choose: a new time, or the full deposit back.",
        "If you go ahead with a plan, the deposit {depositAfterwards}.",
      ],
    },
    { id: "programs", title: "Workout programs", body: ["Programs are digital and open straight after payment. Once a workout program is open in your account, {programRefund}.", "If a program does not work and we cannot fix it, you get your money back."] },
    { id: "membership", title: "Membership", list: ["Cancel from your account at any time, and no more payments are taken.", "If you cancel a membership part way through, {membershipRefund}.", "If you cancel during a free trial, you pay nothing."] },
    { id: "health", title: "If your health changes", body: ["If a doctor tells you to stop training or change your diet, write to us. We will pause your plan or membership, or agree a fair way forward with you."] },
    { id: "mistakes", title: "Payment mistakes", body: ["If money left your account but your order did not go through, or you were charged twice, we return the extra amount in full."] },
    { id: "how", title: "How to ask", body: ["Write to {email} with your name and order number. Approved refunds go back to the way you paid within {refundDays}. Your bank may need a few more days to show it."] },
    { id: "delivery", title: "Delivery", body: ["Everything we sell is online, so nothing is posted to you. Programs and membership open in your account after payment. The link for your call comes by email."] },
    complaints,
  ],
});

export const medical: LegalDoc = live("legal.medical", {
  href: "/medical-disclaimer",
  name: "Medical Disclaimer",
  title: "Coaching, not medical care.",
  description: "Body Evolution offers food and fitness coaching. It does not replace your doctor.",
  short: ["We do not diagnose or treat illness.", "Never stop a medicine because of something here.", "In an emergency, call 112."],
  sections: [
    { id: "what", title: "What we do", body: ["Body Evolution gives coaching on food, training and daily habits. Our plans, videos, calculators, articles and messages are general guidance for healthy adults. They are not a diagnosis, a treatment or a prescription."] },
    {
      id: "doctor", title: "See your doctor first if you",
      list: ["Have diabetes, or a heart, blood pressure, thyroid, kidney or liver condition.", "Are pregnant, breastfeeding or planning a pregnancy.", "Take regular medicine.", "Have, or have had, an eating disorder.", "Had an injury or surgery recently.", "Have not exercised for a long time."],
    },
    { id: "pcos", title: "Coaching with PCOS or diabetes", body: ["We can help you eat and train in a way that suits your condition, alongside your doctor's care. We do not cure or treat it. If you use insulin or other medicine that lowers blood sugar, speak to your doctor before you change what you eat or how you train."] },
    { id: "stop", title: "Stop and get help if", list: ["You feel chest pain, faint, very dizzy or unusually short of breath.", "A joint or muscle pain is sharp or gets worse."], body: ["In an emergency call 112 or go to the nearest hospital. Do not wait for a reply from us."] },
    { id: "numbers", title: "Our calculators", body: ["The results are estimates from standard formulas. They cannot see your muscle, your medical history or your medicines, so treat them as a starting point."] },
    { id: "results", title: "Results differ", body: ["Every body responds in its own way. Stories and photos from clients show what happened to them, not what will happen to you."] },
    { id: "medicine", title: "Your medicines", body: ["Never stop, start or change a medicine because of something you read or heard from us. That is for your doctor to decide."] },
  ],
});

export const legalDocs = [privacy, terms, refunds, medical];
