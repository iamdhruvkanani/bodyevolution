/**
 * CONSULTATION BOOKING: the deposit, the questions and the words on /book-consultation.
 *
 * TO CHANGE A QUESTION edit its entry below. TO REMOVE ONE delete the entry.
 * TO ADD ONE copy an entry, give it a new id and pick a type:
 *   text, email, mobile, number, area (long answer), one (pick one), many (pick several)
 * The form, the checks and the review page all follow this list.
 *
 * Health answers are sensitive personal data. Ask only what the coach really
 * uses, and have a lawyer check the consent wording before launch.
 */
export const consultation = {
  coach: "Yash Gandhi",
  /** Booking deposit in rupees */
  deposit: 500,
  where: "Google Meet",
};

export type Option = { id: string; label: string };
export type Question = {
  id: string;
  label: string;
  type: "text" | "email" | "mobile" | "number" | "area" | "one" | "many";
  required?: boolean;
  hint?: string;
  placeholder?: string;
  options?: Option[];
  /** For "many": the option that clears all the others, e.g. "None of these" */
  none?: string;
  unit?: string;
  min?: number;
  max?: number;
  /** Sits beside the next question on wider screens */
  half?: boolean;
  /** Only asked when another answer matches */
  showIf?: { id: string; is: string[] };
  /** A note shown when one of these answers is picked */
  note?: { is: string[]; text: string };
  autoComplete?: string;
};
export type Step = { id: string; short: string; title: string; intro: string; questions: Question[] };

const yesNo: Option[] = [{ id: "yes", label: "Yes" }, { id: "no", label: "No" }];

export const steps: Step[] = [
  {
    id: "you",
    short: "You",
    title: "About you",
    intro: "Your Google Meet link goes to this email, so please check it.",
    questions: [
      { id: "name", label: "Full name", type: "text", required: true, half: true, autoComplete: "name" },
      { id: "city", label: "City", type: "text", half: true, autoComplete: "address-level2" },
      { id: "email", label: "Email", type: "email", required: true, half: true, autoComplete: "email" },
      { id: "mobile", label: "Mobile number", type: "mobile", required: true, half: true, autoComplete: "tel-national" },
      { id: "sex", label: "Sex", type: "one", required: true, hint: "Used to work out your energy needs.", options: [{ id: "female", label: "Female" }, { id: "male", label: "Male" }, { id: "other", label: "Prefer to discuss" }] },
      { id: "age", label: "Age", type: "number", unit: "years", min: 18, max: 90, required: true, half: true, hint: "For adults, 18 and over." },
      { id: "height", label: "Height", type: "number", unit: "cm", min: 120, max: 220, required: true, half: true, hint: "5 ft 6 in is about 168 cm." },
      { id: "weight", label: "Weight today", type: "number", unit: "kg", min: 30, max: 250, required: true, half: true },
      { id: "waist", label: "Waist", type: "number", unit: "cm", min: 40, max: 200, half: true },
      { id: "change", label: "Weight in the last 6 months", type: "one", options: [{ id: "up", label: "Gone up" }, { id: "same", label: "About the same" }, { id: "down", label: "Gone down" }] },
    ],
  },
  {
    id: "goal",
    short: "Goal",
    title: "Your goal",
    intro: "What you want, and what has got in the way so far.",
    questions: [
      {
        id: "goal", label: "Main goal", type: "one", required: true,
        options: [
          { id: "fat-loss", label: "Lose fat" }, { id: "muscle-gain", label: "Build muscle" }, { id: "strength", label: "Get stronger and fitter" },
          { id: "pcos", label: "Eat better with PCOS" }, { id: "diabetes", label: "Eat better with diabetes" }, { id: "health", label: "Feel healthier overall" },
        ],
      },
      { id: "target", label: "What would success look like?", type: "area", required: true, placeholder: "For example: lose 8 kg before my wedding, or climb stairs without getting tired" },
      { id: "when", label: "By when?", type: "one", options: [{ id: "1-3", label: "1 to 3 months" }, { id: "3-6", label: "3 to 6 months" }, { id: "6-12", label: "6 to 12 months" }, { id: "open", label: "No fixed date" }] },
      { id: "tried", label: "What have you tried before, and what happened?", type: "area", placeholder: "Diets, gyms, apps, other coaches" },
    ],
  },
  {
    id: "health",
    short: "Health",
    title: "Your health",
    intro: "This keeps your plan safe. Only your coach reads it.",
    questions: [
      {
        id: "conditions", label: "Do you have, or have you had, any of these?", type: "many", required: true, none: "none", hint: "Pick all that apply.",
        options: [
          { id: "diabetes", label: "Diabetes or prediabetes" }, { id: "bp", label: "High or low blood pressure" }, { id: "thyroid", label: "Thyroid condition" },
          { id: "pcos", label: "PCOS or PCOD" }, { id: "heart", label: "Heart condition" }, { id: "cholesterol", label: "High cholesterol" },
          { id: "kidney", label: "Kidney or liver condition" }, { id: "gut", label: "Acidity, IBS or gut trouble" }, { id: "breathing", label: "Asthma or breathing trouble" },
          { id: "joints", label: "Joint or back pain" }, { id: "other", label: "Something else" }, { id: "none", label: "None of these" },
        ],
      },
      { id: "conditions-more", label: "Tell us more", type: "area", showIf: { id: "conditions", is: ["other", "kidney", "heart", "joints"] }, placeholder: "What it is, since when, and how it affects you" },
      {
        id: "warning", label: "Do you get chest pain, dizziness or fainting when you exert yourself, or has a doctor told you to limit exercise?", type: "one", required: true, options: yesNo,
        note: { is: ["yes"], text: "Please see your doctor before you start any exercise. You can still book, and bring their advice to the call." },
      },
      { id: "expecting", label: "Are you pregnant, breastfeeding or planning a pregnancy?", type: "one", showIf: { id: "sex", is: ["female", "other"] }, options: [...yesNo, { id: "skip", label: "Prefer to discuss" }] },
      { id: "medicines", label: "Medicines and supplements you take", type: "area", placeholder: "Name and how often. Write none if you take nothing.", required: true },
      { id: "allergies", label: "Food allergies or intolerances", type: "area", placeholder: "For example: peanuts, lactose, gluten. Write none if you have none.", required: true },
      { id: "injuries", label: "Injuries or surgeries", type: "area", placeholder: "Old ones count too, if they still bother you" },
      { id: "reports", label: "Do you have blood reports from the last 6 months?", type: "one", hint: "Keep them ready for the call. There is nothing to upload.", options: yesNo },
      { id: "food-feelings", label: "Anything about you and food that is hard to talk about?", type: "area", hint: "Optional. Share only what you are comfortable with." },
    ],
  },
  {
    id: "food",
    short: "Food",
    title: "How you eat now",
    intro: "Be honest, not perfect. Your plan starts from what you already eat.",
    questions: [
      { id: "diet", label: "You eat", type: "one", required: true, options: [{ id: "veg", label: "Vegetarian" }, { id: "egg", label: "Vegetarian and eggs" }, { id: "nonveg", label: "Non-vegetarian" }, { id: "vegan", label: "Vegan" }, { id: "jain", label: "Jain" }] },
      { id: "day", label: "A normal day of eating, from waking up to bed", type: "area", required: true, placeholder: "7 am tea and biscuits, 9 am poha, 1:30 pm dal, rice and sabzi, 5 pm tea, 9 pm roti and sabzi" },
      { id: "avoid", label: "Foods you dislike or do not eat", type: "text", hint: "For taste, faith or fasting days." },
      { id: "out", label: "Eating out or ordering in", type: "one", options: [{ id: "rare", label: "Rarely" }, { id: "1-2", label: "1 to 2 times a week" }, { id: "3-5", label: "3 to 5 times a week" }, { id: "daily", label: "Almost daily" }] },
      { id: "cook", label: "Who cooks at home?", type: "one", options: [{ id: "me", label: "I do" }, { id: "family", label: "Family" }, { id: "cook", label: "A cook" }, { id: "mess", label: "Hostel, PG or tiffin" }] },
      { id: "water", label: "Water a day", type: "number", unit: "litres", min: 0, max: 10, half: true },
      { id: "tea", label: "Tea or coffee a day", type: "number", unit: "cups", min: 0, max: 20, half: true },
      { id: "habits", label: "Alcohol or tobacco", type: "one", options: [{ id: "no", label: "Neither" }, { id: "sometimes", label: "Sometimes" }, { id: "often", label: "Often" }, { id: "skip", label: "Prefer to discuss" }] },
    ],
  },
  {
    id: "routine",
    short: "Routine",
    title: "Your days and training",
    intro: "A plan only works if it fits the life you have.",
    questions: [
      { id: "work", label: "Your working day", type: "one", required: true, options: [{ id: "desk", label: "Mostly sitting" }, { id: "feet", label: "On my feet" }, { id: "physical", label: "Physical work" }, { id: "home", label: "At home" }, { id: "shifts", label: "Night or rotating shifts" }] },
      { id: "sleep", label: "Sleep a night", type: "number", unit: "hours", min: 2, max: 14, required: true, half: true },
      { id: "stress", label: "Stress most days", type: "one", options: [{ id: "low", label: "Low" }, { id: "medium", label: "Medium" }, { id: "high", label: "High" }] },
      { id: "experience", label: "Training experience", type: "one", required: true, options: [{ id: "new", label: "Just starting" }, { id: "some", label: "On and off" }, { id: "regular", label: "Regular for 6 months or more" }, { id: "advanced", label: "Several years" }] },
      { id: "place", label: "Where can you train?", type: "many", hint: "Pick all that apply.", options: [{ id: "home", label: "At home" }, { id: "gym", label: "Gym" }, { id: "outdoors", label: "Outdoors" }, { id: "none", label: "Not sure yet" }], none: "none" },
      { id: "kit", label: "Equipment you have", type: "text", placeholder: "For example: dumbbells, bands, none", showIf: { id: "place", is: ["home", "outdoors"] } },
      { id: "days", label: "Days a week you can train", type: "one", required: true, options: [{ id: "2", label: "1 to 2" }, { id: "3", label: "3" }, { id: "4", label: "4" }, { id: "5", label: "5 or more" }] },
      { id: "minutes", label: "Time for each session", type: "one", options: [{ id: "20", label: "About 20 min" }, { id: "40", label: "30 to 45 min" }, { id: "60", label: "An hour or more" }] },
    ],
  },
  {
    id: "time",
    short: "Time",
    title: "When suits you?",
    intro: "Tell us what works. Your exact time comes with your Google Meet link.",
    questions: [
      {
        id: "call-days", label: "Best days", type: "many", required: true, none: "any", hint: "Pick all that work.",
        options: [{ id: "mon", label: "Mon" }, { id: "tue", label: "Tue" }, { id: "wed", label: "Wed" }, { id: "thu", label: "Thu" }, { id: "fri", label: "Fri" }, { id: "sat", label: "Sat" }, { id: "sun", label: "Sun" }, { id: "any", label: "Any day" }],
      },
      { id: "call-time", label: "Best time of day", type: "many", required: true, none: "any", hint: "India time.", options: [{ id: "morning", label: "Morning" }, { id: "afternoon", label: "Afternoon" }, { id: "evening", label: "Evening" }, { id: "any", label: "Any time" }] },
      { id: "ask", label: "Anything you want to ask on the call?", type: "area" },
    ],
  },
];

/** The last step, after all the questions */
export const review = {
  short: "Book",
  title: "Check and book",
  intro: "Look over your answers, then pay the deposit to book your time.",
};

export const bookingConsents = [
  { id: "true", text: "My answers are true, and I will tell my coach if my health changes." },
  { id: "medical", text: "I understand this is coaching, not medical advice, and I will speak to my doctor about any medical condition." },
  { id: "privacy", text: "I agree that Body Evolution may use my answers, including my health details, to prepare my consultation and plan." },
] as const;

/** What happens, in order. Shown beside the form and on the Home page. */
export const consultSteps = [
  { title: "Fill in the form", body: "Your goal, health, food and routine, so the call starts with you and not with questions." },
  { title: `Pay the ₹${consultation.deposit} deposit`, body: "It books your time with the coach. UPI, cards and net banking, through Razorpay." },
  { title: "Meet on Google Meet", body: "Your link arrives by email. Talk it through one to one, from wherever you are." },
  { title: "Get your plan", body: "Your coach writes it after the call, around your body, your kitchen and your week." },
];

export const draftNote = "Your answers stay in this browser tab and clear when you close it.";

/** Shown instead of taking money, until Razorpay, email and Google Meet are connected */
export const bookingPreview = "Preview only. Online payment is not connected yet, so no money was taken, your answers were not sent and nothing is booked.";
