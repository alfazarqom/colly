import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

const SUPABASE_URL = "https://mvwflakurihhakdrlteg.supabase.co";
const SUPABASE_PUBLISHED_KEY = "sb_publishable_nGBEVnx4ZFHEe-ne3SzeOw_y3Lpt4nd";
const VIDEO_BUCKET = "video-testimoni";

function buildSupabaseUserHeaders(userToken, extra = {}) {
  return {
    Accept: "application/json",
    apikey: SUPABASE_PUBLISHED_KEY,
    Authorization: `Bearer ${userToken}`,
    ...extra,
  };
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
  const detail =
    parsed?.msg ||
    parsed?.message ||
    parsed?.error_description ||
    parsed?.error ||
    raw ||
    fallbackMessage;
  if (
    upstream.status === 401 ||
    upstream.status === 403 ||
    /row-level security|permission denied/i.test(String(detail))
  ) {
    return `${detail} (Pastikan akun memiliki role admin dan policy RLS / Edge Function admin-panel sudah diterapkan di Supabase).`;
  }
  return detail;
}

async function requireSupabaseAdmin(req, res, next) {
  const authHeader = String(req.headers.authorization || "");
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !match[1]) {
    return res.status(401).json({ error: "Autentikasi admin Supabase diperlukan." });
  }

  const userToken = match[1].trim();
  try {
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: "GET",
      headers: buildSupabaseUserHeaders(userToken),
    });
    if (!userRes.ok) {
      return res.status(401).json({ error: "Sesi admin tidak valid atau sudah berakhir." });
    }
    const user = await userRes.json();
    if (user?.app_metadata?.role !== "admin") {
      return res.status(403).json({
        error: "Akun ini tidak memiliki izin admin (app_metadata.role harus 'admin').",
      });
    }
    req.adminToken = userToken;
    req.adminUser = user;
    return next();
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal memverifikasi sesi Supabase Auth.",
    });
  }
}

async function callAdminEdgeFunction(userToken, searchParams, init = {}) {
  const target = new URL(`${SUPABASE_URL}/functions/v1/admin-panel`);
  for (const [key, value] of Object.entries(searchParams)) {
    if (value !== undefined && value !== null && value !== "") {
      target.searchParams.set(key, String(value));
    }
  }
  const headers = buildSupabaseUserHeaders(userToken, init.headers || {});
  return fetch(target.toString(), {
    method: init.method || "GET",
    headers,
    body: init.body,
  });
}

app.get("/api/get-video-testimoni", async (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
  try {
    const target = new URL(`${SUPABASE_URL}/functions/v1/get-video-testimoni`);
    if (category) target.searchParams.set("category", category);

    const upstream = await fetch(target.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
        apikey: SUPABASE_PUBLISHED_KEY,
      },
    });
    if (!upstream.ok) {
      const error = await parseUpstreamError(
        upstream,
        `Edge function gagal (HTTP ${upstream.status}).`,
      );
      return res.status(upstream.status).json({ error });
    }

    const payload = await upstream.json();
    const rows = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];
    return res.json({ data: rows });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memuat video testimoni.";
    return res.status(502).json({ error: message });
  }
});

const jsonParser = express.json({ limit: "2mb" });

app.get("/api/admin/auth/status", (_req, res) => {
  return res.json({
    provider: "supabase",
    mode: "supabase-login",
    supabaseUrl: SUPABASE_URL,
  });
});

app.post("/api/admin/auth/login", jsonParser, async (req, res) => {
  const email = String(req.body?.email || "").trim();
  const password = String(req.body?.password || "");

  if (!email || !password) {
    return res.status(400).json({ error: "Email dan password admin wajib diisi." });
  }

  try {
    const authRes = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHED_KEY,
      },
      body: JSON.stringify({ email, password }),
    });

    const payload = await authRes.json().catch(() => ({}));
    if (!authRes.ok || !payload?.access_token) {
      const detail =
        payload?.error_description || payload?.msg || payload?.error || "Email atau password salah.";
      return res.status(authRes.status === 400 ? 401 : authRes.status || 401).json({
        error: detail,
      });
    }

    if (payload?.user?.app_metadata?.role !== "admin") {
      return res.status(403).json({
        error: "Akun ini bukan admin. Set app_metadata.role = 'admin' di Supabase terlebih dahulu.",
      });
    }

    return res.json({
      token: payload.access_token,
      email: payload.user?.email || email,
    });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal menghubungi Supabase Auth.",
    });
  }
});

app.get("/api/admin/videos", requireSupabaseAdmin, async (req, res) => {
  try {
    const edgeRes = await callAdminEdgeFunction(req.adminToken, { resource: "videos" });
    if (edgeRes.status !== 404) {
      const data = await edgeRes.json().catch(() => ({}));
      if (!edgeRes.ok) {
        return res.status(edgeRes.status).json({ error: data.error || "Gagal memuat video." });
      }
      return res.json({ data: Array.isArray(data.data) ? data.data : [] });
    }

    const upstream = await fetch(
      `${SUPABASE_URL}/rest/v1/video_testimoni?select=*&order=created_at.desc`,
      {
        method: "GET",
        headers: buildSupabaseUserHeaders(req.adminToken),
      },
    );
    if (!upstream.ok) {
      const error = await parseUpstreamError(
        upstream,
        `Gagal memuat video_testimoni (HTTP ${upstream.status}).`,
      );
      return res.status(upstream.status).json({ error });
    }
    const rows = await upstream.json();
    return res.json({ data: Array.isArray(rows) ? rows : [] });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal memuat data video.",
    });
  }
});

app.post("/api/admin/videos", requireSupabaseAdmin, jsonParser, async (req, res) => {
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
  if (!isSafeHttpUrl(videoUrl)) {
    return res.status(400).json({ error: "URL video harus berupa tautan HTTP/HTTPS yang valid." });
  }
  if (thumbnailUrl && !isSafeHttpUrl(thumbnailUrl)) {
    return res.status(400).json({
      error: "URL thumbnail harus berupa tautan HTTP/HTTPS yang valid.",
    });
  }

  const record = {
    winner_name: winnerName,
    location,
    category,
    video_url: videoUrl,
    thumbnail_url: thumbnailUrl,
    duration,
    caption,
  };
  if (customId) record.id = customId;

  try {
    const edgeRes = await callAdminEdgeFunction(
      req.adminToken,
      { resource: "videos" },
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      },
    );
    if (edgeRes.status !== 404) {
      const data = await edgeRes.json().catch(() => ({}));
      if (!edgeRes.ok) {
        return res.status(edgeRes.status).json({ error: data.error || "Gagal menyimpan video." });
      }
      return res.status(201).json({ data: data.data });
    }

    const upstream = await fetch(`${SUPABASE_URL}/rest/v1/video_testimoni`, {
      method: "POST",
      headers: buildSupabaseUserHeaders(req.adminToken, {
        "Content-Type": "application/json",
        Prefer: "return=representation",
      }),
      body: JSON.stringify(record),
    });
    if (!upstream.ok) {
      const error = await parseUpstreamError(
        upstream,
        `Gagal menambah video (HTTP ${upstream.status}).`,
      );
      return res.status(upstream.status).json({ error });
    }
    const created = await upstream.json();
    return res.status(201).json({ data: Array.isArray(created) ? created[0] : created });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal menyimpan video ke Supabase.",
    });
  }
});

app.patch("/api/admin/videos/:id", requireSupabaseAdmin, jsonParser, async (req, res) => {
  const id = String(req.params.id || "").trim();
  if (!id) return res.status(400).json({ error: "ID video tidak valid." });

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const updates = {};
  if (body.winner_name !== undefined) updates.winner_name = String(body.winner_name || "").trim();
  if (body.location !== undefined) updates.location = String(body.location || "").trim();
  if (body.category !== undefined) {
    updates.category = String(body.category || "REAKSI").trim().toUpperCase();
  }
  if (body.video_url !== undefined) {
    const videoUrl = String(body.video_url || "").trim();
    if (!isSafeHttpUrl(videoUrl)) {
      return res.status(400).json({ error: "URL video harus berupa tautan HTTP/HTTPS yang valid." });
    }
    updates.video_url = videoUrl;
  }
  if (body.thumbnail_url !== undefined) {
    const thumbnailUrl = String(body.thumbnail_url || "").trim();
    if (thumbnailUrl && !isSafeHttpUrl(thumbnailUrl)) {
      return res.status(400).json({
        error: "URL thumbnail harus berupa tautan HTTP/HTTPS yang valid.",
      });
    }
    updates.thumbnail_url = thumbnailUrl;
  }
  if (body.duration !== undefined) updates.duration = String(body.duration || "").trim();
  if (body.caption !== undefined) updates.caption = String(body.caption || "").trim();

  if (updates.winner_name !== undefined && !updates.winner_name) {
    return res.status(400).json({ error: "Nama pemenang tidak boleh kosong." });
  }

  try {
    const edgeRes = await callAdminEdgeFunction(
      req.adminToken,
      { resource: "videos", id },
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      },
    );
    if (edgeRes.status !== 404) {
      const data = await edgeRes.json().catch(() => ({}));
      if (!edgeRes.ok) {
        return res.status(edgeRes.status).json({ error: data.error || "Gagal memperbarui video." });
      }
      return res.json({ data: data.data });
    }

    const upstream = await fetch(
      `${SUPABASE_URL}/rest/v1/video_testimoni?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: buildSupabaseUserHeaders(req.adminToken, {
          "Content-Type": "application/json",
          Prefer: "return=representation",
        }),
        body: JSON.stringify(updates),
      },
    );
    if (!upstream.ok) {
      const error = await parseUpstreamError(
        upstream,
        `Gagal memperbarui video (HTTP ${upstream.status}).`,
      );
      return res.status(upstream.status).json({ error });
    }
    const updated = await upstream.json();
    if (!Array.isArray(updated) || !updated.length) {
      return res.status(404).json({ error: "Data video tidak ditemukan atau akses ditolak RLS." });
    }
    return res.json({ data: updated[0] });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal memperbarui video di Supabase.",
    });
  }
});

app.delete("/api/admin/videos/:id", requireSupabaseAdmin, async (req, res) => {
  const id = String(req.params.id || "").trim();
  if (!id) return res.status(400).json({ error: "ID video tidak valid." });

  try {
    const edgeRes = await callAdminEdgeFunction(
      req.adminToken,
      { resource: "videos", id },
      { method: "DELETE" },
    );
    if (edgeRes.status !== 404) {
      const data = await edgeRes.json().catch(() => ({}));
      if (!edgeRes.ok) {
        return res.status(edgeRes.status).json({ error: data.error || "Gagal menghapus video." });
      }
      return res.json({ ok: true });
    }

    const upstream = await fetch(
      `${SUPABASE_URL}/rest/v1/video_testimoni?id=eq.${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: buildSupabaseUserHeaders(req.adminToken, { Prefer: "return=representation" }),
      },
    );
    if (!upstream.ok) {
      const error = await parseUpstreamError(
        upstream,
        `Gagal menghapus video (HTTP ${upstream.status}).`,
      );
      return res.status(upstream.status).json({ error });
    }
    const deleted = await upstream.json().catch(() => []);
    return res.json({ ok: true, deleted: Array.isArray(deleted) ? deleted.length : 0 });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal menghapus video di Supabase.",
    });
  }
});

app.post(
  "/api/admin/upload-video",
  requireSupabaseAdmin,
  express.raw({ type: "*/*", limit: "50mb" }),
  async (req, res) => {
    const rawName = typeof req.query.filename === "string" ? req.query.filename : "media.mp4";
    const folder = req.query.folder === "thumbnails" ? "thumbnails" : "videos";
    const contentType = String(req.headers["content-type"] || "")
      .split(";")[0]
      .trim()
      .toLowerCase();

    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      return res.status(400).json({ error: "File tidak boleh kosong." });
    }
    if (!contentType.startsWith("video/") && !contentType.startsWith("image/")) {
      return res.status(400).json({ error: "Tipe file harus berupa video/* atau image/*." });
    }

    try {
      // 1. Coba via Edge Function admin-panel (signed-upload) yang memakai SUPABASE_SERVICE_ROLE_KEY di Supabase
      const signedRes = await callAdminEdgeFunction(
        req.adminToken,
        { resource: "signed-upload" },
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ folder, filename: rawName, contentType }),
        },
      );

      if (signedRes.status !== 404) {
        const signedPayload = await signedRes.json().catch(() => ({}));
        if (!signedRes.ok || !signedPayload?.signedUrl) {
          return res.status(signedRes.status).json({
            error: signedPayload.error || "Gagal menyiapkan signed upload URL di Supabase.",
          });
        }
        const putRes = await fetch(signedPayload.signedUrl, {
          method: "PUT",
          headers: {
            "Content-Type": contentType,
            "x-upsert": "true",
          },
          body: req.body,
        });
        if (!putRes.ok) {
          const error = await parseUpstreamError(
            putRes,
            `Gagal mengunggah ke Storage (HTTP ${putRes.status}).`,
          );
          return res.status(putRes.status).json({ error });
        }
        return res.status(201).json({
          url: signedPayload.publicUrl,
          path: signedPayload.path,
          bucket: VIDEO_BUCKET,
        });
      }

      // 2. Fallback: langsung ke Supabase Storage memakai JWT admin + policy RLS storage.objects
      const safeBase =
        path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, "_") ||
        (folder === "thumbnails" ? "thumb.jpg" : "video.mp4");
      const objectPath = `${folder}/${Date.now()}-${safeBase}`;
      const encodedPath = objectPath.split("/").map(encodeURIComponent).join("/");

      const upstream = await fetch(
        `${SUPABASE_URL}/storage/v1/object/${VIDEO_BUCKET}/${encodedPath}`,
        {
          method: "POST",
          headers: buildSupabaseUserHeaders(req.adminToken, {
            "Content-Type": contentType,
            "x-upsert": "true",
          }),
          body: req.body,
        },
      );

      if (!upstream.ok) {
        const error = await parseUpstreamError(
          upstream,
          `Gagal mengunggah file ke Supabase Storage (HTTP ${upstream.status}).`,
        );
        return res.status(upstream.status).json({ error });
      }

      const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${VIDEO_BUCKET}/${encodedPath}`;
      return res.status(201).json({ url: publicUrl, path: objectPath, bucket: VIDEO_BUCKET });
    } catch (err) {
      return res.status(502).json({
        error:
          err instanceof Error ? err.message : "Gagal mengunggah file ke Supabase Storage.",
      });
    }
  },
);

app.get("/api/admin/users", requireSupabaseAdmin, async (req, res) => {
  try {
    const edgeRes = await callAdminEdgeFunction(req.adminToken, { resource: "users" });
    if (edgeRes.status !== 404) {
      const data = await edgeRes.json().catch(() => ({}));
      if (!edgeRes.ok) {
        return res.status(edgeRes.status).json({ error: data.error || "Gagal memuat users." });
      }
      return res.json({ data: Array.isArray(data.data) ? data.data : [] });
    }

    const upstream = await fetch(`${SUPABASE_URL}/rest/v1/users?select=*&order=created_at.desc`, {
      method: "GET",
      headers: buildSupabaseUserHeaders(req.adminToken),
    });
    if (!upstream.ok) {
      const error = await parseUpstreamError(
        upstream,
        `Gagal memuat tabel users (HTTP ${upstream.status}).`,
      );
      return res.status(upstream.status).json({ error });
    }
    const rows = await upstream.json();
    return res.json({ data: Array.isArray(rows) ? rows : [] });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal memuat data users.",
    });
  }
});

app.patch("/api/admin/users/:phone", requireSupabaseAdmin, jsonParser, async (req, res) => {
  const phone = String(req.params.phone || "").trim();
  if (!phone) return res.status(400).json({ error: "Nomor telepon user tidak valid." });

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const updates = {};

  if (body.balance !== undefined) {
    const balance = Number(body.balance);
    if (!Number.isFinite(balance) || balance < 0) {
      return res.status(400).json({ error: "Saldo harus berupa angka >= 0." });
    }
    updates.balance = Math.trunc(balance);
  }
  if (body.points !== undefined) {
    const points = Number(body.points);
    if (!Number.isFinite(points) || points < 0) {
      return res.status(400).json({ error: "Poin harus berupa angka >= 0." });
    }
    updates.points = Math.trunc(points);
  }
  if (body.profile && typeof body.profile === "object") updates.profile = body.profile;
  if (body.bank_account && typeof body.bank_account === "object") {
    updates.bank_account = body.bank_account;
  }
  if (body.gamification && typeof body.gamification === "object") {
    updates.gamification = body.gamification;
  }
  if (body.admin_confirmation && typeof body.admin_confirmation === "object") {
    updates.admin_confirmation = body.admin_confirmation;
  }
  if (body.withdrawal_control && typeof body.withdrawal_control === "object") {
    updates.withdrawal_control = body.withdrawal_control;
  }

  try {
    const edgeRes = await callAdminEdgeFunction(
      req.adminToken,
      { resource: "users", phone },
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      },
    );
    if (edgeRes.status !== 404) {
      const data = await edgeRes.json().catch(() => ({}));
      if (!edgeRes.ok) {
        return res.status(edgeRes.status).json({ error: data.error || "Gagal memperbarui user." });
      }
      return res.json({ data: data.data });
    }

    const upstream = await fetch(
      `${SUPABASE_URL}/rest/v1/users?phone=eq.${encodeURIComponent(phone)}`,
      {
        method: "PATCH",
        headers: buildSupabaseUserHeaders(req.adminToken, {
          "Content-Type": "application/json",
          Prefer: "return=representation",
        }),
        body: JSON.stringify(updates),
      },
    );
    if (!upstream.ok) {
      const error = await parseUpstreamError(
        upstream,
        `Gagal memperbarui user (HTTP ${upstream.status}).`,
      );
      return res.status(upstream.status).json({ error });
    }
    const updated = await upstream.json();
    if (!Array.isArray(updated) || !updated.length) {
      return res.status(404).json({ error: "User tidak ditemukan atau akses ditolak RLS." });
    }
    return res.json({ data: updated[0] });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal memperbarui user di Supabase.",
    });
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
