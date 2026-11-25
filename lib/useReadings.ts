"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase, type Reading } from "@/lib/supabase";
import { formatTimeWithYear } from "@/lib/date";

const REFRESH_INTERVAL_MS = 30_000;
const HISTORY_WINDOW_HOURS = 24;

export type DashboardStats = {
  latest: Reading | null;
  history: Reading[];
  todayMax: number;
  dailyAverage: number;
  lastLoggedAt: string;
  loading: boolean;
  error: string | null;
};

function formatLoggedAt(reading: Reading | null): string {
  if (!reading) return "No readings";

  const deviceTimestamp = formatTimeWithYear(reading.timestamp);
  return deviceTimestamp === "Invalid timestamp"
    ? formatTimeWithYear(reading.inserted_at)
    : deviceTimestamp;
}

export function useReadings(): DashboardStats {
  const [history, setHistory] = useState<Reading[]>([]);
  const [latest, setLatest] = useState<Reading | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const since = new Date(
      Date.now() - HISTORY_WINDOW_HOURS * 60 * 60 * 1000
    ).toISOString();

    const [historyResult, latestResult] = await Promise.all([
      supabase
        .from("readings")
        .select("*")
        .gte("inserted_at", since)
        .order("inserted_at", { ascending: true }),
      supabase
        .from("readings")
        .select("*")
        .order("inserted_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(1),
    ]);

    if (historyResult.error || latestResult.error) {
      setError(
        historyResult.error?.message ??
          latestResult.error?.message ??
          "Unable to load readings"
      );
    } else {
      setError(null);
      setHistory(historyResult.data ?? []);
      setLatest(latestResult.data?.[0] ?? null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchData);
    const interval = setInterval(fetchData, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchData]);

  const todayMax =
    history.length > 0
      ? Math.max(...history.map((r) => r.wind_speed_ms))
      : 0;

  const dailyAverage =
    history.length > 0
      ? history.reduce((sum, r) => sum + r.wind_speed_ms, 0) / history.length
      : 0;

  return {
    latest,
    history,
    todayMax,
    dailyAverage,
    lastLoggedAt: formatLoggedAt(latest),
    loading,
    error,
  };
}
