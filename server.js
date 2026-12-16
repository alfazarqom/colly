import crypto from "node:crypto";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

const SUPABASE_URL = "https://mvwflakurihhakdrlteg.supabase.co";
const SUPABASE_PUBLISHED_KEY = "sb_publishable_nGBEVnx4ZFHEe-ne3SzeOw_y3Lpt4nd";
const VIDEO_BUCKET = "video-testimoni";

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const ADMIN_TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
let claimedAdminCredential = null;

function getEnvAdminPasscode() {
  return String(process.env.ADMIN_PASSCODE || "").trim();
}

function hashSecretForTimingSafeCompare(value) {
  return crypto.createHash("sha256").update(String(value)).digest();
}

function verifyAdminPassword(candidate) {
  const password = String(candidate || "");
  if (!password) return false;
  const envPasscode = getEnvAdminPasscode();
  if (envPasscode) {
    return crypto.timingSafeEqual(
      hashSecretForTimingSafeCompare(password),
      hashSecretForTimingSafeCompare(envPasscode)
    );
  }
  if (!claimedAdminCredential) return false;
  const derived = crypto.scryptSync(password, claimedAdminCredential.salt, 64);
  const stored = Buffer.from(claimedAdminCredential.hash, "hex");
  return derived.length === stored.length && crypto.timingSafeEqual(derived, stored);
}

function signAdminToken() {
  const payload = Buffer.from(JSON.stringify({
    role: "admin",
    exp: Date.now() + ADMIN_TOKEN_TTL_MS
  })).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyAdminToken(token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;
  const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(payloadB64).digest("base64url");
  const sigBuf = Buffer.from(sigB64);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    return parsed?.role === "admin" && Number(parsed?.exp) > Date.now();
  } catch {
    return false;
  }
}

function requireAdminAuth(req, res, next) {
  const authHeader = String(req.headers.authorization || "");
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !verifyAdminToken(match[1])) {
    return res.status(401).json({ error: "Autentikasi admin diperlukan atau sesi telah berakhir." });
  }
  next();
}

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || SUPABASE_URL).trim().replace(/\/+$/, "");
  const publicKey = (process.env.SUPABASE_ANON_KEY || SUPABASE_PUBLISHED_KEY).trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const adminKey = serviceKey || publicKey;
  return { url, publicKey, adminKey, hasServiceKey: Boolean(serviceKey) };
}

function buildSupabaseHeaders(key, extra = {}) {
  const headers = {
    Accept: "application/json",
    apikey: key,
    ...extra
  };
  if (key && !key.startsWith("sb_publishable_")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

function isSafeHttpUrl(value) {
  try {
    const parsed = new URL(String(value || "").trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

async function parseUpstreamError(upstream, fallbackMessage) {
  const raw = await upstream.text().catch(() => "");
  let parsed = null;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    parsed = null;
  }
  const detail = parsed?.message || parsed?.error_description || parsed?.error || raw || fallbackMessage;
  if (upstream.status === 401 || upstream.status === 403 || /row-level security|permission denied/i.test(String(detail))) {
    return `${detail} (Pastikan SUPABASE_SERVICE_ROLE_KEY dikonfigurasi di environment server atau policy RLS tulis diaktifkan pada Supabase).`;
  }
  return detail;
}

app.get("/api/get-video-testimoni", async (req, res) => {
  const { url, publicKey } = getSupabaseConfig();
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";

  try {
    const target = new URL(`${url}/functions/v1/get-video-testimoni`);
    if (category) target.searchParams.set("category", category);

    const upstream = await fetch(target.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
        apikey: publicKey
      }
    });
    if (!upstream.ok) {
      const error = await parseUpstreamError(upstream, `Edge function gagal (HTTP ${upstream.status}).`);
      return res.status(upstream.status).json({ error });
    }

    const payload = await upstream.json();
    const rows = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : []);
    return res.json({ data: rows });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memuat video testimoni.";
    return res.status(502).json({ error: message });
  }
});

const jsonParser = express.json({ limit: "2mb" });

app.get("/api/admin/auth/status", (_req, res) => {
  const envPasscode = getEnvAdminPasscode();
  const configured = Boolean(envPasscode || claimedAdminCredential);
  return res.json({
    configured,
    mode: configured ? "login" : "claim"
  });
});

app.post("/api/admin/auth/claim", jsonParser, (req, res) => {
  if (getEnvAdminPasscode() || claimedAdminCredential) {
    return res.status(409).json({ error: "Password admin sudah dikonfigurasi. Silakan login." });
  }
  const password = String(req.body?.password || "");
  if (password.length < 6 || password.length > 128) {
    return res.status(400).json({ error: "Password admin minimal 6 karakter." });
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  claimedAdminCredential = { salt, hash };
  return res.status(201).json({ token: signAdminToken() });
});

app.post("/api/admin/auth/login", jsonParser, (req, res) => {
  if (!getEnvAdminPasscode() && !claimedAdminCredential) {
    return res.status(400).json({ error: "Password admin belum dibuat." });
  }
  const password = String(req.body?.password || "");
  if (!verifyAdminPassword(password)) {
    return res.status(401).json({ error: "Password admin salah." });
  }
  return res.json({ token: signAdminToken() });
});

app.get("/api/admin/videos", requireAdminAuth, async (_req, res) => {
  const { url, publicKey, adminKey } = getSupabaseConfig();
  try {
    const upstream = await fetch(`${url}/rest/v1/video_testimoni?select=*&order=created_at.desc`, {
      method: "GET",
      headers: buildSupabaseHeaders(adminKey)
    });

    if (upstream.ok) {
      const rows = await upstream.json();
      return res.json({ data: Array.isArray(rows) ? rows : [] });
    }

    const edgeRes = await fetch(`${url}/functions/v1/get-video-testimoni`, {
      method: "GET",
      headers: { Accept: "application/json", apikey: publicKey }
    });
    if (!edgeRes.ok) {
      const error = await parseUpstreamError(upstream, `Gagal memuat video_testimoni (HTTP ${upstream.status}).`);
      return res.status(upstream.status).json({ error });
    }
    const payload = await edgeRes.json();
    const rows = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : []);
    return res.json({ data: rows });
  } catch (err) {
    return res.status(502).json({ error: err instanceof Error ? err.message : "Gagal memuat data video." });
  }
});

app.post("/api/admin/videos", requireAdminAuth, jsonParser, async (req, res) => {
  const { url, adminKey } = getSupabaseConfig();
  const body = req.body && typeof req.body === "object" ? req.body : {};

  const winnerName = String(body.winner_name || "").trim();
  const location = String(body.location || "").trim();
  const category = String(body.category || "REAKSI").trim().toUpperCase() || "REAKSI";
  const videoUrl = String(body.video_url || "").trim();
  const thumbnailUrl = String(body.thumbnail_url || "").trim();
  const duration = String(body.duration || "").trim();
  const caption = String(body.caption || "").trim();
  const customId = String(body.id || "").trim();

  if (!winnerName) return res.status(400).json({ error: "Nama pemenang wajib diisi." });
  if (!isSafeHttpUrl(videoUrl)) return res.status(400).json({ error: "URL video harus berupa tautan HTTP/HTTPS yang valid." });
  if (thumbnailUrl && !isSafeHttpUrl(thumbnailUrl)) return res.status(400).json({ error: "URL thumbnail harus berupa tautan HTTP/HTTPS yang valid." });

  const record = {
    winner_name: winnerName,
    location,
    category,
    video_url: videoUrl,
    thumbnail_url: thumbnailUrl,
    duration,
    caption
  };
  if (customId) record.id = customId;

  try {
    const upstream = await fetch(`${url}/rest/v1/video_testimoni`, {
      method: "POST",
      headers: buildSupabaseHeaders(adminKey, {
        "Content-Type": "application/json",
        Prefer: "return=representation"
      }),
      body: JSON.stringify(record)
    });
    if (!upstream.ok) {
      const error = await parseUpstreamError(upstream, `Gagal menambah video (HTTP ${upstream.status}).`);
      return res.status(upstream.status).json({ error });
    }
    const created = await upstream.json();
    return res.status(201).json({ data: Array.isArray(created) ? created[0] : created });
  } catch (err) {
    return res.status(502).json({ error: err instanceof Error ? err.message : "Gagal menyimpan video ke Supabase." });
  }
});

app.patch("/api/admin/videos/:id", requireAdminAuth, jsonParser, async (req, res) => {
  const { url, adminKey } = getSupabaseConfig();
  const id = String(req.params.id || "").trim();
  if (!id) return res.status(400).json({ error: "ID video tidak valid." });

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const updates = {};
  if (body.winner_name !== undefined) updates.winner_name = String(body.winner_name || "").trim();
  if (body.location !== undefined) updates.location = String(body.location || "").trim();
  if (body.category !== undefined) updates.category = String(body.category || "REAKSI").trim().toUpperCase();
  if (body.video_url !== undefined) {
    const videoUrl = String(body.video_url || "").trim();
    if (!isSafeHttpUrl(videoUrl)) return res.status(400).json({ error: "URL video harus berupa tautan HTTP/HTTPS yang valid." });
    updates.video_url = videoUrl;
  }
  if (body.thumbnail_url !== undefined) {
    const thumbnailUrl = String(body.thumbnail_url || "").trim();
    if (thumbnailUrl && !isSafeHttpUrl(thumbnailUrl)) return res.status(400).json({ error: "URL thumbnail harus berupa tautan HTTP/HTTPS yang valid." });
    updates.thumbnail_url = thumbnailUrl;
  }
  if (body.duration !== undefined) updates.duration = String(body.duration || "").trim();
  if (body.caption !== undefined) updates.caption = String(body.caption || "").trim();

  if (updates.winner_name !== undefined && !updates.winner_name) {
    return res.status(400).json({ error: "Nama pemenang tidak boleh kosong." });
  }

  try {
    const upstream = await fetch(`${url}/rest/v1/video_testimoni?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: buildSupabaseHeaders(adminKey, {
        "Content-Type": "application/json",
        Prefer: "return=representation"
      }),
      body: JSON.stringify(updates)
    });
    if (!upstream.ok) {
      const error = await parseUpstreamError(upstream, `Gagal memperbarui video (HTTP ${upstream.status}).`);
      return res.status(upstream.status).json({ error });
    }
    const updated = await upstream.json();
    if (!Array.isArray(updated) || !updated.length) {
      return res.status(404).json({ error: "Data video tidak ditemukan atau akses ditolak RLS." });
    }
    return res.json({ data: updated[0] });
  } catch (err) {
    return res.status(502).json({ error: err instanceof Error ? err.message : "Gagal memperbarui video di Supabase." });
  }
});

app.delete("/api/admin/videos/:id", requireAdminAuth, async (req, res) => {
  const { url, adminKey } = getSupabaseConfig();
  const id = String(req.params.id || "").trim();
  if (!id) return res.status(400).json({ error: "ID video tidak valid." });

  try {
    const upstream = await fetch(`${url}/rest/v1/video_testimoni?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: buildSupabaseHeaders(adminKey, { Prefer: "return=representation" })
    });
    if (!upstream.ok) {
      const error = await parseUpstreamError(upstream, `Gagal menghapus video (HTTP ${upstream.status}).`);
      return res.status(upstream.status).json({ error });
    }
    const deleted = await upstream.json().catch(() => []);
    return res.json({ ok: true, deleted: Array.isArray(deleted) ? deleted.length : 0 });
  } catch (err) {
    return res.status(502).json({ error: err instanceof Error ? err.message : "Gagal menghapus video di Supabase." });
  }
});

app.post("/api/admin/upload-video", requireAdminAuth, express.raw({ type: "*/*", limit: "50mb" }), async (req, res) => {
  const { url, adminKey, hasServiceKey } = getSupabaseConfig();
  const rawName = typeof req.query.filename === "string" ? req.query.filename : "media.mp4";
  const folder = req.query.folder === "thumbnails" ? "thumbnails" : "videos";
  const contentType = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();

  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    return res.status(400).json({ error: "File tidak boleh kosong." });
  }
  if (!contentType.startsWith("video/") && !contentType.startsWith("image/")) {
    return res.status(400).json({ error: "Tipe file harus berupa video/* atau image/*." });
  }

  const safeBase = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, "_") || (folder === "thumbnails" ? "thumb.jpg" : "video.mp4");
  const objectPath = `${folder}/${Date.now()}-${safeBase}`;
  const encodedPath = objectPath.split("/").map(encodeURIComponent).join("/");

  const uploadToStorage = () =>
    fetch(`${url}/storage/v1/object/${VIDEO_BUCKET}/${encodedPath}`, {
      method: "POST",
      headers: buildSupabaseHeaders(adminKey, {
        "Content-Type": contentType,
        "x-upsert": "true"
      }),
      body: req.body
    });

  try {
    let upstream = await uploadToStorage();
    if (!upstream.ok && upstream.status === 404 && hasServiceKey) {
      await fetch(`${url}/storage/v1/bucket`, {
        method: "POST",
        headers: buildSupabaseHeaders(adminKey, { "Content-Type": "application/json" }),
        body: JSON.stringify({
          id: VIDEO_BUCKET,
          name: VIDEO_BUCKET,
          public: true,
          file_size_limit: 52428800
        })
      }).catch(() => {});
      upstream = await uploadToStorage();
    }

    if (!upstream.ok) {
      const error = await parseUpstreamError(upstream, `Gagal mengunggah file ke Supabase Storage (HTTP ${upstream.status}).`);
      return res.status(upstream.status).json({ error });
    }

    const publicUrl = `${url}/storage/v1/object/public/${VIDEO_BUCKET}/${encodedPath}`;
    return res.status(201).json({ url: publicUrl, path: objectPath, bucket: VIDEO_BUCKET });
  } catch (err) {
    return res.status(502).json({ error: err instanceof Error ? err.message : "Gagal mengunggah file ke Supabase Storage." });
  }
});

app.get("/api/admin/users", requireAdminAuth, async (_req, res) => {
  const { url, adminKey } = getSupabaseConfig();
  try {
    const upstream = await fetch(`${url}/rest/v1/users?select=*&order=created_at.desc`, {
      method: "GET",
      headers: buildSupabaseHeaders(adminKey)
    });
    if (!upstream.ok) {
      const error = await parseUpstreamError(upstream, `Gagal memuat tabel users (HTTP ${upstream.status}).`);
      return res.status(upstream.status).json({ error });
    }
    const rows = await upstream.json();
    return res.json({ data: Array.isArray(rows) ? rows : [] });
  } catch (err) {
    return res.status(502).json({ error: err instanceof Error ? err.message : "Gagal memuat data users." });
  }
});

app.patch("/api/admin/users/:phone", requireAdminAuth, jsonParser, async (req, res) => {
  const { url, adminKey } = getSupabaseConfig();
  const phone = String(req.params.phone || "").trim();
  if (!phone) return res.status(400).json({ error: "Nomor telepon user tidak valid." });

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const updates = {};

  if (body.balance !== undefined) {
    const balance = Number(body.balance);
    if (!Number.isFinite(balance) || balance < 0) return res.status(400).json({ error: "Saldo harus berupa angka >= 0." });
    updates.balance = Math.trunc(balance);
  }
  if (body.points !== undefined) {
    const points = Number(body.points);
    if (!Number.isFinite(points) || points < 0) return res.status(400).json({ error: "Poin harus berupa angka >= 0." });
    updates.points = Math.trunc(points);
  }
  if (body.profile && typeof body.profile === "object") updates.profile = body.profile;
  if (body.bank_account && typeof body.bank_account === "object") updates.bank_account = body.bank_account;
  if (body.gamification && typeof body.gamification === "object") updates.gamification = body.gamification;
  if (body.admin_confirmation && typeof body.admin_confirmation === "object") updates.admin_confirmation = body.admin_confirmation;
  if (body.withdrawal_control && typeof body.withdrawal_control === "object") updates.withdrawal_control = body.withdrawal_control;

  try {
    const upstream = await fetch(`${url}/rest/v1/users?phone=eq.${encodeURIComponent(phone)}`, {
      method: "PATCH",
      headers: buildSupabaseHeaders(adminKey, {
        "Content-Type": "application/json",
        Prefer: "return=representation"
      }),
      body: JSON.stringify(updates)
    });
    if (!upstream.ok) {
      const error = await parseUpstreamError(upstream, `Gagal memperbarui user (HTTP ${upstream.status}).`);
      return res.status(upstream.status).json({ error });
    }
    const updated = await upstream.json();
    if (!Array.isArray(updated) || !updated.length) {
      return res.status(404).json({ error: "User tidak ditemukan atau akses ditolak RLS." });
    }
    return res.json({ data: updated[0] });
  } catch (err) {
    return res.status(502).json({ error: err instanceof Error ? err.message : "Gagal memperbarui user di Supabase." });
  }
});

app.use(express.static(__dirname));

app.use((req, res, next) => {
  if (req.method !== "GET") return next();
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
