/**
 * BLOG ARTICLES. The newest goes first. /blog lists them, /blog/<slug> shows one.
 *
 * TO ADD ONE copy an entry, change the slug and write its blocks:
 *   { h: "A heading" }, { p: "A paragraph" }, { list: ["...", "..."] },
 *   { table: [["Soya chunks", "about 50 g"], ...], caption: "..." },
 *   { note: "Something important" }, { link: "/free-tools", label: "Try it" }
 *
 * Written for the website, not by the coach: have Yash read each one before launch,
 * then set `reviewedBy` and the page says so. Keep health claims general, and
 * keep numbers in step with src/lib/calculators.ts. Photos are stock placeholders.
 */
import { derive, live } from "@/lib/live";
export type Block =
  | { h: string }
  | { p: string }
  | { list: string[] }
  | { table: [string, string][]; caption: string }
  | { note: string }
  | { link: string; label: string };

export type Post = {
  slug: string;
  title: string;
  intro: string;
  topic: "Food" | "Training" | "Coaching";
  date: string;
  minutes: number;
  photo: string;
  photoPosition?: string;
  reviewedBy?: string;
  /** true = still being written: not on the website */
  draft?: boolean;
  blocks: Block[];
};

const allPosts = live<Post[]>("posts", [
  {
    slug: "how-to-work-out-your-macros",
    title: "How to work out your macros",
    intro: "Calories first, then protein, fat and carbs. Here is the whole sum, with a real example.",
    topic: "Food",
    date: "2026-12-23",
    minutes: 3,
    photo: "/images/stock/plan-12-week-fat-loss.jpg",
    blocks: [
      { p: "Macros are the three parts of food that give you energy: protein, carbs and fat. Working them out takes four steps." },
      { h: "1. What your body burns at rest" },
      { p: "The Mifflin-St Jeor equation estimates it from your weight, height, age and sex. Take a woman of 30 who weighs 62 kg and is 160 cm tall. She burns about 1,310 kcal a day before she moves at all." },
      { h: "2. What you burn on a normal day" },
      { p: "Multiply by how active you are. She trains lightly, so 1,310 becomes about 1,800 kcal. Eating that much keeps her weight about the same." },
      { h: "3. Your target" },
      { p: "To lose fat, eat about 20% less. That is 1,440 kcal for her. To build muscle, eat about 10% more." },
      { h: "4. Split it" },
      { table: [["Protein", "99 g"], ["Fat", "40 g"], ["Carbs", "171 g"]], caption: "Her day at 1,440 kcal" },
      { p: "Protein is set by body weight. Fat takes about a quarter of the calories. Carbs fill what is left, so roti and rice stay on the plate." },
      { note: "These are estimates. Follow them for two or three weeks, watch your weight and energy, then adjust." },
      { link: "/free-tools", label: "Work out your own macros" },
    ],
  },
  {
    slug: "protein-on-a-vegetarian-indian-diet",
    title: "Enough protein on a vegetarian Indian diet",
    intro: "You do not need special food. You need to see where the protein is, and put some in every meal.",
    topic: "Food",
    date: "2026-12-23",
    minutes: 3,
    photo: "/images/stock/plan-veg-muscle-builder.jpg",
    blocks: [
      { p: "Most Indian meals are built around roti or rice, with dal on the side. To get more protein, turn that around: choose the protein first, then the rest." },
      { h: "Where the protein is" },
      { table: [["Soya chunks, dry", "about 50 g"], ["Peanuts", "about 25 g"], ["Paneer", "about 16 g"], ["Rajma or chana, cooked", "about 9 g"], ["Thick cooked dal", "about 9 g"], ["Tofu", "about 8 g"], ["Milk", "about 3 g"]], caption: "Protein in 100 g. Brands and recipes differ, so check the label." },
      { p: "Notice the dal. A thin bowl is mostly water, so it holds less than people expect. Cook it thicker, or have a bigger bowl." },
      { h: "Easy ways to add more" },
      { list: ["Add soya chunks to a sabzi or pulao.", "Have curd or a glass of milk with a meal that has none.", "Swap one evening snack for roasted chana or peanuts.", "Make chilla from moong dal or besan for breakfast."] },
      { h: "How much you need" },
      { p: "It depends on your weight and goal. Someone of 60 kg who wants to lose fat can aim for about 70 to 95 g a day, spread over three or four meals." },
      { note: "If you have a kidney condition, ask your doctor before you eat more protein." },
      { link: "/free-tools?tool=protein", label: "Find your protein number" },
    ],
  },
  {
    slug: "what-happens-in-your-first-consultation",
    title: "What happens in your first consultation",
    intro: "What to keep ready, what your coach asks, and what you leave with.",
    topic: "Coaching",
    date: "2026-12-23",
    minutes: 2,
    photo: "/images/stock/program-gym-foundations.jpg",
    photoPosition: "50% 40%",
    blocks: [
      { p: "Your coach reads your form before the call. That means the time goes on you, not on filling in details." },
      { h: "Before the call" },
      { list: ["Fill in the form honestly. A normal day of eating helps more than a perfect one.", "Keep any recent blood reports beside you.", "Write down the medicines you take.", "Find a quiet place with a steady connection."] },
      { h: "During the call" },
      { p: "You talk about your goal, what you have tried, your health, and how your week really looks. If something needs a doctor first, your coach will say so." },
      { h: "After the call" },
      { p: "Your coach writes your plan around your kitchen, your work and your body. If you decide not to go ahead, that is fine too." },
      { link: "/book-consultation", label: "Pick a time" },
    ],
  },
  {
    slug: "start-strength-training-at-home",
    title: "Start strength training at home",
    intro: "Five moves, no equipment, three days a week. A simple first month.",
    topic: "Training",
    date: "2026-12-23",
    minutes: 3,
    photo: "/images/stock/program-home-starter.jpg",
    blocks: [
      { p: "You need a clear patch of floor and about 25 minutes. Pick three days with a rest day between them, such as Monday, Wednesday and Friday." },
      { h: "The five moves" },
      { list: ["Squat to a chair: 8 to 12 times.", "Push-up, with your hands on a table or the wall at first: 6 to 10 times.", "Glute bridge: 10 to 15 times.", "Bird dog: 8 on each side.", "Plank: 20 to 30 seconds."] },
      { p: "Go through all five, rest for a minute or two, and repeat. Two rounds in the first week, three from the second." },
      { h: "How hard it should feel" },
      { p: "Stop each set when you could still do about two more with good form. If your form breaks, the set is over." },
      { h: "When to make it harder" },
      { p: "Once you reach the top number in every round, choose a harder version: a lower chair, a lower table, a longer plank." },
      { h: "Move on the other days too" },
      { p: "The World Health Organization advises adults to get at least 150 minutes of moderate activity a week. Brisk walking counts." },
      { note: "Stop if you feel sharp pain, chest pain or dizziness. If you have a health condition or have not exercised for years, see your doctor first." },
      { link: "/workout-programs/home-starter", label: "See the Home Starter program" },
    ],
  },
]);
export const posts = derive(() => allPosts.filter((p) => !p.draft));

export const postBySlug = (slug: string) => posts.find((p) => p.slug === slug);
