-- ════════════════════════════════════════════════════════════════
-- device_config: single-row table holding remotely-adjustable
-- firmware settings. The ESP32 reads this on wake (when WiFi is
-- available) and applies new values without re-flashing.
--
-- Only wind_cal_factor is remotely adjustable for now — deliberately
-- scoped down. Power thresholds and sleep durations stay in config.h
-- since changing those mid-field-test is riskier than useful.
-- ════════════════════════════════════════════════════════════════

create table device_config (
  id smallint primary key default 1,
  wind_cal_factor float not null default 0.18,
  updated_at timestamptz not null default now(),
  updated_by text default 'system',
  -- Enforces single-row table — there is only ever one device config
  constraint single_row check (id = 1)
);

-- Seed the one row with the firmware's current default
insert into device_config (id, wind_cal_factor, updated_by)
values (1, 0.18, 'initial-seed')
on conflict (id) do nothing;

-- RLS: same pattern as readings — public read/write via anon key
alter table device_config enable row level security;

create policy "Allow public read access"
on device_config for select to anon using (true);

create policy "Allow public update access"
on device_config for update to anon using (true) with check (id = 1);
