import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";

export default async function Home() {
  const user = await getAuthenticatedUser();
  if (user) {
    redirect("/audits");
  }

  return (
    <div className="bg-[var(--background-dark)] font-body text-slate-100 selection:bg-[var(--primary)]/30">
      <nav className="sticky top-0 z-50 w-full border-b border-slate-800 bg-[var(--background-dark)]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center" aria-label="UI-Tuner">
            <Image
              src="/Logo/image-removebg-preview.png"
              alt="UI-Tuner"
              width={140}
              height={32}
              priority
              className="h-8 w-auto"
            />
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a
              className="text-sm font-medium transition-colors hover:text-[var(--primary)]"
              href="#how-it-works"
            >
              How it Works
            </a>
            <a
              className="text-sm font-medium transition-colors hover:text-[var(--primary)]"
              href="#features"
            >
              Features
            </a>
            <a
              className="text-sm font-medium transition-colors hover:text-[var(--primary)]"
              href="#pricing"
            >
              Pricing
            </a>
            <a
              className="text-sm font-medium transition-colors hover:text-[var(--primary)]"
              href="#docs"
            >
              Docs
            </a>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden gap-3 md:flex">
              <Link
                href="/login"
                className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-bold transition-all hover:bg-slate-700"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/20 transition-all hover:brightness-110"
              >
                Try Free
              </Link>
            </div>

            <details className="relative md:hidden">
              <summary className="list-none rounded-lg border border-slate-800 bg-slate-900/40 p-2 text-slate-100 outline-none transition-colors hover:bg-slate-900/60 focus-visible:ring-2 focus-visible:ring-white/20">
                <span className="sr-only">Open menu</span>
                <span className="material-symbols-outlined text-[20px]">menu</span>
              </summary>
              <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-xl border border-slate-800 bg-[var(--background-dark)] p-2 shadow-2xl">
                <a
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-100 hover:bg-slate-900/60"
                  href="#how-it-works"
                >
                  How it Works
                </a>
                <a
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-100 hover:bg-slate-900/60"
                  href="#features"
                >
                  Features
                </a>
                <a
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-100 hover:bg-slate-900/60"
                  href="#pricing"
                >
                  Pricing
                </a>
                <a
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-100 hover:bg-slate-900/60"
                  href="#docs"
                >
                  Docs
                </a>

                <div className="my-2 border-t border-slate-800" />

                <Link
                  href="/login"
                  className="block rounded-lg px-3 py-2 text-sm font-bold text-slate-100 hover:bg-slate-900/60"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="block rounded-lg bg-[var(--primary)] px-3 py-2 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/20 transition-all hover:brightness-110"
                >
                  Try Free
                </Link>
              </div>
            </details>
          </div>
        </div>
      </nav>

      <main className="relative overflow-hidden">
        <section className="relative grid-bg px-4 pb-16 pt-16 sm:px-6 sm:pt-20">
          <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--primary)]/20 bg-[var(--primary)]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--primary)] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--primary)]" />
              </span>
              Now with GPT-4 Vision Support
            </div>

            <h1 className="font-display max-w-4xl text-4xl font-extrabold tracking-tighter sm:text-5xl md:text-7xl">
              From Screenshot to{" "}
              <span className="bg-gradient-to-r from-[var(--primary)] to-purple-500 bg-clip-text text-transparent">
                Production-Ready
              </span>{" "}
              Fixes
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg md:text-xl">
              AI-powered UI auditing that scans your designs for accessibility, consistency, and styling errors in seconds.
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-4">
              <Link
                href="/signup"
                className="flex h-12 items-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-base font-bold text-white shadow-xl shadow-[var(--primary)]/30 transition-all hover:-translate-y-1 sm:h-14 sm:px-8 sm:text-lg"
              >
                Try for Free <span className="material-symbols-outlined">arrow_forward</span>
              </Link>
              <a
                href="#demo"
                className="flex h-12 items-center gap-2 rounded-xl bg-slate-800 px-5 text-base font-bold transition-all hover:bg-slate-700 sm:h-14 sm:px-8 sm:text-lg"
              >
                <span className="material-symbols-outlined">play_circle</span> Watch Demo
              </a>
            </div>
          </div>
        </section>

        <section id="demo" className="px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[var(--card-dark)] shadow-2xl">
              <div className="grid lg:grid-cols-2">
                <div className="border-b border-slate-800 bg-slate-900/50 p-6 sm:p-8 lg:border-b-0 lg:border-r">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-red-400">Input: Raw Screenshot</span>
                    <div className="flex gap-1.5">
                      <div className="size-2 rounded-full bg-red-500" />
                      <div className="size-2 rounded-full bg-yellow-500" />
                      <div className="size-2 rounded-full bg-green-500" />
                    </div>
                  </div>

                  <div className="relative aspect-video overflow-hidden rounded-lg border border-red-500/30">
                    <div
                      className="h-full w-full bg-cover bg-center opacity-80"
                      style={{
                        backgroundImage:
                          "url('https://lh3.googleusercontent.com/aida-public/AB6AXuByo21MEmNN-iGS6s4PXhOzCLErWTE9sYErDBmb69u486Db1Z2pzA84cFIWNrGq0Lo13RfjvY5B-d2lPDN9Ift56-uQ76UZA01uShyyTfe1OVhvnYACDcmGhT0v3nIk9P3yOQA6xh-ykV6GMtvuEWJ1Ire7w4cUaqCsRxIBQwjH-tiG_Ptji_vX3cYxs8saUXwpj-D6o_ACPZZ6f2h4MIz6IbA3WhDLT4zL6jyKXVCSLptspVGypc62j5w3cUkRLK02J7H2THMgxpI')",
                      }}
                      aria-label="Screenshot of a messy dashboard UI with layout issues"
                    />
                    <div className="wireframe-overlay" />
                    <div className="absolute left-10 top-10 flex h-10 w-32 items-center justify-center rounded border-2 border-red-500 bg-red-500/10">
                      <span className="text-[10px] font-bold text-red-300">Misaligned</span>
                    </div>
                    <div className="absolute bottom-20 right-20 flex h-16 w-40 items-center justify-center rounded border-2 border-red-500 bg-red-500/10">
                      <span className="text-[10px] font-bold text-red-300">Contrast: 2.1:1</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-8">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-[var(--primary)]">
                      Output: UI-Tuner Dashboard
                    </span>
                    <div className="flex gap-2">
                      <span className="rounded bg-[var(--primary)]/10 px-2 py-0.5 text-[10px] font-bold text-[var(--primary)]">
                        12 Fixes Found
                      </span>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="code-block-panel">
                      <div className="mb-2 flex items-center gap-4">
                        <span className="material-symbols-outlined text-[var(--primary)]">palette</span>
                        <h4 className="font-display text-sm font-extrabold">WCAG Color Fix</h4>
                      </div>
                      <p className="mb-2 text-xs text-slate-400">
                        <span className="text-green-400">Changed</span>{" "}
                        <span className="text-orange-400">color</span>
                        <span className="text-slate-500">:</span>{" "}
                        <span className="text-blue-400">#777</span>{" "}
                        <span className="text-slate-500">to</span>{" "}
                        <span className="text-blue-400">#4A5568</span>
                      </p>
                      <p className="text-xs text-slate-400">
                        <span className="text-green-400">Reason</span>
                        <span className="text-slate-500">:</span>{" "}
                        <span className="text-yellow-400">WCAG AA</span>{" "}
                        <span className="text-slate-500">contrast standard.</span>
                      </p>
                    </div>

                    <div className="code-block-panel">
                      <div className="mb-2 flex justify-between">
                        <span className="font-body text-xs uppercase text-slate-500">
                          Tailwind Snippet
                        </span>
                        <span className="material-symbols-outlined cursor-pointer text-sm hover:text-white">
                          content_copy
                        </span>
                      </div>
                      <div className="text-xs">
                        <div>
                          <span className="text-blue-400">.card</span> <span className="text-orange-400">{'{'}</span>
                        </div>
                        <div>
                          <span className="text-green-400">  @apply</span> <span className="text-purple-400">flex</span>{" "}
                          <span className="text-blue-400">items-center</span>
                          <span className="text-slate-500">;</span>
                        </div>
                        <div>
                          <span className="text-green-400">  @apply</span>{" "}
                          <span className="text-purple-400">justify-between</span>{" "}
                          <span className="text-blue-400">gap-4</span>
                          <span className="text-slate-500">;</span>
                        </div>
                        <div>
                          <span className="text-green-400">  @apply</span> <span className="text-purple-400">px-6</span>{" "}
                          <span className="text-blue-400">py-4</span> <span className="text-purple-400">bg-white</span>
                          <span className="text-slate-500">;</span>
                        </div>
                        <div>
                          <span className="text-green-400">  @apply</span>{" "}
                          <span className="text-purple-400">dark:bg-slate-900</span>{" "}
                          <span className="text-blue-400">rounded-xl</span>
                          <span className="text-slate-500">;</span>
                        </div>
                        <div>
                          <span className="text-green-400">  @apply</span> <span className="text-purple-400">shadow-sm</span>
                          <span className="text-slate-500">;</span>
                        </div>
                        <div>
                          <span className="text-orange-400">{'}'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="code-block-panel">
                      <div className="mb-2 flex items-center gap-4">
                        <span className="material-symbols-outlined text-[var(--primary)]">straighten</span>
                        <h4 className="font-display text-sm font-extrabold">Layout Shift Warning</h4>
                      </div>
                      <p className="mb-2 text-xs text-slate-400">
                        <span className="text-yellow-400">Detected</span>{" "}
                        <span className="text-blue-400">large content layout shift</span>{" "}
                        <span className="text-slate-500">at coordinates:</span>{" "}
                        <span className="text-orange-400">(120, 340, 450, 500)</span>
                      </p>
                      <p className="text-xs text-slate-400">
                        <span className="text-green-400">Suggestion</span>
                        <span className="text-slate-500">:</span>{" "}
                        <span className="text-blue-400">Specify image dimensions</span>{" "}
                        <span className="text-slate-500">or use</span>{" "}
                        <span className="text-orange-400">aspect-ratio</span>{" "}
                        <span className="text-slate-500">property.</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="bg-[var(--background-dark)]/50 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="mb-16">
              <h2 className="font-display mb-4 text-3xl font-extrabold md:text-5xl">
                3 Simple Steps to Better UI
              </h2>
              <p className="text-slate-400">
                Our AI-driven workflow automates the tedious parts of UI auditing.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3 md:gap-8">
              {[
                {
                  icon: "upload_file",
                  title: "1. Upload Screenshot",
                  desc: "Drag and drop your current UI screenshot or Figma link into the workspace. Supports all common formats.",
                },
                {
                  icon: "psychology",
                  title: "2. AI Audit",
                  desc: "Our LLM identifies WCAG violations, layout shifts, spacing inconsistencies, and font-weight errors.",
                },
                {
                  icon: "code",
                  title: "3. Export Fixes",
                  desc: "Instantly copy Tailwind CSS snippets or React component code directly into your development codebase.",
                },
              ].map((s) => (
                <div
                  key={s.title}
                  className="group flex flex-col gap-6 rounded-2xl border border-slate-800 bg-[var(--card-dark)] p-6 transition-all duration-300 hover:border-[var(--primary)] sm:p-8"
                >
                  <div className="flex size-14 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] transition-all group-hover:bg-[var(--primary)] group-hover:text-white">
                    <span className="material-symbols-outlined text-3xl">{s.icon}</span>
                  </div>
                  <div>
                    <h3 className="font-display mb-2 text-xl font-extrabold">{s.title}</h3>
                    <p className="leading-relaxed text-slate-400">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mb-16 text-center">
              <h2 className="font-display mb-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Powerful Features for Devs
              </h2>
              <p className="mx-auto max-w-2xl text-slate-400">
                Everything you need to ship perfect interfaces without the back-and-forth between design and engineering.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: "text_fields",
                  title: "OCR Analysis",
                  desc: "Deep scanning of text elements to ensure hierarchy and readability.",
                },
                {
                  icon: "contrast",
                  title: "Contrast Checking",
                  desc: "Automated WCAG 2.1 auditing with one-click color correction suggestions.",
                },
                {
                  icon: "tune",
                  title: "Style Presets",
                  desc: "Generate code for Tailwind CSS, Bootstrap, or custom CSS variables.",
                },
                {
                  icon: "straighten",
                  title: "Font Consistency",
                  desc: "Scan for off-brand fonts and weight inconsistencies across components.",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-800 bg-[var(--card-dark)] p-6 shadow-sm"
                >
                  <span className="material-symbols-outlined mb-4 block text-[var(--primary)]">{f.icon}</span>
                  <h4 className="font-display mb-2 font-extrabold">{f.title}</h4>
                  <p className="text-sm leading-relaxed text-slate-400">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[var(--primary)] px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 text-center">
            <h2 className="font-display text-3xl font-extrabold text-white md:text-5xl">
              Ready to audit your UI?
            </h2>
            <p className="text-lg text-white/80">
              Join developers saving hours on UI styling every week.
            </p>
            <Link
              href="/signup"
              className="inline-flex h-14 items-center justify-center rounded-xl bg-white px-8 text-lg font-bold text-[var(--primary)] shadow-2xl transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:h-16 sm:px-10 sm:text-xl"
            >
              Get Started Now — It&apos;s Free
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 bg-[var(--background-dark)] px-4 py-12 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 md:flex-row">
          <div className="flex items-center">
            <Image
              src="/Logo/image-removebg-preview.png"
              alt="UI-Tuner"
              width={120}
              height={28}
              className="h-7 w-auto opacity-90"
            />
          </div>

          <div className="flex gap-8 text-sm font-medium text-slate-500">
            <a className="transition-colors hover:text-[var(--primary)]" href="#">
              Twitter
            </a>
            <a className="transition-colors hover:text-[var(--primary)]" href="#">
              GitHub
            </a>
            <a className="transition-colors hover:text-[var(--primary)]" href="#">
              Privacy
            </a>
            <a className="transition-colors hover:text-[var(--primary)]" href="#">
              Terms
            </a>
          </div>

          <div className="text-xs text-slate-500">© {new Date().getFullYear()} UI-Tuner. Built for developers.</div>
        </div>
      </footer>
    </div>
  );
}
