import { createClient } from "@supabase/supabase-js";
import { isLocal, supabase, supabaseReady } from "@/lib/supabase";
import type { Reading } from "@/lib/supabase";

function requireEnv(name: string, value: string | undefined): string {

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

const cloudSupabase = createClient(
  requireEnv("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
  requireEnv(
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
);

const SYNC_COLUMNS =
  "timestamp,wind_speed_ms,wind_speed_kmh,voltage_v,energy_j,ldo_ok,pwr_state,inserted_at";

// Copy local readings into cloud Supabase without rewriting existing rows.
export async function triggerSync(): Promise<string> {
  try {
    await supabaseReady;

    if (!isLocal) {
      const result = "Sync skipped: local Supabase is not connected";
      console.log("Sync result:", result);
      return result;
    }

    const { data: readings, error: localError } = await supabase
      .from("readings")
      .select(SYNC_COLUMNS);

    if (localError) {
      throw new Error(`Local read failed: ${localError.message}`);
    }

    const localReadings = (readings ?? []) as Omit<Reading, "id">[];

    const { data: existingRows, error: cloudReadError } = await cloudSupabase
      .from("readings")
      .select("inserted_at");

    if (cloudReadError) {
      throw new Error(`Cloud read failed: ${cloudReadError.message}`);
    }

    const existingTimestamps = new Set(
      (existingRows ?? []).map((row) => row.inserted_at)
    );
    const readingsToSync = localReadings.filter(
      (reading) => !existingTimestamps.has(reading.inserted_at)
    );

    if (readingsToSync.length > 0) {
      const { error: cloudError } = await cloudSupabase
        .from("readings")
        .insert(readingsToSync);

      if (cloudError) {
        throw new Error(`Cloud write failed: ${cloudError.message}`);
      }
    }

    const result = `Synced ${readingsToSync.length} new reading(s)`;
    console.log("Sync result:", result);

    return result;
  } catch (error) {
    console.error("Supabase sync failed:", error);
    throw error;
  }
}
