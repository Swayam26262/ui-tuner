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
      <AppShell title="Audit" subtitle="Audit not found." userEmail={user.email}>
        <div className="rounded-2xl border border-[var(--border-dark)] bg-[var(--card-dark)] p-6 shadow-xl">
          <div className="text-sm text-slate-300">Audit not found.</div>
          <div className="mt-4">
            <Link className="text-sm font-bold text-[var(--primary)] hover:underline" href="/audits">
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
      userEmail={user.email}
      headerActions={
        <Link
          href={`/audit/${audit._id.toString()}/export`}
          className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/20 transition-all hover:brightness-110"
        >
          Export
        </Link>
      }
    >
      <div className="mb-4">
        <Link className="text-sm font-bold text-slate-300 hover:text-white" href="/audits">
          <span className="mr-1">←</span> Audits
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
