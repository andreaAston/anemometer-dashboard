"use client";

import { PageShell } from "@/components/PageShell";
import { SystemStatusPanel } from "@/components/SystemStatusPanel";
import { useReadings } from "@/lib/useReadings";
import { Battery, AlertTriangle } from "lucide-react";

// Mirrors Table 5.3-4 in the proposal (Control and Energy Aware subsystem)
const SLEEP_TIERS = [
  { state: "FULL", range: "> 4.5V", sleep: "30 sec", sd: true, wifi: true },
  { state: "HIGH", range: "4.0 – 4.5V", sleep: "60 sec", sd: true, wifi: true },
  { state: "MODERATE", range: "3.5 – 4.0V", sleep: "120 sec", sd: true, wifi: false },
  { state: "LOW", range: "3.0 – 3.5V", sleep: "300 sec", sd: true, wifi: false },
  { state: "CRITICAL", range: "≤ 3.0V", sleep: "600 sec", sd: true, wifi: false },
];

export default function SystemStatusPage() {
  const { latest, isLive, history } = useReadings();

  const ldoWarnings = history.filter((r) => !r.ldo_ok).length;
  const ldoWarningPct =
    history.length > 0 ? Math.round((ldoWarnings / history.length) * 100) : 0;

  const stateCounts = SLEEP_TIERS.map((tier) => ({
    ...tier,
    count: history.filter((r) => r.pwr_state === tier.state).length,
  }));

  return (
    <PageShell title="System Status" subtitle="Power management and deep-sleep scheduling detail">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-5">
          <SystemStatusPanel latest={latest} isLive={isLive} entryCount={history.length} />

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
            Sleep duration and WiFi availability adjust automatically based on supercap
            voltage — fewer wake cycles when energy is scarce, more frequent logging when
            harvesting is abundant.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="text-[10px] sm:text-[11px] uppercase tracking-wide text-[var(--color-ink-muted)]">
                  <th className="pb-2 font-medium whitespace-nowrap">State</th>
                  <th className="pb-2 font-medium whitespace-nowrap">Voltage</th>
                  <th className="pb-2 font-medium whitespace-nowrap">Sleep</th>
                  <th className="pb-2 font-medium whitespace-nowrap">SD Log</th>
                  <th className="pb-2 font-medium whitespace-nowrap">WiFi</th>
                  <th className="pb-2 font-medium whitespace-nowrap">Occurrences</th>
                </tr>
              </thead>
              <tbody>
                {stateCounts.map((tier) => (
                  <tr key={tier.state} className="border-t" style={{ borderColor: "var(--color-border)" }}>
                    <td className="py-2.5 font-medium text-xs sm:text-sm whitespace-nowrap">{tier.state}</td>
                    <td className="py-2.5 tabular-nums text-[var(--color-ink-muted)] text-xs sm:text-sm whitespace-nowrap">{tier.range}</td>
                    <td className="py-2.5 tabular-nums text-[var(--color-ink-muted)] text-xs sm:text-sm whitespace-nowrap">{tier.sleep}</td>
                    <td className="py-2.5">
                      <span
                        className="inline-block h-1.5 w-1.5 rounded-full"
                        style={{ background: "var(--color-live)" }}
                      />
                    </td>
                    <td className="py-2.5">
                      <span
                        className="inline-block h-1.5 w-1.5 rounded-full"
                        style={{
                          background: tier.wifi ? "var(--color-live)" : "var(--color-border)",
                        }}
                      />
                    </td>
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
