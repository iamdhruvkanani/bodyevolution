# The admin

Open **`/admin`** on the website. It is in English, works on a phone and is hidden from search engines.

## First time

1. Set `ADMIN_SETUP_KEY` on the host (any secret of 12 characters or more). On your own computer with `npm run dev` it is not needed.
2. Open `/admin/setup`, type the key and make the owner's account. This page closes once an owner exists.
3. Add your coach and team under Settings, People.

| Role | Sees |
| --- | --- |
| Owner | Everything |
| Coach | Bookings, call times, clients, messages, and Reports without money |
| Editor | Website, verses, words, photos, and Reports about the website only |

## What is where

| Screen | What it does |
| --- | --- |
| Today | The last 30 days in numbers, calls for the next seven days, **Do next** with buttons that finish the job on the spot, tasks, clients to check on, money and goal, visitors, the path from visitor to client, what happened lately, and what the website still needs |
| Bookings | A list and a month calendar. Booking forms, the deposit, the Meet link, ready-made reminder messages, notes, moving a call. Call times and days off are here too |
| Clients | Details, weight, plans you write for them, notes, their website account (invite, new password link, switch off), download or delete everything about one person |
| Messages | One conversation per client. Someone with an account reads and answers in their dashboard. For anyone else, "Send" opens WhatsApp with the words filled in |
| Reviews | What clients wrote. Read each one, show it or not, answer it, show it first, or add one somebody sent you. The average, and how many people you asked |
| Orders | What people paid, refunds, a spreadsheet |
| Reports | Visitors, pages, where people leave the booking form, calls, clients, money with a monthly goal, and links for your posts. Any dates, compared with the time before. As a spreadsheet, on paper or as a PDF |
| Website | Every page's words, photos, prices, questions, articles, menus and Google titles |
| Sanskrit verses | One verse for every section: change it, hide it, or make it softer or stronger |
| Words | Any other text on the website, in English, Hindi and Gujarati, and what still needs a translation |
| Photos | Upload and delete. Photos are made smaller and lose hidden details such as location |
| Settings | Switches, people, backup, sample data, who changed what |

Saving puts a change on the website at once. Every edit screen has **Earlier versions**, so you can go back.

**Diet plans:** edit them any time under Website. Settings, "Sell diet plans" puts them on sale: menus, pages, cart and footer all return without a new deploy.

**Booking forms:** Settings, "Keep booking forms" starts off. While it is off the public form is a preview and sends nothing. While it is on, forms arrive in Bookings and the time is held. No money is taken: ask for the deposit yourself and press "Mark as paid".

**Client accounts:** Settings, "Anyone can sign up". Invites, matching new accounts to people you know, and Google sign-in: [SIGN-IN.md](SIGN-IN.md).

**Today:** the button with the two sliders hides the parts you do not need. Each person has their own choice.

- **Do next** lists calls that need an answer (did it happen?), messages, missing call links, unpaid deposits and orders, new accounts and follow-ups. A client with an account gets your reply in their dashboard. For anyone else, Reply opens Messages, which hands the words to WhatsApp.
- **Clients to check on** lists active clients who had a hard week, whose membership ends within two weeks, who were quiet for two weeks, or who have no written plan.
- **Tasks** can have a date, repeat, belong to a client and be for one person. Owners see every task. Others see tasks for them, by them or for anyone, and only people who may open clients see tasks about a client. Finished tasks go away after two months.

**Reviews:** a client can write one about a call they had or something they paid for, in their dashboard under "Your review" or with a private link. It waits under Reviews and on Today until you decide. You cannot change their words. If they change it themselves, it waits for you again. When you do not show one, you pick a reason: few stars alone is not one. Reviews appear on the website once **three** are approved: on the Home page, on the program or membership they are about, and at `/reviews`. Samples never appear there.

**Asking for a review:** a client's page, "Ask for a review", makes a private link for WhatsApp or email. With email set up, clients are also asked by themselves: once, three days after a call you marked as done, and once, four weeks after they buy a program or membership. This needs the reminder clock (docs/EMAIL.md). Settings, Emails switches it off.

**Search:** press Ctrl K (⌘ K on a Mac) or the magnifying glass. It looks through clients, phone numbers, calls, orders, messages, notes, tasks, settings and the website, and only shows what you may open.

**Reports:** counting starts by itself once the site is online. What is counted, and what is never kept: [TRACKING.md](TRACKING.md).

- Use **Links** for everything you post. Make one link for your Instagram bio, one for each reel and one for WhatsApp, and Reports shows how many people each one brings and how many of them book.
- "Found you through" is filled in by itself for people who book or sign up on the website. For everyone else, pick it on the client's page under Edit.
- "Visitors" counts people per day. Someone who comes on Monday and on Friday counts twice.
- Your own team is left out in every browser where someone opened `/admin`. Open it once on each phone you use.
- The switch is under Settings, "Count visits".

## Host settings

| Name | What for |
| --- | --- |
| `DATABASE_URL` | Any Postgres. Steps for Supabase: [DATABASE.md](DATABASE.md). Always encrypted. **Needed on hosts that do not keep files, such as Vercel.** Tables are made by themselves. Make it available while building too, so a new deploy starts with your latest words |
| `DATA_KEY` | Locks clients, bookings, orders and messages before they are stored. Needed with a database. 32 characters or more, for example from `openssl rand -base64 32`. **Keep a copy somewhere safe: without it that data cannot be read** |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Turn on Continue with Google for clients. Steps: [SIGN-IN.md](SIGN-IN.md) |
| `EMAIL_ADDRESS`, `EMAIL_PASSWORD`, `CRON_SECRET` | Turn on automatic emails and reminders. Steps: [EMAIL.md](EMAIL.md) |
| `ADMIN_SETUP_KEY` | Lets you make the first account |
| `DATA_DIR` | Only without a database: the folder for files (starts as `.data`, never in git) |

After a restart or a new deploy a page can show older words for up to ten minutes if the build could not read the database.

## Not connected yet

- Online payment (Razorpay). Start in `src/server/actions/booking.ts`.
- Automatic WhatsApp. Those messages are written for you, but you press send. Emails go by themselves once your mailbox is added: [EMAIL.md](EMAIL.md).

## For developers

- Reviews: the rules are in `src/server/reviews.ts`. Approved ones are copied to the content `clientReviews`, without the client's id or full name, and pages read them from `src/content/client-reviews.ts`.

- Content stays in `src/content` and `src/config` as starting values, wrapped in `live("key", {...})`. The admin saves changes over them. Rules: `src/lib/live.ts`.
- To make new content editable: wrap it in `live()`, then describe its fields in `src/admin/screens.ts`. The form, checks, history and undo come from that.
- Every admin page is made with `gate(area, ...)` and every action with `act(area, ...)`. Both check who is asking. Never read data outside them.
- Use `loadSiteNow()` in the admin and in forms, `loadSite()` on public pages.
- Server pages import shared looks from `src/components/admin/look.ts`, not from `kit.tsx`.
- Storage: `src/server/store.ts` (files or Postgres, same behaviour).
