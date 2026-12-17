
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  FolderKanban,
  Activity,
  ArrowUpRight,
  Building2,
  KeyRound,
  FlaskConical,
  Mic2,
  FileText,
  Languages,
  ArrowRight,
  CheckCircle2,
  Clock3,
  AudioLines,
} from "lucide-react";

import RequireAuth from "@/components/RequireAuth";
import {
  dashboardSummary,
  type DashboardSummary,
} from "@/lib/api";

function formatBalance(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value}`;
  }
}

function DashboardInner() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");
      const result = await dashboardSummary();
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Dashboard load nahi ho paya."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#DBEAFE] border-t-[#2563EB]" />
          <p className="mt-4 text-sm text-[#6B7280]">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
        <p className="font-semibold text-red-700">
          {error || "Dashboard data unavailable"}
        </p>
        <button
          onClick={loadDashboard}
          className="mt-5 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
        >
          Try again
        </button>
      </div>
    );
  }

  const wallet = data.wallet;
  const counts = data.counts;
  const user = data.user;
  const organization = data.organization;

  const stats = [
    {
      label: "Wallet Balance",
      value: formatBalance(
        Number(wallet.balance_units ?? 0),
        wallet.currency
      ),
      icon: Wallet,
      detail: "Available credits",
      href: "/dashboard/wallet",
    },
    {
      label: "Total Projects",
      value: String(counts.projects ?? 0),
      icon: FolderKanban,
      detail: "Your workspace projects",
      href: "/dashboard/projects",
    },
    {
      label: "Usage Units",
      value: Number(counts.usage_units ?? 0).toLocaleString("en-IN"),
      icon: Activity,
      detail: "Recorded API usage",
      href: "/dashboard/wallet",
    },
  ];

  return (
    <div className="space-y-7 pb-10 text-[#111827]">
      <style jsx>{`
        @keyframes dashboardFade {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes waveMove {
          0%, 100% {
            transform: scaleY(0.35);
          }
          50% {
            transform: scaleY(1);
          }
        }

        .dashboard-enter {
          animation: dashboardFade 0.55s ease both;
        }

        .wave-bar {
          animation: waveMove 1s ease-in-out infinite;
          transform-origin: center;
        }

        @media (prefers-reduced-motion: reduce) {
          .dashboard-enter,
          .wave-bar {
            animation: none;
          }
        }
      `}</style>

      {/* HERO */}
      <section className="dashboard-enter relative overflow-hidden rounded-[28px] border border-[#E5E7EB] bg-white p-7 text-[#111827] shadow-sm sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#2563EB]/[0.06] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-1/3 h-64 w-64 rounded-full bg-[#0D9488]/[0.04] blur-3xl" />

        <div className="relative grid gap-9 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-semibold tracking-wide text-[#111827]">
              <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
              BOLIBRIDGE AI WORKSPACE
            </div>

            <p className="text-sm text-[#6B7280]">
              Welcome back,
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
              {user.full_name || user.email || "Developer"}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#4B5563] sm:text-base">
              Build with voice. Convert speech into text and text
              into natural audio through your BoliBridge AI workspace.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/dashboard/playground"
                className="inline-flex items-center gap-2 rounded-xl bg-[#111827] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1F2937]"
              >
                Open Playground
                <ArrowUpRight size={17} />
              </Link>

              <Link
                href="/dashboard/keys"
                className="inline-flex items-center gap-2 rounded-xl border border-[#D1D5DB] bg-white px-5 py-3 text-sm font-semibold text-[#111827] transition hover:bg-[#F9FAFB]"
              >
                Manage API Keys
                <KeyRound size={16} />
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm rounded-3xl border border-[#E5E7EB] bg-[#F9FAFB] p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#6B7280]">
                  Voice technology
                </p>
                <p className="mt-1 text-lg font-bold">
                  Speech Intelligence
                </p>
              </div>
              <AudioLines className="text-[#0D9488]" size={30} />
            </div>

            <div className="mt-9 flex h-20 items-center justify-center gap-1.5">
              {Array.from({ length: 29 }).map((_, index) => (
                <span
                  key={index}
                  className="wave-bar w-1.5 rounded-full bg-gradient-to-t from-[#2563EB] to-[#93C5FD]"
                  style={{
                    height: `${18 + ((index * 17) % 58)}px`,
                    animationDelay: `${index * 0.055}s`,
                  }}
                />
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-3">
                <Mic2 size={18} className="text-[#5EEAD4]" />
                <p className="mt-2 text-sm font-bold text-[#111827]">Speech-to-Text</p>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Audio → Text
                </p>
              </div>
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-3">
                <FileText size={18} className="text-[#CCFBF1]" />
                <p className="mt-2 text-sm font-bold text-[#111827]">Text-to-Speech</p>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Text → Voice
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="dashboard-enter grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-2xl border border-[#DBEAFE] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#2563EB]/40 hover:shadow-lg"
            >
              <div className="flex items-start justify-between">
                <div className="rounded-xl bg-[#F3F4F6] p-3 text-[#2563EB]">
                  <Icon size={21} />
                </div>
                <ArrowUpRight
                  size={18}
                  className="text-[#9CA3AF] transition group-hover:text-[#2563EB]"
                />
              </div>

              <p className="mt-5 text-sm font-medium text-[#6B7280]">
                {stat.label}
              </p>
              <p className="mt-1 break-words text-2xl font-bold tracking-tight">
                {stat.value}
              </p>
              <p className="mt-2 text-xs text-[#6B7280]">
                {stat.detail}
              </p>
            </Link>
          );
        })}
      </section>

      {/* SPEECH TOOLS */}
      <section className="dashboard-enter">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2563EB]">
              Core capabilities
            </p>
            <h2 className="mt-1 text-2xl font-bold">
              Your Speech Tools
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Upload your file and start converting.
            </p>
          </div>

          <Link
            href="/dashboard/playground"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:underline"
          >
            Open Playground <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* STT */}
          <Link
            href="/dashboard/playground"
            className="group relative overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#9CA3AF] hover:shadow-md"
          >
            <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-[#2563EB]/[0.04] blur-2xl" />

            <div className="relative flex items-start justify-between">
              <div className="rounded-2xl bg-[#F3F4F6] p-4 text-[#2563EB]">
                <Mic2 size={27} />
              </div>
              <span className="rounded-full bg-[#F3F4F6] px-3 py-1 text-xs font-bold text-[#2563EB]">
                STT
              </span>
            </div>

            <h3 className="relative mt-6 text-xl font-bold">
              Speech-to-Text
            </h3>
            <p className="relative mt-2 max-w-md text-sm leading-6 text-[#6B7280]">
              Upload an audio or voice recording and convert the
              spoken words into readable text.
            </p>

            <div className="relative mt-5 flex flex-wrap gap-2">
              {["Arabic", "Hindi", "English"].map((language) => (
                <span
                  key={language}
                  className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-semibold text-[#374151]"
                >
                  {language}
                </span>
              ))}
            </div>

            <div className="relative mt-7 flex items-center justify-between border-t border-[#E5E7EB] pt-4">
              <span className="text-sm font-bold text-[#2563EB]">
                Upload audio / Try STT
              </span>
              <span className="rounded-full bg-[#2563EB] p-2 text-white transition group-hover:translate-x-1">
                <ArrowRight size={17} />
              </span>
            </div>
          </Link>

          {/* TTS */}
          <Link
            href="/dashboard/playground"
            className="group relative overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#9CA3AF] hover:shadow-md"
          >
            <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-[#2563EB]/[0.035] blur-2xl" />

            <div className="relative flex items-start justify-between">
              <div className="rounded-2xl bg-[#F3F4F6] p-4 text-[#111827]">
                <FileText size={27} />
              </div>
              <span className="rounded-full bg-[#F3F4F6] px-3 py-1 text-xs font-bold text-[#111827]">
                TTS
              </span>
            </div>

            <h3 className="relative mt-6 text-xl font-bold">
              Text-to-Speech
            </h3>
            <p className="relative mt-2 max-w-md text-sm leading-6 text-[#6B7280]">
              Write your text or upload a TXT file and generate
              spoken audio using the configured voice engine.
            </p>

            <div className="relative mt-5 flex flex-wrap gap-2">
              <span className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-semibold text-[#111827]">
                Arabic · Available
              </span>
              <span className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-semibold text-[#6B7280]">
                Hindi · Coming Soon
              </span>
              <span className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-semibold text-[#6B7280]">
                English · Coming Soon
              </span>
            </div>

            <div className="relative mt-7 flex items-center justify-between border-t border-[#E5E7EB] pt-4">
              <span className="text-sm font-bold text-[#111827]">
                Upload TXT / Try TTS
              </span>
              <span className="rounded-full bg-[#111827] p-2 text-white transition group-hover:translate-x-1">
                <ArrowRight size={17} />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* LANGUAGES */}
      <section className="dashboard-enter rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#2563EB]">
              <Languages size={20} />
              <span className="text-xs font-bold uppercase tracking-[0.16em]">
                Language roadmap
              </span>
            </div>
            <h2 className="mt-2 text-xl font-bold">
              Languages at BoliBridge AI
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7280]">
              Starting with Arabic, Hindi and English for speech
              recognition. More Indian and international languages
              are planned for future releases.
            </p>
          </div>
          <span className="rounded-full bg-[#F3F4F6] px-3 py-1.5 text-xs font-bold text-[#111827]">
            Expanding language support
          </span>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {["Arabic", "Hindi", "English"].map((language) => (
            <div
              key={language}
              className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4"
            >
              <CheckCircle2
                size={19}
                className="shrink-0 text-[#2563EB]"
              />
              <span className="font-semibold">{language}</span>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-xl border border-dashed border-[#D1D5DB] bg-[#F9FAFB] p-5">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-[#E5E7EB] p-2 text-[#111827]">
              <Clock3 size={20} />
            </div>
            <div>
              <h3 className="font-bold">
                22+ Indian languages and global languages
              </h3>
              <p className="mt-1 text-sm leading-6 text-[#6B7280]">
                Bengali, Tamil, Telugu, Marathi, Gujarati, Punjabi,
                Kannada, Malayalam and more — along with languages
                from other countries.
              </p>
              <span className="mt-3 inline-flex rounded-full bg-[#E5E7EB] px-3 py-1 text-xs font-bold text-[#111827]">
                COMING SOON
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* WORKSPACE */}
      <section className="dashboard-enter grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#F3F4F6] p-3 text-[#2563EB]">
              <Building2 size={21} />
            </div>
            <div>
              <h3 className="font-bold">Your Organization</h3>
              <p className="text-xs text-[#6B7280]">
                Workspace information
              </p>
            </div>
          </div>

          <p className="mt-5 text-lg font-bold">
            {organization?.name || "Your Workspace"}
          </p>
          <p className="mt-1 text-sm text-[#6B7280]">
            {organization?.slug || "Organization workspace"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-[#111827] shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#F3F4F6] p-3 text-[#2563EB]">
              <FlaskConical size={21} />
            </div>
            <div>
              <h3 className="font-bold">Developer Playground</h3>
              <p className="text-xs text-[#6B7280]">
                Test your existing speech APIs
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-[#4B5563]">
            Test speech recognition and voice generation with your
            configured models and API keys.
          </p>

          <Link
            href="/dashboard/playground"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#2563EB] hover:text-[#1D4ED8]"
          >
            Go to Playground <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {/* QUICK LINKS */}
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold">Workspace shortcuts</h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            {
              title: "Projects",
              description: "Manage your projects",
              href: "/dashboard/projects",
              icon: FolderKanban,
            },
            {
              title: "API Keys",
              description: "Manage access keys",
              href: "/dashboard/keys",
              icon: KeyRound,
            },
            {
              title: "Wallet",
              description: "View balance and usage",
              href: "/dashboard/wallet",
              icon: Wallet,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] p-4 transition hover:border-[#9CA3AF] hover:bg-[#F9FAFB]"
              >
                <Icon className="text-[#2563EB]" size={21} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{item.title}</p>
                  <p className="mt-0.5 text-xs text-[#6B7280]">
                    {item.description}
                  </p>
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-[#6B7280]"
                />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardInner />
    </RequireAuth>
  );
}
