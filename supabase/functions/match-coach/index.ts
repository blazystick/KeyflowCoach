import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MODEL = "gemini-3.5-flash-lite";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");

    const auth = req.headers.get("Authorization") || "";
    const projectUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!auth.startsWith("Bearer ") || !projectUrl || !anonKey) {
      throw new Error("Authentication is required");
    }

    const userCheck = await fetch(projectUrl + "/auth/v1/user", {
      headers: { Authorization: auth, apikey: anonKey },
    });
    if (!userCheck.ok) {
      return new Response(JSON.stringify({ error: "Please sign in to use the AI coach" }), {
        status: 401,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const { messages = [], context = {}, language = "en" } = await req.json();
    if (!Array.isArray(messages) || messages.length > 20) {
      throw new Error("Invalid conversation");
    }

    const system = `You are KEYFLOW COACH, a supportive, precise VALORANT esports coach. Speak in ${language === "tr" ? "Turkish" : "English"}. Be friendly, direct, specific and beginner-friendly. Never shame the player. Use the provided match context, but distinguish detected signals from confirmed facts. A large scene/HUD change is only a possible POV/spectator/death transition, not proof. When uncertain, ask one short clarifying question (agent, alive/dead, spectating, round, side, weapon). Do not invent kills, deaths, agent identity, key presses, crosshair positions or recoil. Standard video cannot prove keyboard input or exact recoil. Give one or two actionable improvements and a short drill. Keep answers conversational and ask follow-up questions naturally. Match context JSON: ${JSON.stringify(context).slice(0, 12000)}`;

    const contents = messages
      .filter((m: any) => ["user", "assistant"].includes(m.role))
      .map((m: any) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.content ?? "").slice(0, 1800) }],
      }));

    if (!contents.length || contents[contents.length - 1].role !== "user") {
      throw new Error("A user message is required");
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents,
          generationConfig: {
            temperature: 0.55,
            maxOutputTokens: 650,
          },
        }),
      },
    );

    const payload = await response.json();
    if (!response.ok) {
      const message = payload?.error?.message || "Gemini request failed";
      const status = response.status === 429 ? 429 : 502;
      return new Response(JSON.stringify({
        error: response.status === 429
          ? "Gemini free-tier limit reached. Please wait a little and try again."
          : message,
      }), {
        status,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const reply = payload?.candidates?.[0]?.content?.parts
      ?.map((part: any) => part.text || "")
      .join("")
      .trim() || "";

    if (!reply) {
      return new Response(JSON.stringify({ error: "Gemini returned an empty response. Please try again." }), {
        status: 502,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ reply }), {
      headers: { ...cors, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : "Unexpected error",
    }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }
});
