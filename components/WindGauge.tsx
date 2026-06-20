"use client";

const GAUGE_MAX = 10; // m/s, matches proposal's 0.5-15 m/s range scaled for display
const ARC_START_ANGLE = 180;
const ARC_END_ANGLE = 0;

function speedToAngle(speed: number): number {
  const clamped = Math.min(Math.max(speed, 0), GAUGE_MAX);
  const fraction = clamped / GAUGE_MAX;
  return ARC_START_ANGLE - fraction * (ARC_START_ANGLE - ARC_END_ANGLE);
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = startAngle - endAngle <= 180 ? 0 : 1;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

export function WindGauge({ speedMs, live }: { speedMs: number; live: boolean }) {
  const cx = 150;
  const cy = 140;
  const r = 110;

  const needleAngle = speedToAngle(speedMs);
  const needleTip = polarToCartesian(cx, cy, r - 22, needleAngle);

  const tickValues = [0, 2, 4, 6, 8, 10];

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 300 175" className="w-full max-w-[300px]">
        {/* Track */}
        <path
          d={arcPath(cx, cy, r, ARC_START_ANGLE, ARC_END_ANGLE)}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth={14}
          strokeLinecap="round"
        />
        {/* Active fill */}
        <path
          d={arcPath(cx, cy, r, ARC_START_ANGLE, needleAngle)}
          fill="none"
          stroke="var(--color-wind)"
          strokeWidth={14}
          strokeLinecap="round"
          style={{ transition: "d 0.6s ease" }}
        />
        {/* Tick labels */}
        {tickValues.map((v) => {
          const angle = speedToAngle(v);
          const pos = polarToCartesian(cx, cy, r + 22, angle);
          return (
            <text
              key={v}
              x={pos.x}
              y={pos.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="11"
              fill="var(--color-ink-muted)"
            >
              {v}
            </text>
          );
        })}
        {/* Needle */}
        <line
          x1={cx}
          y1={cy}
          x2={needleTip.x}
          y2={needleTip.y}
          stroke="var(--color-ink)"
          strokeWidth={3}
          strokeLinecap="round"
          style={{ transition: "all 0.6s ease" }}
        />
        <circle cx={cx} cy={cy} r={6} fill="var(--color-ink)" />
      </svg>

      <div className="-mt-2 flex flex-col items-center">
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-5xl font-medium tabular-nums">
            {speedMs.toFixed(2)}
          </span>
          <span className="text-base text-[var(--color-ink-muted)]">m/s</span>
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${live ? "animate-pulse-live" : ""}`}
            style={{ background: live ? "var(--color-live)" : "var(--color-danger)" }}
          />
          {live ? "Live" : "No recent signal"}
        </div>
      </div>
    </div>
  );
}
