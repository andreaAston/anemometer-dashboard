export function StatCard({
  label,
  value,
  unit,
  sublabel,
}: {
  label: string;
  value: string;
  unit: string;
  sublabel?: string;
}) {
  return (
    <div
      className="rounded-xl border px-4 py-3.5"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
        {label}
      </p>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="font-display text-2xl font-medium tabular-nums">{value}</span>
        <span className="text-xs text-[var(--color-ink-muted)]">{unit}</span>
      </div>
      {sublabel && (
        <p className="mt-0.5 text-[11px] text-[var(--color-ink-muted)]">{sublabel}</p>
      )}
    </div>
  );
}
