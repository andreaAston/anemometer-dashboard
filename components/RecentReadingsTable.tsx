"use client";

import { Fragment } from "react";
import Link from "next/link";
import type { Reading } from "@/lib/supabase";
import { formatTimestampWithYear, groupByYear } from "@/lib/date";
import { storedEnergyJ } from "@/lib/power";

export function RecentReadingsTable({ data }: { data: Reading[] }) {
  const rows = [...data].reverse().slice(0, 8);
  const yearGroups = groupByYear(rows);

  return (
    <div
      className="rounded-xl border p-4"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium">Recent Readings</p>
        <Link
          href="/history"
          className="inline-flex items-center justify-center rounded-full border border-[var(--color-wind)] bg-[var(--color-wind-light)] px-3 py-1.5 text-[11px] font-semibold text-[var(--color-wind)] transition hover:bg-[var(--color-wind)] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-wind)] sm:px-3.5 sm:py-2 sm:text-sm"
        >
          View all readings
        </Link>
      </div>

      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-[var(--color-ink-muted)]">
          No readings yet. Once the device starts logging, entries appear here.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="text-[10px] sm:text-[11px] uppercase tracking-wide text-[var(--color-ink-muted)]">
                <th className="pb-2 font-medium whitespace-nowrap">Timestamp</th>
                <th className="pb-2 font-medium whitespace-nowrap">Wind Speed</th>
                <th className="pb-2 font-medium whitespace-nowrap">Voltage</th>
                <th className="pb-2 font-medium whitespace-nowrap">Stored Energy</th>
              </tr>
            </thead>
            <tbody>
              {yearGroups.map(({ year, items }) => (
                <Fragment key={year}>
                  <tr className="border-t bg-[var(--color-surface)]">
                    <td colSpan={4} className="py-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-muted)]">
                      {year}
                    </td>
                  </tr>
                  {items.map((r) => (
                    <tr
                      key={r.id}
                      className="border-t"
                      style={{ borderColor: "var(--color-border)" }}
                    >
                      <td className="py-2 text-[var(--color-ink-muted)] text-xs sm:text-sm whitespace-nowrap">
                        {formatTimestampWithYear(r.inserted_at)}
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
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
