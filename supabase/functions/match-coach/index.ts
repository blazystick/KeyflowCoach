import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const MODEL = "gemini-3.5-flash-lite";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json" },
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");
    const auth = req.headers.get("Authorization") || "";
    const projectUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!auth.startsWith("Bearer ") || !projectUrl || !anonKey) throw new Error("Authentication is required");
    const userCheck = await fetch(projectUrl + "/auth/v1/user", {
      headers: { Authorization: auth, apikey: anonKey },
    });
    if (!userCheck.ok) return json({ error: "Please sign in to use the AI coach" }, 401);

    const { messages = [], context = {}, language = "en", videoFrames = [], includeTimeline = false } = await req.json();
    if (!Array.isArray(messages) || messages.length > 20) throw new Error("Invalid conversation");
    if (!Array.isArray(videoFrames) || videoFrames.length > 72) throw new Error("Invalid visual sample set");
    if (!videoFrames.length) throw new Error("No video images were provided. Scan the video before chatting.");

    const validTimes = videoFrames
      .map((frame: any) => Number(frame?.time))
      .filter((time: number) => Number.isFinite(time) && time >= 0 && time <= Number(context?.duration || 0));
    const durationSeconds = Number(context?.duration || 0);
    const durationLabel = durationSeconds > 0
      ? (language === "tr"
        ? `${Math.floor(durationSeconds / 60)} dk ${Math.floor(durationSeconds % 60)} sn`
        : `${Math.floor(durationSeconds / 60)}:${String(Math.floor(durationSeconds % 60)).padStart(2, "0")}`)
      : "unknown";
    const timestampEvidence = validTimes.map((time: number) => time.toFixed(2)).join(", ");

    const timelineInstructions = includeTimeline ? `
TIMELINE TASK: Use visual understanding of VALORANT gameplay, not pixel difference or camera-motion scoring. Distinguish actual gameplay from edits, cuts, transitions, title cards, overlays, loading screens, black frames, replay graphics and montage effects. Mark edit/transition/unknown frames with intensity 0; NEVER count them as combat. Camera pans, fast turns, screen shake, flashes, zooms and visual effects alone are NOT combat. High intensity requires visible gameplay evidence such as an enemy/duel, firing, hit/damage indicators, or unmistakable ability engagement. Medium intensity means a clearly developing engagement. Low/zero means no visible combat. Do not infer action between frames. If ambiguous, use unknown with intensity 0. Return exactly one JSON object, no markdown:
{"reply":"coaching review","activity":[{"time":0.5,"intensity":0,"type":"combat|movement|quiet|edit|unknown"}],"moments":[{"time":12.5,"intensity":85,"label":"short label","reason":"brief visible evidence"}]}
Include one activity point for EVERY supplied frame timestamp, in chronological order. intensity is integer 0-100. moments include only clearly supported combat peaks, never edits or generic movement. Use only the supplied timestamp evidence list. If no combat is clearly visible, moments must be empty.
` : "";
    const system = `You are KEYFLOW COACH, a precise VALORANT esports coach. Respond entirely in ${language === "tr" ? "Turkish" : "English"}.
The uploaded video duration is exactly ${durationSeconds.toFixed(2)} seconds (${durationLabel}). This duration is a HARD LIMIT.
You have timestamped visual frames sampled from the player's actual match video. Inspect the images, not just metadata. They are sparse samples, not continuous footage.
Analyze only what is visible: identify the agent if HUD/character is clear; estimate crosshair placement relative to geometry and likely head level; assess angle discipline, crosshair distance from corners, positioning, exposed angles, movement between sampled frames, minimap/team info if legible, weapon, abilities, spike, visible enemies and teammates.
CRITICAL TIMESTAMP RULES:
- You may cite ONLY timestamps from this exact evidence list (seconds): ${timestampEvidence}.
- NEVER invent, estimate, extrapolate or reuse a timestamp from another match or conversation.
- NEVER cite any time greater than ${durationSeconds.toFixed(2)} seconds. Any such timestamp is impossible and must not appear.
- When converting a timestamp to Turkish, convert the actual seconds value to “1 dk 9 sn” style. In English use mm:ss. Do not turn seconds into minutes incorrectly.
- If no supplied frame clearly supports a point, describe it without a timestamp or omit it. Do not guess.
Be specific and state uncertainty. Do not claim exact key presses, mouse input, recoil mechanics, kills, deaths or events that sparse frames cannot prove. Do not repeatedly ask which agent the player uses if HUD/visuals show it. Do not ask routine questions at the start of every chat. Ask at most one short question only if an essential fact cannot be inferred.
Consider round openings as context, but do not over-focus on buy phase, spawn or the first seconds of every round. Give them attention only when a visible opening decision is clearly important. Prioritize actual engagements, mid-round positioning, crosshair placement, angle discipline, movement and decisions across the match.
Format the answer cleanly: use short bold section labels (for example **Genel değerlendirme**, **En önemli 3 gelişim alanı**, **Antrenman**) instead of Markdown heading syntax (#, ## or ###). Use numbered lists for recommendations, short paragraphs and bold emphasis for key advice. Do not output raw ### markers. Start with a short overall verdict, then the three most important improvements, concrete timestamp examples and one short practice drill. Avoid filler, generic advice, redundant sections and long disclaimers.
Match metadata: ${JSON.stringify(context).slice(0, 10000)}\n${timelineInstructions}`;

    const contents = messages.filter((m: any) => ["user", "assistant"].includes(m.role)).map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content ?? "").slice(0, 3500) }],
    }));
    if (!contents.length || contents[contents.length - 1].role !== "user") throw new Error("A user message is required");
    const latest: any = contents[contents.length - 1];
    let added = 0;
    for (const frame of videoFrames) {
      if (!frame || typeof frame.data !== "string" || frame.data.length > 180000) continue;
      latest.parts.push({ text: `Video frame at ${Number(frame.time || 0).toFixed(2)} seconds:` });
      latest.parts.push({ inlineData: { mimeType: "image/jpeg", data: frame.data } });
      added++;
    }
    if (!added) throw new Error("No valid video images were received");

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { temperature: 0.2, maxOutputTokens: includeTimeline ? 3600 : 1100, ...(includeTimeline ? { responseMimeType: "application/json" } : {}) },
      }),
    });
    const payload = await response.json();
    if (!response.ok) return json({
      error: response.status === 429
        ? "Gemini ücretsiz kullanım sınırına ulaşıldı. Biraz bekleyip tekrar dene."
        : (payload?.error?.message || "Gemini request failed"),
    }, response.status === 429 ? 429 : 502);
    const rawReply = payload?.candidates?.[0]?.content?.parts?.map((part: any) => part.text || "").join("").trim() || "";
    if (!rawReply) return json({ error: "Gemini boş yanıt verdi. Tekrar dene." }, 502);
    if (includeTimeline) {
      try {
        const cleaned = rawReply.replace(new RegExp("^" + "```" + "(?:json)?\\s*", "i"), "").replace(new RegExp("```\\s*$"), "");
        const parsed = JSON.parse(cleaned);
        const allowed = new Set(validTimes.map((time: number) => time.toFixed(2)));
        const activity = Array.isArray(parsed.activity) ? parsed.activity.filter((p: any) => Number.isFinite(Number(p.time)) && allowed.has(Number(p.time).toFixed(2))).map((p: any) => ({ time: Number(Number(p.time).toFixed(2)), intensity: Math.max(0, Math.min(100, Math.round(Number(p.intensity) || 0))), type: ["combat","movement","quiet","edit","unknown"].includes(p.type) ? p.type : "unknown" })).sort((a: any, b: any) => a.time - b.time) : [];
        const moments = Array.isArray(parsed.moments) ? parsed.moments.filter((p: any) => Number.isFinite(Number(p.time)) && allowed.has(Number(p.time).toFixed(2)) && Number(p.intensity) >= 55).map((p: any) => ({ time: Number(Number(p.time).toFixed(2)), intensity: Math.max(0, Math.min(100, Math.round(Number(p.intensity) || 0))), label: String(p.label || (language === "tr" ? "Çatışma anı" : "Combat moment")).slice(0, 60), reason: String(p.reason || "").slice(0, 180) })).sort((a: any, b: any) => a.time - b.time) : [];
        return json({ reply: String(parsed.reply || ""), activity, moments });
      } catch (parseError) {
        console.error("Gemini timeline JSON parse failed:", parseError, rawReply.slice(0, 500));
        return json({ reply: rawReply, activity: [], moments: [], timelineError: true });
      }
    }
    return json({ reply: rawReply });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected error" }, 500);
  }
});