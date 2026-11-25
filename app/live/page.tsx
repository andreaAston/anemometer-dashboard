"use client";

import { Fragment } from "react";
import { PageShell } from "@/components/PageShell";
import { WindGauge } from "@/components/WindGauge";
import { useReadings } from "@/lib/useReadings";
import { formatTimeWithYear, groupByYear } from "@/lib/date";
import { storedEnergyJ } from "@/lib/power";

export default function LiveDataPage() {
  const { latest, history } = useReadings();
  const recent = [...history].reverse().slice(0, 20);
  const groupedRecent = groupByYear(recent);

  return (
    <PageShell
      title="Live Data"
      subtitle="Streaming readings as they arrive from the device"
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr]">
        {/* Live readout */}
        <div
          className="rounded-xl border p-6"
          style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
        >
          <p className="mb-4 text-sm font-medium text-[var(--color-ink-muted)]">
            Current Reading
          </p>
          <WindGauge speedMs={latest?.wind_speed_ms ?? 0} />

          {latest && (
            <div
              className="mt-5 grid grid-cols-2 gap-3 border-t pt-4 text-sm"
              style={{ borderColor: "var(--color-border)" }}
            >
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[var(--color-ink-muted)]">
                  Voltage
                </p>
                <p className="font-medium tabular-nums">{latest.voltage_v.toFixed(2)} V</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[var(--color-ink-muted)]">
                  Stored Energy
                </p>
                <p className="font-medium tabular-nums">{storedEnergyJ(latest.voltage_v).toFixed(1)} J</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[var(--color-ink-muted)]">
                  Power State
                </p>
                <p className="font-medium">{latest.pwr_state}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[var(--color-ink-muted)]">
                  LDO Status
                </p>
                <p
                  className="font-medium"
                  style={{ color: latest.ldo_ok ? "var(--color-live)" : "var(--color-danger)" }}
                >
                  {latest.ldo_ok ? "OK" : "Warning"}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Stream */}
        <div
          className="rounded-xl border p-4"
          style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
        >
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium">Incoming Readings</p>
            <span className="text-xs text-[var(--color-ink-muted)]">
              Refreshes every 30s · showing latest 20
            </span>
          </div>

          {recent.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--color-ink-muted)]">
              No readings yet. They&apos;ll appear here as the device uploads data.
            </p>
          ) : (
            <div className="max-h-[560px] overflow-y-auto">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
                  <thead className="sticky top-0" style={{ background: "var(--color-surface)" }}>
                    <tr className="text-[10px] sm:text-[11px] uppercase tracking-wide text-[var(--color-ink-muted)]">
                      <th className="pb-2 font-medium whitespace-nowrap">Time</th>
                      <th className="pb-2 font-medium whitespace-nowrap">Wind Speed</th>
                      <th className="pb-2 font-medium whitespace-nowrap">Voltage</th>
                      <th className="pb-2 font-medium whitespace-nowrap">Stored Energy</th>
                      <th className="pb-2 font-medium whitespace-nowrap">State</th>
                      <th className="pb-2 font-medium whitespace-nowrap">LDO</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupedRecent.map(({ year, items }) => (
                      <Fragment key={year}>
                        <tr className="border-t bg-[var(--color-surface)]">
                          <td colSpan={6} className="py-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-muted)]">
                            {year}
                          </td>
                        </tr>
                        {items.map((r, i) => (
                          <tr
                            key={r.id}
                            className="border-t"
                            style={{
                              borderColor: "var(--color-border)",
                              opacity: i === 0 ? 1 : Math.max(0.55, 1 - i * 0.02),
                            }}
                          >
                            <td className="py-2 tabular-nums text-[var(--color-ink-muted)] text-xs sm:text-sm whitespace-nowrap">
                              {formatTimeWithYear(r.inserted_at)}
                            </td>
                            <td className="py-2 font-medium tabular-nums text-xs sm:text-sm whitespace-nowrap">
                              {r.wind_speed_ms.toFixed(2)} m/s
                            </td>
                            <td className="py-2 tabular-nums text-[var(--color-ink-muted)] text-xs sm:text-sm whitespace-nowrap">
                              {r.voltage_v.toFixed(2)} V
                            </td>
                            <td className="py-2 tabular-nums text-[var(--color-ink-muted)] text-xs sm:text-sm whitespace-nowrap">
                              {storedEnergyJ(r.voltage_v).toFixed(1)} J
                            </td>
                            <td className="py-2 text-[var(--color-ink-muted)] text-xs sm:text-sm whitespace-nowrap">{r.pwr_state}</td>
                            <td className="py-2">
                              <span
                                className="inline-block h-1.5 w-1.5 rounded-full"
                                style={{
                                  background: r.ldo_ok ? "var(--color-live)" : "var(--color-danger)",
                                }}
                              />
                            </td>
                          </tr>
                        ))}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
