import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SERVICE_ROLE_KEY");
    if (!serviceKey) return json({ error: "Server admin key is not configured." }, 500);

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Missing authorization." }, 401);

    const callerClient = createClient(url, anonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await callerClient.auth.getUser();
    if (authError || !authData.user) return json({ error: "Invalid session." }, 401);

    const adminClient = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: callerProfile, error: profileError } = await adminClient
      .from("profiles").select("role").eq("id", authData.user.id).single();
    if (profileError || callerProfile?.role !== "admin") {
      return json({ error: "Admin permission required." }, 403);
    }

    const body = await req.json().catch(() => ({}));
    const action = body.action || "list";

    if (action === "list") {
      const users: any[] = [];
      for (let page = 1; page <= 10; page++) {
        const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) throw error;
        users.push(...data.users);
        if (data.users.length < 1000) break;
      }
      const { data: profiles, error: profilesError } = await adminClient
        .from("profiles").select("id, username, role, created_at");
      if (profilesError) throw profilesError;
      const { data: progressRows, error: progressError } = await adminClient
        .from("user_data").select("user_id, data");
      if (progressError) throw progressError;
      const progressMap = new Map((progressRows || []).map((row: any) => [row.user_id, row.data || {}]));
      const profileMap = new Map((profiles || []).map((p: any) => [p.id, p]));
      return json({
        users: users.map((u) => {
          const p: any = profileMap.get(u.id) || {};
          const progress: any = progressMap.get(u.id) || {};
          const xp = Math.max(0, Math.floor(Number(progress.xp) || 0));
          return {
            id: u.id,
            username: p.username || u.user_metadata?.username || "Unknown",
            role: p.role || "user",
            xp,
            level: Math.floor(xp / 250) + 1,
            created_at: u.created_at,
            banned_until: u.banned_until,
          };
        }),
      });
    }

    const userId = String(body.userId || "");
    if (!userId) return json({ error: "Missing user ID." }, 400);
    if (userId === authData.user.id && !["unban", "set-xp", "set-level"].includes(action)) {
      return json({ error: "You cannot apply this action to your own account." }, 400);
    }

    if (action === "ban") {
      const duration = body.duration === "permanent" ? "876000h" :
        body.duration === "7d" ? "168h" : "24h";
      const { error } = await adminClient.auth.admin.updateUserById(userId, { ban_duration: duration });
      if (error) throw error;
      return json({ success: true });
    }
    if (action === "unban") {
      const { error } = await adminClient.auth.admin.updateUserById(userId, { ban_duration: "none" });
      if (error) throw error;
      return json({ success: true });
    }
    if (action === "set-xp" || action === "set-level") {
      const raw = Number(action === "set-xp" ? body.xp : body.level);
      if (!Number.isFinite(raw) || !Number.isInteger(raw) || raw < (action === "set-xp" ? 0 : 1) || raw > (action === "set-xp" ? 10000000 : 40001)) {
        return json({ error: action === "set-xp" ? "XP must be an integer from 0 to 10,000,000." : "Level must be an integer from 1 to 40,001." }, 400);
      }
      const { data: existing, error: readError } = await adminClient
        .from("user_data").select("data").eq("user_id", userId).maybeSingle();
      if (readError) throw readError;
      const nextData = { ...(existing?.data || {}), xp: action === "set-xp" ? raw : (raw - 1) * 250 };
      const { error: writeError } = await adminClient.from("user_data")
        .upsert({ user_id: userId, data: nextData, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (writeError) throw writeError;
      return json({ success: true, xp: nextData.xp, level: Math.floor(nextData.xp / 250) + 1 });
    }
    if (action === "delete") {
      const { error } = await adminClient.auth.admin.deleteUser(userId);
      if (error) throw error;
      return json({ success: true });
    }
    return json({ error: "Unsupported action." }, 400);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected server error." }, 500);
  }
});