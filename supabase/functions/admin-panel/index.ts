import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const VIDEO_BUCKET = "video-testimoni";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function isSafeHttpUrl(value: unknown): boolean {
  try {
    const parsed = new URL(String(value ?? "").trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function sanitizeFilename(rawName: string, folder: string): string {
  const base = rawName.split(/[\\/]/).pop() ?? "";
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_");
  if (cleaned) return cleaned;
  return folder === "thumbnails" ? "thumb.jpg" : "video.mp4";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")?.trim();
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(
      { error: "SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum tersedia di Edge Function." },
      500,
    );
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) {
    return jsonResponse({ error: "Autentikasi admin diperlukan." }, 401);
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(tokenMatch[1]);
  if (userError || !userData?.user) {
    return jsonResponse({ error: "Sesi admin tidak valid atau sudah berakhir." }, 401);
  }

  const role = userData.user.app_metadata?.role;
  if (role !== "admin") {
    return jsonResponse(
      { error: "Akun ini tidak memiliki izin admin (app_metadata.role harus 'admin')." },
      403,
    );
  }

  const url = new URL(req.url);
  const resource = (url.searchParams.get("resource") ?? "").trim().toLowerCase();

  try {
    // 1. CRUD video_testimoni
    if (resource === "videos") {
      if (req.method === "GET") {
        const { data, error } = await supabaseAdmin
          .from("video_testimoni")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) return jsonResponse({ error: error.message }, 500);
        return jsonResponse({ data: data ?? [] });
      }

      if (req.method === "POST") {
        const body = await req.json().catch(() => ({}));
        const winnerName = String(body.winner_name ?? "").trim();
        const location = String(body.location ?? "").trim();
        const category = String(body.category ?? "REAKSI").trim().toUpperCase() || "REAKSI";
        const videoUrl = String(body.video_url ?? "").trim();
        const thumbnailUrl = String(body.thumbnail_url ?? "").trim();
        const duration = String(body.duration ?? "").trim();
        const caption = String(body.caption ?? "").trim();
        const customId = String(body.id ?? "").trim();

        if (!winnerName) return jsonResponse({ error: "Nama pemenang wajib diisi." }, 400);
        if (!isSafeHttpUrl(videoUrl)) {
          return jsonResponse({ error: "URL video harus berupa tautan HTTP/HTTPS yang valid." }, 400);
        }
        if (thumbnailUrl && !isSafeHttpUrl(thumbnailUrl)) {
          return jsonResponse({ error: "URL thumbnail harus berupa tautan HTTP/HTTPS yang valid." }, 400);
        }

        const record: Record<string, unknown> = {
          winner_name: winnerName,
          location,
          category,
          video_url: videoUrl,
          thumbnail_url: thumbnailUrl,
          duration,
          caption,
        };
        if (customId) record.id = customId;

        const { data, error } = await supabaseAdmin
          .from("video_testimoni")
          .insert(record)
          .select()
          .single();
        if (error) return jsonResponse({ error: error.message }, 400);
        return jsonResponse({ data }, 201);
      }

      if (req.method === "PATCH") {
        const id = (url.searchParams.get("id") ?? "").trim();
        if (!id) return jsonResponse({ error: "ID video tidak valid." }, 400);

        const body = await req.json().catch(() => ({}));
        const updates: Record<string, unknown> = {};
        if (body.winner_name !== undefined) {
          const winnerName = String(body.winner_name ?? "").trim();
          if (!winnerName) return jsonResponse({ error: "Nama pemenang tidak boleh kosong." }, 400);
          updates.winner_name = winnerName;
        }
        if (body.location !== undefined) updates.location = String(body.location ?? "").trim();
        if (body.category !== undefined) updates.category = String(body.category ?? "REAKSI").trim().toUpperCase();
        if (body.video_url !== undefined) {
          const videoUrl = String(body.video_url ?? "").trim();
          if (!isSafeHttpUrl(videoUrl)) {
            return jsonResponse({ error: "URL video harus berupa tautan HTTP/HTTPS yang valid." }, 400);
          }
          updates.video_url = videoUrl;
        }
        if (body.thumbnail_url !== undefined) {
          const thumbnailUrl = String(body.thumbnail_url ?? "").trim();
          if (thumbnailUrl && !isSafeHttpUrl(thumbnailUrl)) {
            return jsonResponse({ error: "URL thumbnail harus berupa tautan HTTP/HTTPS yang valid." }, 400);
          }
          updates.thumbnail_url = thumbnailUrl;
        }
        if (body.duration !== undefined) updates.duration = String(body.duration ?? "").trim();
        if (body.caption !== undefined) updates.caption = String(body.caption ?? "").trim();

        const { data, error } = await supabaseAdmin
          .from("video_testimoni")
          .update(updates)
          .eq("id", id)
          .select()
          .single();
        if (error) return jsonResponse({ error: error.message }, 400);
        return jsonResponse({ data });
      }

      if (req.method === "DELETE") {
        const id = (url.searchParams.get("id") ?? "").trim();
        if (!id) return jsonResponse({ error: "ID video tidak valid." }, 400);

        const { error } = await supabaseAdmin
          .from("video_testimoni")
          .delete()
          .eq("id", id);
        if (error) return jsonResponse({ error: error.message }, 400);
        return jsonResponse({ ok: true });
      }

      return jsonResponse({ error: "Method tidak didukung untuk resource videos." }, 405);
    }

    // 2. Signed Upload URL untuk file besar (video/thumbnail hingga 50MB)
    if (resource === "signed-upload" && req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const folder = body.folder === "thumbnails" ? "thumbnails" : "videos";
      const contentType = String(body.contentType ?? "").split(";")[0].trim().toLowerCase();
      if (!contentType.startsWith("video/") && !contentType.startsWith("image/")) {
        return jsonResponse({ error: "Tipe file harus berupa video/* atau image/*." }, 400);
      }

      const safeBase = sanitizeFilename(String(body.filename ?? ""), folder);
      const objectPath = `${folder}/${Date.now()}-${safeBase}`;

      let signed = await supabaseAdmin.storage.from(VIDEO_BUCKET).createSignedUploadUrl(objectPath);
      if (signed.error && /not found|bucket/i.test(signed.error.message)) {
        await supabaseAdmin.storage.createBucket(VIDEO_BUCKET, {
          public: true,
          fileSizeLimit: 52428800,
        });
        signed = await supabaseAdmin.storage.from(VIDEO_BUCKET).createSignedUploadUrl(objectPath);
      }

      if (signed.error || !signed.data) {
        return jsonResponse({ error: signed.error?.message ?? "Gagal membuat URL unggah." }, 400);
      }

      const { data: pubData } = supabaseAdmin.storage.from(VIDEO_BUCKET).getPublicUrl(objectPath);
      return jsonResponse(
        {
          signedUrl: signed.data.signedUrl,
          token: signed.data.token,
          path: objectPath,
          publicUrl: pubData.publicUrl,
          bucket: VIDEO_BUCKET,
        },
        201,
      );
    }

    // 3. Direct upload fallback via Edge Function
    if (resource === "upload" && req.method === "POST") {
      const folder = url.searchParams.get("folder") === "thumbnails" ? "thumbnails" : "videos";
      const rawName = url.searchParams.get("filename") ?? "media.mp4";
      const contentType = (req.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
      if (!contentType.startsWith("video/") && !contentType.startsWith("image/")) {
        return jsonResponse({ error: "Tipe file harus berupa video/* atau image/*." }, 400);
      }

      const buffer = new Uint8Array(await req.arrayBuffer());
      if (buffer.byteLength === 0) return jsonResponse({ error: "File tidak boleh kosong." }, 400);
      if (buffer.byteLength > 50 * 1024 * 1024) {
        return jsonResponse({ error: "Ukuran file melebihi batas 50MB." }, 400);
      }

      const safeBase = sanitizeFilename(rawName, folder);
      const objectPath = `${folder}/${Date.now()}-${safeBase}`;

      let uploadRes = await supabaseAdmin.storage
        .from(VIDEO_BUCKET)
        .upload(objectPath, buffer, { contentType, upsert: true });

      if (uploadRes.error && /not found|bucket/i.test(uploadRes.error.message)) {
        await supabaseAdmin.storage.createBucket(VIDEO_BUCKET, {
          public: true,
          fileSizeLimit: 52428800,
        });
        uploadRes = await supabaseAdmin.storage
          .from(VIDEO_BUCKET)
          .upload(objectPath, buffer, { contentType, upsert: true });
      }

      if (uploadRes.error) {
        return jsonResponse({ error: uploadRes.error.message }, 400);
      }

      const { data: pubData } = supabaseAdmin.storage.from(VIDEO_BUCKET).getPublicUrl(objectPath);
      return jsonResponse({ url: pubData.publicUrl, path: objectPath, bucket: VIDEO_BUCKET }, 201);
    }

    // 4. Read & Update tabel users
    if (resource === "users") {
      if (req.method === "GET") {
        const { data, error } = await supabaseAdmin
          .from("users")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) return jsonResponse({ error: error.message }, 500);
        return jsonResponse({ data: data ?? [] });
      }

      if (req.method === "PATCH") {
        const phone = (url.searchParams.get("phone") ?? "").trim();
        if (!phone) return jsonResponse({ error: "Nomor telepon user tidak valid." }, 400);

        const body = await req.json().catch(() => ({}));
        const updates: Record<string, unknown> = {};

        if (body.balance !== undefined) {
          const balance = Number(body.balance);
          if (!Number.isFinite(balance) || balance < 0) {
            return jsonResponse({ error: "Saldo harus berupa angka >= 0." }, 400);
          }
          updates.balance = Math.trunc(balance);
        }
        if (body.points !== undefined) {
          const points = Number(body.points);
          if (!Number.isFinite(points) || points < 0) {
            return jsonResponse({ error: "Poin harus berupa angka >= 0." }, 400);
          }
          updates.points = Math.trunc(points);
        }
        if (body.profile && typeof body.profile === "object") updates.profile = body.profile;
        if (body.bank_account && typeof body.bank_account === "object") updates.bank_account = body.bank_account;
        if (body.gamification && typeof body.gamification === "object") updates.gamification = body.gamification;
        if (body.admin_confirmation && typeof body.admin_confirmation === "object") {
          updates.admin_confirmation = body.admin_confirmation;
        }
        if (body.withdrawal_control && typeof body.withdrawal_control === "object") {
          updates.withdrawal_control = body.withdrawal_control;
        }

        const { data, error } = await supabaseAdmin
          .from("users")
          .update(updates)
          .eq("phone", phone)
          .select()
          .single();
        if (error) return jsonResponse({ error: error.message }, 400);
        return jsonResponse({ data });
      }

      return jsonResponse({ error: "Method tidak didukung untuk resource users." }, 405);
    }

    return jsonResponse({ error: "Parameter resource tidak valid." }, 400);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan internal pada admin-panel.";
    return jsonResponse({ error: message }, 500);
  }
});
