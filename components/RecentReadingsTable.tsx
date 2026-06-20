"use client";

import type { Reading } from "@/lib/supabase";

function formatTimestamp(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function RecentReadingsTable({ data }: { data: Reading[] }) {
  const rows = [...data].reverse().slice(0, 8);

  return (
    <div
      className="rounded-xl border p-4"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-medium">Recent Readings</p>
        <button className="text-xs font-medium text-[var(--color-wind)] hover:underline">
          View all data →
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-[var(--color-ink-muted)]">
          No readings yet. Once the device starts logging, entries appear here.
        </p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-wide text-[var(--color-ink-muted)]">
              <th className="pb-2 font-medium">Timestamp</th>
              <th className="pb-2 font-medium">Wind Speed</th>
              <th className="pb-2 font-medium">Voltage</th>
              <th className="pb-2 font-medium">Energy</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.id}
                className="border-t"
                style={{ borderColor: "var(--color-border)" }}
              >
                <td className="py-2 text-[var(--color-ink-muted)]">
                  {formatTimestamp(r.inserted_at)}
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
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
