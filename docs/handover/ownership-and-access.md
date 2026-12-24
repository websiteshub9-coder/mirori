# Ownership and access

Every account should belong to the client, with two-step sign-in and a second owner. Fill in the empty column during the handover call. **Never write passwords or keys in this file.**

| System | What it does | Owner should be | Confirmed owner |
| --- | --- | --- | --- |
| Domain and DNS (`mirori.co.uk`) | The web address and email | Client | |
| Vercel | Runs the website | Client, developer as member | |
| GitHub | Holds the code | Client or developer, as agreed | |
| Sanity (`cvubs1pr`) | Holds the content | Client as administrator | |
| Resend | Sends enquiry emails | Client | |
| Cloudflare Turnstile | Spam check | Client | |
| Google Analytics, Search Console | Statistics and Google search | Client | |
| WordPress hosting | The current website | Client; keep until the new site has replaced it | |

## Rules

- Give each person their own account. Remove access as soon as someone leaves.
- Editors need Sanity only. Vercel and GitHub are for developers.
- Keys live in Vercel, never in chat, email, code or Sanity.
- If a key may have been seen by someone else, replace it at its source, update Vercel and redeploy.
