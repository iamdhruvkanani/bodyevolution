# Setting up the database (Supabase)

Everything you save in the admin lives here: bookings, clients, health answers, orders, website changes and photos. The website makes its own two tables the first time it runs. To make them yourself instead, paste [database.sql](database.sql) into the SQL Editor in Supabase and press Run. Either way works.

## 1. Make the project

1. Sign up at supabase.com and choose **New project**.
2. Region: under **Specific regions** pick **South Asia (Mumbai)**, `ap-south-1`. The general "APAC" choice can put you in Singapore. It cannot be changed later.
3. Database password: make a long one with **only letters and numbers**. Keep it in a password manager.
4. If it offers the **Data API**, turn it off. This website does not use it.
5. When the project is ready, open the database settings and turn on **Enforce SSL**.

## 2. Copy the address

Press **Connect** at the top of the project and choose **Transaction pooler**. The address looks like this, ending in port 6543:

    postgresql://postgres.abcdefgh:[YOUR-PASSWORD]@....pooler.supabase.com:6543/postgres

Replace `[YOUR-PASSWORD]`, brackets included, with the real password.

## 3. Add three settings at your host

On Vercel: import the GitHub repository first, and make sure the production branch is the one with the latest work (project Settings, Environments, Production, Branch Tracking). Then the project, then Settings, then Environment Variables. Choose **Production** only, so test copies of the website never touch real clients. Mark them as sensitive.

| Name | What to put |
| --- | --- |
| `DATABASE_URL` | The address from step 2 |
| `DATA_KEY` | A random secret of 32 characters or more, from a password manager. **Keep a copy: without it, saved client details can never be read again.** Do not change it later |
| `ADMIN_SETUP_KEY` | A different secret of 12 characters or more. You type it once to make the owner account |

Never send these in a chat or an email, and never put them in the code. Deploy again after adding them.

## 4. Check it

1. Open `/admin/setup` on the live website and make the owner account. If something is wrong, the page says what.
2. Go to Settings, then Data and backup, and press **Check the database**. "Connection is encrypted" and "Closed to outsiders" should both say Yes.
3. Remove `ADMIN_SETUP_KEY` from the host once the owner account exists.

## Good to know

- **Free plan:** Supabase pauses free projects after about a week with little use. While paused, bookings cannot be saved. Use the paid plan before real clients arrive.
- **Backups:** download one from Settings, then Data and backup, now and then. Check what your Supabase plan backs up by itself.
- **Speed:** `vercel.json` runs the website in Mumbai (`bom1`), next to the database. Change both together.
- **Encryption:** `src/server/connect.ts` refuses any connection that is not encrypted, and checks the server's certificate, whatever the address says. Supabase's own certificate is built in (valid until April 2031). For a provider with a private certificate, put it in `DATABASE_CA`. Providers with ordinary public certificates, such as Neon, need nothing extra.
- **Large files:** Vercel refuses anything over 4.5 MB in one go. Big photos are made smaller in the browser first, backups are streamed, and restores are sent in parts.
- **Moving house:** download a backup, change `DATABASE_URL`, and restore it. Accounts are not in the backup, so make the owner account again.
