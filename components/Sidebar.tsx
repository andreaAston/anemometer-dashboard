"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Activity,
  History,
  Download,
  Cpu,
  Settings,
  Info,
  Wind,
  LogOut,
} from "lucide-react";
import { signOut } from "@/lib/useAuth";
import { SyncStatus } from "@/components/SyncStatus";

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Live Data", icon: Activity, href: "/live" },
  { label: "History", icon: History, href: "/history" },
  { label: "Data Export", icon: Download, href: "/export" },
  { label: "System Status", icon: Cpu, href: "/system" },
  { label: "Settings", icon: Settings, href: "/settings" },
  { label: "About", icon: Info, href: "/about" },
];

export function Sidebar({
  isLive,
  lastSyncLabel,
}: {
  isLive: boolean;
  lastSyncLabel: string;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  return (
    <aside
      className="flex h-full w-16 md:w-60 shrink-0 flex-col gap-1 overflow-hidden px-1.5 md:px-3 py-2"
      style={{ background: "var(--color-sidebar)" }}
    >
      <div>
        <Link href="/" className="mb-3 flex items-center gap-2 px-2">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ background: "var(--color-wind)" }}
          >
            <Wind className="h-4 w-4 text-white" strokeWidth={2.25} />
          </div>
          <div className="leading-tight hidden md:block">
            <p className="font-display text-[15px] font-medium text-white">
              MUBAS
            </p>
            <p className="text-[11px] tracking-wide text-white/50">
              Anemometer
            </p>
          </div>
        </Link>

        <nav className="flex flex-col gap-0.5">
          {NAV_ITEMS.map(({ label, icon: Icon, href }) => {
            const active = pathname === href;
            return (
              <Link
                key={label}
                href={href}
                className="flex items-center justify-center md:justify-start gap-0 md:gap-3 rounded-md px-2 md:px-3 py-1.5 text-left text-sm transition-colors"
                style={{
                  background: active ? "var(--color-wind)" : "transparent",
                  color: active ? "#ffffff" : "rgba(255,255,255,0.65)",
                }}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span className="hidden md:inline ml-2">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto space-y-1">
        <SyncStatus />
        <div
          className="rounded-lg px-2 md:px-3 py-2 text-[12px] flex items-center md:block gap-2"
          style={{ background: "var(--color-sidebar-hover)" }}
          title={`Status: ${isLive ? "System Online" : "Offline"} • Last sync: ${lastSyncLabel}`}
        >
          <div className="flex items-center gap-2 md:gap-1">
            <span
              className={`h-2 w-2 rounded-full ${isLive ? "animate-pulse-live" : ""}`}
              style={{
                background: isLive ? "var(--color-live)" : "var(--color-danger)",
              }}
            />
            <span className="hidden md:inline text-white/80">
              {isLive ? "System Online" : "Offline"}
            </span>
          </div>
          <div className="hidden md:block mt-2 text-white/45">
            <p>Power: Supercapacitor</p>
            <p>Last sync: {lastSyncLabel}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          title="Log Out"
          aria-label="Log Out"
          className="mt-1 flex w-full items-center justify-center md:justify-start gap-0 md:gap-3 rounded-md px-2 md:px-3 py-2 text-left text-sm transition-colors hover:bg-white/10"
          style={{ color: "rgba(255,255,255,0.65)" }}
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={2} />
          <span className="hidden md:inline ml-2">Log Out</span>
        </button>
      </div>
    </aside>
  );
}
