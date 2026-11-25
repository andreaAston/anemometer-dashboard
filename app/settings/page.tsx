"use client";

import { Info } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { CalibrationCard } from "@/components/CalibrationCard";
import { POWER_TIERS, SUPERCAPACITOR_BANK } from "@/lib/power";

function ConfigRow({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div
      className="flex items-center justify-between border-t px-4 py-3 first:border-t-0"
      style={{ borderColor: "var(--color-border)" }}
    >
      <div>
        <p className="text-sm">{label}</p>
        {note && <p className="text-xs text-[var(--color-ink-muted)]">{note}</p>}
      </div>
      <span className="font-mono text-sm tabular-nums">{value}</span>
    </div>
  );
}

function ConfigGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      className="overflow-hidden rounded-xl border"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <p className="px-4 py-3 text-sm font-medium" style={{ background: "var(--color-bg)" }}>
        {title}
      </p>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <PageShell
      title="Settings"
      subtitle="Firmware configuration — one remote setting, rest is reference"
    >
      <div
        className="mb-5 flex items-start gap-3 rounded-xl border px-4 py-3.5 text-sm"
        style={{ borderColor: "var(--color-wind)", background: "var(--color-wind-light)" }}
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--color-wind)" }} strokeWidth={1.75} />
        <p style={{ color: "var(--color-ink)" }}>
          Most values below are defined in the ESP32 firmware&apos;s{" "}
          <code className="font-mono text-xs">config.h</code> and need a re-flash to
          change. The calibration factor is the exception — it&apos;s stored remotely and
          the device picks up changes on its next WiFi-connected wake cycle.
        </p>
      </div>

      <div className="mb-5">
        <CalibrationCard />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ConfigGroup title="Power Thresholds">
          {POWER_TIERS.map((tier) => (
            <ConfigRow
              key={tier.state}
              label={tier.state}
              value={tier.range}
              note={`${tier.transition} · ${tier.sleep} sleep · logging ${tier.logging.toLowerCase()}`}
            />
          ))}
        </ConfigGroup>

        <ConfigGroup title="Supercapacitor Bank">
          <ConfigRow
            label="Equivalent capacitance"
            value={`${SUPERCAPACITOR_BANK.equivalentCapacitanceF.toFixed(2)} F`}
            note={`${SUPERCAPACITOR_BANK.count} × ${SUPERCAPACITOR_BANK.capacitancePerCapacitorF} F / ${SUPERCAPACITOR_BANK.voltageRatingPerCapacitorV} V in series`}
          />
          <ConfigRow
            label="Rated bank voltage"
            value={`${SUPERCAPACITOR_BANK.ratedVoltageV.toFixed(1)} V`}
            note="Three 2.5 V capacitors in series"
          />
          <ConfigRow
            label="Charge clamp (approx.)"
            value={`~${SUPERCAPACITOR_BANK.voltageClampApproxV.toFixed(1)} V`}
            note="Circuit limits charging below the bank rating"
          />
          <ConfigRow label="Logging pause" value="< 4.0 V" note="Resumes at 4.1 V" />
          <ConfigRow
            label="Sample abort cutoff"
            value={`< ${SUPERCAPACITOR_BANK.sampleAbortBelowV.toFixed(1)} V`}
            note="Aborts the current sample"
          />
          <ConfigRow label="LDO dropout warning" value="4.5 V" note="AMS1117-3.3 needs ~1.2V headroom" />
        </ConfigGroup>

        <ConfigGroup title="Wind Sensing">
          <ConfigRow label="Pulse measurement window" value="3000 ms" />
          <ConfigRow label="Hall sensor" value="A3144" note="GPIO 4, FALLING edge interrupt" />
        </ConfigGroup>

        <ConfigGroup title="ADC & Voltage Divider">
          <ConfigRow label="Divider ratio" value="2.0 (100kΩ / 100kΩ)" />
          <ConfigRow label="Samples averaged" value="20 reads" note="Reduces ESP32 ADC noise" />
          <ConfigRow label="Reference voltage" value="3.3 V" />
        </ConfigGroup>

        <ConfigGroup title="Networking">
          <ConfigRow label="WiFi timeout" value="10,000 ms" note="Gives up and logs offline" />
          <ConfigRow label="Upload endpoint" value="Supabase REST API" />
          <ConfigRow label="Dashboard refresh" value="30,000 ms" />
        </ConfigGroup>

        <ConfigGroup title="Data Logging">
          <ConfigRow label="SD log file" value="/windlog.csv" />
          <ConfigRow label="Write pattern" value="Open → write → close" note="Per entry, prevents corruption" />
          <ConfigRow label="Field test window" value="10–14 days" />
        </ConfigGroup>
      </div>
    </PageShell>
  );
}
