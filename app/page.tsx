"use client";

import { PageShell } from "@/components/PageShell";
import { WindGauge } from "@/components/WindGauge";
import { StatCard } from "@/components/StatCard";
import { WindTrendChart } from "@/components/WindTrendChart";
import { SystemStatusPanel } from "@/components/SystemStatusPanel";
import { RecentReadingsTable } from "@/components/RecentReadingsTable";
import { useReadings } from "@/lib/useReadings";
import { storedEnergyJ, SUPERCAPACITOR_BANK } from "@/lib/power";

export default function DashboardPage() {
  const { latest, history, todayMax, dailyAverage, lastLoggedLabel, loading } =
    useReadings();

  return (
    <PageShell
      title="Wind Monitoring Dashboard"
      subtitle="Self-Powered Data Logging Anemometer · MUBAS"
    >
      {/* Overview */}
      <div
        className="mb-3 grid grid-cols-1 gap-3 rounded-xl border p-3 lg:grid-cols-[240px_minmax(0,1fr)]"
        style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
      >
        <div className="flex items-center justify-center">
          <WindGauge speedMs={latest?.wind_speed_ms ?? 0} compact />
        </div>
        <div className="flex flex-col justify-center gap-2">
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">
            Real-Time Wind Speed
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
            <StatCard
              label="Stored Energy"
              value={latest ? storedEnergyJ(latest.voltage_v).toFixed(1) : "—"}
              unit="J"
              sublabel={`${SUPERCAPACITOR_BANK.count} caps · ${SUPERCAPACITOR_BANK.equivalentCapacitanceF.toFixed(2)} F`}
            />
          </div>
        </div>
      </div>

      {/* Overview ends here; recent readings are below the fold. */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.4fr_1fr]">
        <div
          className="rounded-xl border p-3"
          style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
        >
          <p className="mb-1 text-xs font-medium">Wind Speed (m/s) — Last 24 Hours</p>
          <WindTrendChart data={history} />
        </div>

        <SystemStatusPanel
          latest={latest}
          entryCount={history.length}
          lastLoggedLabel={lastLoggedLabel}
        />
      </div>

      <div className="mt-3">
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
