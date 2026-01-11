"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AppShell from "@/components/AppShell";

type CreateAuditResponse = {
  audit?: {
    id?: string;
  };
  error?: string;
};

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function getAuditIdFromResponse(v: unknown): string | null {
  if (!isObject(v)) return null;
  const audit = v.audit;
  if (!isObject(audit)) return null;
  const id = audit.id;
  return typeof id === "string" && id.length ? id : null;
}

export default function NewAuditPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [styleChoice, setStyleChoice] = useState("modern");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!file) {
      setError("Please select a screenshot.");
      return;
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("styleChoice", styleChoice);

      const res = await fetch("/api/audits", {
        method: "POST",
        body: form,
      });

      const body: unknown = await res.json().catch(() => null);
      const parsed = (isObject(body) ? (body as CreateAuditResponse) : null);

      if (!res.ok) {
        setError(parsed?.error ?? "Upload failed");
        return;
      }

      const id = getAuditIdFromResponse(body);
      if (!id) {
        setError("Unexpected response");
        return;
      }

      router.push(`/audit/${id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell
      title="New audit"
      subtitle="Upload a screenshot to generate an instant UI audit and export-ready fixes."
    >
      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-5">
            <div className="text-sm font-medium text-zinc-100">Screenshot</div>
            <div className="mt-1 text-sm text-zinc-500">PNG/JPEG/WebP up to 5MB.</div>

            <label
              className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950 px-6 py-10 text-center outline-none transition-colors hover:border-zinc-700 hover:bg-zinc-900/20 focus-within:ring-2 focus-within:ring-indigo-500/50"
            >
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setFile(f);
                  setPreviewUrl(f ? URL.createObjectURL(f) : null);
                }}
                className="sr-only"
                required
              />
              <div className="text-sm font-medium text-zinc-200">
                Drag and drop or click to upload
              </div>
              <div className="mt-1 text-xs text-zinc-500">Tip: use a full-page screenshot for best results.</div>
            </label>
          </div>

          <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-5">
            <div className="text-sm font-medium text-zinc-100">Style</div>
            <div className="mt-3 inline-flex w-full rounded-lg border border-zinc-800 bg-zinc-950 p-1">
              {([
                { v: "modern", label: "Modern" },
                { v: "minimal", label: "Minimal" },
                { v: "brand", label: "Brand" },
              ] as const).map((opt) => {
                const active = styleChoice === opt.v;
                return (
                  <button
                    key={opt.v}
                    type="button"
                    onClick={() => setStyleChoice(opt.v)}
                    className={`flex-1 rounded-md px-3 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
                      active
                        ? "bg-zinc-900 text-zinc-50"
                        : "text-zinc-300 hover:bg-zinc-900/40 hover:text-zinc-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 text-xs text-zinc-500">
              Regenerate later with a different style without re-uploading.
            </div>
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-900 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center rounded-md bg-zinc-50 px-4 py-2.5 text-sm font-medium text-zinc-900 outline-none transition-colors hover:bg-white disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-indigo-500/50"
          >
            {loading ? "Analyzing…" : "Run audit"}
          </button>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-5">
            <div className="text-sm font-medium text-zinc-100">Preview</div>
            <div className="mt-3 overflow-hidden rounded-xl border border-zinc-900 bg-zinc-950">
              {previewUrl ? (
                <Image
                  src={previewUrl}
                  alt="Screenshot preview"
                  width={1200}
                  height={800}
                  className="h-auto w-full"
                  unoptimized
                />
              ) : (
                <div className="flex h-64 items-center justify-center text-sm text-zinc-500">
                  Upload a screenshot to preview it here.
                </div>
              )}
            </div>
          </div>
        </div>
      </form>
    </AppShell>
  );
}
