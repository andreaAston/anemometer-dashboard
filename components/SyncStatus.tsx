"use client";

import { CloudUpload } from "lucide-react";

export function SyncStatus() {
  return (
    <div
      className="rounded-lg px-1 md:px-2 py-1 text-[11px]"
      style={{ background: "var(--color-sidebar-hover)" }}
    >
      <p className="flex items-center justify-center md:justify-start gap-1 truncate text-white/45">
        <CloudUpload className="h-3 w-3 shrink-0" />
        <span className="hidden md:inline">Cloud sync worker runs in a terminal</span>
      </p>
    </div>
  );
}