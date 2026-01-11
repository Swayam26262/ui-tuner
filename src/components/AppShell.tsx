"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";
import LogoutButton from "@/components/LogoutButton";

function NavLink(props: {
  href: string;
  label: string;
  activePrefixes?: string[];
  excludePaths?: string[];
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const excluded = (props.excludePaths ?? []).some((p) => pathname === p);
  const active =
    !excluded &&
    (pathname === props.href ||
      pathname.startsWith(`${props.href}/`) ||
      (props.activePrefixes ?? []).some((p) => pathname.startsWith(p)));

  return (
    <Link
      href={props.href}
      onClick={props.onClick}
      className={`flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 ${
        active
          ? "border border-[var(--primary)]/20 bg-[var(--primary)]/10 text-[var(--primary)]"
          : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
      }`}
      aria-current={active ? "page" : undefined}
    >
      <span>{props.label}</span>
    </Link>
  );
}

export default function AppShell(props: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  headerActions?: ReactNode;
  userEmail?: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--background-dark)] font-body text-slate-100 selection:bg-[var(--primary)]/30">
      <div className="flex min-h-screen">
        <aside className="hidden h-screen w-64 shrink-0 border-r border-[var(--border-dark)] bg-[var(--background-dark)] md:fixed md:inset-y-0 md:flex md:flex-col">
          <div className="mb-8 flex items-center gap-3 p-6">
            <Link href="/audits" className="flex items-center" aria-label="UI-Tuner">
              <Image
                src="/Logo/image-removebg-preview.png"
                alt="UI-Tuner"
                width={150}
                height={34}
                priority
                className="h-8 w-auto"
              />
            </Link>
          </div>

          <nav className="flex-1 space-y-1 px-4">
            <NavLink href="/audit/new" label="New audit" />
            <NavLink
              href="/audits"
              label="Audits"
              activePrefixes={["/audit/"]}
              excludePaths={["/audit/new"]}
            />
            <NavLink href="/exports" label="Exports" />
            <NavLink href="/settings" label="Settings" />
          </nav>

          <div className="border-t border-[var(--border-dark)] p-4">
            <div className="flex items-center justify-between gap-3 rounded-lg p-2 transition-colors hover:bg-slate-800/50">
              <div className="min-w-0">
                {props.userEmail ? (
                  <p className="truncate text-xs font-semibold text-slate-200">{props.userEmail}</p>
                ) : (
                  <p className="truncate text-xs font-semibold text-slate-200">Account</p>
                )}
                <p className="truncate text-[10px] text-slate-500">Signed in</p>
              </div>
              <LogoutButton />
            </div>
          </div>
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 bg-black/60"
              onClick={() => setMobileOpen(false)}
            />
            <div className="absolute left-0 top-0 h-full w-80 max-w-[85vw] border-r border-[var(--border-dark)] bg-[var(--background-dark)]">
              <div className="flex items-center justify-between gap-3 p-4">
                <Link
                  href="/audits"
                  className="flex items-center"
                  aria-label="UI-Tuner"
                  onClick={() => setMobileOpen(false)}
                >
                  <Image
                    src="/Logo/image-removebg-preview.png"
                    alt="UI-Tuner"
                    width={120}
                    height={28}
                    priority
                    className="h-7 w-auto"
                  />
                </Link>
                <button
                  type="button"
                  aria-label="Close sidebar"
                  className="rounded-lg p-2 text-slate-300 transition-colors hover:bg-slate-800/50 hover:text-white"
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <nav className="space-y-1 px-4">
                <NavLink href="/audit/new" label="New audit" onClick={() => setMobileOpen(false)} />
                <NavLink
                  href="/audits"
                  label="Audits"
                  activePrefixes={["/audit/"]}
                  excludePaths={["/audit/new"]}
                  onClick={() => setMobileOpen(false)}
                />
                <NavLink href="/exports" label="Exports" onClick={() => setMobileOpen(false)} />
                <NavLink href="/settings" label="Settings" onClick={() => setMobileOpen(false)} />
              </nav>

              <div className="mt-6 border-t border-[var(--border-dark)] p-4">
                <div className="flex items-center justify-between gap-3 rounded-lg p-2 transition-colors hover:bg-slate-800/50">
                  <div className="min-w-0">
                    {props.userEmail ? (
                      <p className="truncate text-xs font-semibold text-slate-200">{props.userEmail}</p>
                    ) : (
                      <p className="truncate text-xs font-semibold text-slate-200">Account</p>
                    )}
                    <p className="truncate text-[10px] text-slate-500">Signed in</p>
                  </div>
                  <LogoutButton />
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div className="min-w-0 flex-1 md:ml-64">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[var(--border-dark)] bg-[var(--background-dark)]/80 px-4 backdrop-blur-md sm:px-10">
            <div className="min-w-0">
              <div className="flex items-center gap-2 md:hidden">
                <button
                  type="button"
                  aria-label="Open menu"
                  className="rounded-lg p-2 text-slate-300 transition-colors hover:bg-slate-800/50 hover:text-white"
                  onClick={() => setMobileOpen(true)}
                >
                  <span className="material-symbols-outlined">menu</span>
                </button>
                <Link href="/audits" className="flex items-center" aria-label="UI-Tuner">
                  <Image
                    src="/Logo/image-removebg-preview.png"
                    alt="UI-Tuner"
                    width={120}
                    height={28}
                    priority
                    className="h-7 w-auto"
                  />
                </Link>
              </div>
              {props.title ? (
                <div className="hidden md:block">
                  <h1 className="font-display text-xl font-extrabold">{props.title}</h1>
                  {props.subtitle ? (
                    <p className="mt-0.5 text-sm text-slate-400">{props.subtitle}</p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="flex items-center gap-3">
              {props.userEmail ? (
                <span className="hidden text-sm font-medium text-slate-400 sm:block">
                  {props.userEmail}
                </span>
              ) : null}
              {props.headerActions}
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-10 sm:py-10">
            {props.title ? (
              <div className="mb-6 md:hidden">
                <h1 className="font-display text-xl font-extrabold">{props.title}</h1>
                {props.subtitle ? (
                  <p className="mt-1 text-sm text-slate-400">{props.subtitle}</p>
                ) : null}
              </div>
            ) : null}

            {props.children}
          </main>
        </div>
      </div>
    </div>
  );
}
