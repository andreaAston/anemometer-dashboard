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
      className="rounded-lg border px-3 py-2.5"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
        {label}
      </p>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className="font-display text-xl font-medium tabular-nums">{value}</span>
        <span className="text-xs text-[var(--color-ink-muted)]">{unit}</span>
      </div>
      {sublabel && (
        <p className="mt-0.5 text-[10px] text-[var(--color-ink-muted)]">{sublabel}</p>
      )}
    </div>
  );
}
