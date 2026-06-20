import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Matches the `readings` table created in Supabase SQL editor.
// Field names mirror the ESP32 firmware's wifi_uploader.cpp JSON payload exactly —
// keep both in sync if either side changes.
export type Reading = {
  id: number;
  timestamp: string;
  wind_speed_ms: number;
  wind_speed_kmh: number;
  voltage_v: number;
  energy_j: number;
  ldo_ok: boolean;
  pwr_state: "FULL" | "HIGH" | "MODERATE" | "LOW" | "CRITICAL";
  inserted_at: string;
};

// Matches the `device_config` table (scripts/create-device-config.sql).
// Single-row table (id always = 1) read by the ESP32 on each wake cycle
// when WiFi is available, letting calibration be updated remotely
// without re-flashing firmware.
export type DeviceConfig = {
  id: number;
  wind_cal_factor: number;
  updated_at: string;
  updated_by: string | null;
};
