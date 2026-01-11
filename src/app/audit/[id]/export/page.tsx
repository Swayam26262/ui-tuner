import Link from "next/link";
import AppShell from "@/components/AppShell";
import CodeBlock from "@/components/CodeBlock";
import { connectToDb } from "@/lib/db";
import { requireAuthenticatedUser } from "@/lib/auth";
import { Audit } from "@/models/Audit";

function prettyJson(v: unknown) {
  try {
    return JSON.stringify(v, null, 2);
  } catch {
    return "";
  }
}

export default async function AuditExportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuthenticatedUser();
  const { id } = await params;

  await connectToDb();
  const audit = await Audit.findById(id).lean();

  if (!audit || audit.userId.toString() !== user.id) {
    return (
      <AppShell title="Export" subtitle="Audit not found." userEmail={user.email}>
        <div className="rounded-2xl border border-[var(--border-dark)] bg-[var(--card-dark)] p-6 shadow-xl">
          <div className="text-sm text-slate-300">This audit doesn’t exist or you don’t have access.</div>
          <div className="mt-4">
            <Link className="text-sm font-bold text-[var(--primary)] hover:underline" href="/audits">
              Back to audits
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const css =
    typeof audit.resultJson?.suggestions?.css === "string" ? audit.resultJson.suggestions.css : "";
  const tailwind =
    typeof audit.resultJson?.suggestions?.tailwind === "string" ? audit.resultJson.suggestions.tailwind : "";
  const tokens = prettyJson(audit.resultJson?.suggestions?.tokens ?? null);

  return (
    <AppShell title="Export" subtitle="Copy output into your codebase." userEmail={user.email}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link className="text-sm font-bold text-slate-300 hover:text-white" href={`/audit/${audit._id.toString()}`}>
          ← Back to audit
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <CodeBlock title="Tailwind" code={tailwind} emptyText="(no tailwind output)" />
        <CodeBlock title="CSS" code={css} emptyText="(no css output)" />
        <CodeBlock title="Tokens (JSON)" code={tokens} emptyText="null" />
      </div>
    </AppShell>
  );
}
