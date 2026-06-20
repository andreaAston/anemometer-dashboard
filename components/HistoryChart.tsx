"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import type { Reading } from "@/lib/supabase";

function formatLabel(iso: string, dense: boolean) {
  const d = new Date(iso);
  return dense
    ? d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
    : d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function HistoryChart({ data }: { data: Reading[] }) {
  // Once the range spans more than ~48 points we're likely beyond a single
  // day, so switch the x-axis to dates instead of times for readability.
  const dense = data.length > 150;

  const chartData = data.map((r) => ({
    time: formatLabel(r.inserted_at, dense),
    speed: Number(r.wind_speed_ms.toFixed(2)),
    voltage: Number(r.voltage_v.toFixed(2)),
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-[320px] items-center justify-center text-sm text-[var(--color-ink-muted)]">
        No readings in this range.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={chartData} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 11, fill: "var(--color-ink-muted)" }}
          axisLine={{ stroke: "var(--color-border)" }}
          tickLine={false}
          minTickGap={40}
        />
        <YAxis
          yAxisId="speed"
          tick={{ fontSize: 11, fill: "var(--color-ink-muted)" }}
          axisLine={false}
          tickLine={false}
          width={32}
          label={{ value: "m/s", angle: -90, position: "insideLeft", fontSize: 11, fill: "var(--color-ink-muted)" }}
        />
        <YAxis
          yAxisId="voltage"
          orientation="right"
          tick={{ fontSize: 11, fill: "var(--color-ink-muted)" }}
          axisLine={false}
          tickLine={false}
          width={32}
          label={{ value: "V", angle: 90, position: "insideRight", fontSize: 11, fill: "var(--color-ink-muted)" }}
        />
        <Tooltip
          contentStyle={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: 8,
            fontSize: 12,
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line
          yAxisId="speed"
          type="monotone"
          dataKey="speed"
          name="Wind speed (m/s)"
          stroke="var(--color-wind)"
          strokeWidth={2}
          dot={false}
        />
        <Line
          yAxisId="voltage"
          type="monotone"
          dataKey="voltage"
          name="Supercap voltage (V)"
          stroke="var(--color-energy)"
          strokeWidth={1.5}
          dot={false}
          strokeDasharray="4 3"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
