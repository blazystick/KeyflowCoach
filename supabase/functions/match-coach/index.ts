import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...cors, "Content-Type": "application/json" } });
  try {
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) throw new Error("OPENAI_API_KEY is not configured");

    const auth = req.headers.get("Authorization") || "";
    const projectUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!auth.startsWith("Bearer ") || !projectUrl || !anonKey) throw new Error("Authentication is required");
    const userCheck = await fetch(projectUrl + "/auth/v1/user", { headers: { "Authorization": auth, "apikey": anonKey } });
    if (!userCheck.ok) return new Response(JSON.stringify({ error: "Please sign in to use the AI coach" }), { status: 401, headers: { ...cors, "Content-Type": "application/json" } });
    const { messages = [], context = {}, language = "en" } = await req.json();
    if (!Array.isArray(messages) || messages.length > 20) throw new Error("Invalid conversation");
    const system = `You are KEYFLOW COACH, a supportive, precise VALORANT esports coach. Speak in ${language === "tr" ? "Turkish" : "English"}. Be friendly, direct, specific and beginner-friendly. Never shame the player. Use the provided match context, but distinguish detected signals from confirmed facts. A large scene/HUD change is only a possible POV/spectator/death transition, not proof. When uncertain, ask one short clarifying question (agent, alive/dead, spectating, round, side, weapon). Do not invent kills, deaths, agent identity, key presses, crosshair positions or recoil. Standard video cannot prove keyboard input or exact recoil. Give one or two actionable improvements and a short drill. Keep answers conversational and ask follow-up questions naturally. Match context JSON: ${JSON.stringify(context).slice(0, 12000)}`;
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gpt-4o-mini", temperature: 0.55, max_tokens: 650, messages: [{ role: "system", content: system }, ...messages.filter((m: any) => ["user", "assistant"].includes(m.role)).map((m: any) => ({ role: m.role, content: String(m.content).slice(0, 1800) }))] }),
    });
    const payload = await response.json();
    if (!response.ok) return new Response(JSON.stringify({ error: payload?.error?.message || "AI request failed" }), { status: 502, headers: { ...cors, "Content-Type": "application/json" } });
    return new Response(JSON.stringify({ reply: payload.choices?.[0]?.message?.content || "" }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unexpected error" }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});
