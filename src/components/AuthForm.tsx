"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AuthForm(props: {
  mode: "login" | "signup";
  nextUrl?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = props.mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        props.mode === "login" ? { email, password } : { email, password, name: name || undefined };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(body?.error ?? "Request failed");
        return;
      }

      const next = props.nextUrl && props.nextUrl.startsWith("/") ? props.nextUrl : "/audits";
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass-card bg-[color-mix(in_srgb,var(--card-dark),transparent_20%)] rounded-2xl p-6 shadow-2xl sm:p-8">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-[var(--primary)] text-white">
          <span className="material-symbols-outlined text-2xl">auto_fix_high</span>
        </div>
        <h1 className="text-3xl font-display font-extrabold tracking-tight">
          {props.mode === "login" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-2 font-body text-slate-400">
          Audit your UI with the power of AI
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {props.mode === "signup" ? (
          <div className="space-y-1">
            <label className="ml-1 text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900/50 px-4 py-3 text-sm font-body text-white placeholder:text-slate-600 transition-all focus:border-[var(--primary)] focus:ring-[var(--primary)]"
              placeholder="Your name"
              autoComplete="name"
            />
          </div>
        ) : null}

        <div className="space-y-1">
          <label className="ml-1 text-xs font-extrabold uppercase tracking-wider text-slate-300">
            Email Address
          </label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/50 px-4 py-3 text-sm font-body text-white placeholder:text-slate-600 transition-all focus:border-[var(--primary)] focus:ring-[var(--primary)]"
            placeholder="name@company.com"
            autoComplete="email"
            type="email"
            required
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="ml-1 text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Password
            </label>
            <a className="text-[10px] font-extrabold text-[var(--primary)] hover:underline" href="#">
              Forgot password?
            </a>
          </div>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/50 px-4 py-3 text-sm font-body text-white placeholder:text-slate-600 transition-all focus:border-[var(--primary)] focus:ring-[var(--primary)]"
            placeholder="••••••••"
            autoComplete={props.mode === "login" ? "current-password" : "new-password"}
            type="password"
            required
          />
        </div>

        {error ? (
          <div className="rounded-lg border border-rose-900 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] py-3 font-body font-extrabold text-white shadow-lg shadow-[var(--primary)]/20 transition-all hover:brightness-110 disabled:opacity-60"
        >
          {loading
            ? "Please wait…"
            : props.mode === "login"
              ? "Sign In"
              : "Create Account"}
        </button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-sm font-body text-slate-400">
          {props.mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
          <Link
            className="font-extrabold text-[var(--primary)] hover:underline"
            href={props.mode === "login" ? "/signup" : "/login"}
          >
            {props.mode === "login" ? "Create an account" : "Sign in"}
          </Link>
        </p>
      </div>
    </div>
  );
}
