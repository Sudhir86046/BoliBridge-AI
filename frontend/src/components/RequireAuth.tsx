"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken, me } from "@/lib/api";

export default function RequireAuth({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = getToken();
      if (!token) {
        router.replace("/login");
        return;
      }
      try {
        await me();
        if (!cancelled) setLoading(false);
      } catch {
        if (!cancelled) {
          setError("Session expired. Redirecting...");
          setTimeout(() => router.replace("/login"), 1000);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [router]);

  if (loading)
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-500">
        {error ?? "Checking session..."}
      </div>
    );

  return <>{children}</>;
}
