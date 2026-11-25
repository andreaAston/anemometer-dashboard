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
-- across the current FULL/HIGH/MODERATE/LOW/CRITICAL bands.
-- State labels use nominal thresholds; hysteresis is not simulated.
-- ════════════════════════════════════════════════════════════════

delete from readings where inserted_at > now() - interval '25 hours';

insert into readings
  (timestamp, wind_speed_ms, wind_speed_kmh, voltage_v, energy_j, ldo_ok, pwr_state, inserted_at)
select
  to_char(ts, 'YYYY-MM-DD HH24:MI:SS')                                  as timestamp,
  round(wind_speed_ms::numeric, 3)                                      as wind_speed_ms,
  round((wind_speed_ms * 3.6)::numeric, 2)                              as wind_speed_kmh,
  round(voltage_v::numeric, 3)                                          as voltage_v,
  round(energy_j::numeric, 1)                                           as energy_j,
  voltage_v > 4.5                                                       as ldo_ok,
  case
    when voltage_v > 6.1 then 'FULL'
    when voltage_v > 5.5 then 'HIGH'
    when voltage_v > 4.7 then 'MODERATE'
    when voltage_v >= 4.0 then 'LOW'
    else 'CRITICAL'
  end                                                                    as pwr_state,
  ts                                                                     as inserted_at
from (
  select
    ts,
    1.5 + 2.5 * sin(extract(hour from ts) / 24.0 * pi() * 2) ^ 2
      + random() * 0.8 as wind_speed_ms,
    least(6.2, 4.9 + sin(extract(epoch from ts) / 3000.0) * 1.1
      + random() * 0.2) as voltage_v,
    25 + random() * 15 as energy_j
  from generate_series(
    now() - interval '24 hours',
    now(),
    interval '15 minutes'
  ) as ts
) as demo;
