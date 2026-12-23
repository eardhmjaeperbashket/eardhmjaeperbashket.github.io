# E Ardhmja e Përbashkët — Community reporting API

This is the first deployable backend slice for the static GitHub Pages site.

## Included

- Public report submission, stored as **pending** in D1.
- Optional private attachment in R2 (JPG, PNG, WEBP or PDF, max 5 MB).
- Server-side Cloudflare Turnstile verification.
- Public API returns approved reports only.
- Volunteer moderation API protected by a shared secret entered manually in the admin page. The secret is never embedded in the HTML or JavaScript.
- Attachments remain private and can only be downloaded through the authenticated moderation API.

The site does not publish submissions automatically. A volunteer must review and approve each item.

## 1. Create Cloudflare resources

From this directory (requires Node.js and Wrangler):

```sh
npm install -g wrangler
wrangler login
wrangler d1 create eap-community
wrangler r2 bucket create eap-community-private
```

Copy the D1 database ID into `wrangler.toml` in place of `REPLACE_WITH_D1_DATABASE_ID`.

Create a Turnstile widget in Cloudflare. Add the production GitHub Pages hostname to its allowed hostnames. Put its site key in `wrangler.toml` and `../community-config.js`.

## 2. Apply the database migration and deploy

```sh
wrangler d1 migrations apply eap-community --remote
wrangler secret put TURNSTILE_SECRET
wrangler secret put ADMIN_API_TOKEN
wrangler deploy
```

Use a long random admin token (at least 32 random bytes). Share it only with the volunteers who are authorized to moderate reports. Rotate it if a volunteer leaves or it may have been exposed.

## 3. Configure the Worker

Set `ALLOWED_ORIGIN` to the exact production origin of the website. The current value is `https://eardhmjaeperbashket.github.io`.

After deployment, copy the Worker URL into `community-config.js`. Keep the Turnstile site key there; **never** put `TURNSTILE_SECRET` or `ADMIN_API_TOKEN` in a public file.

## 4. Test

```sh
curl https://YOUR-WORKER-URL/api/health
```

Submit a test report through `komuniteti.html`, then open `community-admin.html`, enter the admin token and review the pending item. Approve it and verify it appears in the public list.

## Data and privacy model

- No name, phone number, email address or IP address is intentionally stored by this application.
- The report text and area are visible to moderators. Only approved report text, category, area and event date are returned by the public endpoint.
- Attachments are private in R2. They are not automatically published, even when a report is approved.
- Ask contributors not to include names, health details, home addresses or other sensitive personal data in descriptions or attachments.
- The area field is a locality/neighbourhood, not a street address or GPS coordinate.
- Set a retention and deletion schedule before accepting real submissions. D1 and R2 backups/retention must be considered separately.
- The shared admin token is a simple initial volunteer gate, not individual accounts or role-based access. Use it only with trusted volunteers and rotate it when access changes.

## Not included in this first slice

- Interactive map / geographic coordinates.
- Individual volunteer accounts and audit log.
- Email notifications and follow-up messaging.
- Automated redaction of faces, license plates, EXIF metadata or sensitive content.

Do not announce the system as operational until Cloudflare resources, secrets, Turnstile, the Worker URL and an end-to-end test have been configured.
