import type { RawAnalysis } from "@/lib/analysis";
import { generateCssTokens } from "@/lib/css/generator";
import { chatJson as geminiChatJson } from "@/lib/llm/gemini";
import { chatJson as openAiChatJson } from "@/lib/llm/openai";
import { buildSuggestionPrompt } from "@/lib/llm/prompts";

export type ResultJson = {
  rawAnalysis: RawAnalysis;
  suggestions: {
    copy: { original: string; suggested: string; reason?: string }[];
    colors: {
      background: string;
      foreground: string;
      primary: string;
      secondary: string;
    };
    css: string;
    tokens: unknown;
    tailwind?: string;
  };
};

type CopySuggestion = { original: string; suggested: string; reason?: string };

type LlmResult = {
  suggestions?: {
    copy?: { original?: string; suggested?: string; reason?: string }[];
    colors?: {
      background?: string;
      foreground?: string;
      primary?: string;
      secondary?: string;
    };
    css?: string;
    tokens?: unknown;
  };
};

function presetColors(styleChoice: string) {
  if (styleChoice === "modern") {
    return {
      background: "#0B1220",
      foreground: "#E5E7EB",
      primary: "#22C55E",
      secondary: "#38BDF8",
    };
  }

  if (styleChoice === "minimal") {
    return {
      background: "#09090B",
      foreground: "#FAFAFA",
      primary: "#E4E4E7",
      secondary: "#A1A1AA",
    };
  }

  if (styleChoice === "brand") {
    return {
      background: "#0B1220",
      foreground: "#E5E7EB",
      primary: "#4F46E5",
      secondary: "#22C55E",
    };
  }

  return {
    background: "#09090B",
    foreground: "#FAFAFA",
    primary: "#4F46E5",
    secondary: "#22C55E",
  };
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function tryParseJson(input: string): unknown {
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}

function heuristicCopySuggestions(rawAnalysis: RawAnalysis) {
  const text = (rawAnalysis.ocrText ?? "").trim();
  if (!text) {
    return [
      {
        original: "",
        suggested:
          "Add a clear page title and a single primary call-to-action above the fold.",
        reason: "Improves clarity and reduces cognitive load.",
      },
    ];
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 6);

  return lines.map((l) => ({
    original: l,
    suggested: l.replace(/click here/gi, "Learn more"),
    reason: "Use more descriptive copy for accessibility and clarity.",
  }));
}

function normalizeCopy(
  copy: LlmResult["suggestions"] extends { copy?: infer C } ? C : unknown,
  fallback: CopySuggestion[]
) {
  if (!Array.isArray(copy)) return fallback;
  const normalized: CopySuggestion[] = copy
    .map((c) => {
      if (!isObject(c)) return null;
      const original = typeof c.original === "string" ? c.original : "";
      const suggested = typeof c.suggested === "string" ? c.suggested : "";
      const reason = typeof c.reason === "string" ? c.reason : undefined;
      if (!suggested.trim()) return null;
      return reason ? { original, suggested, reason } : { original, suggested };
    })
    .filter((v): v is CopySuggestion => v !== null);

  return normalized.length ? normalized : fallback;
}

function normalizeColors(
  colors: unknown,
  fallback: { background: string; foreground: string; primary: string; secondary: string }
) {
  if (!isObject(colors)) return fallback;

  const background = typeof colors.background === "string" ? colors.background : fallback.background;
  const foreground = typeof colors.foreground === "string" ? colors.foreground : fallback.foreground;
  const primary = typeof colors.primary === "string" ? colors.primary : fallback.primary;
  const secondary = typeof colors.secondary === "string" ? colors.secondary : fallback.secondary;

  return { background, foreground, primary, secondary };
}

export async function generateSuggestions(input: {
  rawAnalysis: RawAnalysis;
  styleChoice: string;
}): Promise<ResultJson> {
  const fallbackColors = presetColors(input.styleChoice);
  const fallbackCopy = heuristicCopySuggestions(input.rawAnalysis);

  let llm: LlmResult | null = null;
  const prompt = buildSuggestionPrompt({
    rawAnalysis: input.rawAnalysis,
    styleChoice: input.styleChoice,
  });

  const llmJson = (await geminiChatJson(prompt)) ?? (await openAiChatJson(prompt));
  if (typeof llmJson === "string") {
    const parsed = tryParseJson(llmJson);
    if (isObject(parsed)) {
      llm = parsed as LlmResult;
    }
  }

  const colors = normalizeColors(llm?.suggestions?.colors, fallbackColors);
  const copy = normalizeCopy(llm?.suggestions?.copy, fallbackCopy);

  const tokenOutput = generateCssTokens({ styleChoice: input.styleChoice, colors });

  return {
    rawAnalysis: input.rawAnalysis,
    suggestions: {
      copy,
      colors,
      css: typeof llm?.suggestions?.css === "string" ? llm.suggestions.css : tokenOutput.css,
      tokens: llm?.suggestions?.tokens ?? tokenOutput.tokens,
      tailwind: tokenOutput.tailwind,
    },
  };
}
