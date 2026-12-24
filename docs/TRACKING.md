# Visitor statistics

There are two, and they do not need each other:

1. **Our own count**, for Reports in the admin. On from the start.
2. **Google Analytics 4**, off until you add an ID.

## Our own count

Code: `src/lib/count.ts` (browser), `src/app/count/route.ts` and `src/server/visits.ts` (server), `src/admin/figures.ts` (adding up).

**Kept:** pages opened and for how long, the steps in the table below, phone, tablet or computer, language, a rough city (only on Vercel, which works it out), and where someone came from: another website, a friend's link, or the `utm_source` and `utm_campaign` in a link made under Reports, Links.

**Never kept:** names, internet addresses, the browser's name, anything after `?` in an address, anything typed. Nothing is saved in the visitor's browser.

**How two pages become one visitor:** the server mixes the internet address and browser name with a secret that is new every day, and keeps only the result. After midnight (India) the day is added up to totals, and the visits and the secret are deleted. So nobody can be followed from one day to the next, not even by us.

**Left out:** robots, your own team (any browser that opened `/admin`), browsers that send "do not track" or Global Privacy Control, and anyone who turns it off on the privacy page.

**A client's or booking's "found you through"** is the one thing that is linked to a person. It is copied when they send the form or make an account, and the privacy page says so.

## Turning on Google Analytics

1. Create a property at analytics.google.com and copy the ID that starts with `G-`.
2. Set `NEXT_PUBLIC_GA_ID=G-XXXXXXX` where the website is hosted, then deploy again.
3. Visitors now see a small bar asking to allow it. Nothing loads from Google before they press Allow. They can change their mind on the privacy page.

## What is recorded

| Event | When |
| --- | --- |
| page view | A public page opens. Only the address, never what follows `?` |
| `booking_step` | Someone reaches a step of the consultation form |
| `booking_pay` | They press the pay button |
| `tool_result`, `tool_saved` | A calculator shows a result, or it is saved |
| `add_to_cart`, `begin_checkout`, `checkout_pay` | Shopping |
| `contact` | A message is opened in WhatsApp or email |
| `referral_opened` | A friend's link is opened |

To see where people leave the form: in Google Analytics open Explore, choose Funnel exploration, and add `booking_step` once per step.

## Rules

- Never pass anything a visitor typed or chose about their health to `track()`. Say which step, not what they answered.
- The client dashboard, the login page and the admin are not tracked.
