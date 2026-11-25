import { createClient } from "@supabase/supabase-js";
import {
  refreshLocalConnection,
  supabase,
  supabaseReady,
} from "@/lib/supabase";
import { syncReadings } from "@/lib/sync-core.mjs";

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

export async function triggerSync(): Promise<string> {
  try {
    await supabaseReady;

    if (!(await refreshLocalConnection())) {
      throw new Error("Local Supabase is unavailable; cloud sync was not attempted.");
    }

    const syncedCount = await syncReadings(supabase, cloudSupabase);
    const result = `Synced ${syncedCount} new reading(s)`;
    console.log("Sync result:", result);
    return result;
  } catch (error) {
    console.error("Supabase sync failed:", error);
    throw error;
  }
}
