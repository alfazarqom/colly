import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

const SUPABASE_URL = "https://mvwflakurihhakdrlteg.supabase.co";
const WS_ADMIN_AUTH_URL = `${SUPABASE_URL}/functions/v1/ws-admin-auth`;
const CRUD_VIDEO_URL = `${SUPABASE_URL}/functions/v1/crud-video-testimoni`;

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
  return (
    parsed?.msg ||
    parsed?.message ||
    parsed?.error_description ||
    parsed?.error ||
    raw ||
    fallbackMessage
  );
}

function requireBearerToken(req, res, next) {
  const authHeader = String(req.headers.authorization || "");
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !match[1]) {
    return res.status(401).json({ error: "Autentikasi admin diperlukan." });
  }
  req.adminToken = match[1].trim();
  return next();
}

app.get("/api/get-video-testimoni", async (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
  try {
    const target = new URL(CRUD_VIDEO_URL);
    if (category) target.searchParams.set("category", category);

    const upstream = await fetch(target.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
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

const rawJsonParser = express.json({ limit: "64kb" });
function jsonParser(req, res, next) {
  rawJsonParser(req, res, (err) => {
    if (!err) return next();
    if (err.type === "entity.too.large" || err.status === 413) {
      return res.status(413).json({ error: "Ukuran request melebihi batas 64 KB." });
    }
    return res.status(400).json({ error: "Format JSON request tidak valid." });
  });
}

app.get("/api/admin/auth/status", (_req, res) => {
  return res.json({
    provider: "ws-admin-auth",
    mode: "ws-admin-auth",
    supabaseUrl: SUPABASE_URL,
  });
});

app.post("/api/admin/auth/login", jsonParser, async (req, res) => {
  const pin = String(req.body?.pin ?? req.body?.password ?? "").trim();

  if (!pin) {
    return res.status(400).json({ error: "PIN admin wajib diisi." });
  }

  try {
    let authRes = await fetch(`${WS_ADMIN_AUTH_URL}/login`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ pin }),
    });

    if (authRes.status === 404) {
      authRes = await fetch(WS_ADMIN_AUTH_URL, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "login", pin }),
      });
    }

    const payload = await authRes.json().catch(() => ({}));
    const token =
      payload?.token ||
      payload?.access_token ||
      payload?.session_token ||
      payload?.jwt ||
      payload?.data?.token ||
      payload?.data?.access_token ||
      "";

    if (!authRes.ok || !token) {
      const code = payload?.error || payload?.message;
      const friendly =
        code === "INVALID_CREDENTIALS"
          ? "PIN admin salah. Silakan periksa kembali PIN Anda."
          : code || `Login admin gagal (HTTP ${authRes.status}).`;
      return res.status(authRes.status || 401).json({ error: friendly });
    }

    return res.json({
      token,
      expiresIn: payload?.expires_in || payload?.expiresIn || 28800,
      user: payload?.user || { role: "admin" },
    });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal menghubungi ws-admin-auth.",
    });
  }
});

app.get("/api/admin/videos", requireBearerToken, async (req, res) => {
  try {
    const upstream = await fetch(CRUD_VIDEO_URL, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${req.adminToken}`,
      },
    });
    if (!upstream.ok) {
      const error = await parseUpstreamError(
        upstream,
        `Gagal memuat video_testimoni (HTTP ${upstream.status}).`,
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
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal memuat data video.",
    });
  }
});

app.post("/api/admin/videos", requireBearerToken, jsonParser, async (req, res) => {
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

  const serialized = JSON.stringify(record);
  if (Buffer.byteLength(serialized, "utf8") > 64 * 1024) {
    return res.status(413).json({ error: "Ukuran request melebihi batas 64 KB." });
  }

  try {
    const upstream = await fetch(CRUD_VIDEO_URL, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${req.adminToken}`,
      },
      body: serialized,
    });

    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const error = payload?.error || payload?.message || `Gagal menambah video (HTTP ${upstream.status}).`;
      return res.status(upstream.status).json({ error });
    }
    return res.status(201).json({ data: payload?.data ?? payload });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal menyimpan video ke Supabase.",
    });
  }
});

app.patch("/api/admin/videos/:id", requireBearerToken, jsonParser, async (req, res) => {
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

  const serialized = JSON.stringify(updates);
  if (Buffer.byteLength(serialized, "utf8") > 64 * 1024) {
    return res.status(413).json({ error: "Ukuran request melebihi batas 64 KB." });
  }

  try {
    const target = new URL(CRUD_VIDEO_URL);
    target.searchParams.set("id", id);

    const upstream = await fetch(target.toString(), {
      method: "PATCH",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${req.adminToken}`,
      },
      body: serialized,
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const error = payload?.error || payload?.message || `Gagal memperbarui video (HTTP ${upstream.status}).`;
      return res.status(upstream.status).json({ error });
    }
    return res.json({ data: payload?.data ?? payload });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal memperbarui video di Supabase.",
    });
  }
});

app.delete("/api/admin/videos/:id", requireBearerToken, async (req, res) => {
  const id = String(req.params.id || "").trim();
  if (!id) return res.status(400).json({ error: "ID video tidak valid." });

  try {
    const target = new URL(CRUD_VIDEO_URL);
    target.searchParams.set("id", id);

    const upstream = await fetch(target.toString(), {
      method: "DELETE",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${req.adminToken}`,
      },
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const error = payload?.error || payload?.message || `Gagal menghapus video (HTTP ${upstream.status}).`;
      return res.status(upstream.status).json({ error });
    }
    return res.json({ ok: true });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Gagal menghapus video di Supabase.",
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
