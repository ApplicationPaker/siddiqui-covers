// Siddiqui Covers – reviews API (Netlify Functions + Netlify Blobs)
// GET  /api/reviews                 -> approved reviews (public)
// POST /api/reviews                 -> submit a review (stored as pending)
// GET  /api/reviews?pending=1       -> pending reviews   (needs x-admin-key)
// POST /api/reviews?action=approve  -> {id}               (needs x-admin-key)
// POST /api/reviews?action=delete   -> {id}               (needs x-admin-key)
// The admin key is read from the ADMIN_KEY environment variable set in Netlify.
import { getStore } from "@netlify/blobs";

// The public site may also be served from GitHub Pages, so allow those pages to read and submit reviews.
// Admin actions still need the x-admin-key header, which is not allowed cross-origin.
const ALLOWED_ORIGINS = ["https://applicationpaker.github.io", "https://siddiqui-covers.netlify.app"];
let corsOrigin = "";
const cors = () =>
  corsOrigin
    ? { "access-control-allow-origin": corsOrigin, "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type", vary: "Origin" }
    : {};
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...cors() },
  });

const BAD = ["gaali", "chutiya", "harami", "bhenchod", "behenchod", "madarchod", "kutta", "kamina", "fuck", "shit", "bitch", "http://", "https://", "www."];
const clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);

async function readList(store, key) {
  const v = await store.get(key, { type: "json" });
  return Array.isArray(v) ? v : [];
}

export default async (req) => {
  const origin = req.headers.get("origin") || "";
  corsOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : "";
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors() });
  const store = getStore("reviews");
  const url = new URL(req.url);
  const action = url.searchParams.get("action");
  const isAdmin = () => {
    const k = process.env.ADMIN_KEY;
    return !!k && req.headers.get("x-admin-key") === k;
  };

  if (req.method === "GET") {
    if (url.searchParams.get("pending")) {
      if (!isAdmin()) return json({ error: "unauthorized" }, 401);
      return json({ pending: await readList(store, "pending"), approved: await readList(store, "approved") });
    }
    return json({ reviews: await readList(store, "approved") });
  }

  if (req.method !== "POST") return json({ error: "method" }, 405);

  let body;
  try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }

  if (action === "approve" || action === "delete") {
    if (!isAdmin()) return json({ error: "unauthorized" }, 401);
    const id = String(body.id || "");
    const pending = await readList(store, "pending");
    const approved = await readList(store, "approved");
    const fromPending = pending.find((r) => r.id === id);
    const newPending = pending.filter((r) => r.id !== id);
    let newApproved = approved;
    if (action === "approve" && fromPending) newApproved = [{ ...fromPending, approvedAt: Date.now() }, ...approved];
    if (action === "delete") newApproved = approved.filter((r) => r.id !== id);
    await store.setJSON("pending", newPending);
    await store.setJSON("approved", newApproved);
    return json({ ok: true });
  }

  // public submission
  if (body.website) return json({ ok: true }); // honeypot: bots fill hidden field
  const r = {
    id: crypto.randomUUID(),
    name: clean(body.name, 40),
    city: clean(body.city, 40),
    car: clean(body.car, 40),
    stars: Math.min(5, Math.max(1, parseInt(body.stars, 10) || 5)),
    text: clean(body.text, 600),
    createdAt: Date.now(),
  };
  if (r.name.length < 2 || r.city.length < 2 || r.text.length < 5) return json({ error: "Please enter your name, city and review." }, 400);
  const lower = (r.name + " " + r.city + " " + r.car + " " + r.text).toLowerCase();
  if (BAD.some((w) => lower.includes(w))) return json({ error: "Links or inappropriate words are not allowed." }, 400);

  const pending = await readList(store, "pending");
  if (pending.length >= 200) return json({ error: "Too many reviews right now. Please try again later." }, 429);
  await store.setJSON("pending", [r, ...pending]);
  return json({ ok: true });
};

export const config = { path: "/api/reviews" };
