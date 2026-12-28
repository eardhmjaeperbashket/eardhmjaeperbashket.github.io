# Security headers and GitHub Pages limitations

The public site is currently hosted at `eardhmjaeperbashket.github.io` using GitHub Pages.

## What this repository can configure

The HTML pages carry a Content Security Policy (CSP) meta element. The `script-src` directive is restricted to:
- same-origin scripts;
- the Cloudflare Turnstile and Cloudflare Web Analytics script origins already used by the site;
- SHA-256 hashes for the exact inline JavaScript blocks found during the repository audit.

The JSON-LD metadata blocks are not executable JavaScript and are not included in the script hashes. The audit also checked for inline event-handler attributes; none were found in the audited public HTML pages.

## What GitHub Pages cannot configure from this repository

GitHub Pages does not provide a supported repository-level mechanism such as `_headers` for arbitrary HTTP response headers. Adding a meta element is not an equivalent substitute for these response headers:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Content-Security-Policy` response header, including `frame-ancestors 'none'`

In particular, browsers ignore `frame-ancestors` when it is supplied through a CSP meta element. Do not add fake meta equivalents for X-Content-Type-Options or X-Frame-Options.

## Current limitation and future options

While the project remains on the default GitHub Pages hostname, these response-header findings cannot be resolved by editing repository files alone. To configure them later, the site would need an HTTP hosting/proxy layer that controls the response headers, typically with a custom domain routed through that service, or a hosting platform that supports response-header configuration.

No domain, DNS, hosting, Worker, or backend configuration is changed by this repository update.

## Validation still required

The CSP has been statically audited and updated, but a live browser test is still required after the branch is previewed or merged. Verify:
- Turnstile loading and verification;
- report submission and community membership forms;
- admin login and admin actions;
- Cloudflare Web Analytics;
- Google Fonts and OpenStreetMap embeds.

Do not treat the HTTP response-header findings as fixed until the site is served through an infrastructure layer that actually sends those headers.
