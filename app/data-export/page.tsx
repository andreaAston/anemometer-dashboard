"use client";

import { PageShell } from "@/components/PageShell";

export default function DataExportPage() {
  return (
    <PageShell title="Data Export" subtitle="Export CSV and download readings">
      <main className="p-6">
        <h2 className="text-xl font-medium">Data Export</h2>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">Export CSV or download readings.</p>
      </main>
    </PageShell>
  );
}
