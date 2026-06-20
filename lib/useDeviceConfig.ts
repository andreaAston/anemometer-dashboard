"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase, type DeviceConfig } from "@/lib/supabase";

export function useDeviceConfig() {
  const [config, setConfig] = useState<DeviceConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchConfig = useCallback(async () => {
    setLoading(true);
    const { data, error: fetchError } = await supabase
      .from("device_config")
      .select("*")
      .eq("id", 1)
      .single();

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setError(null);
      setConfig(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const updateCalFactor = useCallback(
    async (newFactor: number, updatedBy: string = "dashboard") => {
      setSaving(true);
      const { data, error: updateError } = await supabase
        .from("device_config")
        .update({
          wind_cal_factor: newFactor,
          updated_at: new Date().toISOString(),
          updated_by: updatedBy,
        })
        .eq("id", 1)
        .select()
        .single();

      setSaving(false);

      if (updateError) {
        setError(updateError.message);
        return false;
      }
      setError(null);
      setConfig(data);
      return true;
    },
    []
  );

  return { config, loading, saving, error, updateCalFactor, refetch: fetchConfig };
}
