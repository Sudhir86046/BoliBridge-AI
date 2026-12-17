
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  KeyRound,
  Wallet,
  FlaskConical,
  BookOpen,
  ChartNoAxesColumn,
  ChevronDown,
  LogOut,
  CircleUserRound,
  AudioLines,
  ArrowUpRight,
} from "lucide-react";

import { clearToken } from "@/lib/api";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Projects",
    href: "/dashboard/projects",
    icon: FolderKanban,
  },
  {
    label: "API Keys",
    href: "/dashboard/keys",
    icon: KeyRound,
  },
  {
    label: "Wallet",
    href: "/dashboard/wallet",
    icon: Wallet,
  },
  {
    label: "Playground",
    href: "/dashboard/playground",
    icon: FlaskConical,
  },
  {
    label: "Documentation",
    href: "/dashboard/docs",
    icon: BookOpen,
  },
];

 const SOON_ITEMS = [
  {
    label: "Usage Analytics",
    icon: ChartNoAxesColumn,
  },
];

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    setAccountOpen(false);
  }, [pathname]);

  function handleLogout() {
    clearToken();
    setAccountOpen(false);
    router.replace("/login");
  }

  function isActive(href: string) {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const currentPage =
    NAV_ITEMS.find((item) => isActive(item.href))?.label ||
    "Workspace";

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A]">

      <style jsx global>{`
        @keyframes shellFade {
          from {
            opacity: 0;
            transform: translateY(7px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .shell-content {
          animation: shellFade 0.35s ease both;
        }

        .top-nav-scroll {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .top-nav-scroll::-webkit-scrollbar {
          display: none;
        }

        @media (prefers-reduced-motion: reduce) {
          .shell-content {
            animation: none;
          }
        }
      `}</style>

      {/* TOP NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">

        <div className="mx-auto flex min-h-[70px] max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

          {/* BRAND */}
          <Link
            href="/dashboard"
            className="flex shrink-0 items-center gap-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
              <AudioLines size={22} />
            </div>

            <div>
              <p className="text-[16px] font-extrabold tracking-tight text-slate-900">
                BoliBridge<span className="text-blue-600"> AI</span>
              </p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Voice platform
              </p>
            </div>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden flex-1 items-center justify-center gap-1 xl:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-blue-700"
                  }`}
                >
                  <Icon size={17} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* ACCOUNT */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">

            {/* ACCOUNT DROPDOWN */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((value) => !value)}
                aria-expanded={accountOpen}
                className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 transition hover:border-blue-200 hover:bg-slate-50 sm:px-3"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <CircleUserRound size={19} />
                </span>

                <span className="hidden text-left sm:block">
                  <span className="block text-xs font-bold text-slate-900">
                    My Account
                  </span>
                  <span className="block text-[10px] text-slate-400">
                    Developer
                  </span>
                </span>

                <ChevronDown
                  size={15}
                  className={`hidden text-slate-400 transition sm:block ${
                    accountOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {accountOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close account menu"
                    onClick={() => setAccountOpen(false)}
                    className="fixed inset-0 z-40 cursor-default"
                  />

                  <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-52 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-3">
                      <p className="text-xs font-bold text-slate-900">
                        Account
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        BoliBridge AI
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={17} />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* MOBILE + TABLET NAVIGATION */}
        <div className="top-nav-scroll overflow-x-auto border-t border-slate-100 px-3 xl:hidden">
          <nav className="mx-auto flex w-max min-w-full max-w-[1600px] items-center gap-1 py-2 sm:justify-center">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-blue-700"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}

            <span className="mx-1 h-5 w-px shrink-0 bg-slate-200" />

            {SOON_ITEMS.map((item) => {
              const Icon = item.icon;

              return (
                <span
                  key={item.label}
                  title={`${item.label} - Coming Soon`}
                  className="inline-flex shrink-0 cursor-not-allowed items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 sm:px-4 sm:text-sm"
                >
                  <Icon size={16} />
                  {item.label}
                  <span className="rounded bg-slate-100 px-1 py-0.5 text-[8px] font-bold uppercase text-slate-500">
                    Soon
                  </span>
                </span>
              );
            })}
          </nav>
        </div>

        {/* DESKTOP COMING SOON LINKS */}
        <div className="hidden border-t border-slate-100 xl:block">
          <div className="mx-auto flex max-w-[1600px] items-center gap-5 px-8 py-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              More tools
            </span>

            {SOON_ITEMS.map((item) => {
              const Icon = item.icon;

              return (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400"
                >
                  <Icon size={14} />
                  {item.label}
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[8px] font-bold uppercase">
                    Soon
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      </header>

      {/* PAGE TITLE STRIP */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-blue-600">
              Developer workspace
            </p>
            <p className="mt-0.5 text-sm font-bold text-slate-900">
              {currentPage}
            </p>
          </div>

          <span className="hidden text-xs font-medium text-slate-400 sm:block">
            BOLIBRIDGE AI / DEVELOPER CONSOLE
          </span>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="shell-content mx-auto min-h-[calc(100vh-180px)] w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>© 2026 BoliBridge AI. All rights reserved.</span>
          <span className="flex items-center gap-2">
            <ArrowUpRight size={13} />
            Built for India and the Gulf
          </span>
        </div>
      </footer>
    </div>
  );
}
