
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  AudioWaveform,
  Eye,
  EyeOff,
} from "lucide-react";
import { register, setToken } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (!terms) {
      setError("Please accept the Terms of Service and Privacy Policy.");
      return;
    }

    try {
      setLoading(true);

      const res = await register({
        email: email.trim(),
        password,
      });

      setToken(res.access_token);
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#F3F7FF] text-slate-900">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-sky-200/50 blur-3xl" />

      {/* NAVBAR */}
      <header className="relative z-10 border-b border-blue-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <AudioWaveform size={23} />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              BoliBridge <span className="text-blue-600">AI</span>
            </span>
          </Link>

          <nav className="flex items-center gap-5 text-sm font-medium text-slate-500">
            <Link href="/docs" className="hidden hover:text-blue-600 sm:block">
              Docs
            </Link>
            <Link href="/status" className="hidden hover:text-blue-600 sm:block">
              Status
            </Link>
            <Link href="/login" className="rounded-lg border border-blue-200 px-4 py-2.5 font-semibold text-blue-600 transition hover:bg-blue-50">
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      {/* REGISTRATION CONTENT */}
      <section className="relative z-10 flex flex-1 items-center justify-center px-5 py-14">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <AudioWaveform size={29} />
            </div>

            <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">
              Create your account
            </h1>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
              Join BoliBridge to start building the next generation of Voice AI agents.
            </p>
          </div>

          <div className="rounded-3xl border border-blue-100 bg-white p-7 shadow-[0_20px_70px_rgba(37,99,235,0.10)] sm:p-9">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Use at least 8 characters.
                </p>
              </div>

              <label className="flex cursor-pointer items-start gap-3 text-sm leading-5 text-slate-500">
                <input
                  type="checkbox"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 accent-blue-600"
                />
                <span>
                  I agree to the{" "}
                  <Link href="/terms" className="font-semibold text-blue-600 hover:underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="font-semibold text-blue-600 hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {notice && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
                  {notice}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create your account"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-medium text-slate-400">Or continue with</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setNotice("GitHub sign-in is not connected yet.")}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="font-bold">GH</span>
                GitHub
              </button>

              <button
                type="button"
                onClick={() => setNotice("Google sign-in is not connected yet.")}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="font-bold text-blue-600">G</span>
                Google
              </button>
            </div>

            <p className="mt-6 text-center text-xs leading-5 text-slate-400">
              By signing up, you agree to our Terms of Service and Privacy Policy.
            </p>

            <div className="mt-7 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-700">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-blue-100 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
          <div className="grid gap-8 sm:grid-cols-3">
            <div>
              <Link href="/" className="text-lg font-extrabold text-slate-900">
                BoliBridge <span className="text-blue-600">AI</span>
              </Link>
              <p className="mt-3 max-w-xs text-sm leading-6 text-slate-500">
                One API for Speech Intelligence. Built for India and the Gulf.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-800">Platform</h3>
              <div className="mt-3 flex flex-col gap-2 text-sm text-slate-500">
                <Link href="/docs" className="hover:text-blue-600">Documentation</Link>
                <Link href="/dashboard/playground" className="hover:text-blue-600">API Playground</Link>
                <Link href="/dashboard" className="hover:text-blue-600">Dashboard</Link>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-800">Resources</h3>
              <div className="mt-3 flex flex-col gap-2 text-sm text-slate-500">
                <Link href="/status" className="hover:text-blue-600">Status</Link>
                <Link href="/terms" className="hover:text-blue-600">Terms of Service</Link>
                <Link href="/privacy" className="hover:text-blue-600">Privacy Policy</Link>
                <Link href="/llms.txt" className="hover:text-blue-600">LLMs.txt</Link>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-400">
              © 2026 BoliBridge AI. All rights reserved.
            </p>
            <p className="text-xs text-slate-400">
              Built for voices without boundaries.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
