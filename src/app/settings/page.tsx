import { requireAuthenticatedUser } from "@/lib/auth";
import AppShell from "@/components/AppShell";

export default async function SettingsPage() {
  const user = await requireAuthenticatedUser();

  return (
    <AppShell title="Settings" subtitle={`Signed in as ${user.email}`}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-5">
          <div className="text-sm font-medium text-zinc-100">Preferences</div>
          <div className="mt-4 space-y-4">
            <div>
              <div className="text-sm font-medium text-zinc-200">Default style</div>
              <div className="mt-1 text-sm text-zinc-500">Used when starting a new audit.</div>
              <div className="mt-3 inline-flex w-full rounded-lg border border-zinc-800 bg-zinc-950 p-1">
                {(["modern", "minimal", "brand"] as const).map((v) => (
                  <div
                    key={v}
                    className="flex-1 rounded-md px-3 py-2 text-center text-sm font-medium text-zinc-400"
                  >
                    {v}
                  </div>
                ))}
              </div>
              <div className="mt-2 text-xs text-zinc-500">Coming soon: saved preferences.</div>
            </div>

            <div>
              <div className="text-sm font-medium text-zinc-200">Export target</div>
              <div className="mt-2 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-400">
                Tailwind (default)
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-5">
          <div className="text-sm font-medium text-zinc-100">About</div>
          <div className="mt-3 text-sm text-zinc-400">
            UI Tuner audits screenshots and generates export-ready suggestions.
          </div>
        </div>
      </div>
    </AppShell>
  );
}
