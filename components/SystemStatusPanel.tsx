"use client";

import { Battery, HardDrive, Wifi, WifiOff, CloudUpload, Zap } from "lucide-react";
import type { Reading } from "@/lib/supabase";

// Maps the firmware's PowerState (power_manager.h) to a 0-100% charge estimate
// for display purposes. Voltage range is 3.0V (cutoff) to 5.0V (full) per the
// supercapacitor bank spec in the proposal (Section 5.3.1.2).
function voltageToPercent(voltage: number): number {
  const pct = ((voltage - 3.0) / (5.0 - 3.0)) * 100;
  return Math.min(100, Math.max(0, Math.round(pct)));
}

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
  isLive,
  entryCount,
}: {
  latest: Reading | null;
  isLive: boolean;
  entryCount: number;
}) {
  const charge = latest ? voltageToPercent(latest.voltage_v) : 0;
  const wifiOk = latest?.pwr_state === "FULL" || latest?.pwr_state === "HIGH";

  return (
    <div
      className="rounded-xl border p-4"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <p className="mb-1 text-sm font-medium">System Status</p>

      <div className="divide-y" style={{ borderColor: "var(--color-border)" }}>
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
              Capacitor Charge
            </div>
            <span className="text-sm font-medium">
              {charge}%{" "}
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
                width: `${charge}%`,
                background: charge > 35 ? "var(--color-live)" : "var(--color-danger)",
              }}
            />
          </div>
        </div>
        <StatusRow
          icon={HardDrive}
          label="SD Logging"
          value={`${entryCount} entries`}
        />
        <StatusRow
          icon={wifiOk ? Wifi : WifiOff}
          label="WiFi Connection"
          value={wifiOk ? "Connected" : "Power-saving"}
          valueColor={wifiOk ? "var(--color-live)" : "var(--color-energy)"}
        />
        <StatusRow
          icon={CloudUpload}
          label="Data Sync"
          value={isLive ? "Active" : "Stale"}
          valueColor={isLive ? "var(--color-live)" : "var(--color-danger)"}
        />
      </div>
    </div>
  );
}
