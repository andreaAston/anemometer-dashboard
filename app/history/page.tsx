"use client";

import { Fragment, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { HistoryChart } from "@/components/HistoryChart";
import { useReadingsRange, type DateRangePreset } from "@/lib/useReadingsRange";
import { formatTimestampWithYear, groupByYear } from "@/lib/date";
import { storedEnergyJ } from "@/lib/power";

const PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
  { value: "14d", label: "Field test (14 days)" },
  { value: "30d", label: "Last 30 days" },
  { value: "all", label: "All time" },
];

const ROWS_PER_PAGE = 15;

export default function HistoryPage() {
  const [preset, setPreset] = useState<DateRangePreset>("24h");
  const [page, setPage] = useState(0);
  const { data, loading, error } = useReadingsRange(preset);

  const sorted = [...data].reverse();
  const totalPages = Math.max(1, Math.ceil(sorted.length / ROWS_PER_PAGE));
  const pageRows = sorted.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE);
  const groupedPageRows = groupByYear(pageRows);

  const handlePresetChange = (p: DateRangePreset) => {
    setPreset(p);
    setPage(0);
  };

  return (
    <PageShell title="History" subtitle="Browse logged readings across any time range">
      {/* Preset selector */}
      <div className="mb-5 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.value}
            onClick={() => handlePresetChange(p.value)}
            className="rounded-full border px-3.5 py-1.5 text-sm transition-colors"
            style={{
              borderColor: preset === p.value ? "var(--color-wind)" : "var(--color-border)",
              background: preset === p.value ? "var(--color-wind-light)" : "var(--color-surface)",
              color: preset === p.value ? "var(--color-wind)" : "var(--color-ink-muted)",
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {error && (
        <div
          className="mb-4 rounded-lg border px-4 py-3 text-sm"
          style={{ borderColor: "var(--color-danger)", color: "var(--color-danger)" }}
        >
          {error}
        </div>
      )}

      {/* Chart */}
      <div
        className="mb-5 rounded-xl border p-4"
        style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
      >
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-medium">Wind Speed & Voltage Trend</p>
          <span className="text-xs text-[var(--color-ink-muted)]">
            {loading ? "Loading…" : `${data.length} readings`}
          </span>
        </div>
        <HistoryChart data={data} />
      </div>

      {/* Table */}
      <div
        className="rounded-xl border p-4"
        style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
      >
        <p className="mb-2 text-sm font-medium">Logged Readings</p>

        {pageRows.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--color-ink-muted)]">
            No readings in this range yet.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="text-[10px] sm:text-[11px] uppercase tracking-wide text-[var(--color-ink-muted)]">
                    <th className="pb-2 font-medium whitespace-nowrap">Timestamp</th>
                    <th className="pb-2 font-medium whitespace-nowrap">Wind Speed</th>
                    <th className="pb-2 font-medium whitespace-nowrap">Voltage</th>
                    <th className="pb-2 font-medium whitespace-nowrap">Stored Energy</th>
                    <th className="pb-2 font-medium whitespace-nowrap">Power State</th>
                  </tr>
                </thead>
                <tbody>
                  {groupedPageRows.map(({ year, items }) => (
                    <Fragment key={year}>
                      <tr className="border-t bg-[var(--color-surface)]">
                        <td colSpan={5} className="py-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-muted)]">
                          {year}
                        </td>
                      </tr>
                      {items.map((r) => (
                        <tr key={r.id} className="border-t" style={{ borderColor: "var(--color-border)" }}>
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
                          <td className="py-2 text-[var(--color-ink-muted)] text-xs sm:text-sm whitespace-nowrap">{r.pwr_state}</td>
                        </tr>
                      ))}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-[var(--color-ink-muted)]">
                Page {page + 1} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="rounded-md border px-3 py-1 disabled:opacity-40"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  className="rounded-md border px-3 py-1 disabled:opacity-40"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
