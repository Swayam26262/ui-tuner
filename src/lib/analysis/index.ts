import sharp from "sharp";
import { runOcr } from "@/lib/analysis/ocr";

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
  words?: {
    text: string;
    bbox: { x0: number; y0: number; x1: number; y1: number };
    confidence: number;
  }[];
};

type Word = NonNullable<RawAnalysis["words"]>[number];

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

export async function analyzeScreenshot(imageBuffer: Buffer): Promise<RawAnalysis> {
  const meta = await sharp(imageBuffer).metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;

  const issues: AuditIssue[] = [];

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
