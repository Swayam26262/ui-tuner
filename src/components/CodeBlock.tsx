"use client";

import { useMemo, useState } from "react";

function joinLines(input: string) {
  return input.endsWith("\n") ? input : `${input}\n`;
}

export default function CodeBlock(props: {
  title: string;
  code: string;
  emptyText?: string;
}) {
  const [toast, setToast] = useState<string | null>(null);

  const normalized = useMemo(() => joinLines(props.code || ""), [props.code]);
  const showCode = normalized.trim().length > 0;

  async function copy() {
    try {
      await navigator.clipboard.writeText(normalized);
      setToast("Copied");
      setTimeout(() => setToast(null), 1400);
    } catch {
      setToast("Copy failed");
      setTimeout(() => setToast(null), 1400);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-dark)] bg-[var(--card-dark)] shadow-xl">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-dark)] bg-slate-900/30 px-4 py-3">
        <div className="text-sm font-medium text-slate-100">{props.title}</div>
        <button
          type="button"
          onClick={copy}
          disabled={!showCode}
          className="rounded-lg border border-[var(--border-dark)] bg-slate-900/40 px-3 py-1.5 text-xs font-bold text-slate-200 outline-none transition-colors hover:bg-slate-900/70 disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
        >
          Copy
        </button>
      </div>
      <pre className="max-h-80 overflow-auto p-4 text-xs leading-relaxed text-slate-100">
        <code>{showCode ? normalized : props.emptyText ?? "(empty)"}</code>
      </pre>

      {toast ? (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white shadow-xl">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
