"use client";

import { useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { useReadingsRange, type DateRangePreset } from "@/lib/useReadingsRange";
import { readingsToCsv, downloadCsv } from "@/lib/csvExport";

const PRESETS: { value: DateRangePreset; label: string; description: string }[] = [
  { value: "24h", label: "Last 24 hours", description: "Most recent day of readings" },
  { value: "7d", label: "Last 7 days", description: "One week of data" },
  { value: "14d", label: "Field test (14 days)", description: "Matches the proposal's 10-14 day validation window" },
  { value: "30d", label: "Last 30 days", description: "One month of data" },
  { value: "all", label: "All time", description: "Everything logged so far (max 5000 rows)" },
];

export default function ExportPage() {
  const [preset, setPreset] = useState<DateRangePreset>("14d");
  const { data, loading, error } = useReadingsRange(preset);
  const [justExported, setJustExported] = useState(false);

  const handleExport = () => {
    if (data.length === 0) return;
    const csv = readingsToCsv(data);
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsv(`mubas-anemometer-${preset}-${dateStamp}.csv`, csv);
    setJustExported(true);
    setTimeout(() => setJustExported(false), 2500);
  };

  return (
    <PageShell title="Data Export" subtitle="Download logged readings as a CSV file">
      <div
        className="mx-auto max-w-2xl rounded-xl border p-6"
        style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
      >
        <div className="mb-5 flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-lg"
            style={{ background: "var(--color-wind-light)" }}
          >
            <FileSpreadsheet className="h-5 w-5" style={{ color: "var(--color-wind)" }} strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-sm font-medium">Export readings</p>
            <p className="text-xs text-[var(--color-ink-muted)]">
              CSV format, compatible with Excel, Sheets, and your report appendix
            </p>
          </div>
        </div>

        <p className="mb-2.5 text-[11px] font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
          Select range
        </p>
        <div className="mb-5 flex flex-col gap-2">
          {PRESETS.map((p) => (
            <label
              key={p.value}
              className="flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-3 transition-colors"
              style={{
                borderColor: preset === p.value ? "var(--color-wind)" : "var(--color-border)",
                background: preset === p.value ? "var(--color-wind-light)" : "transparent",
              }}
            >
              <input
                type="radio"
                name="range"
                checked={preset === p.value}
                onChange={() => setPreset(p.value)}
                className="mt-0.5"
              />
              <div>
                <p className="text-sm font-medium">{p.label}</p>
                <p className="text-xs text-[var(--color-ink-muted)]">{p.description}</p>
              </div>
            </label>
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

        <div
          className="mb-4 flex items-center justify-between rounded-lg px-4 py-3 text-sm"
          style={{ background: "var(--color-bg)" }}
        >
          <span className="text-[var(--color-ink-muted)]">Rows ready to export</span>
          <span className="font-medium tabular-nums">{loading ? "…" : data.length}</span>
        </div>

        <button
          onClick={handleExport}
          disabled={loading || data.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-opacity disabled:opacity-40"
          style={{ background: "var(--color-wind)" }}
        >
          <Download className="h-4 w-4" strokeWidth={2} />
          {justExported ? "Downloaded ✓" : "Download CSV"}
        </button>
      </div>
    </PageShell>
  );
}
