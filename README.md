# Body Evolution

Online platform for diet plans, workout video programs, memberships and consultations.
Next.js (App Router) + TypeScript + Tailwind CSS. See [docs/PLAN.md](docs/PLAN.md) for the build plan.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

| What | File |
| --- | --- |
| Brand name, contact, social links, navigation | `src/config/site.ts` |
| Diet plans (cards, prices, sample days, bundle) | `src/content/plans.ts` |
| Workout programs (cards, levels, week strips, prices) | `src/content/programs.ts` |
| Membership (plans, perks, trial, notes) | `src/content/membership.ts` |
| Transformations (client stories, before/after photos) | `src/content/transformations.ts` |
| How it works (steps, consultation route) | `src/content/how-it-works.ts` |
| Stats band (client count) | `src/content/stats.ts` |
| Reviews (and the average / bars, worked out from them) | `src/content/reviews.ts` |
| FAQ (questions by topic) | `src/content/faq.ts` |
| Free tools (words) / calculator maths | `src/content/tools.ts` / `src/lib/calculators.ts` |
| Final call to action (words, buttons) | `src/content/final-cta.ts` |
| Footer links, legal pages, payment and medical notes | `src/config/site.ts` (`footerGroups`, `legalRoutes`, `paymentNote`, `medicalNote`) |
| Cart and checkout (coupons, consents, next steps) | `src/content/checkout.ts` (pricing rules: `src/lib/cart.ts`) |
| Client dashboard (sample client, what they own, orders, grocery list) | `src/content/demo-client.ts` (sample only; real data comes from the backend later). Screens: `src/components/dashboard/`, routes: `src/app/(app)/dashboard/` |
| Hero words, goal buttons, trainer photo | `src/content/hero.ts` |
| Sanskrit quotes (every section) | `src/content/quotes.ts` (guide: `docs/QUOTES.md`) |
| Colours (light and dark) | CSS variables at the top of `src/app/globals.css` |
| Logo (copied from the becomingsoon repo) | `public/logo/`, `src/components/Logo.tsx` |
