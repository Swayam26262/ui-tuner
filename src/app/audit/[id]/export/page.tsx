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
      <AppShell title="Export" subtitle="Audit not found.">
        <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-6">
          <div className="text-sm text-zinc-300">This audit doesn’t exist or you don’t have access.</div>
          <div className="mt-4">
            <Link className="text-sm font-medium text-zinc-100" href="/audits">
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
    <AppShell title="Export" subtitle="Copy output into your codebase.">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link className="text-sm font-medium text-zinc-200" href={`/audit/${audit._id.toString()}`}>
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
