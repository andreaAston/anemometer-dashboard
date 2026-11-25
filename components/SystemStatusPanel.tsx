"use client";

import { Battery, HardDrive, Wifi, Zap, Wind } from "lucide-react";
import type { Reading } from "@/lib/supabase";
import { voltageToOperatingRangePercent } from "@/lib/power";

const PWR_STATE_LABEL: Record<Reading["pwr_state"], string> = {
  FULL: "Full",
  HIGH: "High",
  MODERATE: "Moderate",
  LOW: "Low",
  CRITICAL: "Critical",
};

function StatusRow({
  icon: Icon,
  label,
  value,
  valueColor,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <div className="flex items-center gap-2.5 text-sm text-[var(--color-ink-muted)]">
        <Icon className="h-4 w-4" strokeWidth={1.75} />
        {label}
      </div>
      <span
        className="text-sm font-medium"
        style={{ color: valueColor ?? "var(--color-ink)" }}
      >
        {value}
      </span>
    </div>
  );
}

export function SystemStatusPanel({
  latest,
  entryCount,
  lastLoggedLabel,
}: {
  latest: Reading | null;
  entryCount: number;
  lastLoggedLabel: string;
}) {
  const voltageRangePercent = latest
    ? voltageToOperatingRangePercent(latest.voltage_v)
    : 0;
  const rotationDetected = latest !== null && latest.wind_speed_ms > 0;

  return (
    <div
      className="rounded-xl border p-4"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <p className="mb-1 text-sm font-medium">System Status</p>

      <div className="divide-y" style={{ borderColor: "var(--color-border)" }}>
        <StatusRow
          icon={Wind}
          label="Charging estimate"
          value={
            latest
              ? rotationDetected
                ? "Rotation detected"
                : "No rotation"
              : "No reading"
          }
          valueColor={
            rotationDetected ? "var(--color-live)" : "var(--color-ink-muted)"
          }
        />
        <p className="py-1 text-[10px] text-[var(--color-ink-muted)]">
          Inferred from Hall-derived speed in the latest logged sample; charge current is not measured.
        </p>
        <StatusRow
          icon={Zap}
          label="Power Source"
          value="Supercapacitor"
          valueColor="var(--color-live)"
        />
        <div className="py-2.5">
          <div className="mb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-sm text-[var(--color-ink-muted)]">
              <Battery className="h-4 w-4" strokeWidth={1.75} />
              Voltage Range
            </div>
            <span className="text-sm font-medium">
              {voltageRangePercent}%{" "}
              <span className="text-[var(--color-ink-muted)]">
                ({latest ? latest.voltage_v.toFixed(2) : "—"}V ·{" "}
                {latest ? PWR_STATE_LABEL[latest.pwr_state] : "—"})
              </span>
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full"
            style={{ background: "var(--color-border)" }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${voltageRangePercent}%`,
                background:
                  voltageRangePercent > 35
                    ? "var(--color-live)"
                    : "var(--color-danger)",
              }}
            />
          </div>
          <p className="mt-1 text-[10px] text-[var(--color-ink-muted)]">
            3.8 V sample cutoff to approx. 6.2 V charge clamp
          </p>
        </div>
        <StatusRow
          icon={HardDrive}
          label="SD Logging"
          value={`${entryCount} entries`}
        />
        <StatusRow
          icon={Wifi}
          label="WiFi Upload"
          value="Best effort per wake"
          valueColor="var(--color-energy)"
        />
        <StatusRow
          icon={HardDrive}
          label="Last logged"
          value={lastLoggedLabel}
        />
      </div>
    </div>
  );
}
