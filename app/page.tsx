"use client";

import { PageShell } from "@/components/PageShell";
import { WindGauge } from "@/components/WindGauge";
import { StatCard } from "@/components/StatCard";
import { WindTrendChart } from "@/components/WindTrendChart";
import { SystemStatusPanel } from "@/components/SystemStatusPanel";
import { RecentReadingsTable } from "@/components/RecentReadingsTable";
import { useReadings } from "@/lib/useReadings";

export default function DashboardPage() {
  const { latest, history, todayMax, dailyAverage, lastLoggedLabel, loading } =
    useReadings();

  return (
    <PageShell
      title="Wind Monitoring Dashboard"
      subtitle="Self-Powered Data Logging Anemometer · MUBAS"
    >
      {/* Top row: Gauge + stats */}
      <div
        className="mb-5 grid grid-cols-1 gap-5 rounded-xl border p-5 lg:grid-cols-[300px_1fr]"
        style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
      >
        <div className="flex items-center justify-center">
          <WindGauge speedMs={latest?.wind_speed_ms ?? 0} />
        </div>
        <div className="flex flex-col justify-center gap-3">
          <p className="text-sm font-medium text-[var(--color-ink-muted)]">
            Real-Time Wind Speed
          </p>
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              label="Today's Max"
              value={todayMax.toFixed(2)}
              unit="m/s"
              sublabel={
                latest
                  ? new Date(latest.inserted_at).toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : undefined
              }
            />
            <StatCard
              label="Daily Average"
              value={dailyAverage.toFixed(2)}
              unit="m/s"
              sublabel="24 hours"
            />
          </div>
        </div>
      </div>

      {/* Bottom row: Chart + status / table */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div
          className="rounded-xl border p-4"
          style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
        >
          <p className="mb-2 text-sm font-medium">Wind Speed (m/s) — Last 24 Hours</p>
          <WindTrendChart data={history} />
        </div>

        <SystemStatusPanel
          latest={latest}
          entryCount={history.length}
          lastLoggedLabel={lastLoggedLabel}
        />
      </div>

      <div className="mt-5">
        <RecentReadingsTable data={history} />
      </div>

      {loading && history.length === 0 && (
        <p className="mt-6 text-center text-sm text-[var(--color-ink-muted)]">
          Loading readings…
        </p>
      )}
    </PageShell>
  );
}
