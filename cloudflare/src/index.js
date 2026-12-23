const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const CATEGORIES = new Set([
  "Erë gazi ose tym", "Djegie gazi (flaring)", "Ujë",
  "Tokë", "Mbetje ose derdhje", "Zhurmë ose dridhje", "Tjetër"
]);

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers }
  });
}
function corsHeaders(origin) {
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET, POST, PATCH, OPTIONS",
    "access-control-allow-headers": "content-type, authorization",
    "access-control-max-age": "86400",
    "vary": "Origin"
  };
}
function safeEqual(a, b) {
  const x = new TextEncoder().encode(a || "");
  const y = new TextEncoder().encode(b || "");
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
function validDate(value) {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const d = new Date(value + "T00:00:00Z");
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value ? undefined : value;
}
async function verifyTurnstile(token, secret) {
  if (!token || !secret) return false;
  const body = new URLSearchParams({ secret, response: token });
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST", body
  });
  if (!response.ok) return false;
  const result = await response.json();
  return result.success === true;
}
async function validFile(file) {
  if (!file || file.size === 0) return false;
  if (file.size > MAX_UPLOAD_BYTES || !ALLOWED_TYPES.has(file.type)) return false;
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (file.type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (file.type === "image/png") return bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10";
  if (file.type === "image/webp") return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (file.type === "application/pdf") return String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-";
  return false;
}
async function requireAdmin(request, env) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const configuredToken = typeof env.ADMIN_API_TOKEN === "string" ? env.ADMIN_API_TOKEN.trim() : "";
  return Boolean(configuredToken && safeEqual(token, configuredToken));
}
async function handle(request, env) {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin") || "";
  const allowedOrigin = env.ALLOWED_ORIGIN;
  if (origin && origin !== allowedOrigin) return json({ error: "Origin not allowed" }, 403);
  const cors = corsHeaders(allowedOrigin);

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (url.pathname === "/api/health" && request.method === "GET") {
    return json({ ok: true, service: "community-api", adminAuthConfigured: Boolean(env.ADMIN_API_TOKEN) }, 200, cors);
  }

  if (url.pathname === "/api/reports" && request.method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT public_id, category, area, event_date, description, created_at FROM reports WHERE status = 'approved' ORDER BY created_at DESC LIMIT 100"
    ).all();
    return json({ reports: results }, 200, cors);
  }

  if (url.pathname === "/api/reports" && request.method === "POST") {
    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > 6 * 1024 * 1024) return json({ error: "Kërkesa është shumë e madhe." }, 413, cors);
    let form;
    try { form = await request.formData(); }
    catch { return json({ error: "Invalid form data" }, 400, cors); }

    const category = String(form.get("category") || "").trim();
    const area = String(form.get("area") || "").trim();
    const description = String(form.get("description") || "").trim();
    const eventDate = validDate(String(form.get("eventDate") || ""));
    const consent = form.get("publicationConsent") === "yes";
    const turnstileToken = String(form.get("turnstileToken") || "");
    const attachment = form.get("attachment");
    if (attachment && typeof attachment === "object" && attachment.size > 0) {
      return json({ error: "Bashkëngjitjet nuk janë të disponueshme në këtë version." }, 400, cors);
    }
    const shareLocation = String(form.get("shareLocation") || "");
    const rawLatitude = String(form.get("latitude") || "");
    const rawLongitude = String(form.get("longitude") || "");
    const latitude = rawLatitude === "" ? null : Number(rawLatitude);
    const longitude = rawLongitude === "" ? null : Number(rawLongitude);
    const hasValidCoordinates = Number.isFinite(latitude) && latitude >= -90 && latitude <= 90 &&
      Number.isFinite(longitude) && longitude >= -180 && longitude <= 180;
    const locationShared = shareLocation === "yes" && hasValidCoordinates;

    if (!CATEGORIES.has(category) || area.length < 2 || area.length > 100 ||
        description.length < 20 || description.length > 3000 ||
        eventDate === undefined || !consent || !["yes", "no"].includes(shareLocation) ||
        (shareLocation === "yes" && !hasValidCoordinates)) {
      return json({ error: "Kontrollo kategorinë, vendin, datën, përshkrimin dhe pëlqimin." }, 400, cors);
    }
    if (!await verifyTurnstile(turnstileToken, env.TURNSTILE_SECRET)) {
      return json({ error: "Kontrolli antispam nuk u përfundua. Provo përsëri." }, 400, cors);
    }

    let attachmentKey = null;
    let attachmentType = null;
    if (attachment && typeof attachment === "object" && attachment.size > 0) {
      if (!await validFile(attachment)) return json({ error: "Skedari nuk pranohet. Lejohen JPG, PNG, WEBP ose PDF deri në 5 MB." }, 400, cors);
      attachmentKey = crypto.randomUUID();
      attachmentType = attachment.type;
      await env.UPLOADS.put(attachmentKey, await attachment.arrayBuffer(), {
        httpMetadata: { contentType: attachment.type, cacheControl: "private, no-store" }
      });
    }

    const publicId = crypto.randomUUID();
    try {
      await env.DB.prepare(
        "INSERT INTO reports (public_id, category, area, event_date, description, latitude, longitude, location_shared, attachment_key, attachment_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(publicId, category, area, eventDate, description, locationShared ? latitude : null, locationShared ? longitude : null, locationShared ? 1 : 0, attachmentKey, attachmentType).run();
    } catch (error) {
      if (attachmentKey) await env.UPLOADS.delete(attachmentKey);
      throw error;
    }
    return json({ ok: true, message: "Segnalimi u mor dhe do të shqyrtohet nga vullnetarët.", reference: publicId }, 201, cors);
  }

  if (url.pathname.startsWith("/api/admin/")) {
    if (!await requireAdmin(request, env)) return json({ error: "Access denied" }, 401, cors);

    if (url.pathname === "/api/admin/reports" && request.method === "GET") {
      const status = url.searchParams.get("status") || "pending";
      if (!["pending", "needs_info", "approved", "rejected", "all"].includes(status)) {
        return json({ error: "Invalid status" }, 400, cors);
      }
      const query = status === "all"
        ? "SELECT id, public_id, category, area, event_date, description, latitude, longitude, location_shared, status, attachment_key, created_at FROM reports ORDER BY created_at DESC LIMIT 200"
        : "SELECT id, public_id, category, area, event_date, description, latitude, longitude, location_shared, status, attachment_key, created_at FROM reports WHERE status = ? ORDER BY created_at DESC LIMIT 200";
      const result = status === "all" ? await env.DB.prepare(query).all() : await env.DB.prepare(query).bind(status).all();
      return json({ reports: result.results.map(r => ({ ...r, has_attachment: Boolean(r.attachment_key), attachment_key: undefined })) }, 200, cors);
    }

    const attachmentMatch = url.pathname.match(/^\/api\/admin\/reports\/(\d+)\/attachment$/);
    if (attachmentMatch && request.method === "GET") {
      const row = await env.DB.prepare("SELECT attachment_key, attachment_type FROM reports WHERE id = ?").bind(attachmentMatch[1]).first();
      if (!row?.attachment_key) return json({ error: "Attachment not found" }, 404, cors);
      const object = await env.UPLOADS.get(row.attachment_key);
      if (!object) return json({ error: "Attachment not found" }, 404, cors);
      return new Response(object.body, { headers: {
        ...cors, "content-type": row.attachment_type, "content-disposition": "attachment; filename=\"allegato-segnalazione\"",
        "cache-control": "private, no-store", "x-content-type-options": "nosniff"
      }});
    }

    const reviewMatch = url.pathname.match(/^\/api\/admin\/reports\/(\d+)$/);
    if (reviewMatch && request.method === "PATCH") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400, cors); }
      if (!["needs_info", "approved", "rejected"].includes(body.status)) return json({ error: "Invalid status" }, 400, cors);
      const result = await env.DB.prepare(
        "UPDATE reports SET status = ?, reviewed_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?"
      ).bind(body.status, reviewMatch[1]).run();
      if (!result.meta.changes) return json({ error: "Report not found" }, 404, cors);
      return json({ ok: true }, 200, cors);
    }
  }

  return json({ error: "Not found" }, 404, cors);
}

export default {
  async fetch(request, env) {
    try { return await handle(request, env); }
    catch (error) {
      console.error("Community API error", error);
      const origin = env.ALLOWED_ORIGIN || "";
      return json({ error: "Internal server error" }, 500, corsHeaders(origin));
    }
  }
};
