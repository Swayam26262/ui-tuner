import Link from "next/link";
import { requireAuthenticatedUser } from "@/lib/auth";
import AppShell from "@/components/AppShell";
import { connectToDb } from "@/lib/db";
import { Audit } from "@/models/Audit";

export default async function AuditsPage() {
  const user = await requireAuthenticatedUser();
  await connectToDb();

  const audits = await Audit.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .select({ _id: 1, status: 1, styleChoice: 1, createdAt: 1 })
    .lean();

  return (
    <AppShell
      title="Audits"
      subtitle="Review and manage your previous audits."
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
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="font-display text-2xl font-extrabold">Audit History</h3>
            <p className="mt-1 text-sm text-slate-400">
              Review and manage your previous UI optimization reports.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-xl text-slate-500">
                search
              </span>
              <input
                className="w-full rounded-lg border border-[var(--border-dark)] bg-slate-900/50 py-2 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-600 focus:border-transparent focus:ring-2 focus:ring-[var(--primary)] sm:w-64"
                placeholder="Search audits..."
                type="text"
              />
            </div>
            <Link
              href="/audit/new"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/20 transition-all hover:brightness-110 sm:hidden"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              New Audit
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[var(--border-dark)] bg-[var(--card-dark)] shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--border-dark)] bg-slate-900/30">
                  <th className="whitespace-nowrap px-6 py-4 text-xs font-bold uppercase tracking-widest text-slate-500">
                    Status
                  </th>
                  <th className="whitespace-nowrap px-6 py-4 text-xs font-bold uppercase tracking-widest text-slate-500">
                    Audit
                  </th>
                  <th className="whitespace-nowrap px-6 py-4 text-xs font-bold uppercase tracking-widest text-slate-500">
                    Timestamp
                  </th>
                  <th className="whitespace-nowrap px-6 py-4 text-xs font-bold uppercase tracking-widest text-slate-500">
                    Style
                  </th>
                  <th className="whitespace-nowrap px-6 py-4 text-right text-xs font-bold uppercase tracking-widest text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-dark)]">
                {audits.map((a) => {
                  const id = a._id.toString();
                  const created = new Date(a.createdAt as unknown as string).toLocaleString();
                  const status = String(a.status ?? "processing");
                  const statusBadge =
                    status === "done"
                      ? "rounded-full bg-green-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-green-500"
                      : status === "failed"
                        ? "rounded-full bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-400"
                        : "rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-400";

                  return (
                    <tr key={id} className="transition-colors hover:bg-slate-800/30">
                      <td className="px-6 py-4">
                        <span className={statusBadge}>{status}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-slate-100">Audit</div>
                        <div className="text-[10px] text-slate-500">
                          {status === "processing" ? "Analyzing elements..." : "Ready"}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-400">{created}</td>
                      <td className="px-6 py-4">
                        <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                          {a.styleChoice}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {status === "processing" ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                            Processing <span className="material-symbols-outlined text-sm animate-spin">refresh</span>
                          </span>
                        ) : (
                          <Link
                            href={`/audit/${id}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline"
                          >
                            View Details <span className="material-symbols-outlined text-sm">chevron_right</span>
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {audits.length === 0 ? (
                  <tr>
                    <td className="px-6 py-10 text-center text-sm text-slate-400" colSpan={5}>
                      No audits yet. Create your first one.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
