import Link from "next/link";
import { connectToDb } from "@/lib/db";
import { requireAuthenticatedUser } from "@/lib/auth";
import { Audit } from "@/models/Audit";
import AppShell from "@/components/AppShell";

export default async function DashboardPage() {
  const user = await requireAuthenticatedUser();
  await connectToDb();

  const audits = await Audit.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .select({ _id: 1, status: 1, styleChoice: 1, createdAt: 1 })
    .lean();

  return (
    <AppShell
      title="Dashboard"
      subtitle="Quick overview of your recent audits."
      userEmail={user.email}
      headerActions={
        <Link
          href="/audit/new"
          className="hidden rounded-lg bg-[var(--primary)] px-5 py-2 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/20 transition-all hover:brightness-110 sm:inline-flex"
        >
          New Audit
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm text-slate-400">Signed in as {user.email}</div>
          <Link
            href="/audit/new"
            className="inline-flex rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/20 transition-all hover:brightness-110 sm:hidden"
          >
            New Audit
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[var(--border-dark)] bg-[var(--card-dark)] shadow-xl">
          <div className="border-b border-[var(--border-dark)] bg-slate-900/30 px-6 py-4 text-xs font-bold uppercase tracking-widest text-slate-500">
            Your audits
          </div>
          <div className="divide-y divide-[var(--border-dark)]">
            {audits.map((a) => (
              <Link
                key={a._id.toString()}
                href={`/audit/${a._id.toString()}`}
                className="flex items-center justify-between gap-3 px-6 py-4 transition-colors hover:bg-slate-800/30"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-100">Audit</div>
                  <div className="mt-0.5 truncate text-xs text-slate-500">
                    {new Date(a.createdAt as unknown as string).toLocaleString()} • {a.styleChoice}
                  </div>
                </div>
                <div className="shrink-0 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  {a.status}
                </div>
              </Link>
            ))}

            {audits.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-slate-400">
                No audits yet. Create your first one.
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
