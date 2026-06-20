"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase, type Reading } from "@/lib/supabase";

const REFRESH_INTERVAL_MS = 30_000;
const HISTORY_WINDOW_HOURS = 24;

export type DashboardStats = {
  latest: Reading | null;
  history: Reading[];
  todayMax: number;
  dailyAverage: number;
  lastSyncLabel: string;
  isLive: boolean;
  loading: boolean;
  error: string | null;
};

function timeAgoLabel(isoString: string | undefined): string {
  if (!isoString) return "never";
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function useReadings(): DashboardStats {
  const [history, setHistory] = useState<Reading[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const since = new Date(
      Date.now() - HISTORY_WINDOW_HOURS * 60 * 60 * 1000
    ).toISOString();

    const { data, error: fetchError } = await supabase
      .from("readings")
      .select("*")
      .gte("inserted_at", since)
      .order("inserted_at", { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setError(null);
      setHistory(data ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchData]);

  const latest = history.length > 0 ? history[history.length - 1] : null;

  const todayMax =
    history.length > 0
      ? Math.max(...history.map((r) => r.wind_speed_ms))
      : 0;

  const dailyAverage =
    history.length > 0
      ? history.reduce((sum, r) => sum + r.wind_speed_ms, 0) / history.length
      : 0;

  // "Live" means a reading landed within the last 2 sleep cycles worth of time.
  // Conservative threshold since deep-sleep duration varies 30s-600s by power state.
  const isLive =
    latest !== null &&
    Date.now() - new Date(latest.inserted_at).getTime() < 20 * 60 * 1000;

  return {
    latest,
    history,
    todayMax,
    dailyAverage,
    lastSyncLabel: timeAgoLabel(latest?.inserted_at),
    isLive,
    loading,
    error,
  };
}
