"use client";

import { useState, useEffect } from "react";
import { RadioTower, Check, AlertCircle } from "lucide-react";
import { useDeviceConfig } from "@/lib/useDeviceConfig";

function timeAgo(iso: string | undefined): string {
  if (!iso) return "never";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function CalibrationCard() {
  const { config, loading, saving, error, updateCalFactor } = useDeviceConfig();
  const [draft, setDraft] = useState<string>("");
  const [justSaved, setJustSaved] = useState(false);

  // Sync the input field whenever fresh config arrives (initial load, after save)
  useEffect(() => {
    if (config) setDraft(config.wind_cal_factor.toString());
  }, [config]);

  const parsedDraft = parseFloat(draft);
  const isValid = !isNaN(parsedDraft) && parsedDraft > 0 && parsedDraft < 5;
  const isDirty = config !== null && parsedDraft !== config.wind_cal_factor;

  const handleSave = async () => {
    if (!isValid) return;
    const ok = await updateCalFactor(parsedDraft);
    if (ok) {
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2500);
    }
  };

  return (
    <div
      className="overflow-hidden rounded-xl border"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ background: "var(--color-bg)" }}
      >
        <RadioTower className="h-4 w-4" style={{ color: "var(--color-wind)" }} strokeWidth={1.75} />
        <p className="text-sm font-medium">Wind Speed Calibration</p>
        <span
          className="ml-auto rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide"
          style={{ background: "var(--color-wind-light)", color: "var(--color-wind)" }}
        >
          Remote
        </span>
      </div>

      <div className="px-4 py-4">
        <p className="mb-4 text-xs text-[var(--color-ink-muted)]">
          The ESP32 reads this value on each wake cycle (when WiFi is available) and
          applies it immediately — no re-flashing needed. Update it after comparing
          readings against the MUBAS Physics Dept reference anemometer.
        </p>

        {loading ? (
          <p className="text-sm text-[var(--color-ink-muted)]">Loading current value…</p>
        ) : error ? (
          <div className="flex items-center gap-2 text-sm" style={{ color: "var(--color-danger)" }}>
            <AlertCircle className="h-4 w-4" strokeWidth={1.75} />
            {error}
          </div>
        ) : (
          <>
            <div className="mb-3 flex items-end gap-3">
              <div className="flex-1">
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
                  Calibration factor (km/h per RPM)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="4.99"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 font-mono text-sm tabular-nums"
                  style={{
                    borderColor: isValid ? "var(--color-border)" : "var(--color-danger)",
                  }}
                />
              </div>
              <button
                onClick={handleSave}
                disabled={!isValid || !isDirty || saving}
                className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white transition-opacity disabled:opacity-40"
                style={{ background: "var(--color-wind)" }}
              >
                {justSaved ? <Check className="h-4 w-4" strokeWidth={2} /> : null}
                {saving ? "Saving…" : justSaved ? "Saved" : "Save"}
              </button>
            </div>

            {!isValid && draft !== "" && (
              <p className="mb-2 text-xs" style={{ color: "var(--color-danger)" }}>
                Enter a value between 0.01 and 4.99
              </p>
            )}

            <div
              className="flex items-center justify-between border-t pt-3 text-xs text-[var(--color-ink-muted)]"
              style={{ borderColor: "var(--color-border)" }}
            >
              <span>
                Active on device: <span className="font-mono">{config?.wind_cal_factor.toFixed(3)}</span>
              </span>
              <span>
                Updated {timeAgo(config?.updated_at)}
                {config?.updated_by ? ` · ${config.updated_by}` : ""}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
