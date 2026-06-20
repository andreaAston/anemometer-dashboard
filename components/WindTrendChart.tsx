"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type { Reading } from "@/lib/supabase";

function formatHour(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function WindTrendChart({ data }: { data: Reading[] }) {
  const chartData = data.map((r) => ({
    time: formatHour(r.inserted_at),
    speed: Number(r.wind_speed_ms.toFixed(2)),
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center text-sm text-[var(--color-ink-muted)]">
        No readings in the last 24 hours yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="windFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-wind)" stopOpacity={0.25} />
            <stop offset="100%" stopColor="var(--color-wind)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 11, fill: "var(--color-ink-muted)" }}
          axisLine={{ stroke: "var(--color-border)" }}
          tickLine={false}
          minTickGap={32}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "var(--color-ink-muted)" }}
          axisLine={false}
          tickLine={false}
          width={28}
        />
        <Tooltip
          contentStyle={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: 8,
            fontSize: 12,
          }}
          formatter={(value) => [`${value} m/s`, "Wind speed"]}
        />
        <Area
          type="monotone"
          dataKey="speed"
          stroke="var(--color-wind)"
          strokeWidth={2}
          fill="url(#windFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
