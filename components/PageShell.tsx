"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { useReadings } from "@/lib/useReadings";
import { useAuth } from "@/lib/useAuth";

export function PageShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { session, loading } = useAuth();
  const { lastLoggedLabel, error } = useReadings();

  useEffect(() => {
    if (!loading && !session) {
      router.push("/login");
    }
  }, [loading, session, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ color: "var(--color-ink)" }}>
        Loading...
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar lastLoggedLabel={lastLoggedLabel} />

      <main className="flex-1 overflow-y-auto px-3 py-3 sm:px-5 sm:py-4 lg:px-6">
        <div className="sticky top-0 z-30 mb-3 rounded-2xl border bg-[rgba(16,185,129,0.12)] px-3 py-2.5 shadow-sm backdrop-blur-xl sm:px-4 sm:py-3" style={{ borderColor: "rgba(16,185,129,0.35)" }}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-xl sm:text-2xl md:text-3xl font-medium leading-tight">{title}</h1>
              <p className="mt-0.5 text-xs sm:text-sm text-[var(--color-ink-muted)]">
                {subtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[var(--color-ink-muted)]">
              <span>Last logged {lastLoggedLabel}</span>
              <button
                onClick={() => window.location.reload()}
                className="ml-2 rounded-md p-1.5 hover:bg-black/5"
                aria-label="Refresh"
              >
                <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div
            className="mb-4 rounded-lg border px-4 py-3 text-sm"
            style={{ borderColor: "var(--color-danger)", color: "var(--color-danger)" }}
          >
            Couldn&apos;t reach Supabase: {error}. Check your .env.local credentials.
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
