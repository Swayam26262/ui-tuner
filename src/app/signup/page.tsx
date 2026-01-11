import AuthForm from "@/components/AuthForm";
import Link from "next/link";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  const nextUrl = typeof sp?.next === "string" ? sp.next : undefined;

  return (
    <div className="min-h-screen bg-[var(--background-dark)] font-body text-slate-100 selection:bg-[var(--primary)]/30">
      <div className="absolute left-6 top-6 z-10">
        <Link
          className="flex items-center gap-2 text-sm font-body font-normal text-slate-400 transition-colors hover:text-white"
          href="/"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          Back to Home
        </Link>
      </div>

      <main className="relative flex min-h-screen items-center justify-center overflow-hidden p-6 grid-bg">
        <div className="glow-overlay" />
        <div className="relative z-10 w-full max-w-md">
          <AuthForm mode="signup" nextUrl={nextUrl} />
        </div>
      </main>

      <footer className="py-6 text-center">
        <p className="text-xs font-body font-normal text-slate-600">
          © 2024 UI-Tuner. The intelligent way to fix your front-end.
        </p>
      </footer>
    </div>
  );
}
