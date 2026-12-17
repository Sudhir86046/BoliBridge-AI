"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearToken, getToken } from "@/lib/api";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/projects", label: "Projects" },
  { href: "/dashboard/keys", label: "Keys" },
  { href: "/dashboard/wallet", label: "Wallet" },
  { href: "/dashboard/playground", label: "Playground" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [authed, setAuthed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setAuthed(!!getToken());
  }, [pathname]);

  function logout() {
    clearToken();
    setAuthed(false);
    router.push("/login");
  }

  return (
    <nav className="sticky top-0 z-50 h-[var(--nav-h)] w-full border-b border-[#C9A85C]/20 bg-[#0B1626] text-[#F5F2EA]">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className="text-lg font-extrabold tracking-tight text-[#F5F2EA] transition-colors hover:text-white"
        >
          BoliBridge <span className="text-[#C9A85C]">AI</span>
        </Link>

        <div className="flex items-center gap-4 text-sm">
          {!mounted ? null : authed ? (
            <>
              {NAV.map((item) => {
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`hidden md:inline font-medium transition-colors ${
                      active
                        ? "text-[#0E8A5F]"
                        : "text-[#F5F2EA]/75 hover:text-[#C9A85C]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <button
                onClick={logout}
                className="rounded-md bg-[#0E8A5F] px-3 py-1.5 font-semibold text-white transition-colors hover:bg-[#0B704D]"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="font-medium text-[#F5F2EA]/85 transition-colors hover:text-[#C9A85C]"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-md bg-[#0E8A5F] px-3 py-1.5 font-semibold text-white transition-colors hover:bg-[#0B704D]"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}