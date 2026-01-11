import Link from "next/link";
import { connectToDb } from "@/lib/db";
import { requireAuthenticatedUser } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";
import { Audit } from "@/models/Audit";

export default async function DashboardPage() {
  const user = await requireAuthenticatedUser();
  await connectToDb();

  const audits = await Audit.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .select({ _id: 1, status: 1, styleChoice: 1, createdAt: 1 })
    .lean();

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-zinc-900">Dashboard</h1>
            <p className="text-sm text-zinc-600">Signed in as {user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/audit/new"
              className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white"
            >
              New audit
            </Link>
            <LogoutButton />
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-zinc-200 bg-white">
          <div className="border-b border-zinc-200 px-4 py-3 text-sm font-medium text-zinc-900">
            Your audits
          </div>
          <div className="divide-y divide-zinc-200">
            {audits.map((a) => (
              <Link
                key={a._id.toString()}
                href={`/audit/${a._id.toString()}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-zinc-50"
              >
                <div>
                  <div className="text-sm font-medium text-zinc-900">Audit</div>
                  <div className="text-xs text-zinc-600">
                    {new Date(a.createdAt as unknown as string).toLocaleString()} • {a.styleChoice}
                  </div>
                </div>
                <div className="text-sm text-zinc-700">{a.status}</div>
              </Link>
            ))}

            {audits.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-zinc-600">
                No audits yet. Create your first one.
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
