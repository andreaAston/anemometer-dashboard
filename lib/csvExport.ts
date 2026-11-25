import type { Reading } from "@/lib/supabase";
import { storedEnergyJ } from "@/lib/power";

const CSV_COLUMNS: (keyof Reading)[] = [
  "timestamp",
  "wind_speed_ms",
  "wind_speed_kmh",
  "voltage_v",
  "energy_j",
  "ldo_ok",
  "pwr_state",
  "inserted_at",
];

export function readingsToCsv(rows: Reading[]): string {
  const header = CSV_COLUMNS.join(",");
  const lines = rows.map((r) =>
    CSV_COLUMNS.map((col) => {
      const value = col === "energy_j" ? storedEnergyJ(r.voltage_v) : r[col];
      // Wrap in quotes if it contains a comma (defensive, shouldn't happen with this schema)
      const str = String(value);
      return str.includes(",") ? `"${str}"` : str;
    }).join(",")
  );
  return [header, ...lines].join("\n");
}

export function downloadCsv(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
