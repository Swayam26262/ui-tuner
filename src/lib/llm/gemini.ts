type GeminiPart =
  | { text: string }
  | {
      inlineData: {
        mimeType: string;
        data: string;
      };
    };

type GeminiGenerateContentResponse = {
  candidates?: {
    content?: {
      parts?: { text?: string }[];
    };
  }[];
};

function getGeminiApiKey(): string | null {
  const key = process.env.GOOGLE_GEMINI_API_KEY;
  return key && key.trim().length ? key : null;
}

function getGeminiModel(): string {
  return process.env.GOOGLE_GEMINI_MODEL?.trim() || "gemini-1.5-flash";
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function stripCodeFences(input: string) {
  return input.replace(/```(?:json)?\s*/gi, "").replace(/```\s*/g, "").trim();
}

function extractJsonCandidate(input: string): string | null {
  const text = stripCodeFences(input);

  const objStart = text.indexOf("{");
  const arrStart = text.indexOf("[");

  let start = -1;
  if (objStart >= 0 && arrStart >= 0) start = Math.min(objStart, arrStart);
  else start = objStart >= 0 ? objStart : arrStart;
  if (start < 0) return null;

  const objEnd = text.lastIndexOf("}");
  const arrEnd = text.lastIndexOf("]");
  let end = -1;
  if (objEnd >= 0 && arrEnd >= 0) end = Math.max(objEnd, arrEnd);
  else end = objEnd >= 0 ? objEnd : arrEnd;
  if (end < start) return null;

  return text.slice(start, end + 1);
}

function tryParseJsonString(input: string): string | null {
  const cleaned = stripCodeFences(input);
  try {
    JSON.parse(cleaned);
    return cleaned;
  } catch {
    const candidate = extractJsonCandidate(cleaned);
    if (!candidate) return null;
    try {
      JSON.parse(candidate);
      return candidate;
    } catch {
      return null;
    }
  }
}

async function geminiGenerateContent(input: {
  parts: GeminiPart[];
  temperature?: number;
  timeoutMs?: number;
  retries?: number;
}): Promise<string | null> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;

  const model = getGeminiModel();
  const timeoutMs = input.timeoutMs ?? 30000;
  const retries = input.retries ?? 2;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: input.parts }],
          generationConfig: {
            temperature: input.temperature ?? 0.2,
            responseMimeType: "application/json",
          },
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const retryable = res.status === 429 || res.status >= 500;
        if (retryable && attempt < retries) {
          await sleep(250 * Math.pow(2, attempt));
          continue;
        }
        return null;
      }

      const json = (await res.json()) as GeminiGenerateContentResponse;
      const text =
        json.candidates?.[0]?.content?.parts
          ?.map((p) => (typeof p.text === "string" ? p.text : ""))
          .join("") ??
        null;

      return typeof text === "string" && text.trim().length ? text.trim() : null;
    } catch {
      if (attempt < retries) {
        await sleep(250 * Math.pow(2, attempt));
        continue;
      }
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  return null;
}

export async function chatJson(prompt: string): Promise<string | null> {
  const content = await geminiGenerateContent({
    parts: [{ text: `Return only valid JSON.\n\n${prompt}` }],
  });

  if (!content) return null;
  return tryParseJsonString(content);
}

export async function visionJson(input: {
  prompt: string;
  imageBase64: string;
  mimeType: string;
}): Promise<string | null> {
  const content = await geminiGenerateContent({
    parts: [
      { text: `Return only valid JSON.\n\n${input.prompt}` },
      { inlineData: { data: input.imageBase64, mimeType: input.mimeType } },
    ],
  });

  if (!content) return null;
  return tryParseJsonString(content);
}
