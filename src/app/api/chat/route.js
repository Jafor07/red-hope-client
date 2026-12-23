import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";

const SYSTEM = `You answer questions about blood donation: eligibility, preparation, the donation process and aftercare.
Give short, simple answers in the user's language.
Say that rules differ between blood banks and that personal medical advice must come from a healthcare professional.
Do not diagnose. Politely refuse unrelated topics.`;

function getSafeFallback(input) {
  const question = input.toLowerCase();

  if (/eligib|who can donate|can i donate|age|weight|health/.test(question)) {
    return "General eligibility varies by blood bank, but common rules include being in good health, meeting the local age and weight requirements, and not having a recent infection or certain medications. A blood bank or clinician should confirm personal eligibility; rules differ by country and health condition.";
  }
  if (/prepare|before|eat|drink|fast/.test(question)) {
    return "Before donating: eat a normal healthy meal, drink extra water, avoid excessive alcohol, get good rest, and bring a valid ID. Tell the blood bank about medicines, recent illness, travel or any concern. Do not fast unless the blood bank specifically asks.";
  }
  if (/after|recover|care|side effect|dizzy|bruise/.test(question)) {
    return "After donating, keep the bandage on as directed, rest briefly, drink fluids and avoid heavy exercise for several hours. Eat normally and keep the area dry. Seek medical help if you develop severe dizziness, heavy bleeding, chest pain or another serious symptom.";
  }
  if (/process|how.*donat|procedure|what happens|step/.test(question)) {
    return "The donation process usually includes registration, a health and eligibility check, the blood draw, and a short recovery period. A trained blood-bank team performs the check and draw. Call the blood bank or hospital for its exact steps and preparation requirements.";
  }

  return "I can help with blood donation eligibility, preparation, the donation process and aftercare. Eligibility rules differ between blood banks, and personal medical advice must come from a healthcare professional. Please avoid sharing private medical details here.";
}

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
  let inputText = "";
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

    inputText = recent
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
            contents: [{ role: "user", parts: [{ text: `${SYSTEM}\n\n${inputText}` }] }],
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

    // Keep the public chatbot useful if Gemini is rate-limited or temporarily
    // unavailable. This fallback is general guidance, not diagnosis.
    return Response.json({ reply: getSafeFallback(inputText) });
  }
}
