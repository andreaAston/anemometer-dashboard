"use client";

import { Battery, BatteryCharging, HardDrive, Wifi, Zap } from "lucide-react";
import type { Reading } from "@/lib/supabase";
import { voltageToOperatingRangePercent } from "@/lib/power";

const LOW_CHARGING_SPEED_MAX_MS = 10 / 3;
const MEDIUM_CHARGING_SPEED_MAX_MS = (10 * 2) / 3;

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
    <div className="flex items-center justify-between py-1.5">
      <div className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
        <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
        {label}
      </div>
      <span
        className="text-xs font-medium"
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
  const speedMs = latest?.wind_speed_ms ?? null;
  const chargingStatus =
    speedMs === null
      ? "No reading"
      : speedMs <= 0
        ? "Not charging"
        : speedMs < LOW_CHARGING_SPEED_MAX_MS
          ? "Low"
          : speedMs < MEDIUM_CHARGING_SPEED_MAX_MS
            ? "Medium"
            : "High";
  const chargingStatusColor =
    chargingStatus === "High"
      ? "var(--color-live)"
      : chargingStatus === "Medium"
        ? "var(--color-energy)"
        : chargingStatus === "Low"
          ? "var(--color-ink-muted)"
          : "var(--color-danger)";

  return (
    <div
      className="rounded-xl border p-3"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <p className="mb-0.5 text-sm font-medium">System Status</p>

      <div className="divide-y" style={{ borderColor: "var(--color-border)" }}>
        <StatusRow
          icon={BatteryCharging}
          label="Charging status"
          value={chargingStatus}
          valueColor={chargingStatusColor}
        />
        <StatusRow
          icon={Zap}
          label="Power Source"
          value="Supercapacitor"
          valueColor="var(--color-live)"
        />
        <div className="py-1.5">
          <div className="mb-1 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
              <Battery className="h-3.5 w-3.5" strokeWidth={1.75} />
              Voltage Range
            </div>
            <span className="text-xs font-medium">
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
          <p className="mt-0.5 text-[9px] text-[var(--color-ink-muted)]">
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
