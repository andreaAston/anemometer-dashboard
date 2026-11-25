import { createClient } from "@supabase/supabase-js";
import { syncReadings } from "../lib/sync-core.mjs";

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const localUrl = requireEnv("NEXT_PUBLIC_LOCAL_SUPABASE_URL").replace(/\/+$/, "");
const localAnonKey = requireEnv("NEXT_PUBLIC_LOCAL_SUPABASE_ANON_KEY");
const cloudUrl = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
const cloudAnonKey = requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const intervalMs = Number(process.env.SYNC_INTERVAL_MS ?? 60_000);

if (!Number.isFinite(intervalMs) || intervalMs < 1_000) {
  throw new Error("SYNC_INTERVAL_MS must be a number of at least 1000.");
}

const localSupabase = createClient(localUrl, localAnonKey);
const cloudSupabase = createClient(cloudUrl, cloudAnonKey);

async function syncOnce() {
  const response = await fetch(`${localUrl}/auth/v1/health`, {
    headers: { apikey: localAnonKey },
    signal: AbortSignal.timeout(5_000),
  });

  if (!response.ok) {
    throw new Error(`Local Supabase health check failed: HTTP ${response.status}`);
  }

  return syncReadings(localSupabase, cloudSupabase);
}

let stopping = false;
process.on("SIGINT", () => {
  stopping = true;
});
process.on("SIGTERM", () => {
  stopping = true;
});

console.info(`Local-to-cloud sync worker started; retry interval ${intervalMs}ms.`);

while (!stopping) {
  try {
    const syncedCount = await syncOnce();
    console.info(`Sync complete: ${syncedCount} new reading(s).`);
  } catch (error) {
    console.error("Sync attempt failed; it will retry:", error);
  }

  if (!stopping) {
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
}

console.info("Local-to-cloud sync worker stopped.");
