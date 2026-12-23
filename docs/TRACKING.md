# Visitor statistics

Uses Google Analytics 4. It is off until you add an ID.

## Turning it on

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
- The dashboard and login are not tracked.
