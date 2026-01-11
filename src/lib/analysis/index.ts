import sharp from "sharp";
import { runOcr } from "@/lib/analysis/ocr";
import { visionJson } from "@/lib/llm/gemini";

export type AuditIssue = {
  id: string;
  severity: "low" | "medium" | "high";
  message: string;
  coords?: { x: number; y: number; w: number; h: number };
};

export type RawAnalysis = {
  image: { width: number; height: number };
  ocrText?: string;
  issues: AuditIssue[];
  colorPalette?: string[];
  textElements?: {
    content: string;
    fontSize?: number;
    color?: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    contrast?: number | string;
  }[];
  words?: {
    text: string;
    bbox: { x0: number; y0: number; x1: number; y1: number };
    confidence: number;
  }[];
};

type Word = NonNullable<RawAnalysis["words"]>[number];
type TextElement = NonNullable<RawAnalysis["textElements"]>[number];

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function issueFromWord(word: Word, idx: number): AuditIssue | null {
  const h = word.bbox.y1 - word.bbox.y0;
  if (h >= 10) return null;
  return {
    id: `small-text-${idx}`,
    severity: "medium",
    message: "Text may be too small for readability.",
    coords: {
      x: clamp(word.bbox.x0 - 2, 0, Number.MAX_SAFE_INTEGER),
      y: clamp(word.bbox.y0 - 2, 0, Number.MAX_SAFE_INTEGER),
      w: clamp(word.bbox.x1 - word.bbox.x0 + 4, 1, Number.MAX_SAFE_INTEGER),
      h: clamp(word.bbox.y1 - word.bbox.y0 + 4, 1, Number.MAX_SAFE_INTEGER),
    },
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function toNumber(v: unknown): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

function toString(v: unknown): string | undefined {
  return typeof v === "string" ? v : undefined;
}

function clampPositiveInt(v: number | undefined): number | undefined {
  if (typeof v !== "number" || !Number.isFinite(v)) return undefined;
  const n = Math.max(0, Math.round(v));
  return n;
}

export async function analyzeScreenshot(imageBuffer: Buffer, mimeType?: string): Promise<RawAnalysis> {
  const meta = await sharp(imageBuffer).metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;

  const issues: AuditIssue[] = [];

  const enableGeminiVision = process.env.ENABLE_GEMINI_VISION === "true";
  if (enableGeminiVision && typeof mimeType === "string" && mimeType.length) {
    const prompt =
      "You are a UI/UX expert auditor. Analyze this UI screenshot and return JSON with: " +
      "textElements: [{content,fontSize,color,x,y,width,height,contrast}], " +
      "colorPalette: [hex], " +
      "issues: [{type,severity,description,location:{x,y,width,height}}]. " +
      "Use pixel coordinates relative to the image.";

    let visionBuffer = imageBuffer;
    let visionMimeType = mimeType;

    try {
      visionBuffer = await sharp(imageBuffer)
        .resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toBuffer();
      visionMimeType = "image/jpeg";
    } catch {
      visionBuffer = imageBuffer;
      visionMimeType = mimeType;
    }

    const imageBase64 = visionBuffer.toString("base64");
    const jsonText = await visionJson({ prompt, imageBase64, mimeType: visionMimeType });
    if (typeof jsonText === "string") {
      const parsed = (() => {
        try {
          return JSON.parse(jsonText) as unknown;
        } catch {
          return null;
        }
      })();

      if (isRecord(parsed)) {
        const rawIssues = Array.isArray(parsed.issues) ? parsed.issues : [];
        rawIssues.forEach((ri, idx) => {
          if (!isRecord(ri)) return;
          const severity = toString(ri.severity);
          const sev = severity === "high" || severity === "medium" || severity === "low" ? severity : "low";
          const description = toString(ri.description) ?? "Issue detected.";
          const location = isRecord(ri.location) ? ri.location : null;
          const x = clampPositiveInt(toNumber(location?.x));
          const y = clampPositiveInt(toNumber(location?.y));
          const w = clampPositiveInt(toNumber(location?.width));
          const h = clampPositiveInt(toNumber(location?.height));

          issues.push({
            id: `${toString(ri.type) ?? "issue"}-${idx}`,
            severity: sev,
            message: description,
            coords:
              typeof x === "number" && typeof y === "number" && typeof w === "number" && typeof h === "number"
                ? { x, y, w: Math.max(1, w), h: Math.max(1, h) }
                : undefined,
          });
        });

        const textElements = Array.isArray(parsed.textElements) ? parsed.textElements : [];
        const normalizedTextElements: TextElement[] = textElements
          .map((te) => {
            if (!isRecord(te)) return null;
            const content = toString(te.content) ?? "";
            if (!content.trim()) return null;
            const normalized: TextElement = {
              content,
              fontSize: toNumber(te.fontSize),
              color: toString(te.color),
              x: toNumber(te.x),
              y: toNumber(te.y),
              width: toNumber(te.width),
              height: toNumber(te.height),
              contrast:
                typeof te.contrast === "number" || typeof te.contrast === "string" ? te.contrast : undefined,
            };
            return normalized;
          })
          .filter((v): v is TextElement => v !== null);

        const ocrText = normalizedTextElements.map((t: TextElement) => t.content).join("\n");
        const colorPalette = Array.isArray(parsed.colorPalette)
          ? parsed.colorPalette.filter((c): c is string => typeof c === "string")
          : undefined;

        return {
          image: { width, height },
          ocrText: ocrText.trim().length ? ocrText : undefined,
          issues: issues.length
            ? issues
            : [
                {
                  id: "gemini-no-issues",
                  severity: "low",
                  message: "Gemini analysis completed. No issues were returned.",
                },
              ],
          colorPalette,
          textElements: normalizedTextElements.length ? normalizedTextElements : undefined,
        };
      }
    }
  }

  const enableOcr = process.env.ENABLE_OCR === "true";
  if (enableOcr) {
    const ocr = await runOcr(imageBuffer);
    issues.push({
      id: "ocr-summary",
      severity: "low",
      message: ocr.text.length
        ? "Extracted text detected on screenshot."
        : "No text detected on screenshot.",
    });

    const wordIssues = ocr.words
      .map((w, idx) => issueFromWord(w, idx))
      .filter((i): i is AuditIssue => Boolean(i));

    issues.push(...wordIssues);

    return {
      image: { width, height },
      ocrText: ocr.text,
      words: ocr.words,
      issues,
    };
  }

  issues.push({
    id: "ocr-disabled",
    severity: "low",
    message: "OCR is disabled. Enable it by setting ENABLE_OCR=true.",
  });

  return {
    image: { width, height },
    issues,
  };
}
