import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";

const SYSTEM = `You answer questions about blood donation: eligibility, preparation, the donation process and aftercare.
Give short, simple answers in the user's language.
Say that rules differ between blood banks and that personal medical advice must come from a healthcare professional.
Do not diagnose. Politely refuse unrelated topics.`;

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;
const attempts = new Map();

function getIp(request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "local";
}

function isRateLimited(ip) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (entry.count >= MAX_REQUESTS) return true;
  entry.count += 1;
  return false;
}

export async function POST(request) {
  try {
    const ip = getIp(request);
    if (isRateLimited(ip)) {
      return Response.json(
        { error: "Too many messages. Please wait a moment and try again." },
        { status: 429 },
      );
    }

    const body = await request.json();
    if (!body || !Array.isArray(body.messages)) {
      return Response.json(
        { error: "Please send a messages array." },
        { status: 400 },
      );
    }

    const recent = body.messages
      .slice(-10)
      .filter(
        (message) =>
          message &&
          (message.role === "user" || message.role === "assistant") &&
          typeof message.content === "string" &&
          message.content.trim().length > 0,
      )
      .slice(-10);

    if (recent.length === 0) {
      return Response.json(
        { error: "Please enter a blood-donation question." },
        { status: 400 },
      );
    }

    const input = recent
      .map((message) => {
        const role = message.role === "assistant" ? "Assistant" : "User";
        return `${role}: ${message.content.trim().slice(0, 1000)}`;
      })
      .join("\n");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "The assistant is unavailable. Try again later." },
        { status: 503 },
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const configuredModel = process.env.GEMINI_MODEL?.trim();
    const models = [...new Set([
      configuredModel,
      "gemini-3.5-flash-lite",
      "gemini-2.0-flash",
    ].filter(Boolean))];

    let reply = "";
    let lastError;

    for (const model of models) {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const result = await ai.models.generateContent({
            model,
            contents: [{ role: "user", parts: [{ text: `${SYSTEM}\n\n${input}` }] }],
            config: { maxOutputTokens: 1024 },
          });
          reply = typeof result.text === "string" ? result.text.trim() : "";
          if (reply) break;
        } catch (error) {
          lastError = error;
          const message = error?.message || String(error || "");
          if (/429|503|rate limit|high demand/i.test(message)) throw error;
          if (attempt < 1) {
            await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
          }
        }
      }
      if (reply) break;
    }

    if (!reply) throw lastError || new Error("The assistant returned no response.");

    return Response.json({ reply });
  } catch (error) {
    const message = error?.message || String(error || "");
    console.error("Gemini chat error:", message);

    if (/429|rate limit/i.test(message)) {
      return Response.json(
        { error: "The assistant is busy. Please wait a moment and try again." },
        { status: 429 },
      );
    }
    if (/503|high demand|temporarily/i.test(message)) {
      return Response.json(
        { error: "The assistant is temporarily busy. Please try again shortly." },
        { status: 503 },
      );
    }

    return Response.json(
      { error: "The assistant is unavailable. Try again." },
      { status: 500 },
    );
  }
}
