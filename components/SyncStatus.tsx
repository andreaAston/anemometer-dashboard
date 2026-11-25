"use client";

import { useEffect, useState } from "react";
import { CloudUpload } from "lucide-react";
import {
  isLocal,
  refreshLocalConnection,
  supabaseReady,
} from "@/lib/supabase";

export function SyncStatus() {
  const [localMode, setLocalMode] = useState(isLocal);

  useEffect(() => {
    let active = true;
    const checkConnection = async () => {
      const connected = await refreshLocalConnection();
      if (active) {
        setLocalMode(connected);
      }
    };

    void supabaseReady.then(checkConnection);
    const intervalId = window.setInterval(checkConnection, 30_000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div
      className="rounded-lg px-1 md:px-2 py-1 text-[11px]"
      style={{ background: "var(--color-sidebar-hover)" }}
    >
      <div className="flex items-center justify-center md:justify-between gap-2">
        <span className="hidden md:inline text-white/80">
          Data: {localMode ? "LOCAL" : "LOCAL OFFLINE"}
        </span>
        <span
          className={`h-2 w-2 rounded-full ${localMode ? "animate-pulse-live" : ""}`}
          style={{
            background: localMode ? "var(--color-live)" : "var(--color-danger)",
          }}
          aria-hidden="true"
        />
      </div>
      <p className="hidden md:flex items-center gap-1 truncate text-white/45">
        <CloudUpload className="h-3 w-3 shrink-0" />
        Sync worker runs in a terminal
      </p>
    </div>
  );
}