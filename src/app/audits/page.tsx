import Link from "next/link";
import AppShell from "@/components/AppShell";
import { connectToDb } from "@/lib/db";
import { requireAuthenticatedUser } from "@/lib/auth";
import { Audit } from "@/models/Audit";

export default async function AuditsPage() {
  const user = await requireAuthenticatedUser();
  await connectToDb();

  const audits = await Audit.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .select({ _id: 1, status: 1, styleChoice: 1, createdAt: 1 })
    .lean();

  return (
    <AppShell title="Audits" subtitle={`Signed in as ${user.email}`}> 
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-zinc-400">Review past audits and regenerate styles.</div>
          <Link
            href="/audit/new"
            className="rounded-md bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-900 outline-none transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-indigo-500/50"
          >
            New audit
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border border-zinc-900 bg-zinc-950">
          <div className="border-b border-zinc-900 px-4 py-3 text-sm font-medium text-zinc-100">
            History
          </div>

          <div className="divide-y divide-zinc-900">
            {audits.map((a) => (
              <Link
                key={a._id.toString()}
                href={`/audit/${a._id.toString()}`}
                className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-zinc-900/40"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-zinc-100">Audit</div>
                  <div className="mt-0.5 text-xs text-zinc-500">
                    {new Date(a.createdAt as unknown as string).toLocaleString()} • {a.styleChoice}
                  </div>
                </div>
                <div className="shrink-0 rounded-full border border-zinc-800 bg-zinc-950 px-2 py-1 text-xs text-zinc-300">
                  {a.status}
                </div>
              </Link>
            ))}

            {audits.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <div className="text-sm font-medium text-zinc-100">No audits yet</div>
                <div className="mt-1 text-sm text-zinc-500">
                  Upload your first screenshot to get an instant audit.
                </div>
                <div className="mt-4">
                  <Link
                    href="/audit/new"
                    className="inline-flex rounded-md bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-900 outline-none transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-indigo-500/50"
                  >
                    Create an audit
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
