import assert from "node:assert/strict";
import test from "node:test";
import { syncReadings } from "../lib/sync-core.mjs";

function createLocalClient(rows) {
  const requestedRanges = [];

  return {
    requestedRanges,
    from() {
      return {
        select() {
          return {
            order() {
              return {
                range(start, end) {
                  requestedRanges.push([start, end]);
                  return Promise.resolve({
                    data: rows.slice(start, end + 1),
                    error: null,
                  });
                },
              };
            },
          };
        },
      };
    },
  };
}

function createCloudClient(existingRows = []) {
  const insertedBatches = [];

  return {
    insertedBatches,
    from() {
      return {
        select() {
          return {
            in(_column, timestamps) {
              return Promise.resolve({
                data: existingRows.filter((row) =>
                  timestamps.includes(row.inserted_at)
                ),
                error: null,
              });
            },
          };
        },
        insert(rows) {
          insertedBatches.push(rows);
          return Promise.resolve({ error: null });
        },
      };
    },
  };
}

test("sync skips rows already in cloud", async () => {
  const localRows = [
    {
      timestamp: "2026-01-01T00:00:00.000Z",
      wind_speed_ms: 1,
      wind_speed_kmh: 3.6,
      voltage_v: 4,
      energy_j: 10,
      ldo_ok: true,
      pwr_state: "HIGH",
      inserted_at: "2026-01-01T00:00:01.000Z",
    },
    {
      timestamp: "2026-01-01T00:01:00.000Z",
      wind_speed_ms: 2,
      wind_speed_kmh: 7.2,
      voltage_v: 4,
      energy_j: 10,
      ldo_ok: true,
      pwr_state: "HIGH",
      inserted_at: "2026-01-01T00:01:01.000Z",
    },
  ];
  const local = createLocalClient(localRows);
  const cloud = createCloudClient([localRows[0]]);

  const syncedCount = await syncReadings(local, cloud);

  assert.equal(syncedCount, 1);
  assert.deepEqual(cloud.insertedBatches, [[localRows[1]]]);
});

test("sync preserves identical local readings with a shared inserted_at", async () => {
  const reading = {
    timestamp: "2026-01-01T00:00:00.000Z",
    wind_speed_ms: 1,
    wind_speed_kmh: 3.6,
    voltage_v: 4,
    energy_j: 10,
    ldo_ok: true,
    pwr_state: "HIGH",
    inserted_at: "2026-01-01T00:00:01.000Z",
  };
  const local = createLocalClient([reading, reading]);
  const cloud = createCloudClient([reading]);

  const syncedCount = await syncReadings(local, cloud);

  assert.equal(syncedCount, 1);
  assert.deepEqual(cloud.insertedBatches, [[reading]]);
});

test("sync pages through more than one Supabase result page", async () => {
  const localRows = Array.from({ length: 501 }, (_, index) => ({
    timestamp: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString(),
    wind_speed_ms: index,
    wind_speed_kmh: index * 3.6,
    voltage_v: 4,
    energy_j: 10,
    ldo_ok: true,
    pwr_state: "HIGH",
    inserted_at: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString(),
  }));
  const local = createLocalClient(localRows);
  const cloud = createCloudClient();

  const syncedCount = await syncReadings(local, cloud);

  assert.equal(syncedCount, 501);
  assert.deepEqual(local.requestedRanges, [
    [0, 499],
    [500, 999],
  ]);
  assert.deepEqual(
    cloud.insertedBatches.map((batch) => batch.length),
    [500, 1]
  );
});
