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

export default async function ExportsPage() {
  const user = await requireAuthenticatedUser();
  await connectToDb();

  const latest = await Audit.findOne({ userId: user.id, status: "done" })
    .sort({ createdAt: -1 })
    .select({ _id: 1, resultJson: 1, createdAt: 1 })
    .lean();

  const css =
    typeof latest?.resultJson?.suggestions?.css === "string" ? latest.resultJson.suggestions.css : "";
  const tokens = prettyJson(latest?.resultJson?.suggestions?.tokens ?? null);
  const tailwind =
    typeof latest?.resultJson?.suggestions?.tailwind === "string" ? latest.resultJson.suggestions.tailwind : "";

  return (
    <AppShell
      title="Exports"
      subtitle="Copy Tailwind-native output from your latest audit."
    >
      <div className="space-y-4">
        {latest ? (
          <div className="rounded-xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm text-zinc-400">
            Latest completed audit: {new Date(latest.createdAt as unknown as string).toLocaleString()} •{" "}
            <Link className="text-zinc-200 underline underline-offset-4" href={`/audit/${latest._id.toString()}/export`}>
              Open export view
            </Link>
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-900 bg-zinc-950 px-4 py-6 text-sm text-zinc-400">
            No completed audits yet. Run an audit to unlock exports.
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <CodeBlock title="Tailwind" code={tailwind} emptyText="(run an audit to generate Tailwind output)" />
          <CodeBlock title="CSS" code={css} emptyText="(run an audit to generate CSS output)" />
          <CodeBlock title="Tokens (JSON)" code={tokens} emptyText="null" />
        </div>
      </div>
    </AppShell>
  );
}
