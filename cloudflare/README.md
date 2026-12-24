# Community reporting API — deployment guide

This is the first backend slice for the static GitHub Pages site. It stores submissions privately, requires server-side Turnstile verification, and exposes only volunteer-approved text through the public API.

## Included
- Submission to D1 with initial status `pending`.
- Optional private R2 attachment (JPEG, PNG, WEBP or PDF, max 5 MB).
- Public endpoint returns approved reports only.
- Volunteer moderation page at `/community-admin.html`, protected by a secret bearer token entered by each volunteer.
- Private attachment download through the authenticated moderation API.
- Albanian and English community pages use the same API.
- Supporter sign-up stores name, locality, email, optional phone, preferred contact channel and consent timestamp/version in a private D1 table.
- Authenticated supporter administration supports filtering, CSV export, unsubscribe/reactivation and deletion.

## 1. Create Cloudflare resources
Install Wrangler and authenticate:

```sh
npm install -g wrangler
wrangler login
cd cloudflare
wrangler d1 create eap-community
wrangler r2 bucket create eap-community-private
```

Copy the D1 database ID from the command output into `wrangler.toml`, replacing `REPLACE_WITH_D1_DATABASE_ID`.

Create a Turnstile widget in the Cloudflare dashboard and allow the hostname `eardhmjaeperbashket.github.io`. Copy its public site key into `wrangler.toml` and the root `community-config.js`.

## 2. Apply migration and deploy

```sh
wrangler d1 migrations apply eap-community --remote
wrangler secret put TURNSTILE_SECRET
wrangler secret put ADMIN_API_TOKEN
wrangler deploy
```

For `TURNSTILE_SECRET`, paste the secret from the Turnstile dashboard. For `ADMIN_API_TOKEN`, generate a random secret of at least 32 bytes. Keep it in a password manager and share it only with trusted volunteers. Rotate it when access changes. It is not stored in GitHub or in the public site.

## 3. Configure the public site

After deployment, copy the Worker URL (for example, `https://eap-community-api.<account>.workers.dev`) into `community-config.js`. Set the Turnstile site key there as well. The site key is public; the Turnstile secret and admin token must remain encrypted Worker secrets.

The Worker currently accepts browser requests only from `https://eardhmjaeperbashket.github.io`. If the Pages domain changes, update `ALLOWED_ORIGIN` and redeploy.

## 4. Test before announcing

```sh
curl https://YOUR-WORKER-URL/api/health
```

Then:
1. Submit a test report through `/komuniteti.html`.
2. Open `/community-admin.html` and enter the volunteer token.
3. Confirm the report is pending and the attachment is private.
4. Approve the report.
5. Confirm it appears in the public list.
6. Confirm rejected and pending reports never appear publicly.
7. Apply migration `0003_create_supporters.sql` before testing `/komuniteti/bashkohu.html` or `/en/join.html`.
8. Submit a test supporter using a test email, then load the supporter list in `/community-admin.html`, export CSV, unsubscribe and delete the test record.
9. Confirm the join link appears in the navigation on the Albanian and English homepages, content pages and territorial profiles.

## Privacy and operational safeguards

- The application does not ask for or intentionally store submitter names, email addresses, phone numbers or IP addresses.
- Report descriptions and locality are visible to authorized moderators. Only approved description, category, locality and event date are returned publicly.
- Attachments are private in R2 and are never exposed by the public API, even after approval.
- The form asks contributors not to submit health details, personal names, home addresses, licence plates or identity documents.
- The locality field must not contain a street address or exact home location.
- The volunteer admin token is a shared credential: it does not provide individual volunteer identities, separate permissions or a full audit trail. Limit distribution and rotate it when needed.
- Set a written retention and deletion policy before accepting real reports or supporter registrations.
- Supporter contact details are private and must only be used for the stated civic updates, petitions and initiatives. Do not publish or share the list with third parties.
- A supporter registration is not a formal association membership and does not itself sign a petition.
- The sign-up form records consent but does not verify email ownership or send campaign messages. The current admin page only displays and exports contacts; use a separate, consent-compliant mailing process for future campaigns. D1 and R2 require separate retention/deletion handling.
- Review attachments manually for personal data and EXIF/GPS metadata before any separate decision to publish them.
- This first version does not include a public map, email notifications, individual volunteer accounts or moderation audit log.

Do not announce the form as operational until the D1 and R2 resources, Worker secrets, Turnstile, Worker URL and end-to-end test are complete.
