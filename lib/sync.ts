import { createClient } from "@supabase/supabase-js";
import { supabase, supabaseReady } from "@/lib/supabase";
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
// Copy cloud readings into local Supabase without rewriting existing rows.
export async function triggerSync(): Promise<string> {
  try {
    await supabaseReady;

    const { data: readings, error: cloudError } = await cloudSupabase
      .from("readings")
      .select("*");

    if (cloudError) {
      throw new Error(`Cloud read failed: ${cloudError.message}`);
    }

    const cloudReadings = (readings ?? []) as Reading[];

    if (cloudReadings.length > 0) {
      const { error: localError } = await supabase
        .from("readings")
        .upsert(cloudReadings, { onConflict: "id", ignoreDuplicates: true });

      if (localError) {
        throw new Error(`Local write failed: ${localError.message}`);
      }
    }

    const result = `Synced ${cloudReadings.length} reading(s)`;
    console.log("Sync result:", result);

    return result;
  } catch (error) {
    console.error("Supabase sync failed:", error);
    throw error;
  }
}
