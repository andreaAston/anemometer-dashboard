export const SUPERCAPACITOR_BANK = {
  count: 3,
  capacitancePerCapacitorF: 10,
  voltageRatingPerCapacitorV: 2.5,
  equivalentCapacitanceF: 10 / 3,
  ratedVoltageV: 7.5,
  voltageClampApproxV: 6.2,
  sampleAbortBelowV: 3.8,
} as const;

export function storedEnergyJ(voltageV: number): number {
  return 0.5 * SUPERCAPACITOR_BANK.equivalentCapacitanceF * voltageV ** 2;
}

export const POWER_TIERS = [
  {
    state: "FULL",
    range: "> 6.1 V",
    transition: "Enters at 6.15 V; drops to HIGH below 6.05 V",
    compactTransition: "Enter 6.15 · exit <6.05",
    sleep: "15 s",
    logging: "Active",
  },
  {
    state: "HIGH",
    range: "5.5–6.1 V",
    transition: "Enters at 5.55 V; drops to MODERATE below 5.45 V",
    compactTransition: "Enter 5.55 · exit <5.45",
    sleep: "15 s",
    logging: "Active",
  },
  {
    state: "MODERATE",
    range: "4.7–5.5 V",
    transition: "Enters at 4.75 V; drops to LOW below 4.65 V",
    compactTransition: "Enter 4.75 · exit <4.65",
    sleep: "30 s",
    logging: "Active",
  },
  {
    state: "LOW",
    range: "4.0–4.7 V",
    transition: "Resumes at 4.1 V after logging pause",
    compactTransition: "Resume ≥4.1",
    sleep: "60 s",
    logging: "Active",
  },
  {
    state: "CRITICAL",
    range: "< 4.0 V",
    transition: "Logging paused; resumes at 4.1 V",
    compactTransition: "Pause <4.0 · resume ≥4.1",
    sleep: "60 s",
    logging: "Paused",
  },
] as const;

export function voltageToOperatingRangePercent(voltage: number): number {
  const { sampleAbortBelowV, voltageClampApproxV } = SUPERCAPACITOR_BANK;
  const percent =
    ((voltage - sampleAbortBelowV) /
      (voltageClampApproxV - sampleAbortBelowV)) *
    100;
  return Math.min(100, Math.max(0, Math.round(percent)));
}
