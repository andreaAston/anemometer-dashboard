# MUBAS Anemometer — Wind Monitoring Dashboard

Next.js dashboard for the self-powered, energy-aware data logging anemometer
(Andrea Aston & Stefano Chikalipo, MUBAS FYP 2026).

## Setup

```bash
npm install
cp .env.local.example .env.local
```

Edit `.env.local` with your real Supabase project URL and anon key
(Supabase dashboard -> Settings -> API):

```
NEXT_PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

```bash
npm run dev
```

Open http://localhost:3000

## IMPORTANT — Row Level Security

Supabase enables RLS by default, which blocks all access until policies are
added. Run this once in the Supabase SQL Editor or the dashboard will show
no data even with correct credentials:

```sql
alter table readings enable row level security;

create policy "Allow public read access"
on readings for select to anon using (true);

create policy "Allow public insert access"
on readings for insert to anon with check (true);
```

## Remote Calibration Setup

The Settings page can update `wind_cal_factor` remotely — the ESP32 picks
up changes on its next WiFi-connected wake cycle, no re-flash needed. This
requires a second table. Run `scripts/create-device-config.sql` once in the
Supabase SQL Editor before using the Settings page's calibration card.

## Previewing Without Hardware

Run `scripts/seed-demo-data.sql` in the Supabase SQL Editor to insert ~96
demo readings spanning the last 24 hours. Safe to re-run — it always
generates data ending at the current moment, so re-running it also refreshes
the "Live" status on the dashboard.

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
  -> HTTP POST -> Supabase `readings` table
  -> dashboard polls every 30s via lib/useReadings.ts (home page)
  -> lib/useReadingsRange.ts powers History and Export (custom date ranges)
```

JSON keys posted by the firmware must match the `Reading` type in
`lib/supabase.ts` exactly: `timestamp`, `wind_speed_ms`, `wind_speed_kmh`,
`voltage_v`, `energy_j`, `ldo_ok`, `pwr_state`.

## Deploy to Vercel

```bash
vercel
```

Add the same two environment variables in Vercel project settings
(Settings -> Environment Variables) before deploying.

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
  seed-demo-data.sql        Demo data generator for previewing
  create-device-config.sql   Sets up remote calibration table
```
