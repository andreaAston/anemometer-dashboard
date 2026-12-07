# MUBAS Anemometer — Wind Monitoring Dashboard

Next.js dashboard for the self-powered, energy-aware data logging anemometer
(Andrea Aston & Stefano Chikalipo, MUBAS FYP 2026).

## Setup

```powershell
npm install
Copy-Item .env.local.example .env.local
```

Configure `.env.local` with the local Docker Supabase credentials and the
cloud project credentials. This local stack publishes its API on port `8000`;
use its `ANON_KEY` from `C:\Users\ASTON\supabase\docker\.env`. Get the cloud
project URL and anon key from Supabase Project Settings -> API.

```
NEXT_PUBLIC_LOCAL_SUPABASE_URL=http://localhost:8000
NEXT_PUBLIC_LOCAL_SUPABASE_ANON_KEY=your-local-anon-key
NEXT_PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-cloud-anon-key
```

```bash
npm run dev
```

Open http://localhost:3000

The dashboard always reads from local Supabase. If local Supabase is unavailable,
the dashboard reports an error instead of silently switching to cloud.

## IMPORTANT — Row Level Security

Supabase enables RLS by default. Configure read/insert policies on both the
local `readings` table and the cloud `readings` table so the device, dashboard,
and sync worker can access the rows. Apply an appropriately restricted policy
in each Supabase SQL Editor. For a development setup, the following policies
allow anonymous reads and inserts:

```sql
alter table readings enable row level security;

create policy "Allow public read access"
on readings for select to anon using (true);

create policy "Allow public insert access"
on readings for insert to anon with check (true);
```

These open anonymous policies are suitable only for a trusted development
network; use stricter policies before exposing either project publicly.

## Calibration Setup

The Settings page can update `wind_cal_factor` in local Supabase — the ESP32
picks up changes on its next WiFi-connected wake cycle, no re-flash needed.
Before using the Settings page's calibration card, run
`scripts/create-device-config.sql` in the **local** Supabase SQL Editor. The
script is safe to rerun and grants the dashboard's signed-in user access to the
single configuration row.

## Previewing Without Hardware

Run `scripts/seed-demo-data.sql` in the Supabase SQL Editor to insert ~96
demo readings spanning the last 24 hours. Safe to re-run — it always
generates data ending at the current moment, updating the latest logged time
shown on the dashboard.

## Pages

| Route        | Purpose                                                          |
|--------------|-------------------------------------------------------------------|
| `/`          | Main dashboard — gauge, 24h chart, status, recent readings        |
| `/live`      | Real-time streaming table of incoming readings                    |
| `/history`   | Date-range browser (24h / 7d / 14d / 30d / all) with chart + table|
| `/export`    | CSV download of any date range                                    |
| `/system`    | Deep-sleep tier breakdown (Table 5.3-4) + LDO regulation health   |
| `/settings`  | Calibration factor (remote, editable) + read-only firmware reference |

## Data Flow

```
ESP32 (wifi_uploader.cpp)
  -> HTTP POST -> local Supabase `readings` table
  -> dashboard reads local data
  -> local sync worker copies new readings to cloud every 60 seconds
```

Point the firmware at the local Supabase REST endpoint, using the computer's
LAN IP address (not `localhost`) so the ESP32 can reach it:
`http://<computer-lan-ip>:8000/rest/v1/readings`. Keep the cloud URL out of the
device uploader; the local sync worker is the only component that writes
readings to cloud. The firmware JSON keys must match the `Reading` type in
`lib/supabase.ts`: `timestamp`, `wind_speed_ms`, `wind_speed_kmh`, `voltage_v`,
`energy_j`, `ldo_ok`, and `pwr_state`.

The current firmware README says failed WiFi uploads remain on the SD card but
are not replayed automatically. Such readings never reach the local database,
so the sync worker cannot copy them to cloud until firmware-side replay is
implemented. Use an ISO-8601 timestamp; an invalid RTC marker such as `RTC_ERR`
cannot be inserted into a timestamp column.

## Supabase Warmup Cron

Vercel Cron calls `/api/cron/supabase-warmup` daily at 06:00 UTC. The endpoint
requires the `Authorization: Bearer ...` token, reads at most one `timestamp`
from the cloud `readings` table using a server-side anon/publishable key, and
does not write data. All endpoint responses disable caching. To change the UTC
run time or interval, edit the `schedule` cron expression in `vercel.json` and
redeploy; confirm the selected Vercel plan supports the desired cron frequency.

The route reads these server-only variables from `process.env`. Next.js loads
them from `.env.local` during local development; set the same variable names
in the Vercel deployment environment (Production) for scheduled runs:

| Variable | Purpose |
|----------|---------|
| `CRON_SECRET` | Bearer-token secret of at least 32 random bytes used to authorize the scheduled request |
| `SUPABASE_URL` | Cloud Supabase project URL |
| `SUPABASE_ANON_KEY` or `SUPABASE_PUBLISHABLE_KEY` | Cloud anon/publishable key with read access to `readings` |
| `RESEND_API_KEY` | Resend API key used only by the server to send warmup notifications |
| `WARMUP_EMAIL_FROM` | Verified sender address in Resend |
| `WARMUP_EMAIL_TO` | Recipient address for warmup notifications |

Keep real values in `.env.local` locally and deployment environment settings
on Vercel, not source control or `NEXT_PUBLIC_*` variables. The example file
leaves the warmup values blank; do not commit real credentials. Do not configure
a service-role key for this ping.
Vercel Cron uses `CRON_SECRET` for its authorization header when that variable
is configured. Configure the Resend sender and recipient as deployment
environment variables as well; Resend requires the sender address/domain to be
verified. The endpoint emails after each completed Supabase ping attempt,
including failed attempts, and reports notification delivery separately from
the ping result.

A scheduled read is only a best-effort activity signal; it does not guarantee
that Supabase will remain active or prevent a project from being paused.
Supabase inactivity and pause rules vary by plan and may change, so check the
current policy and the project's plan before relying on this warmup. Also check
the Vercel plan's cron availability and frequency limits.

The three-capacitor bank is rated for 7.5 V total, but the charging circuit
clamps it near 6.2 V. The dashboard gauge and demo data use the approximate
clamp as the operational upper voltage, not the capacitor rating.

Displayed stored energy is calculated from bank voltage using
`E = 1/2 × C × V²` and the three 10 F capacitors in series
(`C = 10/3 F`). This keeps dashboard tables and CSV exports aligned with the
current bank configuration rather than relying on a firmware-provided energy
value.

## Run locally from VS Code

Keep your existing local Supabase stack running on port `8000`. Start the
dashboard in one VS Code terminal:

```powershell
npm run dev
```

Start the sync worker in a second VS Code terminal:

```powershell
npm run sync:worker
```

Open http://localhost:3000. The worker runs independently of the browser,
checks for new rows every 60 seconds, and retries after network failures. Keep
its terminal open while you want synchronization to run. The dashboard and
worker both use `http://localhost:8000` for local Supabase. Cloud sync requires
the cloud anon key and suitable cloud RLS policies in `.env.local`. Never use a
`service_role` key in a `NEXT_PUBLIC_*` variable.

## Structure

```
app/
  page.tsx              Dashboard (/)
  live/page.tsx          Live Data
  history/page.tsx        History
  export/page.tsx          Data Export
  system/page.tsx           System Status
  settings/page.tsx          Settings
  layout.tsx              Fonts + metadata
  globals.css              Design tokens
components/
  PageShell.tsx           Shared sidebar + header wrapper for every page
  Sidebar.tsx              Navigation (Next.js Link-based routing)
  CalibrationCard.tsx       Editable remote calibration factor (Settings page)
  WindGauge.tsx            SVG arc gauge
  StatCard.tsx
  WindTrendChart.tsx       24h area chart (dashboard)
  HistoryChart.tsx          Dual-axis line chart (history page)
  SystemStatusPanel.tsx
  RecentReadingsTable.tsx
lib/
  supabase.ts              Client + Reading + DeviceConfig types
  useReadings.ts            24h fetch + auto-refresh (dashboard)
  useReadingsRange.ts        Arbitrary date-range fetch (history/export)
  useDeviceConfig.ts          Read/write device_config (calibration)
  csvExport.ts               CSV generation + download trigger
scripts/
  sync-worker.mjs          Local-to-cloud sync worker
  seed-demo-data.sql        Demo data generator for previewing
  create-device-config.sql   Sets up remote calibration table
```
