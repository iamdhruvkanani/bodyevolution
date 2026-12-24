# Body Evolution: Build Plan

Source: "Your Transformation Website: Feature Overview" (Oct 2026). Target: about 8 weeks, selling from week 5.

## Stack (proposed, to confirm)

| Area | Choice | Why |
| --- | --- | --- |
| Framework | Next.js (App Router), TypeScript, Tailwind | Same as the Coming Soon site; fast on mobile, good for SEO |
| Hosting | Vercel | Already used for Coming Soon |
| Database + auth | Supabase (Postgres, email + mobile OTP, row-level security, private file storage) | One service for accounts, private health data and progress photos |
| Payments | Razorpay (UPI, cards, net banking, wallets, subscriptions) | Required by the plan; standard for India |
| Video | Mux or Cloudflare Stream (signed playback, adaptive bitrate) | Protected, smooth on slow mobile data |
| Email | Resend | Receipts, welcome, reminders |
| WhatsApp | WhatsApp Business Cloud API (optional) | Reminders and nudges |
| Bookings | Own availability engine + Google Calendar API (Meet links) | No Zoom needed |

## Phases

### Phase 0: Foundation (this step, done)
- Next.js project, brand tokens (navy `#071c37`, coral `#db4642`), light/dark theme
- Logo from the becomingsoon repo, header, footer, mobile menu
- Home page skeleton, robots, sitemap

### Phase 1: Store (weeks 3 to 5, go live)
- Accounts: sign up / login with mobile OTP or email
  - The `/login` page is built as a preview: it sends no code and signs nobody in. Connect it in `src/lib/auth.ts`. Until then `/dashboard` is open to anyone and must only ever show sample data.
- Catalog: Diet Plans list (filters) and detail pages, Workout Programs list and detail pages, Membership comparison
- Checkout with Razorpay; coupons, bundles, referral codes; invoices and receipts by email
- Client dashboard: Home, My Plans (online view + PDF), My Programs (video by week/day, resume, mark done), Orders, Membership
- Protected video playback with the client's email watermark
- Minimal admin: products, video upload and program builder, orders

### Phase 2: Memberships
- Auto-renewing monthly, quarterly, yearly plans; free trial / first-month offer
- Pause access on failed payment, reminders, upgrade / downgrade / cancel
- Member-only content and weekly unlock of program weeks

### Phase 3: Consultations and progress

> **Built so far:** the consultation comes first. `/book-consultation` asks the health and lifestyle questions, then a ₹500 deposit. With "Keep booking forms" on in the admin, forms are checked, stored locked and hold the time. No money is taken yet.
> Still to connect in `src/server/actions/booking.ts`: the Razorpay order, and when its signed webhook arrives, the Google Meet event and the email with the link.
> Decide first: is the deposit refundable or taken off the plan price, how rescheduling works, and the coach's working hours. A lawyer should check the health data consent.

- Session types, working hours, breaks and holidays, free-slot calendar
- Pay-to-book, Google Meet link, reminders at 24h and 1h, reschedule rules
- Health and lifestyle intake form; session notes and personalised plans per client
- Progress tracking: weight and measurements with charts, private photos, weekly check-ins, badges and streaks
- Messages between client and team

### Phase 4: Content, marketing, polish
- Transformations gallery (with consent), reviews, Blog, About, Contact, FAQ
- Free tools: BMI, calorie and protein calculators that capture enquiries
- Policies: Privacy, Terms, Refund, Medical Disclaimer
- Abandoned-cart reminders, WhatsApp notifications, Instagram feed and WhatsApp button
- Analytics, ad tracking (optional), Search Console, Google Business Profile, SEO and structured data
- Admin: business dashboard, clients, bookings, website content, staff roles (**built**, see [ADMIN.md](ADMIN.md)); reports

### Phase 5: Launch
- Security and privacy review, backups, performance pass, accessibility pass
- Admin training session, 30 days of free fixes

## Built ahead of the backend

These screens are finished but need a backend before they do real work:

- **Booking and payment:** the calendar shows sample hours and does not know which times are taken. Set real hours in `src/content/availability.ts`.
- **Reminders:** the messages are written (`src/content/reminders.ts`); sending them needs a scheduler plus WhatsApp Business and email services.
- **Chat with coach:** messages stay in the visitor's browser until accounts and a coach side exist.
- **Friend codes:** the discount works in the cart; crediting the friend who shared needs stored orders.

## Needed from the client (blocks content, not code)
Logo (have it), photos, bio, certificates, diet plans, workout videos, client results with permission, prices, domain, Razorpay and WhatsApp Business accounts.

## Open decisions
1. Confirm the stack above (especially Supabase and Mux).
2. Domain name and who owns the Razorpay account.
3. Final list of diet plans, programs and prices for Phase 1.
