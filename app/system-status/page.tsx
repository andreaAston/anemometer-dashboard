"use client";

import { PageShell } from "@/components/PageShell";

export default function SystemStatusPage() {
  return (
    <PageShell title="System Status" subtitle="Device health and storage status">
      <main className="p-6">
        <h2 className="text-xl font-medium">System Status</h2>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">Device health and storage status.</p>
      </main>
    </PageShell>
  );
}
