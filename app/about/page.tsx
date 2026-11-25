"use client";

import { PageShell } from "@/components/PageShell";
import { SUPERCAPACITOR_BANK } from "@/lib/power";

export default function AboutPage() {
  return (
    <PageShell
      title="About"
      subtitle="The project, the people, and how it works"
    >
      <div className="grid gap-5">
        <section
          className="rounded-xl border p-5"
          style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
        >
          <h2 className="font-display text-lg font-semibold">Design and Implementation of a Self-Powered, Energy-Aware & Data Logging Anemometer</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--color-ink-muted)]">
            A final year engineering project at the Malawi University of Business and Applied Sciences (MUBAS), School of Engineering, Electrical Engineering Department. The project addresses Malawi&apos;s critical gap in wind monitoring infrastructure, where imported automatic weather stations cost $20,000–$30,000 per unit and rely on proprietary, closed-source platforms that limit local maintenance, adaptability, and academic research. This system is a low-cost, locally maintainable, self-powered alternative that harvests its own wind energy, stores it in a supercapacitor bank, and uses an ESP32 running adaptive deep-sleep scheduling to maximize uptime without batteries.
          </p>
        </section>

        <section
          className="rounded-xl border p-5"
          style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
        >
          <h2 className="font-display text-lg font-semibold">Team</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-[var(--color-ink-muted)] list-disc pl-5">
            <li>Andrea Aston (BECE/21/SS/002) — Electronics and Computer Engineering</li>
            <li>Stefano Chikalipo (BEEE/21/SS/002) — Electronics and Electrical Engineering</li>
            <li>Supervisor: S. Mbewe</li>
          </ul>
        </section>

        <section
          className="rounded-xl border p-5"
          style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
        >
          <h2 className="font-display text-lg font-semibold">How It Works</h2>
          <ol className="mt-3 space-y-2 text-sm leading-6 text-[var(--color-ink-muted)] list-decimal pl-5">
            <li>Wind rotates the cup anemometer, coupled to a small DC generator.</li>
            <li>
              Generated power is rectified, boosted, and stored in{" "}
              {SUPERCAPACITOR_BANK.count} {SUPERCAPACITOR_BANK.capacitancePerCapacitorF} F /{" "}
              {SUPERCAPACITOR_BANK.voltageRatingPerCapacitorV} V supercapacitors in series
              (about {SUPERCAPACITOR_BANK.equivalentCapacitanceF.toFixed(2)} F, rated{" "}
              {SUPERCAPACITOR_BANK.ratedVoltageV.toFixed(1)} V total; charge clamped near{" "}
              {SUPERCAPACITOR_BANK.voltageClampApproxV.toFixed(1)} V).
            </li>
            <li>The ESP32 wakes on a schedule that adapts to available energy — shorter sleep when power is abundant, longer sleep when scarce.</li>
            <li>Wind speed is measured via Hall-effect pulse counting, timestamped with a DS3231 RTC, and logged to a microSD card.</li>
            <li>When power allows, data uploads via WiFi to this dashboard, backed by Supabase.</li>
          </ol>
        </section>

        <section
          className="rounded-xl border p-5"
          style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
        >
          <h2 className="font-display text-lg font-semibold">Tech Stack</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium">Hardware</p>
              <p className="mt-2 text-sm leading-6 text-[var(--color-ink-muted)]">
                ESP32, A3144 Hall effect sensor, DS3231 RTC, MT3608 boost converter,{" "}
                {SUPERCAPACITOR_BANK.count} × {SUPERCAPACITOR_BANK.capacitancePerCapacitorF} F /{" "}
                {SUPERCAPACITOR_BANK.voltageRatingPerCapacitorV} V supercapacitors in series
                ({SUPERCAPACITOR_BANK.equivalentCapacitanceF.toFixed(2)} F,{" "}
                {SUPERCAPACITOR_BANK.ratedVoltageV.toFixed(1)} V rated, clamped near{" "}
                {SUPERCAPACITOR_BANK.voltageClampApproxV.toFixed(1)} V), microSD card module.
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Software</p>
              <p className="mt-2 text-sm leading-6 text-[var(--color-ink-muted)]">
                PlatformIO + Arduino framework (firmware), Next.js + TypeScript (this dashboard), Supabase (database + auth), Vercel (hosting).
              </p>
            </div>
          </div>
        </section>

        <section
          className="rounded-xl border p-5"
          style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
        >
          <h2 className="font-display text-lg font-semibold">Links</h2>
          <div className="mt-3 flex flex-col gap-3">
            <a
              href="https://github.com/andreaAston/anemometer-firmware"
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-medium text-[var(--color-wind)] transition hover:bg-[var(--color-wind-light)]"
            >
              Firmware Repository
            </a>
            <a
              href="https://github.com/andreaAston/anemometer-dashboard"
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-medium text-[var(--color-wind)] transition hover:bg-[var(--color-wind-light)]"
            >
              Dashboard Repository
            </a>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
