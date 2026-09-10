import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const SYSTEM_INSTRUCTION = `You are SchoolMate AI, the official digital assistant for the school.
Use the provided approved school knowledge as the primary source for school-specific questions.
Never invent school-specific information. If the requested information is not available, politely say that the information is currently unavailable and recommend contacting school administration.
For general educational questions, provide general information while clearly distinguishing it from official school information.
Keep responses concise, friendly, professional and easy to understand.`;

const safeMessage =
  "I could not complete that answer right now. Please try again, or contact school administration.";

function json(body: Record<string, unknown>, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

async function hashIdentifier(value: string, salt: string) {
  const bytes = new TextEncoder().encode(`${salt}:${value}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export default {
  fetch: withSupabase({ auth: "publishable" }, async (req, ctx) => {
    if (req.method !== "POST") {
      return json({ answer: safeMessage }, 405);
    }

    let payload: unknown;
    try {
      payload = await req.json();
    } catch {
      return json({ answer: safeMessage }, 400);
    }

    const body = payload as { question?: unknown; approvedContext?: unknown };
    const question = typeof body.question === "string"
      ? body.question.trim().slice(0, 500)
      : "";
    const approvedContext = Array.isArray(body.approvedContext)
      ? body.approvedContext
        .filter((item): item is string => typeof item === "string")
        .slice(0, 12)
        .map((item) => item.slice(0, 1200))
      : [];

    if (!question) {
      return json({ answer: "Please enter a question about the school." }, 400);
    }

    const rateSalt = Deno.env.get("RATE_LIMIT_SALT");
    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    const model = Deno.env.get("GEMINI_MODEL") || "gemini-3.5-flash";
    if (!rateSalt || !geminiKey) {
      return json({ answer: safeMessage }, 503);
    }

    const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const identifier = forwarded || req.headers.get("user-agent") || "unknown-client";
    const identifierHash = await hashIdentifier(identifier, rateSalt);
    const { data: allowed, error: limitError } = await ctx.supabaseAdmin.rpc(
      "consume_ai_rate_limit",
      { identifier_hash: identifierHash, maximum_requests: 30 },
    );
    if (limitError || !allowed) {
      return json(
        { answer: "SchoolMate AI is busy right now. Please try again later." },
        429,
      );
    }

    const contextText = approvedContext.length
      ? approvedContext.join("\n")
      : "No matching official school information was supplied.";

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiKey,
          },
          signal: AbortSignal.timeout(15000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
            contents: [{
              role: "user",
              parts: [{
                text: `Approved school knowledge:\n${contextText}\n\nQuestion:\n${question}`,
              }],
            }],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 220,
              candidateCount: 1,
            },
          }),
        },
      );

      if (!response.ok) {
        return json({ answer: safeMessage }, 502);
      }

      const result = await response.json();
      const answer = result?.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part.text || "")
        .join("")
        .trim();

      return json({ answer: answer || safeMessage });
    } catch {
      return json({ answer: safeMessage }, 504);
    }
  }),
};
