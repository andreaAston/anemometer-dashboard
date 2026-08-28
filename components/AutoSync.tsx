"use client";

import { useEffect } from "react";
import { isLocal, supabaseReady } from "@/lib/supabase";
import { triggerSync } from "@/lib/sync";
import { useAuth } from "@/lib/useAuth";

export function AutoSync() {
  const { session, loading } = useAuth();

  useEffect(() => {
    let cancelled = false;

    supabaseReady.then(() => {
      if (!cancelled && !loading && session && isLocal) {
        void triggerSync();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [loading, session]);

  return null;
}