# Body Evolution

Online coaching platform: consultations first, plus workout video programs, memberships and free calculators.
Next.js (App Router) + TypeScript + Tailwind CSS. See [docs/PLAN.md](docs/PLAN.md) for the build plan.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Admin

Almost everything below can be changed at `/admin` without touching code. Guide: [docs/ADMIN.md](docs/ADMIN.md). The files hold the starting values; what is saved in the admin wins over them.

## Switches

`src/config/features.ts` turns parts of the site on or off. No code is deleted. They are also in the admin, under Settings.

| Switch | Now | What it does |
| --- | --- | --- |
| `homeVersion` | `"v2"` | Set to `"v1"` to bring back the original Home page. It can always be seen at `/design/home-v1`. |
| `headerVersion` | `"v2"` | Set to `"v1"` to bring back the first header (`src/components/HeaderV1.tsx`). |
| `dietPlans` | `false` | Set to `true` to sell ready-made diet plans again: menus, footer, cart, copy and the `/diet-plans` pages all return. |
| `takeBookings` | `false` | Set to `true` to keep booking forms: they arrive in the admin and hold the time picked. |
| `countVisits` | `true` | Counts visits for Reports in the admin, without cookies. See [docs/TRACKING.md](docs/TRACKING.md). |

## What to edit

| What | File |
| --- | --- |
| Home page words, FAQs, which programs show | `src/content/home.ts` (layout: `src/components/home-v2/`) |
| Header links | `headerNav` in `src/config/site.ts` (layout: `src/components/Header.tsx`, phone menu: `src/components/header/MobileMenu.tsx`, language and theme strip on phones: `src/components/header/TopStrip.tsx`) |
| Login page words and photo | `src/content/login.ts`. How client accounts and Google sign-in work: [docs/SIGN-IN.md](docs/SIGN-IN.md) |
| Scroll movement | Parallax: `src/app/parallax.css`. Reveals: `src/app/motion.css` and `src/components/motion/RevealRoot.tsx`. Dashboard: `src/app/dashboard.css` |
| Consultation: deposit, form questions, consent wording | `src/content/booking.ts` (checks: `src/lib/booking.ts`) |
| Coach: photo, message, qualifications | `src/content/coach.ts` |
| Client before and after photos | `src/content/client-results.ts` |
| Brand name, contact, social links, navigation | `src/config/site.ts` |
| Diet plans (cards, prices, sample days, bundle) | `src/content/plans.ts` |
| Workout programs (cards, levels, week strips, prices) | `src/content/programs.ts` |
| Membership (plans, perks, trial, notes) | `src/content/membership.ts` |
| Original Home page: client stories (samples) | `src/content/transformations.ts` |
| Original Home page: how it works | `src/content/how-it-works.ts` |
| Stats band (client count) | `src/content/stats.ts` |
| Reviews by real clients | the admin, under Reviews |
| The sample reviews on the first Home page | `src/content/reviews.ts` |
| Membership FAQ, and the original Home page FAQ | `src/content/faq.ts` |
| Free tools (words) / calculator maths | `src/content/tools.ts` / `src/lib/calculators.ts` |
| Original Home page: final call to action | `src/content/final-cta.ts` |
| Footer links, legal pages, payment and medical notes | `src/config/site.ts` (`footerGroups`, `legalRoutes`, `paymentNote`, `medicalNote`) |
| Cart and checkout (coupons, consents, next steps) | `src/content/checkout.ts` (pricing rules: `src/lib/cart.ts`) |
| Phone, email, hours, business name and address, complaints contact | `src/config/site.ts` (contact page layout: `src/components/contact/`) |
| Legal pages: wording, your decisions, draft or final | `src/content/legal.ts` |
| Call times a visitor can pick | `src/content/availability.ts` (rules: `src/lib/slots.ts`) |
| Reminder messages before a call | `src/content/reminders.ts` |
| Blog articles | `src/content/blog.ts` |
| Friend codes and amounts | `src/content/referral.ts` |
| Dashboard messages (sample) | `src/content/messages.ts` |
| Automatic emails | Words: `src/content/emails.ts`. Setting up the mailbox: [docs/EMAIL.md](docs/EMAIL.md) |
| Hindi and Gujarati words | `src/i18n/words/` (guide: `docs/LANGUAGES.md`) |
| Visitor statistics | `src/lib/track.ts` (guide: `docs/TRACKING.md`) |
| Pictures shown when a link is shared | `src/app/share/[name]/route.tsx` |
| Header and footer around every public page | `src/components/SiteFrame.tsx` |
| Wrong addresses | `src/components/ui/SoonPage.tsx` |
| Client dashboard (sample client, what they own, orders, grocery list) | `src/content/demo-client.ts` (only what "See a sample dashboard" shows; real accounts come from `src/server/mine.ts`). Screens: `src/components/dashboard/`, routes: `src/app/(app)/dashboard/` |
| Original Home page: hero words, goal buttons, photo | `src/content/hero.ts` |
| Sanskrit verse behind each section | `src/content/verses.ts` (guide: `docs/QUOTES.md`) |
| Colours (light and dark) | CSS variables at the top of `src/app/globals.css` |
| Logo (copied from the becomingsoon repo) | `public/logo/`, `src/components/Logo.tsx` |
