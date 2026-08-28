"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { isLocal, supabaseReady } from "@/lib/supabase";
import { triggerSync } from "@/lib/sync";

export function SyncStatus() {
  const [localMode, setLocalMode] = useState(isLocal);
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState("Not synced yet");

  useEffect(() => {
    supabaseReady.then(() => setLocalMode(isLocal));
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    setSyncStatus("Syncing...");

    try {
      await triggerSync();
      setSyncStatus(`Synced at ${new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`);
    } catch {
      setSyncStatus("Sync failed");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div
      className="rounded-lg px-1 md:px-2 py-1 text-[11px]"
      style={{ background: "var(--color-sidebar-hover)" }}
    >
      <div className="flex items-center justify-center md:justify-between gap-2">
        <span className="hidden md:inline text-white/80">
          Data: {localMode ? "LOCAL" : "CLOUD"}
        </span>
        <span
          className={`h-2 w-2 rounded-full ${localMode ? "animate-pulse-live" : ""}`}
          style={{
            background: localMode ? "var(--color-live)" : "var(--color-energy)",
          }}
          aria-hidden="true"
        />
      </div>
      <p className="hidden md:block truncate text-white/45">{syncStatus}</p>
      <button
        type="button"
        onClick={handleSync}
        disabled={syncing}
        title={syncing ? "Syncing" : "Sync Now"}
        aria-label={syncing ? "Syncing" : "Sync Now"}
        className="mt-1 flex w-full items-center justify-center gap-2 rounded-md px-1 md:px-2 py-0.5 text-white/80 transition-colors hover:bg-white/10 disabled:cursor-wait disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
        <span className="hidden md:inline">{syncing ? "Syncing..." : "Sync Now"}</span>
      </button>
    </div>
  );
}