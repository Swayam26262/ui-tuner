import { requireAuthenticatedUser } from "@/lib/auth";
import AppShell from "@/components/AppShell";

export default async function SettingsPage() {
  const user = await requireAuthenticatedUser();

  return (
    <AppShell
      title="Account Settings"
      subtitle="Manage your profile and brand configuration."
      userEmail={user.email}
    >
      <div className="mx-auto w-full max-w-4xl">
        <section>
          <div className="mb-6">
            <h2 className="font-display mb-1 text-2xl font-extrabold">Profile Settings</h2>
            <p className="text-sm text-slate-400">
              Update your personal information and public profile details.
            </p>
          </div>

          <div className="mb-8 rounded-2xl border border-[var(--border-dark)] bg-[var(--card-dark)] p-6 shadow-xl sm:p-8">
            <div className="mb-8 flex flex-col gap-6 border-b border-[var(--border-dark)] pb-8 sm:flex-row sm:items-start sm:gap-10">
              <div className="relative">
                <div className="relative flex size-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-slate-700 bg-gradient-to-tr from-slate-800 to-slate-700">
                  <span className="material-symbols-outlined text-4xl text-slate-500">person</span>
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity hover:opacity-100">
                    <span className="material-symbols-outlined text-white">photo_camera</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-slate-300">Full Name</label>
                  <input
                    className="w-full max-w-md rounded-lg border border-[var(--border-dark)] bg-slate-900/50 px-4 py-2.5 text-white transition-all focus:border-transparent focus:ring-2 focus:ring-[var(--primary)]"
                    placeholder="e.g. Jane Doe"
                    type="text"
                    defaultValue={""}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-slate-300">Email Address</label>
                  <input
                    className="w-full max-w-md rounded-lg border border-[var(--border-dark)] bg-slate-900/50 px-4 py-2.5 text-white transition-all focus:border-transparent focus:ring-2 focus:ring-[var(--primary)]"
                    placeholder="e.g. jane@ui-tuner.com"
                    type="email"
                    defaultValue={user.email}
                    readOnly
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-300">Job Title</label>
                <input
                  className="rounded-lg border border-[var(--border-dark)] bg-slate-900/50 px-4 py-2.5 text-white transition-all focus:border-transparent focus:ring-2 focus:ring-[var(--primary)]"
                  type="text"
                  defaultValue={""}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-300">Company</label>
                <input
                  className="rounded-lg border border-[var(--border-dark)] bg-slate-900/50 px-4 py-2.5 text-white transition-all focus:border-transparent focus:ring-2 focus:ring-[var(--primary)]"
                  type="text"
                  defaultValue={""}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mt-12">
          <div className="mb-6">
            <h2 className="font-display mb-1 text-2xl font-extrabold">Brand Configuration</h2>
            <p className="text-sm text-slate-400">
              Define your brand colors for the AI to prioritize during audits.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-dark)] bg-[var(--card-dark)] p-6 shadow-xl sm:p-8">
            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <h3 className="font-display mb-4 text-lg font-semibold text-white">Primary Theme</h3>
                <div className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-slate-300">Primary Color</label>
                    <div className="flex items-center gap-3 rounded-lg border border-[var(--border-dark)] bg-slate-900/50 p-2">
                      <div className="size-10 rounded bg-[var(--primary)] border border-white/10" />
                      <input
                        className="flex-1 border-none bg-transparent font-body uppercase text-white focus:ring-0"
                        type="text"
                        defaultValue="#0053FF"
                        readOnly
                      />
                      <span className="material-symbols-outlined text-sm text-slate-500">palette</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-slate-300">Secondary Color</label>
                    <div className="flex items-center gap-3 rounded-lg border border-[var(--border-dark)] bg-slate-900/50 p-2">
                      <div className="size-10 rounded bg-purple-500 border border-white/10" />
                      <input
                        className="flex-1 border-none bg-transparent font-body uppercase text-white focus:ring-0"
                        type="text"
                        defaultValue="#A855F7"
                        readOnly
                      />
                      <span className="material-symbols-outlined text-sm text-slate-500">palette</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-display mb-4 text-lg font-semibold text-white">Accent & Functional</h3>
                <div className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-slate-300">Accent Color</label>
                    <div className="flex items-center gap-3 rounded-lg border border-[var(--border-dark)] bg-slate-900/50 p-2">
                      <div className="size-10 rounded bg-emerald-500 border border-white/10" />
                      <input
                        className="flex-1 border-none bg-transparent font-body uppercase text-white focus:ring-0"
                        type="text"
                        defaultValue="#10B981"
                        readOnly
                      />
                      <span className="material-symbols-outlined text-sm text-slate-500">palette</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-slate-300">Background Dark</label>
                    <div className="flex items-center gap-3 rounded-lg border border-[var(--border-dark)] bg-slate-900/50 p-2">
                      <div className="size-10 rounded bg-[var(--background-dark)] border border-white/10" />
                      <input
                        className="flex-1 border-none bg-transparent font-body uppercase text-white focus:ring-0"
                        type="text"
                        defaultValue="#0A0A0C"
                        readOnly
                      />
                      <span className="material-symbols-outlined text-sm text-slate-500">palette</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-4 border-t border-[var(--border-dark)] pt-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[var(--primary)]">info</span>
                <p className="text-xs text-slate-400">
                  These colors will be used as the target palette for WCAG contrast fixes.
                </p>
              </div>
              <button
                className="rounded-lg border border-[var(--border-dark)] bg-slate-800 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-slate-700"
                type="button"
              >
                Reset to Default
              </button>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-4 py-8">
          <button className="text-sm font-bold text-slate-400 transition-colors hover:text-white" type="button">
            Discard
          </button>
          <button
            className="rounded-xl bg-[var(--primary)] px-10 py-3 text-sm font-bold text-white shadow-2xl shadow-[var(--primary)]/40 transition-all hover:scale-[1.02]"
            type="button"
          >
            Save Changes
          </button>
        </div>
      </div>
    </AppShell>
  );
}
