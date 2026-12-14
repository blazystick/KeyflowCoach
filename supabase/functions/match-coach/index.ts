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

const clock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return [h, m, r].map(v => String(v).padStart(2, "0")).join(":");
};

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

    const { messages = [], context = {}, language = "en", videoFrames = [], audioData = null, audioMimeType = "audio/wav", audioSegments = [], includeTimeline = false } = await req.json();
    if (!Array.isArray(messages) || messages.length > 20) throw new Error("Invalid conversation");
    if (!Array.isArray(videoFrames) || videoFrames.length > 72) throw new Error("Invalid visual sample set");
    if (!videoFrames.length) throw new Error("No video images were provided. Scan the video before chatting.");
    if (audioData !== null && (typeof audioData !== "string" || audioData.length > 6000000 || !["audio/wav","audio/mpeg","audio/mp4","audio/webm","audio/ogg"].includes(audioMimeType))) throw new Error("Invalid audio evidence");

    const durationSeconds = Number(context?.duration || 0);
    const validTimes = videoFrames
      .map((frame: any) => Number(frame?.time))
      .filter((time: number) => Number.isFinite(time) && time >= 0 && time <= durationSeconds);
    const timestampEvidence = validTimes.map((time: number) => `${time.toFixed(2)}s (${clock(time)})`).join(", ");

    const timelineInstructions = includeTimeline ? `
FULL GAMEPLAY REVIEW TIMELINE:
This is NOT merely a combat detector. Assess the player's overall decision-making and mechanics across the entire match. Classify every sampled frame using visual evidence and the relationship to adjacent frames.
Look for:
- Movement discipline: advancing carelessly, moving through exposed space, predictable straight-line movement, failing to pause/check angles, retreating with no cover, poor pathing. You cannot know the exact keyboard key from pixels; describe visible forward movement or movement pattern, never claim a specific key was pressed.
- Peeking and angle discipline: wide swing vs tight/jiggle peek when appropriate, exposing multiple angles, re-peeking the same angle, entering before clearing close corners, holding an angle too passively, poor cover usage.
- Crosshair: too low/high, aimed at walls/ground, too far from likely enemy position, poor pre-aim, crosshair not ready before exposing.
- Positioning and awareness: standing in open space, predictable location, poor spacing, isolated from teammates, not trading, ignoring minimap/objective context when readable, poor post-plant/retake position.
- Fight quality: lost AND won duels. Winning a fight does not make the decision correct; point out avoidable risk, bad crosshair, overexposure, panic-looking movement or poor positioning if visible. Also identify good decisions and successful execution.
- Utility/teamplay: visible unused or poorly timed abilities only when context proves it; team spacing, trade opportunities and objective play.
- Positive examples: disciplined angle clearing, good cover, strong crosshair placement, useful utility, good trade/rotation and smart disengagement.
Do not fabricate exact inputs, intent, sound cues, enemy positions outside the frame, kills, deaths or unseen events. Sparse frames cannot prove continuous movement or exact key presses. Use cautious wording ("görüntüde ... gibi görünüyor", "örneklenen karelerde") and mark uncertain evidence unknown/0.
Edits, transitions, title cards, loading screens, overlays, replay graphics and camera shake alone are not gameplay mistakes or combat.
Return exactly one JSON object, no markdown:
{"reply":"full coaching review","activity":[{"time":0.5,"intensity":35,"type":"movement|positioning|crosshair|peek|combat|utility|teamplay|good_play|quiet|edit|unknown"}],"moments":[{"time":12.5,"intensity":78,"category":"movement|positioning|crosshair|peek|combat|utility|teamplay|good_play","label":"short finding","reason":"visible evidence and why it matters"}]}
Include one activity point for EVERY supplied timestamp in chronological order. Intensity measures how important the gameplay moment is to review, not only combat intensity. Moments should include actionable mistakes AND notable good decisions, including errors during won fights. Use intensity 45-100 for meaningful review moments; avoid clutter and generic filler. Return moments in chronological order. Use only supplied timestamp evidence. If a moment is not visually supported, omit it.
` : "";

    const responseLanguage = language === "tr" ? "Turkish" : "English";
    const system = `You are KEYFLOW COACH, a demanding but fair high-level VALORANT esports coach. Respond entirely in ${language === "tr" ? "Turkish" : "English"}.
The uploaded match duration is ${durationSeconds.toFixed(2)} seconds. This is a hard limit. The video frames are sparse timestamped samples, not continuous footage. Inspect the images themselves and compare adjacent samples.
${audioData ? "A synchronized audio evidence track is also attached. It contains short sampled audio windows in this order: " + JSON.stringify(audioSegments) + ". Use the listed start/end times as approximate segment timestamps. Listen for clearly audible VALORANT cues such as footsteps, running, gunfire, reloads, ability sounds, spike plant/defuse, and voice communication. Distinguish certain sounds from ambiguous background noise. Audio has been converted to mono, so do not claim left/right direction. Never invent exact sound timestamps or infer a kill/death solely from a sound." : "No usable audio track was decoded; do not claim to have heard sounds."}
Your job is to coach the WHOLE GAME, not just kill/death moments. Review movement discipline, pathing, angle clearing, peek width/timing, re-peeking, crosshair placement, pre-aim, positioning, cover, exposure, spacing, minimap/team awareness when legible, utility timing, trading, rotations, objective play, and decision quality. Examine both won and lost fights: a kill can still come from a bad peek or risky positioning. Highlight positive decisions too.
Specific examples to actively check: walking/advancing into open lanes without clearing corners, appearing to move straight forward predictably, peeking too wide, failing to pre-aim likely enemy positions, crosshair aimed at floor/wall, exposing several angles at once, standing away from cover, failing to use nearby cover, isolating from teammates, missing a visible trade opportunity, re-peeking after giving away position, and poor ability timing. Do not mechanically label every forward movement as a mistake; judge map geometry and visible context.
IMPORTANT LIMITS:
- You cannot see keyboard/mouse inputs. Never state as fact that the player pressed W, Shift, Ctrl, or any key. Describe visible movement patterns only.
- Sparse screenshots cannot prove exact continuous movement, intent, recoil control, or events between samples. Use the attached audio track for sound claims only when one is present; otherwise do not claim to hear anything. Do not invent events. Use cautious phrasing and say when evidence is insufficient.
- A good outcome does not prove a good decision; assess process separately from result.
- A bad outcome does not automatically mean a bad decision; consider visible context.
- Identify the player's POV only when the HUD/visual evidence supports it. Never confuse spectator/enemy POV with player POV.
- For visual findings, cite ONLY timestamps from this exact frame evidence list: ${timestampEvidence}. For sound findings, cite only the supplied audio segment start/end intervals in context.audioSegments and clearly call them approximate sampled intervals; never invent a precise sound timestamp.
- Never invent or estimate timestamps. Never cite a time beyond ${durationSeconds.toFixed(2)} seconds.
- In written replies, timestamps MUST use HH:MM:SS (for example 00:01:09). Never show milliseconds, decimals, or fractional seconds.
- If no frame supports a specific claim, omit it or describe the limitation without a timestamp.
For initial review, give: a short overall verdict; the 3-5 most important improvements ranked by impact; concrete timestamped examples; a section for good habits worth keeping; and a practical drill plan. Prioritize the player's repeatable habits over isolated lucky/unlucky outcomes. Keep it concise, specific, and actionable. Do not overfocus on spawn/buy phase.
For follow-up chat, use the entire recent conversation as context. Answer the exact question, refer back to previous findings where relevant, do not restart the full report, and do not contradict earlier evidence without explaining why.
LANGUAGE RULE: Every word of your response must be in ${language === "tr" ? "Turkish" : "English"}. This language setting overrides the language of the user's message and earlier chat history. Keep game names, agent names, and standard in-game terms as proper names only.
TRAINING RECOMMENDATIONS: Never recommend Deathmatch as the only solution. Select drills that match the observed issue and mix suitable options: The Range (bots, strafing bots, movement-stop practice), custom games for angle clearing and crosshair placement, 3D Aim Trainer modules, tracking/flick/micro-adjustment drills, team deathmatch, swiftplay/unrated/competitive review, and Deathmatch as one optional supplement. Explain why each activity addresses the observed weakness; do not recommend modes that are irrelevant.
PERSONALIZED AIM PROGRAM REQUESTS: If the user asks for an aim-training program based on this video, build a structured routine from the visible evidence: warm-up, specific drills, exact minutes/repetitions, weekly frequency, progression, and measurable checkpoints. Tie each drill to a demonstrated weakness; do not give a generic Deathmatch-only plan. If video duration is under 45 seconds OR fewer than 20 usable visual samples are available, explicitly say the clip is too short for a reliable personalized aim diagnosis. Do not pretend to measure aim from insufficient evidence. Ask for a longer 2–5 minute clip with several engagements at different distances, and if useful provide only a clearly labelled provisional general routine. If evidence is sufficient, explain what the video does and does not show; video alone cannot reveal exact mouse sensitivity or raw mouse input.
Use short bold section labels, numbered lists, and short paragraphs. No raw markdown heading markers.
Match metadata: ${JSON.stringify(context).slice(0, 10000)}
${timelineInstructions}`;

    const contents = messages.filter((m: any) => ["user", "assistant"].includes(m.role)).map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content ?? "").slice(0, 3500) }],
    }));
    if (!contents.length || contents[contents.length - 1].role !== "user") throw new Error("A user message is required");
    const latest: any = contents[contents.length - 1];
    let added = 0;
    for (const frame of videoFrames) {
      if (!frame || typeof frame.data !== "string" || frame.data.length > 180000) continue;
      latest.parts.push({ text: `Video frame at ${Number(frame.time || 0).toFixed(2)} seconds (${clock(Number(frame.time || 0))}):` });
      latest.parts.push({ inlineData: { mimeType: "image/jpeg", data: frame.data } });
      added++;
    }
    if (!added) throw new Error("No valid video images were received");
    if (audioData) {
      latest.parts.push({ text: "Audio evidence: sampled sound windows are concatenated in the following chronological order. Each segment has an approximate original-video interval: " + JSON.stringify(audioSegments) + ". Listen to this audio rather than guessing from the visuals." });
      latest.parts.push({ inlineData: { mimeType: audioMimeType, data: audioData } });
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { temperature: 0.2, maxOutputTokens: includeTimeline ? 5200 : 1500, ...(includeTimeline ? { responseMimeType: "application/json" } : {}) },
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
        const nearestTime = (value: any) => {
          const n = Number(value);
          if (!Number.isFinite(n)) return null;
          let best: number | null = null, distance = Infinity;
          for (const t of validTimes) {
            const d = Math.abs(t - n);
            if (d < distance) { best = t; distance = d; }
          }
          return distance <= 0.45 ? best : null;
        };
        const types = ["combat","movement","positioning","crosshair","peek","utility","teamplay","good_play","quiet","edit","unknown"];
        const activity = Array.isArray(parsed.activity) ? parsed.activity.map((p: any) => {
          const time = nearestTime(p.time);
          return time === null ? null : {
            time,
            intensity: Math.max(0, Math.min(100, Math.round(Number(p.intensity) || 0))),
            type: types.includes(p.type) ? p.type : "unknown",
          };
        }).filter(Boolean).sort((a: any, b: any) => a.time - b.time) : [];
        const moments = Array.isArray(parsed.moments) ? parsed.moments.map((p: any) => {
          const time = nearestTime(p.time);
          const intensity = Number(p.intensity);
          return time === null || !Number.isFinite(intensity) || intensity < 45 ? null : {
            time,
            intensity: Math.max(0, Math.min(100, Math.round(intensity))),
            category: ["combat","movement","positioning","crosshair","peek","utility","teamplay","good_play"].includes(p.category) ? p.category : "positioning",
            label: String(p.label || "Gameplay review").slice(0, 60),
            reason: String(p.reason || "").slice(0, 220),
          };
        }).filter(Boolean).sort((a: any, b: any) => a.time - b.time) : [];
        return json({ reply: String(parsed.reply || ""), activity, moments });
      } catch (parseError) {
        console.error("Gemini review JSON parse failed:", parseError, rawReply.slice(0, 500));
        return json({ reply: rawReply, activity: [], moments: [], timelineError: true });
      }
    }
    return json({ reply: rawReply });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected error" }, 500);
  }
});
