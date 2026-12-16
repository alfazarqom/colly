import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

const FALLBACK_VIDEOS_URL = "https://opensheet.elk.sh/1k52TaJtThmP4y1bqyuvZDf1I-IjbWWbGPkLIb6C9qjs/Videos";

app.get("/api/get-video-testimoni", async (req, res) => {
  const supabaseUrl = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY || "").trim();
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";

  try {
    if (supabaseUrl) {
      const target = new URL(`${supabaseUrl}/functions/v1/get-video-testimoni`);
      if (category) target.searchParams.set("category", category);

      const headers = { Accept: "application/json" };
      if (supabaseAnonKey) headers.apikey = supabaseAnonKey;

      const upstream = await fetch(target.toString(), { method: "GET", headers });
      if (!upstream.ok) {
        const text = await upstream.text().catch(() => "");
        return res.status(upstream.status).json({
          error: text || `Edge function gagal (HTTP ${upstream.status}).`
        });
      }

      const payload = await upstream.json();
      const rows = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : []);
      return res.json({ data: rows });
    }

    const fallback = await fetch(FALLBACK_VIDEOS_URL, {
      method: "GET",
      headers: { Accept: "application/json" }
    });
    if (!fallback.ok) {
      return res.status(fallback.status).json({ error: `Gagal memuat data video (HTTP ${fallback.status}).` });
    }
    const rows = await fallback.json();
    return res.json({ data: Array.isArray(rows) ? rows : [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memuat video testimoni.";
    return res.status(502).json({ error: message });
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
