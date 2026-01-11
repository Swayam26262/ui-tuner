"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AnnotatedImage from "@/components/AnnotatedImage";
import CodeBlock from "@/components/CodeBlock";
import type { AuditIssue, RawAnalysis } from "@/lib/analysis";
import type { ResultJson } from "@/lib/suggestions";

type Audit = {
  id: string;
  status: "processing" | "done" | "failed";
  styleChoice: string;
  imageUrl: string;
  resultJson: ResultJson | null;
  rawAnalysis: RawAnalysis | null;
};

type RegenerateResponse = { audit: Audit };

function isRegenerateResponse(v: unknown): v is RegenerateResponse {
  return (
    typeof v === "object" &&
    v !== null &&
    "audit" in v &&
    typeof (v as { audit?: unknown }).audit === "object" &&
    (v as { audit?: unknown }).audit !== null
  );
}

function prettyJson(v: unknown) {
  try {
    return JSON.stringify(v, null, 2);
  } catch {
    return "";
  }
}

export default function AuditDetailClient(props: { audit: Audit }) {
  const [audit, setAudit] = useState(props.audit);
  const [activeIssueId, setActiveIssueId] = useState<string | null>(null);
  const [styleChoice, setStyleChoice] = useState(audit.styleChoice || "modern");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const rawAnalysis = audit.resultJson?.rawAnalysis ?? audit.rawAnalysis;
  const issues: AuditIssue[] = rawAnalysis?.issues ?? [];

  const cssText =
    typeof audit.resultJson?.suggestions?.css === "string" ? audit.resultJson.suggestions.css : "";
  const tokensText = useMemo(
    () => prettyJson(audit.resultJson?.suggestions?.tokens ?? null),
    [audit.resultJson]
  );

  const tailwindText =
    typeof audit.resultJson?.suggestions?.tailwind === "string" ? audit.resultJson.suggestions.tailwind : "";

  useEffect(() => {
    if (audit.status !== "processing") return;

    let cancelled = false;
    const id = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/audits/${audit.id}`, { method: "GET" });
        if (!res.ok) return;
        const body = (await res.json().catch(() => null)) as { audit?: Audit } | null;
        if (cancelled) return;
        if (body?.audit?.status && body.audit.status !== "processing") {
          setAudit((prev) => ({ ...prev, ...body.audit }));
        }
      } catch {
        return;
      }
    }, 1500);

    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [audit.id, audit.status]);

  async function regenerate() {
    setLoading(true);
    try {
      const res = await fetch(`/api/audits/${audit.id}/regenerate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ styleChoice }),
      });

      if (!res.ok) {
        setToast("Regenerate failed");
        setTimeout(() => setToast(null), 1500);
        return;
      }

      const body: unknown = await res.json().catch(() => null);
      if (!isRegenerateResponse(body)) {
        setToast("Unexpected response");
        setTimeout(() => setToast(null), 1500);
        return;
      }
      setAudit({ ...audit, ...body.audit });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-slate-400">Status: {audit.status}</div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="inline-flex w-full rounded-lg border border-[var(--border-dark)] bg-slate-900/40 p-1 sm:w-auto">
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
                  className={`rounded-md px-3 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 ${
                    active
                      ? "bg-[var(--primary)]/15 text-white"
                      : "text-slate-300 hover:bg-slate-900/60 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={regenerate}
            disabled={loading}
            className="rounded-lg border border-[var(--border-dark)] bg-slate-900/40 px-4 py-2 text-sm font-bold text-slate-200 outline-none transition-colors hover:bg-slate-900/70 disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
          >
            {loading ? "Working…" : "Regenerate"}
          </button>

          <Link
            href={`/audit/${audit.id}/export`}
            className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/20 transition-all hover:brightness-110"
          >
            Export
          </Link>
        </div>
      </div>

      {audit.status === "processing" ? (
        <div className="rounded-2xl border border-[var(--border-dark)] bg-[var(--card-dark)] px-4 py-6 text-sm text-slate-400 shadow-xl">
          Analyzing screenshot… this usually takes a few seconds.
        </div>
      ) : null}

      {audit.status === "failed" ? (
        <div className="rounded-2xl border border-rose-900 bg-rose-950/30 px-4 py-4 text-sm text-rose-200 shadow-xl">
          Audit failed. Try regenerating or uploading a different screenshot.
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <AnnotatedImage
            imageUrl={audit.imageUrl}
            imageWidth={rawAnalysis?.image?.width ?? 1200}
            imageHeight={rawAnalysis?.image?.height ?? 800}
            issues={issues}
            activeIssueId={activeIssueId}
            onSelectIssue={setActiveIssueId}
          />
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-medium text-zinc-100">Issues</div>
              <div className="text-xs text-zinc-500">{issues.length} found</div>
            </div>
            <div className="mt-3 space-y-2">
              {issues.map((i, idx: number) => {
                const active = activeIssueId === i.id;
                const sev = i.severity;
                const sevColor =
                  sev === "high"
                    ? "text-rose-200 border-rose-900"
                    : sev === "medium"
                      ? "text-amber-200 border-amber-900"
                      : "text-sky-200 border-sky-900";

                return (
                  <button
                    key={i.id ?? idx}
                    type="button"
                    onClick={() => setActiveIssueId(i.id)}
                    className={`w-full rounded-lg border px-3 py-2 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
                      active ? "border-zinc-700 bg-zinc-900/40" : "border-zinc-900 hover:bg-zinc-900/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-zinc-100">#{idx + 1}</div>
                        <div className="mt-1 text-sm text-zinc-300">{i.message}</div>
                      </div>
                      <div className={`shrink-0 rounded-full border px-2 py-0.5 text-xs ${sevColor}`}>{sev}</div>
                    </div>
                  </button>
                );
              })}
              {issues.length === 0 ? (
                <div className="text-sm text-zinc-500">No issues detected.</div>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-5">
            <div className="text-sm font-medium text-zinc-100">Copy suggestions</div>
            <div className="mt-3 space-y-3">
              {(audit.resultJson?.suggestions?.copy ?? []).slice(0, 8).map((c, idx: number) => (
                <div key={idx} className="rounded-lg border border-zinc-900 bg-zinc-950 p-3">
                  <div className="text-xs font-medium text-zinc-500">Suggested</div>
                  <div className="mt-1 text-sm text-zinc-100">{c.suggested}</div>
                  {c.reason ? <div className="mt-1 text-xs text-zinc-500">{c.reason}</div> : null}
                </div>
              ))}
              {!audit.resultJson?.suggestions?.copy || audit.resultJson.suggestions.copy.length === 0 ? (
                <div className="text-sm text-zinc-500">No copy suggestions available.</div>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <CodeBlock title="Tailwind" code={tailwindText} emptyText="(no tailwind output)" />
            <CodeBlock title="CSS" code={cssText} emptyText="(no css output)" />
            <CodeBlock title="Tokens (JSON)" code={tokensText} emptyText="null" />
          </div>
        </div>
      </div>

      {toast ? (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-md bg-zinc-900 px-3 py-2 text-sm text-white">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
