"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import LogoutButton from "@/components/LogoutButton";

function NavLink(props: {
  href: string;
  label: string;
  activePrefixes?: string[];
  excludePaths?: string[];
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
      className={`flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 ${
        active
          ? "bg-zinc-900 text-zinc-50"
          : "text-zinc-300 hover:bg-zinc-900/60 hover:text-zinc-50"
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
}) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-zinc-900 bg-zinc-950 md:block">
          <div className="flex h-14 items-center px-4">
            <Link
              href="/audits"
              className="flex items-center"
            >
              <Image
                src="/Logo/image-removebg-preview.png"
                alt="UI-Tuner"
                width={140}
                height={32}
                priority
                className="h-7 w-auto"
              />
            </Link>
          </div>
          <nav className="px-3 py-3">
            <div className="space-y-1">
              <NavLink href="/audit/new" label="New audit" />
              <NavLink
                href="/audits"
                label="Audits"
                activePrefixes={["/audit/"]}
                excludePaths={["/audit/new"]}
              />
              <NavLink href="/exports" label="Exports" />
              <NavLink href="/settings" label="Settings" />
            </div>
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="sticky top-0 z-10 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur">
            <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4">
              <div className="md:hidden">
                <Link href="/audits" className="flex items-center" aria-label="UI-Tuner">
                  <Image
                    src="/Logo/image-removebg-preview.png"
                    alt="UI-Tuner"
                    width={120}
                    height={28}
                    priority
                    className="h-6 w-auto"
                  />
                </Link>
              </div>

              <div className="min-w-0 flex-1">
                <label className="sr-only" htmlFor="global-search">
                  Search audits
                </label>
                <input
                  id="global-search"
                  placeholder="Search audits…"
                  className="w-full max-w-md rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
                />
              </div>

              <div className="flex items-center gap-2">
                {props.headerActions}
                <LogoutButton />
              </div>
            </div>
          </div>

          <main className="mx-auto w-full max-w-6xl px-4 py-6">
            {props.title ? (
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h1 className="text-lg font-semibold tracking-tight text-zinc-50">
                    {props.title}
                  </h1>
                  {props.subtitle ? (
                    <p className="mt-1 text-sm text-zinc-400">{props.subtitle}</p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {props.children}
          </main>
        </div>
      </div>
    </div>
  );
}
