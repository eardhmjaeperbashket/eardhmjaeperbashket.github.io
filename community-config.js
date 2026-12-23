// Set these public values after deploying the Cloudflare Worker.
// The site key is public by design. Never put a secret or admin token here.
window.EAP_COMMUNITY_CONFIG = {
  apiBase: "https://REPLACE-WITH-YOUR-WORKER-URL",
  turnstileSiteKey: "REPLACE_WITH_TURNSTILE_SITE_KEY"
};
