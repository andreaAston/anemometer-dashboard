const PAGE_SIZE = 500;
const SYNC_COLUMNS =
  "timestamp,wind_speed_ms,wind_speed_kmh,voltage_v,energy_j,ldo_ok,pwr_state,inserted_at";

function readingKey(row) {
  return JSON.stringify([
    row.timestamp,
    row.wind_speed_ms,
    row.wind_speed_kmh,
    row.voltage_v,
    row.energy_j,
    row.ldo_ok,
    row.pwr_state,
    row.inserted_at,
  ]);
}

/**
 * Copy local readings to cloud in bounded pages, skipping rows already present.
 *
 * @param {import("@supabase/supabase-js").SupabaseClient} localSupabase
 * @param {import("@supabase/supabase-js").SupabaseClient} cloudSupabase
 */
export async function syncReadings(localSupabase, cloudSupabase) {
  let offset = 0;
  let syncedCount = 0;

  while (true) {
    const { data: localRows, error: localError } = await localSupabase
      .from("readings")
      .select(SYNC_COLUMNS)
      .order("id", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);

    if (localError) {
      throw new Error(`Local read failed: ${localError.message}`);
    }

    const rows = localRows ?? [];
    if (rows.length === 0) {
      break;
    }

    const timestamps = [...new Set(rows.map((row) => row.inserted_at))];
    const { data: existingRows, error: cloudReadError } = await cloudSupabase
      .from("readings")
      .select(SYNC_COLUMNS)
      .in("inserted_at", timestamps);

    if (cloudReadError) {
      throw new Error(`Cloud read failed: ${cloudReadError.message}`);
    }

    const existingCounts = new Map();
    for (const row of existingRows ?? []) {
      const key = readingKey(row);
      existingCounts.set(key, (existingCounts.get(key) ?? 0) + 1);
    }

    const rowsToSync = [];
    for (const row of rows) {
      const key = readingKey(row);
      const existingCount = existingCounts.get(key) ?? 0;
      if (existingCount > 0) {
        existingCounts.set(key, existingCount - 1);
      } else {
        rowsToSync.push(row);
      }
    }

    if (rowsToSync.length > 0) {
      const { error: cloudWriteError } = await cloudSupabase
        .from("readings")
        .insert(rowsToSync);

      if (cloudWriteError) {
        throw new Error(`Cloud write failed: ${cloudWriteError.message}`);
      }

      syncedCount += rowsToSync.length;
    }

    if (rows.length < PAGE_SIZE) {
      break;
    }
    offset += rows.length;
  }

  return syncedCount;
}
