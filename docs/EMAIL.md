# Automatic emails

The website sends its own emails from your mailbox. Until the mailbox is added, nothing is sent and everything else works as before.

| Email | When |
| --- | --- |
| We have your form | Someone sends the booking form |
| Your call is booked, with the Meet link and a calendar file | The deposit is marked as paid **and** the Meet link is saved |
| Your call has changed, or is cancelled | You move it, change the link or cancel it |
| Reminders | The day before and an hour before, to people who chose email |
| Would you write a review | Once, three days after a call, and once, four weeks after they buy a program or membership. Between 10 am and 8 pm |
| New message | You write to a client who has an account. At most one an hour |
| Confirm your email, new password, private invite | They sign up, forget a password, or you press **Email it** |
| Your password was changed | A client's password is changed, so they notice if it was not them |
| Notes to your team | A new form, account (with a password or Google) or message, and a call tomorrow without a Meet link |
| Contact page message | Someone writes on `/contact`. Press Reply to answer them. If **Tell our team** is off it goes to the mailbox itself |

Change the words in the admin under Website, **Emails**. Switch them on and off under Settings, **Emails**. Sample clients never get any.

## 1. Make the mailbox (Hostinger)

You need your own domain, for example `yourdomain.com`. An address like `bodyevolution.vercel.app` cannot have a mailbox.

1. Sign in to Hostinger and open **Emails**. Pick your domain and set up email for it.
2. Make a mailbox, for example `hello@yourdomain.com`, with a long password.
3. If the domain was bought somewhere else, Hostinger shows you the DNS records to add there. Add all of them, SPF and DKIM too: without them, emails land in spam.
4. Send yourself a normal email from Hostinger's webmail, to see that the mailbox works.

## 2. Add it to Vercel

Project, **Settings**, **Environment Variables**. Tick **Production** only.

| Name | Value |
| --- | --- |
| `EMAIL_ADDRESS` | the whole address, `hello@yourdomain.com` |
| `EMAIL_PASSWORD` | the password of that mailbox, not of your Hostinger account. Mark it Sensitive |
| `CRON_SECRET` | a long random word you make up, at least 30 letters and numbers. Mark it Sensitive |

With your own domain on the website, also set `NEXT_PUBLIC_SITE_URL` to `https://yourdomain.com`, so links in emails go there.

Then **Deployments**, the three dots on the newest one: **Redeploy** if it says Production, **Promote to Production** if it says Preview.

Never send the password to anyone or paste it in a chat.

## 3. Check it

Admin, Settings, **Emails**, **Send me a test**. Every email is listed there, with the reason if one did not go.

| It says | Fix |
| --- | --- |
| The mailbox did not accept the address or password | Use the mailbox password. Try the same one in Hostinger's webmail. |
| It lands in spam | Check the SPF and DKIM records in Hostinger, and wait a day after adding them. |

## 4. Turn on the reminders (Supabase)

Something has to ask the website every ten minutes whether a reminder is due. Supabase can. Open your project, **SQL Editor**, and run these one after another.

Switch on the two tools:

```sql
create extension if not exists pg_cron;
create extension if not exists pg_net;
```

Keep the secret. Replace `PASTE_CRON_SECRET_HERE` with the value of `CRON_SECRET`:

```sql
select vault.create_secret('PASTE_CRON_SECRET_HERE', 'body_evolution_cron');
```

Start the clock. Change the address if you have your own domain:

```sql
select cron.schedule(
  'body-evolution-reminders',
  '*/10 * * * *',
  $$
  select net.http_post(
    url := 'https://bodyevolution.vercel.app/tasks/reminders',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'body_evolution_cron')
    ),
    timeout_milliseconds := 30000
  );
  $$
);
```

After ten minutes, Settings, **Emails** says **Reminder clock: On**. You are done here.

## If you ever want to stop the reminders

This is not part of the setup. It switches the clock off, and clients no longer get reminders by themselves. To start again, run **Start the clock** from part 4.

```sql
select cron.unschedule('body-evolution-reminders');
```

## Limits

A mailbox may send a set number of emails a day, depending on your Hostinger plan (100 on the free one, from 1,000 on paid ones, when this was written). It is for messages to your own clients, not for newsletters.

## For developers

- `src/server/mail.ts`: the mailbox, the design of the letters, the list of sent ones. `EMAIL_HOST` (`smtp.hostinger.com`) and `EMAIL_PORT` (`465`) can be changed for another provider.
- `src/server/notify.ts`: who gets which email and when. A booking is marked before its email goes, so nothing goes twice.
- `src/app/tasks/reminders/route.ts`: the address the clock calls. It answers 404 without the secret.
- `src/content/emails.ts` and `src/i18n/words/email.ts`: the words, in three languages. Each person gets the language they used on the website.
- Test with a stand-in mail server: `EMAIL_HOST=localhost EMAIL_PORT=2525`. Do not test on real people.
