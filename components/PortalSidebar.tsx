 "use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Calendar,
  Radar,
  Building2,
  ClipboardCheck,
  BookOpen,
  User,
  Headphones,
  LogOut,
  ShieldCheck,
  PanelLeftClose,
  Fingerprint,
} from "lucide-react";

const AUTH_STORAGE_KEY = "campussync_cust_authenticated";
const SIDEBAR_STORAGE_KEY = "campussync_sidebar_open";
const LOGIN_ROUTE = "/login";

interface PortalSidebarProps {
  onOpenSupport?: () => void;
  avatarUrl?: string | null;
  nodeLabel?: string;
  isOpen?: boolean;
  onToggle?: (nextOpen: boolean) => void;
}

export default function PortalSidebar({
  onOpenSupport,
  avatarUrl = null,
  nodeLabel = "Forensics • AES-256",
  isOpen: controlledIsOpen,
  onToggle,
}: PortalSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState<boolean>(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === "false") {
        setInternalOpen(false);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const isOpen =
    typeof controlledIsOpen === "boolean" ? controlledIsOpen : internalOpen;

  const setSidebarOpen = (nextState: boolean) => {
    setInternalOpen(nextState);
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(nextState));
    } catch {
      // Ignore storage errors
    }
    onToggle?.(nextState);
  };

  const handleLogout = () => {
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, "false");
      window.dispatchEvent(new Event("campussync-auth-change"));
    } catch {
      // Ignore storage errors
    }
    router.push(LOGIN_ROUTE);
  };

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Timetable", href: "/timetable", icon: Calendar },
    { label: "Clash Detector", href: "/clash-detector", icon: Radar },
    { label: "Venue Status", href: "/venues", icon: Building2 },
    { label: "Tasks & Exams", href: "/tasks", icon: ClipboardCheck },
    { label: "Units & Courses", href: "/units", icon: BookOpen },
    { label: "Profile", href: "/profile", icon: User },
  ];

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open sidebar"
          title="Open CUST Sidebar"
          className="fixed top-5 left-5 z-50 group flex items-center gap-2 rounded-xl border border-cyan-400/45 bg-[#080f22]/95 p-2.5 text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.22)] backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:border-cyan-300 hover:text-white hover:shadow-[0_0_32px_rgba(34,211,238,0.38)]"
        >
          <span className="relative flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-400/35 bg-gradient-to-br from-cyan-500/20 to-indigo-500/20">
            <Fingerprint className="h-4 w-4 text-cyan-300 transition-transform duration-300 group-hover:scale-110" />
          </span>
        </button>
      )}

      <aside
        className={`${
          isOpen ? "flex" : "hidden"
        } w-60 shrink-0 border-r border-cyan-500/25 bg-[#080f22]/95 flex-col justify-between backdrop-blur-xl transition-all duration-300`}
      >
        <div>
          <div className="px-5 pt-6 pb-5 flex items-start justify-between gap-2">
            <Link href="/" className="block">
              <div className="text-[19px] font-bold tracking-tight text-white">
                CampusSync
              </div>
              <div className="mt-0.5 text-[10px] font-bold tracking-[0.14em] text-cyan-300 uppercase">
                CUST PORTAL
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Hide sidebar"
              title="Hide sidebar"
              className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-500/20 bg-slate-900/70 text-slate-400 transition hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200"
            >
              <PanelLeftClose className="h-3.5 w-3.5" />
            </button>
          </div>

          <nav className="space-y-1 px-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium transition ${
                    isActive
                      ? "border border-cyan-400/55 bg-gradient-to-r from-cyan-500/25 to-indigo-500/20 text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.18)]"
                      : "text-slate-300 hover:bg-indigo-500/15 hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? "text-cyan-300" : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {onOpenSupport && (
              <button
                type="button"
                onClick={onOpenSupport}
                className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium text-rose-400 transition hover:bg-rose-500/15 hover:text-rose-300"
              >
                <Headphones className="h-4 w-4 text-rose-400" />
                <span>Contact Support</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium text-amber-300 transition hover:bg-amber-500/15 hover:text-amber-200"
            >
              <LogOut className="h-4 w-4 text-amber-300" />
              <span>Log Out</span>
            </button>
          </nav>
        </div>

        <div className="p-3">
          <div className="rounded-xl border border-cyan-400/30 bg-gradient-to-br from-[#0e1b3a] to-[#091226] p-3 shadow-[0_0_20px_rgba(34,211,238,0.08)]">
            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.08em] text-cyan-300 uppercase">
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
              <span>SECURE NODE</span>
            </div>
            <div className="mt-2.5 flex items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-cyan-400/50 bg-gradient-to-br from-cyan-500/30 to-indigo-500/30 text-xs font-bold text-white">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Student avatar"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>N</span>
                )}
              </div>
              <div className="min-w-0 text-[11px] leading-tight text-slate-300 truncate">
                {nodeLabel}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}