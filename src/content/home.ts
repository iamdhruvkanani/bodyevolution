/**
 * SAMPLE CONTENT for design review only.
 * Names, numbers, prices and reviews below are placeholders, NOT real claims.
 * Replace with real data (and later load from the database) before launch.
 */
export const sampleStats = [
  { value: "1,000+", label: "Clients guided" },
  { value: "50+", label: "Workout videos" },
  { value: "12", label: "Diet plans" },
  { value: "4.9/5", label: "Average rating" },
];

export const goals = [
  { title: "Fat loss", body: "Sustainable calorie-smart plans that fit Indian food.", icon: "chart" },
  { title: "Muscle gain", body: "High-protein plans paired with progressive training.", icon: "dumbbell" },
  { title: "PCOS care", body: "Hormone-friendly eating built around your cycle.", icon: "heart" },
  { title: "Diabetes-friendly", body: "Balanced, low-GI meals you can actually enjoy.", icon: "leaf" },
] as const;

export const samplePlans = [
  { name: "12-Week Fat Loss", goal: "Fat loss", weeks: 12, diet: "Veg / Non-veg", price: 1999, was: 2999, tag: "Best seller" },
  { name: "8-Week Lean Muscle", goal: "Muscle gain", weeks: 8, diet: "Non-veg", price: 1499, was: 1999, tag: "" },
  { name: "PCOS Reset", goal: "PCOS", weeks: 8, diet: "Veg / Non-veg", price: 1799, was: 2499, tag: "New" },
];

export const samplePrograms = [
  { name: "Home Starter", level: "Beginner", where: "Home", weeks: 6, equipment: "No equipment" },
  { name: "Strength Builder", level: "Intermediate", where: "Gym", weeks: 8, equipment: "Gym" },
  { name: "Athlete Engine", level: "Advanced", where: "Gym", weeks: 12, equipment: "Gym" },
];

export const sampleTransformations = [
  { name: "Client A", result: "-12 kg in 16 weeks", note: "Fat loss, 12-Week plan" },
  { name: "Client B", result: "+5 kg lean mass in 12 weeks", note: "Muscle gain, Strength Builder" },
  { name: "Client C", result: "-9 kg and regular cycles", note: "PCOS Reset" },
];

export const sampleMemberships = [
  { name: "Monthly", price: 999, per: "month", note: "Cancel anytime", featured: false },
  { name: "Quarterly", price: 2499, per: "3 months", note: "Save 17%", featured: true },
  { name: "Yearly", price: 7999, per: "year", note: "Save 33%", featured: false },
];

export const membershipBenefits = [
  "Full workout video library",
  "New content every month",
  "Member-only diet plans",
  "Weekly progress check-ins",
  "Priority support",
];

export const sampleReviews = [
  { name: "Aarav S.", city: "Mumbai", text: "Clear plans and videos I could follow after work. The weekly check-ins kept me honest." },
  { name: "Neha K.", city: "Pune", text: "The PCOS plan finally felt practical. Food I already cook, just organised properly." },
  { name: "Rohit M.", city: "Delhi", text: "Booking a call took a minute and the notes afterwards were really useful." },
];

export const faqs = [
  { q: "How do I get my plan after paying?", a: "Instantly. Your plan appears in your account right after payment and you can also download it as a PDF." },
  { q: "Which payment methods can I use?", a: "UPI, debit and credit cards, net banking and wallets, all through Razorpay." },
  { q: "Are the workout videos downloadable?", a: "Videos stream on the website for logged-in members only, so your access stays protected." },
  { q: "Can I cancel my membership?", a: "Yes. You can upgrade, downgrade or cancel from your account at any time." },
  { q: "Is this medical advice?", a: "No. Plans are coaching guidance. If you have a medical condition, check with your doctor first." },
];
