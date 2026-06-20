"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase, type Reading } from "@/lib/supabase";

export type DateRangePreset = "24h" | "7d" | "14d" | "30d" | "all";

const PRESET_HOURS: Record<DateRangePreset, number | null> = {
  "24h": 24,
  "7d": 24 * 7,
  "14d": 24 * 14, // matches the proposal's 10-14 day field test window
  "30d": 24 * 30,
  all: null,
};

export function useReadingsRange(preset: DateRangePreset) {
  const [data, setData] = useState<Reading[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const hours = PRESET_HOURS[preset];

    let query = supabase
      .from("readings")
      .select("*")
      .order("inserted_at", { ascending: true })
      .limit(5000); // safety cap so a large "all" query can't hang the page

    if (hours !== null) {
      const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
      query = query.gte("inserted_at", since);
    }

    const { data: rows, error: fetchError } = await query;

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setError(null);
      setData(rows ?? []);
    }
    setLoading(false);
  }, [preset]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
