import type { RawAnalysis } from "@/lib/analysis";

export function buildSuggestionPrompt(input: {
  rawAnalysis: RawAnalysis;
  styleChoice: string;
}) {
  return JSON.stringify(
    {
      task: "UI audit suggestions",
      styleChoice: input.styleChoice,
      rawAnalysis: input.rawAnalysis,
      outputShape: {
        suggestions: {
          copy: [{ original: "", suggested: "", reason: "" }],
          colors: {
            background: "#FFFFFF",
            foreground: "#111827",
            primary: "#2563EB",
            secondary: "#9333EA",
          },
          css: "",
          tokens: { colors: {}, radius: {}, spacing: {} },
        },
      },
      rules: [
        "Be concise and developer-friendly.",
        "Prefer WCAG AA contrast for text/background combos.",
        "If OCR text is missing, provide generic but helpful suggestions.",
      ],
    },
    null,
    2
  );
}
