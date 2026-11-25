"use client";

import { PageShell } from "@/components/PageShell";
import { SystemStatusPanel } from "@/components/SystemStatusPanel";
import { useReadings } from "@/lib/useReadings";
import { Battery, AlertTriangle } from "lucide-react";
import { POWER_TIERS, SUPERCAPACITOR_BANK } from "@/lib/power";

export default function SystemStatusPage() {
  const { latest, history, lastLoggedLabel } = useReadings();

  const ldoWarnings = history.filter((r) => !r.ldo_ok).length;
  const ldoWarningPct =
    history.length > 0 ? Math.round((ldoWarnings / history.length) * 100) : 0;

  const stateCounts = POWER_TIERS.map((tier) => ({
    ...tier,
    count: history.filter((r) => r.pwr_state === tier.state).length,
  }));

  return (
    <PageShell title="System Status" subtitle="Power management and deep-sleep scheduling detail">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-5">
          <SystemStatusPanel
            latest={latest}
            entryCount={history.length}
            lastLoggedLabel={lastLoggedLabel}
          />

          {/* LDO health card */}
          <div
            className="rounded-xl border p-4"
            style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
          >
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle
                className="h-4 w-4"
                style={{ color: ldoWarnings > 0 ? "var(--color-energy)" : "var(--color-live)" }}
                strokeWidth={1.75}
              />
              <p className="text-sm font-medium">LDO Regulation Health</p>
            </div>
            <p className="mb-3 text-xs text-[var(--color-ink-muted)]">
              The AMS1117-3.3 needs ~4.5V input to regulate cleanly. Below that, readings
              are flagged so you can account for possible ADC drift during analysis.
            </p>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--color-ink-muted)]">Readings below 4.5V</span>
              <span className="font-medium tabular-nums">
                {ldoWarnings} of {history.length} ({ldoWarningPct}%)
              </span>
            </div>
            <div
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
              style={{ background: "var(--color-border)" }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${ldoWarningPct}%`,
                  background:
                    ldoWarningPct > 30 ? "var(--color-danger)" : "var(--color-energy)",
                }}
              />
            </div>
          </div>
        </div>

        {/* Deep sleep tier table */}
        <div
          className="rounded-xl border p-4"
          style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
        >
          <div className="mb-1 flex items-center gap-2">
            <Battery className="h-4 w-4" style={{ color: "var(--color-wind)" }} strokeWidth={1.75} />
            <p className="text-sm font-medium">Adaptive Deep-Sleep Schedule</p>
          </div>
          <p className="mb-4 text-xs text-[var(--color-ink-muted)]">
            Rated {SUPERCAPACITOR_BANK.ratedVoltageV.toFixed(1)} V · clamp ~
            {SUPERCAPACITOR_BANK.voltageClampApproxV.toFixed(1)} V · pause {"<"}4.0 /
            resume 4.1 V · sample cutoff{" "}
            {SUPERCAPACITOR_BANK.sampleAbortBelowV.toFixed(1)} V
          </p>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="text-[10px] sm:text-[11px] uppercase tracking-wide text-[var(--color-ink-muted)]">
                  <th className="pb-2 font-medium whitespace-nowrap">Tier</th>
                  <th className="pb-2 font-medium whitespace-nowrap">Range</th>
                  <th className="pb-2 font-medium whitespace-nowrap">Transition (V)</th>
                  <th className="pb-2 font-medium whitespace-nowrap">Sleep</th>
                  <th className="pb-2 font-medium whitespace-nowrap">Log</th>
                  <th className="pb-2 font-medium whitespace-nowrap">Count</th>
                </tr>
              </thead>
              <tbody>
                {stateCounts.map((tier) => (
                  <tr key={tier.state} className="border-t" style={{ borderColor: "var(--color-border)" }}>
                    <td className="py-2.5 font-medium text-xs sm:text-sm whitespace-nowrap">{tier.state}</td>
                    <td className="py-2.5 tabular-nums text-[var(--color-ink-muted)] text-xs sm:text-sm whitespace-nowrap">{tier.range}</td>
                    <td className="py-2.5 text-[var(--color-ink-muted)] text-xs sm:text-sm whitespace-nowrap">{tier.compactTransition}</td>
                    <td className="py-2.5 tabular-nums text-[var(--color-ink-muted)] text-xs sm:text-sm whitespace-nowrap">{tier.sleep}</td>
                    <td className="py-2.5 text-xs sm:text-sm">{tier.logging}</td>
                    <td className="py-2.5 tabular-nums text-xs sm:text-sm">{tier.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
