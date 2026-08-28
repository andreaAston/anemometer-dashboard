import { createClient } from "@supabase/supabase-js";

function requireEnv(name: string, value: string | undefined): string {

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

const LOCAL_URL = requireEnv(
  "NEXT_PUBLIC_LOCAL_SUPABASE_URL",
  process.env.NEXT_PUBLIC_LOCAL_SUPABASE_URL
);
const LOCAL_ANON_KEY = requireEnv(
  "NEXT_PUBLIC_LOCAL_SUPABASE_ANON_KEY",
  process.env.NEXT_PUBLIC_LOCAL_SUPABASE_ANON_KEY
);
const CLOUD_URL = requireEnv(
  "NEXT_PUBLIC_SUPABASE_URL",
  process.env.NEXT_PUBLIC_SUPABASE_URL
);
const CLOUD_ANON_KEY = requireEnv(
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function detectLocalSupabase(): Promise<boolean> {
  try {
    const response = await fetch(`${LOCAL_URL}/auth/v1/health`, {
      method: "GET",
      headers: {
        apikey: LOCAL_ANON_KEY,
      },
      signal: AbortSignal.timeout(2000),
    });

    return response.ok;
  } catch {
    return false;
  }
}

// Start with cloud so imports can use the client before the local probe completes.
let supabase = createClient(CLOUD_URL, CLOUD_ANON_KEY);
export let isLocal = false;

export const supabaseReady = (async () => {
  if (await detectLocalSupabase()) {
    supabase = createClient(LOCAL_URL, LOCAL_ANON_KEY);
    isLocal = true;
    console.log("Supabase mode: LOCAL");
  } else {
    console.log("Supabase mode: CLOUD");
  }
})();

export { supabase };

// ============================================================
// TYPES (unchanged)
// ============================================================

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

export type DeviceConfig = {
  id: number;
  wind_cal_factor: number;
  updated_at: string;
  updated_by: string | null;
};