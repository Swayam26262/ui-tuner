import Link from "next/link";
import { connectToDb } from "@/lib/db";
import { requireAuthenticatedUser } from "@/lib/auth";
import { Audit } from "@/models/Audit";
import AuditDetailClient from "@/components/AuditDetailClient";
import AppShell from "@/components/AppShell";

export default async function AuditPage({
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
      <AppShell title="Audit" subtitle="Audit not found.">
        <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-6">
          <div className="text-sm text-zinc-300">Audit not found.</div>
          <div className="mt-4">
            <Link className="text-sm font-medium text-zinc-100" href="/audits">
              Back to audits
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Audit"
      subtitle={`Status: ${audit.status}`}
      headerActions={
        <Link
          href={`/audit/${audit._id.toString()}/export`}
          className="rounded-md bg-zinc-50 px-3 py-1.5 text-sm font-medium text-zinc-900 outline-none transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-indigo-500/50"
        >
          Export
        </Link>
      }
    >
      <div className="mb-4">
        <Link className="text-sm font-medium text-zinc-200" href="/audits">
          ← Audits
        </Link>
      </div>
      <AuditDetailClient
        audit={{
          id: audit._id.toString(),
          status: audit.status,
          styleChoice: audit.styleChoice,
          imageUrl: audit.imageUrl,
          resultJson: audit.resultJson ?? null,
          rawAnalysis: audit.rawAnalysis ?? null,
        }}
      />
    </AppShell>
  );
}
