const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const SUPPORTER_CONSENT_VERSION = "2026-12-24-v1";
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
    "access-control-allow-methods": "GET, POST, PATCH, DELETE, OPTIONS",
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
  return result.success === true && result.hostname === "eardhmjaeperbashket.github.io";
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

  if (url.pathname === "/api/members" && request.method === "POST") {
    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > 12000) return json({ error: "Kërkesa është shumë e madhe." }, 413, cors);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Të dhënat nuk janë të vlefshme." }, 400, cors); }
    const fullName = String(body.fullName || "").trim().replace(/\s+/g, " ");
    const locality = String(body.locality || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const preferredContact = String(body.preferredContact || "email");
    const consent = body.consent === true;
    const token = String(body.turnstileToken || "");
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
    if (fullName.length < 2 || fullName.length > 100 || locality.length < 2 || locality.length > 100 ||
        !emailValid || phone.length > 40 || !["email", "whatsapp"].includes(preferredContact) || !consent) {
      return json({ error: "Kontrollo emrin, vendbanimin, email-in dhe pëlqimin." }, 400, cors);
    }
    if (preferredContact === "whatsapp" && phone.length < 5) {
      return json({ error: "Për kontakt në WhatsApp duhet të vendosësh numrin e telefonit." }, 400, cors);
    }
    if (!await verifyTurnstile(token, env.TURNSTILE_SECRET)) {
      return json({ error: "Kontrolli antispam nuk u përfundua. Provo përsëri." }, 400, cors);
    }
    await env.DB.prepare(
      "INSERT INTO supporters (full_name, locality, email, phone, preferred_contact, consent_text_version, consented_at, status) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), 'active') ON CONFLICT(email) DO NOTHING"
    ).bind(fullName, locality, email, phone || null, preferredContact, SUPPORTER_CONSENT_VERSION).run();
    return json({ ok: true, message: "Kërkesa u mor. Faleminderit." }, 200, cors);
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
    if (/\[[^\]]+\]/.test(description)) {
      return json({ error: "Replace all template placeholders in the description before submitting." }, 400, cors);
    }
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
    const parsedLatitude = rawLatitude === "" ? null : Number(rawLatitude);
    const parsedLongitude = rawLongitude === "" ? null : Number(rawLongitude);
    const hasValidCoordinates = Number.isFinite(parsedLatitude) && parsedLatitude >= -90 && parsedLatitude <= 90 &&
      Number.isFinite(parsedLongitude) && parsedLongitude >= -180 && parsedLongitude <= 180;
    const latitude = hasValidCoordinates ? Number(parsedLatitude.toFixed(3)) : null;
    const longitude = hasValidCoordinates ? Number(parsedLongitude.toFixed(3)) : null;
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

    if (url.pathname === "/api/admin/members" && request.method === "GET") {
      const status = url.searchParams.get("status") || "active";
      if (!["active", "unsubscribed", "all"].includes(status)) return json({ error: "Invalid status" }, 400, cors);
      const query = status === "all"
        ? "SELECT id, full_name, locality, email, phone, preferred_contact, consent_text_version, consented_at, status, created_at, updated_at FROM supporters ORDER BY created_at DESC LIMIT 2000"
        : "SELECT id, full_name, locality, email, phone, preferred_contact, consent_text_version, consented_at, status, created_at, updated_at FROM supporters WHERE status = ? ORDER BY created_at DESC LIMIT 2000";
      const result = status === "all" ? await env.DB.prepare(query).all() : await env.DB.prepare(query).bind(status).all();
      return json({ supporters: result.results }, 200, cors);
    }

    const supporterMatch = url.pathname.match(/^\/api\/admin\/members\/(\d+)$/);
    if (supporterMatch && request.method === "PATCH") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400, cors); }
      if (!["active", "unsubscribed"].includes(body.status)) return json({ error: "Invalid status" }, 400, cors);
      const result = await env.DB.prepare(
        "UPDATE supporters SET status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?"
      ).bind(body.status, supporterMatch[1]).run();
      if (!result.meta.changes) return json({ error: "Supporter not found" }, 404, cors);
      return json({ ok: true }, 200, cors);
    }

    if (supporterMatch && request.method === "DELETE") {
      const result = await env.DB.prepare("DELETE FROM supporters WHERE id = ?").bind(supporterMatch[1]).run();
      if (!result.meta.changes) return json({ error: "Supporter not found" }, 404, cors);
      return json({ ok: true }, 200, cors);
    }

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
      if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "Invalid request" }, 400, cors);
      const hasArea = Object.prototype.hasOwnProperty.call(body, "area");
      const hasDescription = Object.prototype.hasOwnProperty.call(body, "description");
      const hasStatus = Object.prototype.hasOwnProperty.call(body, "status");
      if (!hasArea && !hasDescription && !hasStatus) return json({ error: "No changes provided" }, 400, cors);
      const current = await env.DB.prepare("SELECT status FROM reports WHERE id = ?").bind(reviewMatch[1]).first();
      if (!current) return json({ error: "Report not found" }, 404, cors);
      if ((hasArea || hasDescription) && (current.status === "approved" || (hasStatus && body.status === "approved"))) {
        return json({ error: "Published reports cannot be edited. Change the status before editing." }, 409, cors);
      }
      const updates = [];
      const values = [];
      if (hasArea) {
        const area = typeof body.area === "string" ? body.area.trim() : "";
        if (area.length < 2 || area.length > 100) return json({ error: "Area must contain 2 to 100 characters." }, 400, cors);
        updates.push("area = ?");
        values.push(area);
      }
      if (hasDescription) {
        const description = typeof body.description === "string" ? body.description.trim() : "";
        if (description.length < 20 || description.length > 3000) return json({ error: "Description must contain 20 to 3000 characters." }, 400, cors);
        updates.push("description = ?");
        values.push(description);
      }
      if (hasStatus) {
        if (!["needs_info", "approved", "rejected"].includes(body.status)) return json({ error: "Invalid status" }, 400, cors);
        updates.push("status = ?");
        values.push(body.status);
        updates.push("reviewed_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')");
      }
      const result = await env.DB.prepare("UPDATE reports SET " + updates.join(", ") + " WHERE id = ?").bind(...values, reviewMatch[1]).run();
      if (!result.meta.changes) return json({ error: "Report not found" }, 404, cors);
      return json({ ok: true }, 200, cors);
    }

    if (reviewMatch && request.method === "DELETE") {
      const row = await env.DB.prepare("SELECT attachment_key FROM reports WHERE id = ?").bind(reviewMatch[1]).first();
      if (!row) return json({ error: "Report not found" }, 404, cors);
      if (row.attachment_key) {
        if (!env.UPLOADS || typeof env.UPLOADS.delete !== "function") {
          return json({ error: "Attachment storage is not configured; report was not deleted." }, 503, cors);
        }
        await env.UPLOADS.delete(row.attachment_key);
      }
      const result = await env.DB.prepare("DELETE FROM reports WHERE id = ?").bind(reviewMatch[1]).run();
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
