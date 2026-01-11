import { createWorker, type RecognizeResult } from "tesseract.js";

export type OcrWord = {
  text: string;
  bbox: { x0: number; y0: number; x1: number; y1: number };
  confidence: number;
};

export type OcrResult = {
  text: string;
  words: OcrWord[];
};

function toWord(raw: { text: string; bbox: OcrWord["bbox"]; confidence: number }): OcrWord {
  return {
    text: raw.text,
    bbox: raw.bbox,
    confidence: raw.confidence,
  };
}

export async function runOcr(imageBuffer: Buffer): Promise<OcrResult> {
  const worker = await createWorker();
  try {
    const w = worker as unknown as Record<string, unknown>;
    const load = w["load"];
    if (typeof load === "function") {
      await (load as () => Promise<void>)();
    }
    const loadLanguage = w["loadLanguage"];
    const initialize = w["initialize"];
    const reinitialize = w["reinitialize"];
    if (typeof loadLanguage === "function") {
      await (loadLanguage as (lang: string) => Promise<void>)("eng");
    }
    if (typeof initialize === "function") {
      await (initialize as (lang: string) => Promise<void>)("eng");
    } else if (typeof reinitialize === "function") {
      await (reinitialize as (lang: string) => Promise<void>)("eng");
    }

    const result = (await worker.recognize(imageBuffer)) as RecognizeResult;
    const words = (result.data.words ?? [])
      .filter((w) => (w.text ?? "").trim().length > 0)
      .map((w) => toWord({ text: w.text, bbox: w.bbox, confidence: w.confidence }));

    return {
      text: (result.data.text ?? "").trim(),
      words,
    };
  } finally {
    await worker.terminate();
  }
}
