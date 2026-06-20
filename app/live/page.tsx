"use client";

import { PageShell } from "@/components/PageShell";
import { WindGauge } from "@/components/WindGauge";
import { useReadings } from "@/lib/useReadings";

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function LiveDataPage() {
  const { latest, history, isLive } = useReadings();
  const recent = [...history].reverse().slice(0, 20);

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
          <WindGauge speedMs={latest?.wind_speed_ms ?? 0} live={isLive} />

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
                  Energy
                </p>
                <p className="font-medium tabular-nums">{latest.energy_j.toFixed(1)} J</p>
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
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0" style={{ background: "var(--color-surface)" }}>
                  <tr className="text-[11px] uppercase tracking-wide text-[var(--color-ink-muted)]">
                    <th className="pb-2 font-medium">Time</th>
                    <th className="pb-2 font-medium">Wind Speed</th>
                    <th className="pb-2 font-medium">Voltage</th>
                    <th className="pb-2 font-medium">Energy</th>
                    <th className="pb-2 font-medium">State</th>
                    <th className="pb-2 font-medium">LDO</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((r, i) => (
                    <tr
                      key={r.id}
                      className="border-t"
                      style={{
                        borderColor: "var(--color-border)",
                        opacity: i === 0 ? 1 : Math.max(0.55, 1 - i * 0.02),
                      }}
                    >
                      <td className="py-2 tabular-nums text-[var(--color-ink-muted)]">
                        {formatTime(r.inserted_at)}
                      </td>
                      <td className="py-2 font-medium tabular-nums">
                        {r.wind_speed_ms.toFixed(2)} m/s
                      </td>
                      <td className="py-2 tabular-nums text-[var(--color-ink-muted)]">
                        {r.voltage_v.toFixed(2)} V
                      </td>
                      <td className="py-2 tabular-nums text-[var(--color-ink-muted)]">
                        {r.energy_j.toFixed(1)} J
                      </td>
                      <td className="py-2 text-[var(--color-ink-muted)]">{r.pwr_state}</td>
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
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
