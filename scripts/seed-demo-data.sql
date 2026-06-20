-- ════════════════════════════════════════════════════════════════
-- Seed script: populates `readings` with realistic demo data so the
-- dashboard can be previewed before the ESP32 hardware exists.
--
-- Run this in Supabase → SQL Editor. Safe to re-run (clears old
-- demo rows first via the WHERE clause on inserted_at).
--
-- Simulates ~96 readings over the last 24 hours at 15-minute
-- intervals, with wind speed following a loose diurnal pattern
-- (calmer at night, gustier mid-afternoon) and supercap voltage
-- drifting between the FULL/HIGH/MODERATE bands.
-- ════════════════════════════════════════════════════════════════

delete from readings where inserted_at > now() - interval '25 hours';

insert into readings
  (timestamp, wind_speed_ms, wind_speed_kmh, voltage_v, energy_j, ldo_ok, pwr_state, inserted_at)
select
  to_char(ts, 'YYYY-MM-DD HH24:MI:SS')                                  as timestamp,
  round((1.5 + 2.5 * sin(extract(hour from ts) / 24.0 * pi() * 2) ^ 2
         + random() * 0.8)::numeric, 3)                                 as wind_speed_ms,
  round(((1.5 + 2.5 * sin(extract(hour from ts) / 24.0 * pi() * 2) ^ 2
         + random() * 0.8) * 3.6)::numeric, 2)                          as wind_speed_kmh,
  round((4.0 + sin(extract(epoch from ts) / 3000.0) * 0.7
         + random() * 0.2)::numeric, 3)                                 as voltage_v,
  round((25 + random() * 15)::numeric, 1)                               as energy_j,
  (4.0 + sin(extract(epoch from ts) / 3000.0) * 0.7) > 4.5               as ldo_ok,
  case
    when (4.0 + sin(extract(epoch from ts) / 3000.0) * 0.7) > 4.5 then 'FULL'
    when (4.0 + sin(extract(epoch from ts) / 3000.0) * 0.7) > 4.0 then 'HIGH'
    when (4.0 + sin(extract(epoch from ts) / 3000.0) * 0.7) > 3.5 then 'MODERATE'
    else 'LOW'
  end                                                                    as pwr_state,
  ts                                                                     as inserted_at
from generate_series(
  now() - interval '24 hours',
  now(),
  interval '15 minutes'
) as ts;
