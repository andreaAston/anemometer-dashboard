-- ════════════════════════════════════════════════════════════════
-- device_config: single-row table holding remotely-adjustable
-- firmware settings. The ESP32 reads this on wake (when WiFi is
-- available) and applies new values without re-flashing.
--
-- Only wind_cal_factor is remotely adjustable for now — deliberately
-- scoped down. Power thresholds and sleep durations stay in config.h
-- since changing those mid-field-test is riskier than useful.
-- ════════════════════════════════════════════════════════════════

create table if not exists public.device_config (
  id smallint primary key default 1,
  wind_cal_factor float not null default 0.18,
  updated_at timestamptz not null default now(),
  updated_by text default 'system',
  -- Enforces single-row table — there is only ever one device config
  constraint single_row check (id = 1)
);

-- Seed the one row with the firmware's current default
insert into public.device_config (id, wind_cal_factor, updated_by)
values (1, 0.18, 'initial-seed')
on conflict (id) do nothing;

-- Allow both the device (anon) and signed-in dashboard (authenticated).
alter table public.device_config enable row level security;

drop policy if exists "Allow public read access" on public.device_config;
drop policy if exists "Allow public update access" on public.device_config;

grant select, update on public.device_config to anon, authenticated;

create policy "Allow public read access"
on public.device_config for select to anon, authenticated using (true);

create policy "Allow public update access"
on public.device_config for update to anon, authenticated
using (true) with check (id = 1);
