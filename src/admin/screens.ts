import type { Field, ListOf } from "@/admin/fields";

/**
 * WHAT CAN BE EDITED. Each screen in the admin holds one or more parts; each
 * part is one piece of live content (the same key as in live("...") in
 * src/content and src/config).
 *
 * TO MAKE SOMETHING NEW EDITABLE wrap it in live("key", ...) and describe it here.
 */
export type Part = { key: string; title: string; help?: string; list?: ListOf; fields?: Field[] };
export type Screen = { id: string; title: string; about: string; group: "sell" | "pages" | "details" | "old"; path: string; parts: Part[] };

const t = (name: string, label: string, more: Partial<Extract<Field, { type: "text" }>> = {}): Field => ({ type: "text", name, label, ...more });
const n = (name: string, label: string, min: number, max: number, more: Partial<Extract<Field, { type: "number" }>> = {}): Field => ({ type: "number", name, label, min, max, ...more });
const heading = (name: string, label: string, intro = true): Field => ({ type: "group", name, label, fields: [t("title", "Heading", { required: true }), ...(intro ? [t("intro", "Line under it", { long: true, max: 400 })] : [])] });
const icons: [string, string][] = [["chart", "Chart"], ["dumbbell", "Dumbbell"], ["heart", "Heart"], ["leaf", "Leaf"]];
const phases: Field = { type: "list", name: "phases", label: "The three stages", title: "name", id: "", fields: [t("name", "Name", { required: true }), t("body", "What happens", { long: true, required: true })] };
const goodFor: Field = { type: "lines", name: "goodFor", label: "Good for you if", add: "Add a line" };
const goals: [string, string][] = [["fat-loss", "Lose fat"], ["muscle-gain", "Build muscle"], ["pcos", "Manage PCOS"], ["diabetes", "Diabetes care"]];
const legalPart = (key: string, title: string): Part => ({
  key: `legal.${key}`,
  title,
  help: "Words in {braces} are filled from your business details and decisions. Leave them as they are.",
  fields: [
    t("title", "Heading", { required: true }),
    t("description", "Line under it", { long: true, max: 300 }),
    { type: "lines", name: "short", label: "In short", add: "Add a line" },
    { type: "list", name: "sections", label: "Sections", title: "title", add: "Add a section", fields: [t("title", "Heading", { required: true }), { type: "lines", name: "body", label: "Paragraphs", add: "Add a paragraph", long: true }, { type: "lines", name: "list", label: "List", add: "Add a line", long: true }] },
  ],
});

export const screens: Screen[] = [
  /* ------------------------------------------------ what you sell */
  {
    id: "programs", title: "Workout programs", about: "Names, prices, weeks and photos", group: "sell", path: "/workout-programs",
    parts: [
      {
        key: "programs", title: "Your programs", help: "The first ones show first. The Home page shows three, chosen under Home page.",
        list: {
          type: "list", title: "name", add: "Add a program", max: 60, keep: ["trailer", "heroPosition"],
          make: { level: "beginner", where: "home", weeks: 8, minutes: 40, equipment: "None", week: ["Full body", null, "Full body", null, "Full body", null, null], price: 999, was: 999, weeklyUnlock: true, hidden: true },
          fields: [
            t("name", "Name", { required: true, max: 60 }),
            t("blurb", "One line about it", { required: true, max: 160 }),
            { type: "photo", name: "photo", label: "Photo", focus: "photoPosition" },
            n("price", "Price", 0, 200000, { unit: "₹", half: true }),
            n("was", "Usual price", 0, 200000, { unit: "₹", half: true, hint: "Shown crossed out when it is higher." }),
            { type: "pick", name: "level", label: "Level", half: true, options: [["beginner", "Beginner"], ["intermediate", "Intermediate"], ["advanced", "Advanced"]] },
            { type: "pick", name: "where", label: "Where", half: true, options: [["home", "At home"], ["gym", "In the gym"]] },
            n("weeks", "Weeks", 1, 52, { half: true }),
            n("minutes", "Minutes a session", 5, 180, { half: true }),
            t("equipment", "What people need", { half: true, required: true, max: 40, hint: "Write None if nothing." }),
            { type: "week", name: "week", label: "The week", hint: "Leave a day empty for rest." },
            t("tag", "Small label", { max: 30, half: true, placeholder: "Most popular" }),
            { type: "toggle", name: "weeklyUnlock", label: "Open a new week every Monday" },
            { type: "toggle", name: "hidden", label: "Hide from the website" },
          ],
        },
      },
      { key: "levelDetails", title: "Wording for each level", fields: (["beginner", "intermediate", "advanced"] as const).map((l) => ({ type: "group", name: l, label: l[0].toUpperCase() + l.slice(1), fields: [phases, goodFor] })) },
      { key: "workoutCheckFirst", title: "Check with a doctor first if", list: { type: "list", title: "", id: "", fields: [] } },
    ],
  },
  {
    id: "plans", title: "Diet plans", about: "Ready-made plans, sample days and the bundle", group: "sell", path: "/diet-plans",
    parts: [
      {
        key: "plans", title: "Your plans",
        list: {
          type: "list", title: "name", add: "Add a plan", max: 60,
          make: { goal: "fat-loss", weeks: 8, diet: ["veg"], price: 999, was: 999, inside: [], sampleDay: [], hidden: true },
          fields: [
            t("name", "Name", { required: true, max: 60 }),
            t("forWho", "Who it is for", { required: true, max: 200 }),
            { type: "photo", name: "photo", label: "Photo", focus: "photoPosition" },
            n("price", "Price", 0, 200000, { unit: "₹", half: true }),
            n("was", "Usual price", 0, 200000, { unit: "₹", half: true, hint: "Shown crossed out when it is higher." }),
            { type: "pick", name: "goal", label: "Goal", half: true, options: goals },
            n("weeks", "Weeks", 1, 52, { half: true }),
            { type: "picks", name: "diet", label: "Comes as", min: 1, options: [["veg", "Vegetarian"], ["non-veg", "Non-vegetarian"]] },
            { type: "lines", name: "inside", label: "What is inside", add: "Add a line", min: 3, max: 3, hint: "Three short lines." },
            { type: "list", name: "sampleDay", label: "A sample day", title: "time", id: "", add: "Add a meal", fields: [t("time", "Time", { required: true, max: 20, half: true, placeholder: "8:00 am" }), n("kcal", "Calories", 0, 3000, { half: true }), t("meal", "Meal", { required: true })] },
            t("tag", "Small label", { max: 30, placeholder: "Most popular" }),
            { type: "toggle", name: "hidden", label: "Hide from the website" },
          ],
        },
      },
      { key: "bundle", title: "Plan and program together", fields: [t("title", "Heading", { required: true }), t("body", "Line under it", { long: true }), n("price", "Price for both", 0, 200000, { unit: "₹", half: true }), n("was", "Usual price", 0, 200000, { unit: "₹", half: true })] },
      { key: "goalDetails", title: "Wording for each goal", fields: goals.map(([id, label]) => ({ type: "group", name: id, label, fields: [phases, goodFor, t("extraCaution", "Extra caution", { long: true, hint: "Leave empty if there is none." })] })) },
      { key: "commonIncludes", title: "Included with every plan", list: { type: "list", title: "", id: "", fields: [] } },
      { key: "checkFirst", title: "Check with a doctor first if", list: { type: "list", title: "", id: "", fields: [] } },
    ],
  },
  {
    id: "membership", title: "Membership", about: "Prices, what is included and the free trial", group: "sell", path: "/membership",
    parts: [
      {
        key: "tiers", title: "Prices", help: "The price per month and the saving are worked out for you.",
        list: { type: "list", title: "name", locked: ["monthly", "quarterly", "yearly"], fields: [t("name", "Name", { required: true, half: true }), n("price", "Price for the whole period", 0, 200000, { unit: "₹", half: true }), n("months", "Months it covers", 1, 36, { half: true }), t("badge", "Small label", { half: true, max: 30 }), t("billed", "How it is billed", { required: true }), { type: "lines", name: "extras", label: "What is different", add: "Add a line" }, { type: "toggle", name: "featured", label: "Make this one stand out" }] },
      },
      { key: "trial", title: "Free trial", fields: [{ type: "toggle", name: "enabled", label: "Show the free trial" }, t("text", "What it says", { long: true })] },
      { key: "benefits", title: "What every member gets", list: { type: "list", title: "title", id: "", add: "Add a benefit", make: { icon: "heart" }, fields: [t("title", "Name", { required: true }), t("body", "One line about it", { required: true }), { type: "pick", name: "icon", label: "Picture", options: [["play", "Play"], ["calendar", "Calendar"], ["shield", "Shield"], ["chart", "Chart"], ["heart", "Heart"], ["leaf", "Leaf"]] }, { type: "toggle", name: "dietPlans", label: "Only show while diet plans are on sale" }] } },
      { key: "membershipNotes", title: "Notes under the prices", list: { type: "list", title: "", id: "", fields: [] } },
    ],
  },
  {
    id: "offers", title: "Coupons and referrals", about: "Discount codes, and money off for friends", group: "sell", path: "/cart",
    parts: [
      { key: "coupons", title: "Coupon codes", help: "Anyone who has a code can use it. Remove it to stop it.", list: { type: "list", title: "code", id: "", add: "Add a code", make: { percent: 10 }, fields: [t("code", "Code", { required: true, max: 20, half: true, plain: true, hint: "Capital letters and numbers." }), n("percent", "Percent off", 1, 100, { unit: "%", half: true }), t("label", "What the cart says", { required: true, placeholder: "10% off your order" })] } },
      { key: "referral", title: "Refer a friend", fields: [n("friendGets", "The friend gets", 0, 20000, { unit: "₹", half: true }), n("youGet", "The person who referred them gets", 0, 20000, { unit: "₹", half: true })] },
    ],
  },
  /* ---------------------------------------------------------- pages */
  {
    id: "home", title: "Home page", about: "Every heading, photo and question", group: "pages", path: "/",
    parts: [
      {
        key: "home", title: "Sections, from the top",
        fields: [
          {
            type: "group", name: "hero", label: "Opening",
            fields: [
              t("before", "Heading, start", { half: true, hint: "Keep the space at the end." }), t("accent", "Heading, coloured word", { half: true, required: true }), t("after", "Heading, end"),
              t("subline", "Line under it", { long: true, max: 300 }),
              { type: "photo", name: "photo", label: "Main photo", required: true }, t("photoAlt", "What the photo shows", { hint: "Read out to people who cannot see it." }),
              { type: "photo", name: "food", label: "Small food photo", required: true }, t("foodAlt", "What the food photo shows"),
              t("goalsLabel", "Words before the goals"),
              { type: "list", name: "goals", label: "Goal buttons", title: "label", id: "", add: "Add a goal", max: 6, make: { icon: "heart" }, fields: [t("label", "Button", { required: true, max: 40 }), { type: "pick", name: "goal", label: "Picks this in the form", half: true, options: [["fat-loss", "Lose fat"], ["muscle-gain", "Build muscle"], ["strength", "Get stronger and fitter"], ["pcos", "Eat better with PCOS"], ["diabetes", "Eat better with diabetes"], ["health", "Feel healthier overall"]] }, { type: "pick", name: "icon", label: "Picture", half: true, options: icons }] },
            ],
          },
          heading("how", "How it works"),
          heading("results", "Results"),
          { type: "group", name: "reviews", label: "Reviews", fields: [t("title", "Heading", { required: true })] },
          { type: "group", name: "programs", label: "Programs", fields: [t("title", "Heading", { required: true }), t("intro", "Line under it", { long: true }), { type: "picks", name: "show", label: "Programs shown here", options: [], min: 1, max: 3, hint: "Pick up to three." }] },
          heading("membership", "Membership"),
          heading("tools", "Free tools"),
          heading("faq", "Questions", false),
          heading("cta", "Closing block"),
        ],
      },
      { key: "homeFaqs", title: "Questions", help: "{deposit} becomes the current deposit.", list: { type: "list", title: "q", add: "Add a question", fields: [t("q", "Question", { required: true }), t("a", "Answer", { long: true, required: true })] } },
    ],
  },
  {
    id: "coach", title: "Your coach", about: "Name, photo, message and qualifications", group: "pages", path: "/about",
    parts: [
      {
        key: "coach", title: "The coach", help: "Only add what is true and can be checked. Empty parts stay hidden.",
        fields: [
          t("name", "Name", { required: true, half: true }), t("role", "Role", { half: true }),
          { type: "photo", name: "photo", label: "Photo" },
          t("intro", "Introduction", { long: true }),
          t("message", "In the coach's own words", { long: true }),
          { type: "pairs", name: "facts", label: "Certificates and experience", heads: ["What", "Details"], add: "Add a fact" },
          { type: "list", name: "approach", label: "How they work", title: "title", id: "", add: "Add a point", fields: [t("title", "Heading", { required: true }), t("body", "Text", { long: true, required: true })] },
        ],
      },
    ],
  },
  {
    id: "results", title: "Client results", about: "Before and after photos", group: "pages", path: "/transformations",
    parts: [{ key: "clientResults", title: "Before and after", help: "Only real clients who agreed in writing. A result shows once it has both photos. The Home page shows the first three.", list: { type: "list", title: "name", add: "Add a client", fields: [{ type: "photo", name: "before", label: "Before" , half: true }, { type: "photo", name: "after", label: "After", half: true }, t("name", "First name", { plain: true, max: 60 }), t("result", "What happened", { placeholder: "Lost 9 kg in 5 months" }), t("quote", "In their words", { long: true })] } }],
  },
  {
    id: "consultation", title: "Consultation", about: "The deposit, the steps and every question in the form", group: "pages", path: "/book-consultation",
    parts: [
      { key: "consultation", title: "The deposit", fields: [n("deposit", "Deposit", 0, 50000, { unit: "₹", half: true }), t("where", "Where you meet", { required: true, half: true })] },
      { key: "consultSteps", title: "What happens, in order", list: { type: "list", title: "title", id: "", fields: [t("title", "Heading", { required: true, hint: "{deposit} becomes the current deposit." }), t("body", "Text", { long: true, required: true })] } },
      {
        key: "steps", title: "Questions in the form", help: "Health answers are private. Ask only what the coach uses.",
        list: {
          type: "list", title: "title", locked: ["you", "goal", "health", "food", "routine", "time"],
          fields: [
            t("title", "Heading", { required: true, half: true }), t("short", "Short name", { required: true, half: true, max: 14 }), t("intro", "Line under it"),
            {
              type: "list", name: "questions", label: "Questions", title: "label", add: "Add a question", keep: ["showIf", "note", "none", "half", "autoComplete"], protect: ["name", "email", "mobile", "goal", "slot", "remind"], make: { type: "area" },
              fields: [
                t("label", "Question", { required: true }), t("hint", "Small note"), t("placeholder", "Example answer"),
                { type: "pick", name: "type", label: "Kind of answer", options: [["text", "Short text"], ["area", "Long text"], ["one", "Pick one"], ["many", "Pick several"], ["number", "Number"], ["email", "Email"], ["mobile", "Mobile number"], ["slot", "Call time"]] },
                { type: "list", name: "options", label: "Choices", title: "label", add: "Add a choice", fields: [t("label", "Choice", { required: true })] },
                t("unit", "Unit, for a number", { half: true, max: 12 }), n("min", "Lowest", 0, 100000, { optional: true, half: true }), n("max", "Highest", 0, 100000, { optional: true, half: true }),
                { type: "toggle", name: "required", label: "Must be answered" },
              ],
            },
          ],
        },
      },
    ],
  },
  {
    id: "blog", title: "Blog", about: "Write and change articles", group: "pages", path: "/blog",
    parts: [
      {
        key: "posts", title: "Articles", help: "The first one is shown large.",
        list: {
          type: "list", title: "title", id: "slug", add: "Write an article", max: 300, make: { topic: "Food", minutes: 3, draft: true, blocks: [{ p: "" }] },
          fields: [
            t("title", "Title", { required: true, max: 120 }), t("intro", "One line about it", { required: true, max: 200 }),
            { type: "photo", name: "photo", label: "Photo", required: true, focus: "photoPosition" },
            { type: "pick", name: "topic", label: "Topic", half: true, options: [["Food", "Food"], ["Training", "Training"], ["Coaching", "Coaching"]] }, { type: "date", name: "date", label: "Date", half: true },
            n("minutes", "Minutes to read", 1, 60, { half: true }), t("reviewedBy", "Checked by", { half: true, plain: true, hint: "Only once they have read it." }),
            {
              type: "list", name: "blocks", label: "The article", title: "", id: "", fields: [], max: 80,
              kinds: [
                { is: "p", label: "Paragraph", fields: [t("p", "Paragraph", { long: true, required: true })] },
                { is: "h", label: "Heading", fields: [t("h", "Heading", { required: true })] },
                { is: "list", label: "List", fields: [{ type: "lines", name: "list", label: "List", add: "Add a line", min: 1, long: true }] },
                { is: "table", label: "Table", fields: [{ type: "pairs", name: "table", label: "Table", heads: ["Left", "Right"], add: "Add a row" }, t("caption", "Words under the table")] },
                { is: "note", label: "Note", fields: [t("note", "Note", { long: true, required: true })] },
                { is: "link", label: "Button", fields: [{ type: "link", name: "link", label: "Opens" }, t("label", "Button", { required: true })] },
              ],
            },
            { type: "toggle", name: "draft", label: "Still a draft (not on the website)" },
          ],
        },
      },
    ],
  },
  {
    id: "membership-questions", title: "Membership questions", about: "Questions and answers on the membership page", group: "pages", path: "/membership",
    parts: [{ key: "faqs", title: "Questions", help: "The membership page shows the ones marked Membership. Words in {braces} only show while diet plans are on sale.", list: { type: "list", title: "q", add: "Add a question", keep: ["link"], make: { category: "membership" }, fields: [t("q", "Question", { required: true }), t("a", "Answer", { long: true, required: true }), { type: "pick", name: "category", label: "About", options: [["buying", "Buying"], ["content", "Plans and videos"], ["membership", "Membership"], ["consult", "Consultations"], ["health", "Health and privacy"]] }] } }],
  },
  {
    id: "login", title: "Sign-in and sign-up", about: "What clients see when they sign in or make an account", group: "pages", path: "/login",
    parts: [{ key: "login", title: "Sign-in page", fields: [t("title", "Heading", { required: true }), t("intro", "Line under it"), t("signUpTitle", "Heading on the sign-up page", { required: true }), t("signUpIntro", "Line under that"), t("panelTitle", "Words on the photo"), { type: "photo", name: "photo", label: "Photo", required: true, focus: "photoPosition" }] }],
  },
  /* -------------------------------------------------------- details */
  {
    id: "business", title: "Contact and business", about: "WhatsApp, email, address, social links", group: "details", path: "/contact",
    parts: [
      {
        key: "site", title: "How people reach you", help: "Empty ones say coming soon on the Contact page.",
        fields: [
          t("whatsapp", "WhatsApp number", { plain: true, half: true, max: 15, placeholder: "919876543210", hint: "With 91 in front, no plus or spaces." }), t("phone", "Number for calls", { plain: true, half: true, max: 25, hint: "Only if it is different." }),
          t("contactEmail", "Email", { plain: true, half: true, max: 120 }), t("hours", "When you reply", { half: true, placeholder: "Monday to Saturday, 10 am to 7 pm" }),
          { type: "group", name: "social", label: "Social pages", fields: [{ type: "link", name: "instagram", label: "Instagram", half: true }, { type: "link", name: "youtube", label: "YouTube", half: true }] },
          t("name", "Brand name", { plain: true, required: true, half: true }), t("tagline", "Tagline", { half: true }),
          t("paymentNote", "Payment note in the footer", { long: true }), t("medicalNote", "Medical note in the footer", { long: true }),
          t("announcement", "Strip above the old header", { half: true }), t("announcementShort", "The same strip on phones", { half: true }),
          n("copyrightYear", "Copyright year", 2020, 2100, { half: true }),
        ],
      },
      { key: "business", title: "Your registered business", help: "Used on the legal pages. The law and Razorpay both need these.", fields: [t("legalName", "Registered name", { plain: true }), t("address", "Full address with PIN code", { long: true, plain: true, max: 400 }), t("city", "City whose courts apply", { plain: true, half: true }), t("grievanceOfficer", "Who handles complaints", { plain: true, half: true }), t("grievanceEmail", "Their email", { plain: true, hint: "Leave empty to use your main email." })] },
    ],
  },
  {
    id: "legal", title: "Legal pages", about: "Your decisions, the wording and draft or final", group: "details", path: "/privacy",
    parts: [
      { key: "legalInfo", title: "Draft or final", help: "Set to final only after a lawyer has read all four pages. Google can then list them.", fields: [{ type: "pick", name: "status", label: "These pages are", half: true, options: [["draft", "Draft"], ["final", "Final"]] }, t("updated", "Last updated", { plain: true, half: true, placeholder: "2 January 2027" })] },
      {
        key: "decisions", title: "Your decisions", help: "Finish each sentence. Empty ones show as a marked gap on the page.",
        fields: [
          t("depositAfterwards", "If someone goes ahead with a plan, the deposit ...", { plain: true, placeholder: "is taken off the plan's price" }),
          t("rescheduleNotice", "They can move or cancel a call for free up to ... before it starts", { plain: true, placeholder: "24 hours" }),
          t("lateCancel", "If they cancel later than that or miss it, ...", { plain: true, placeholder: "the deposit is not returned" }),
          t("programRefund", "Once a program is open in their account, ...", { plain: true, placeholder: "you can ask for your money back within 7 days" }),
          t("membershipRefund", "If they cancel a membership part way, ...", { plain: true, placeholder: "you keep access until the period ends" }),
          t("refundDays", "Refunds go back within ...", { plain: true, placeholder: "7 working days" }),
          t("keepRecords", "We keep health answers for ... after the last plan ends", { plain: true, placeholder: "12 months" }),
        ],
      },
      legalPart("privacy", "Privacy Policy"),
      legalPart("terms", "Terms of Service"),
      legalPart("refunds", "Refund Policy"),
      legalPart("medical", "Medical Disclaimer"),
    ],
  },
  {
    id: "reminders", title: "Reminder messages", about: "What clients get before a call", group: "details", path: "/book-consultation",
    parts: [{ key: "reminders", title: "Messages", help: "{name}, {coach}, {day} and {time} are filled in for each client.", list: { type: "list", title: "when", locked: ["booked", "day", "hour"], keep: ["hoursBefore"], fields: [t("when", "When it goes out", { required: true }), t("text", "Message", { long: true, required: true, max: 900 })] } }],
  },
  {
    id: "emails", title: "Emails", about: "What the website sends by itself", group: "details", path: "/login",
    parts: [{ key: "emails", title: "Emails", help: "{name}, {coach}, {day}, {time}, {deposit} and {valid} are filled in for each person. Switch them on and off, and send yourself a test, under Settings, Emails.", list: { type: "list", title: "when", locked: ["received", "booked", "changed", "cancelled", "day", "hour", "message", "invite", "password", "confirm", "changed-password"], fields: [t("when", "When it goes out", { required: true, max: 80 }), t("subject", "Subject and heading", { required: true, max: 90 }), t("text", "Text", { long: true, max: 1200, hint: "Empty means it uses the words under Reminder messages." }), t("button", "Button", { max: 40, hint: "Empty means there is no button." })] } }],
  },
  {
    id: "reviews", title: "Old sample reviews", about: "Only on the first Home page. Real ones are under Reviews in the menu", group: "old", path: "/design/home-v1",
    parts: [
      { key: "reviews", title: "Reviews", help: "Invented, for the first Home page only. Real reviews from your clients are under Reviews in the menu, and never mix with these.", list: { type: "list", title: "name", add: "Add a review", make: { rating: 5 }, fields: [t("name", "Name", { required: true, plain: true, half: true }), t("city", "City", { plain: true, half: true }), n("rating", "Stars", 1, 5, { half: true }), t("date", "When", { half: true, placeholder: "Jan 2027" }), t("product", "What they bought"), t("text", "Review", { long: true, required: true }), { type: "toggle", name: "sample", label: "This is a sample" }] } },
      { key: "manualStats", title: "Clients guided", fields: [{ type: "group", name: "clients", label: "The number on the old Home page", fields: [t("label", "Label", { required: true, half: true }), n("value", "Number", 0, 10000000, { half: true }), t("suffix", "After it", { half: true, max: 3, plain: true }), { type: "toggle", name: "sample", label: "This is a sample figure" }] }] },
    ],
  },
];

/** Lists that hold plain lines of text instead of entries with fields */
export const isLines = (p: Part) => !!p.list && p.list.fields.length === 0;
export const partOf = (key: string) => screens.flatMap((s) => s.parts.map((part) => ({ screen: s, part }))).find((x) => x.part.key === key);
