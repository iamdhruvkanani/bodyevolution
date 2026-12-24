# Client accounts and Continue with Google

Clients can sign in at `/login` and see their plan, programs, messages, weight and orders.

## How someone gets an account

| Way | What happens |
| --- | --- |
| They sign up at `/signup` | They get their own empty account and appear under Clients in the admin. |
| They press **Continue with Google** | The same, without a password. Shown once Google is set up (below). |
| You invite them | Admin, Clients, open the client, **Invite**. Send the private link on WhatsApp. Their account opens the plan and messages you already have for them. |

You can close sign-up in Settings, Switches, **Anyone can sign up**. Invites keep working.

**Forgot their password?** Once [emails](EMAIL.md) are on, they press **Forgot your password?** and get a link. Or open the client and press **New password link**.

## When a new account looks like someone you know

Anyone can type any email address, so an email alone never opens a client's details. If a new account has the same email or number as one of your clients, the admin asks you: *Is this the same person?* Check with the client first, for example on WhatsApp, then press **It is the same person**. Their account then opens the details you already had.

These cases join by themselves, because the person has shown who they are: they opened your private link, opened a link we sent to that address, or Google confirmed that the address is theirs (Gmail and company Google accounts).

## Turn on Continue with Google

It is free and takes about 10 minutes. You need a Google account for the business.

1. Open [console.cloud.google.com](https://console.cloud.google.com) and sign in. At the top, open the project list and press **New project**. Name it `Body Evolution` and press **Create**. Then pick it in the same list.
2. In the search bar, type **Google Auth Platform** and open it. Press **Get started**.
3. App name: `Body Evolution`. Support email: yours. Audience: **External**. Contact email: yours. Agree and press **Create**.
4. Open **Clients** on the left and press **Create client**. Application type: **Web application**. Name: `Website`.
5. Under **Authorized redirect URIs**, press **Add URI** and paste this exactly:

   ```
   https://bodyevolution.vercel.app/auth/google/back
   ```

   When you have your own domain, add it here the same way, for example `https://yourdomain.com/auth/google/back`. Keep both.
6. Press **Create**. Google shows a **Client ID** and a **Client secret**. Keep that window open: the secret may not be shown again.
7. In Vercel, open the project, then **Settings**, **Environment Variables**. Add two, for **Production**:

   | Name | Value |
   | --- | --- |
   | `GOOGLE_CLIENT_ID` | the Client ID |
   | `GOOGLE_CLIENT_SECRET` | the Client secret (mark it Sensitive) |

8. In Vercel, open **Deployments** and press the three dots on the newest one. If it says **Production**, press **Redeploy**. If it says **Preview**, press **Promote to Production**: a preview is not the live website.
9. Back in Google, open **Audience** on the left and press **Publish app**. Until you do, only test users you list there can sign in.

Never send the client secret to anyone or paste it in a chat. If it leaks, make a new one under **Clients** and replace it in Vercel.

Check it: open `/login` in a private window. **Continue with Google** is at the top. Settings, Switches in the admin also says **On**.

| Google says | Fix |
| --- | --- |
| `redirect_uri_mismatch` | The address in step 5 is not exactly the one people use. It must start with `https://` and end with `/auth/google/back`. |
| `Access blocked` or `not a test user` | Do step 9. |

Google sign-in does not work inside the Instagram and Facebook apps. That is Google's rule. People there see a note to open the page in Chrome or Safari, and email with a password still works.

## For developers

- `src/server/clients.ts`: accounts, sessions, private links, joining two records. Read its first comment before changing anything: typing an email address proves nothing.
- `src/server/google.ts` and `src/app/auth/google/back/route.ts`: Google.
- `src/server/mine.ts`: the only place that decides what a signed-in client is sent.
- `src/server/actions/account.ts`: everything a client can do. Every action works on the signed-in person's own record and takes no client id.
- `src/client/Mine.tsx`: `useMine()` gives every dashboard screen its data, from a real account or the sample client.
- Passwords are stored as scrypt hashes, sessions and private links as SHA-256 fingerprints. Accounts are not part of the backup file.
- To try Google without Google, set `GOOGLE_TEST_URL=http://localhost:9911` and run a stand-in there with `/auth` and `/token`.
