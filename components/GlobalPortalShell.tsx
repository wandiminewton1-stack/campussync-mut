 "use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
  LifeBuoy,
  Lock,
  Send,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
} from "lucide-react";

const AUTH_STORAGE_KEY = "campussync_cust_authenticated";
const SIDEBAR_STORAGE_KEY = "campussync_sidebar_open";
const LOGIN_ROUTE = "/login";

const DORMANCY_MS = 30 * 60 * 1000;
const LOGOUT_PROMPT_SECONDS = 10;

const LOCKED_STUDENT_NAME = "Newton Wandimi";
const LOCKED_STUDENT_EMAIL = "wandiminewton1@gmail.com";
const FORMSPREE_ENDPOINT = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT || "";

const ALTERNATING_THEMES = [
  {
    border: "border-cyan-300",
    glow: "shadow-[0_0_32px_rgba(34,211,238,0.5)]",
    surface: "from-[#112454] via-[#0c1d45] to-[#08122b]",
    pill: "from-cyan-300 via-sky-400 to-indigo-400",
  },
  {
    border: "border-fuchsia-300",
    glow: "shadow-[0_0_32px_rgba(232,121,249,0.5)]",
    surface: "from-[#25134a] via-[#17123d] to-[#09122b]",
    pill: "from-fuchsia-300 via-purple-400 to-cyan-300",
  },
  {
    border: "border-emerald-300",
    glow: "shadow-[0_0_32px_rgba(52,211,153,0.48)]",
    surface: "from-[#0d2d44] via-[#0b1f3b] to-[#08122b]",
    pill: "from-emerald-300 via-cyan-300 to-sky-400",
  },
  {
    border: "border-amber-300",
    glow: "shadow-[0_0_32px_rgba(251,191,36,0.45)]",
    surface: "from-[#2a1b3d] via-[#141d42] to-[#08122b]",
    pill: "from-amber-300 via-fuchsia-400 to-cyan-300",
  },
] as const;

export default function GlobalPortalShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [colorIndex, setColorIndex] = useState<number>(0);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [supportOpen, setSupportOpen] = useState<boolean>(false);

  const [logoutPromptOpen, setLogoutPromptOpen] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(LOGOUT_PROMPT_SECONDS);

  const dormancyTimerRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);

  const [category, setCategory] = useState("Timetable / Clash Issue");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");

  const isLoginPage = pathname === LOGIN_ROUTE;

  const clearAllTimers = useCallback(() => {
    if (dormancyTimerRef.current !== null) {
      window.clearTimeout(dormancyTimerRef.current);
      dormancyTimerRef.current = null;
    }
    if (countdownIntervalRef.current !== null) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);

  const performForcedLogout = useCallback(() => {
    clearAllTimers();
    setLogoutPromptOpen(false);
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, "false");
      window.dispatchEvent(new Event("campussync-auth-change"));
    } catch {
      // Ignore storage errors
    }
    router.replace(LOGIN_ROUTE);
  }, [clearAllTimers, router]);

  const startDormancyTimer = useCallback(() => {
    if (isLoginPage) return;
    if (dormancyTimerRef.current !== null) {
      window.clearTimeout(dormancyTimerRef.current);
    }

    dormancyTimerRef.current = window.setTimeout(() => {
      setSecondsLeft(LOGOUT_PROMPT_SECONDS);
      setLogoutPromptOpen(true);
    }, DORMANCY_MS);
  }, [isLoginPage]);

  const handleStayLoggedIn = useCallback(() => {
    if (countdownIntervalRef.current !== null) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setLogoutPromptOpen(false);
    setSecondsLeft(LOGOUT_PROMPT_SECONDS);
    startDormancyTimer();
  }, [startDormancyTimer]);

  useEffect(() => {
    if (isLoginPage) return;

    const checkSession = () => {
      try {
        const authed = window.localStorage.getItem(AUTH_STORAGE_KEY);
        if (authed !== "true") {
          clearAllTimers();
          setLogoutPromptOpen(false);
          router.replace(LOGIN_ROUTE);
        }
      } catch {
        // Ignore storage errors
      }
    };

    checkSession();
    window.addEventListener("campussync-auth-change", checkSession);
    window.addEventListener("storage", checkSession);
    return () => {
      window.removeEventListener("campussync-auth-change", checkSession);
      window.removeEventListener("storage", checkSession);
    };
  }, [isLoginPage, router, clearAllTimers]);

  useEffect(() => {
    if (!logoutPromptOpen || isLoginPage) return;

    setSecondsLeft(LOGOUT_PROMPT_SECONDS);

    countdownIntervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (countdownIntervalRef.current !== null) {
            window.clearInterval(countdownIntervalRef.current);
            countdownIntervalRef.current = null;
          }
          window.setTimeout(() => {
            performForcedLogout();
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownIntervalRef.current !== null) {
        window.clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
    };
  }, [logoutPromptOpen, isLoginPage, performForcedLogout]);

  useEffect(() => {
    if (isLoginPage) {
      clearAllTimers();
      setLogoutPromptOpen(false);
      return;
    }

    startDormancyTimer();

    const onUserActivity = () => {
      if (!logoutPromptOpen) {
        startDormancyTimer();
      }
    };

    const events: Array<keyof WindowEventMap> = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "click",
    ];

    events.forEach((evt) => {
      window.addEventListener(evt, onUserActivity, { passive: true });
    });

    return () => {
      events.forEach((evt) => {
        window.removeEventListener(evt, onUserActivity);
      });
      if (dormancyTimerRef.current !== null) {
        window.clearTimeout(dormancyTimerRef.current);
        dormancyTimerRef.current = null;
      }
    };
  }, [isLoginPage, logoutPromptOpen, startDormancyTimer, clearAllTimers]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === "false") {
        setIsOpen(false);
      }
    } catch {
      // Ignore storage errors
    }

    const handleOpenSupportEvent = () => {
      setSubmitStatus("idle");
      setSupportOpen(true);
    };
    window.addEventListener("campussync-open-support", handleOpenSupportEvent);
    return () => {
      window.removeEventListener(
        "campussync-open-support",
        handleOpenSupportEvent
      );
    };
  }, []);

  if (isLoginPage) {
    return <>{children}</>;
  }

  const activeTheme = ALTERNATING_THEMES[colorIndex % ALTERNATING_THEMES.length];

  const toggleSidebar = (nextState: boolean) => {
    setIsOpen(nextState);
    setColorIndex((prev) => prev + 1);
    setIsTransitioning(true);

    window.setTimeout(() => {
      setIsTransitioning(false);
    }, 550);

    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(nextState));
    } catch {
      // Ignore storage errors
    }
  };

  const handleLogout = () => {
    performForcedLogout();
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setSubmitting(true);
    setSubmitStatus("idle");

    const payload = {
      name: LOCKED_STUDENT_NAME,
      email: LOCKED_STUDENT_EMAIL,
      _replyto: LOCKED_STUDENT_EMAIL,
      _subject: `🚨 [CUST Support Ticket] ${category}`,
      category,
      page: pathname,
      message: message.trim(),
    };

    try {
      const apiRes = await fetch("/api/support-ticket", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (apiRes.ok) {
        setSubmitStatus("success");
        setMessage("");
        return;
      }

      if (FORMSPREE_ENDPOINT) {
        const fsRes = await fetch(FORMSPREE_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (fsRes.ok) {
          setSubmitStatus("success");
          setMessage("");
          return;
        }
      }

      setSubmitStatus("error");
    } catch {
      setSubmitStatus("error");
    } finally {
      setSubmitting(false);
    }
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
    <div className="min-h-screen w-full flex bg-[#060b19] text-slate-100 overflow-x-hidden">
      <style jsx global>{`
        .portal-content-slot aside {
          display: none !important;
        }
        @keyframes pulseAlternatingRing {
          0% {
            box-shadow: 0 0 0 0 rgba(34, 211, 238, 0.55);
          }
          50% {
            box-shadow: 0 0 0 10px rgba(232, 121, 249, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(52, 211, 153, 0);
          }
        }
        .sidebar-color-pulse {
          animation: pulseAlternatingRing 0.55s ease-out;
        }
      `}</style>

      <button
        type="button"
        onClick={() => toggleSidebar(true)}
        aria-label="Open sidebar"
        title="Open CUST Sidebar"
        className={`fixed top-5 left-5 z-50 flex items-center justify-center rounded-xl border bg-gradient-to-br ${activeTheme.surface} p-2.5 text-white backdrop-blur-md transition-all duration-500 ease-in-out ${
          activeTheme.border
        } ${activeTheme.glow} ${
          isTransitioning ? "sidebar-color-pulse scale-110" : ""
        } ${
          !isOpen
            ? "opacity-100 translate-x-0 scale-100 pointer-events-auto"
            : "opacity-0 -translate-x-6 scale-75 pointer-events-none"
        }`}
      >
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-r ${activeTheme.pill} text-slate-950 transition-all duration-500`}
        >
          <Fingerprint className="h-4 w-4 stroke-[2.5]" />
        </span>
      </button>

      <div
        id="global-cust-sidebar-wrapper"
        className={`shrink-0 overflow-hidden transition-[max-width,opacity] duration-500 ease-in-out ${
          isOpen ? "max-w-[240px] opacity-100" : "max-w-0 opacity-0"
        }`}
      >
        <div
          id="global-cust-sidebar"
          className={`w-60 h-full min-h-screen border-r bg-gradient-to-b ${
            activeTheme.surface
          } flex flex-col justify-between transition-all duration-500 ease-in-out ${
            activeTheme.border
          } ${isTransitioning ? activeTheme.glow : ""} ${
            isOpen
              ? "translate-x-0 opacity-100"
              : "-translate-x-full opacity-0 pointer-events-none"
          }`}
        >
          <div>
            <div className="px-5 pt-6 pb-5 flex items-start justify-between gap-2 border-b border-white/15">
              <Link href="/" className="block">
                <div
                  className={`text-[19px] font-extrabold tracking-tight bg-gradient-to-r ${activeTheme.pill} bg-clip-text text-transparent transition-all duration-500`}
                >
                  CampusSync
                </div>
                <div className="mt-0.5 text-[10px] font-bold tracking-[0.16em] text-cyan-200 uppercase">
                  CUST PORTAL
                </div>
              </Link>

              <button
                type="button"
                onClick={() => toggleSidebar(false)}
                aria-label="Hide sidebar"
                title="Hide sidebar"
                className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg border bg-white/10 text-white transition-all duration-500 hover:scale-105 hover:bg-white/20 ${activeTheme.border}`}
              >
                <PanelLeftClose className="h-3.5 w-3.5" />
              </button>
            </div>

            <nav className="space-y-1 px-3 pt-4">
              {navItems.map((item, idx) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                const altAccent =
                  idx % 2 === 0
                    ? "border-cyan-300/80 from-cyan-400/30 via-sky-500/20 to-indigo-500/20 text-cyan-100"
                    : "border-fuchsia-300/80 from-fuchsia-400/30 via-purple-500/20 to-cyan-400/20 text-fuchsia-100";

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-semibold transition-all duration-300 ${
                      isActive
                        ? `border bg-gradient-to-r ${altAccent} shadow-[0_0_20px_rgba(34,211,238,0.25)]`
                        : "border border-transparent text-sky-100/85 hover:border-white/25 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 transition-colors duration-300 ${
                        isActive
                          ? idx % 2 === 0
                            ? "text-cyan-300"
                            : "text-fuchsia-300"
                          : "text-cyan-200/75"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className="my-2 border-t border-white/15 pt-2 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitStatus("idle");
                    setSupportOpen(true);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg border border-transparent px-3.5 py-2.5 text-[13px] font-semibold text-fuchsia-200 transition-all duration-300 hover:border-fuchsia-300/50 hover:bg-fuchsia-500/20 hover:text-white"
                >
                  <Headphones className="h-4 w-4 text-fuchsia-300" />
                  <span>Contact Support</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg border border-transparent px-3.5 py-2.5 text-[13px] font-semibold text-amber-200 transition-all duration-300 hover:border-amber-300/50 hover:bg-amber-400/20 hover:text-white"
                >
                  <LogOut className="h-4 w-4 text-amber-300" />
                  <span>Log Out</span>
                </button>
              </div>
            </nav>
          </div>

          <div className="p-3">
            <div
              className={`rounded-xl border bg-gradient-to-br from-white/10 via-cyan-500/15 to-fuchsia-500/15 p-3 transition-all duration-500 ${activeTheme.border}`}
            >
              <div className="flex items-center justify-between text-[10px] font-extrabold tracking-[0.12em] text-cyan-200 uppercase">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                  SECURE NODE
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.95)]" />
              </div>
              <div className="mt-2.5 flex items-center gap-2.5">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/60 bg-gradient-to-br ${activeTheme.pill} text-xs font-black text-slate-950 transition-all duration-500`}
                >
                  N
                </div>
                <div className="min-w-0 text-[11px] font-semibold leading-tight text-white truncate">
                  Forensics • AES-256
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="portal-content-slot flex-1 min-w-0 transition-all duration-500 ease-in-out">
        {children}
      </div>

      {logoutPromptOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-[440px] rounded-2xl border border-amber-300/70 bg-gradient-to-b from-[#1e1b4b] via-[#111836] to-[#081026] p-6 shadow-[0_0_60px_rgba(251,191,36,0.28),0_0_35px_rgba(34,211,238,0.2)]">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-300/60 bg-amber-400/20 text-amber-200">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white">
                  Session Dormant — Log Out?
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-sky-100/85">
                  You have been inactive for 30 minutes. Are you sure you want
                  to log out? The portal will close automatically in{" "}
                  <span className="font-black text-amber-300">
                    {secondsLeft}s
                  </span>{" "}
                  if there is no response.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-cyan-300/30 bg-[#09142e] px-4 py-3 flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-wider text-cyan-200 uppercase">
                Auto-Close Countdown
              </span>
              <span className="text-lg font-black tabular-nums text-amber-300">
                00:{String(secondsLeft).padStart(2, "0")}
              </span>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleStayLoggedIn}
                className="flex-1 rounded-xl border border-cyan-300/60 bg-cyan-400/15 px-4 py-2.5 text-xs font-bold text-cyan-100 transition hover:border-cyan-200 hover:bg-cyan-400/25 hover:text-white"
              >
                Stay Logged In
              </button>
              <button
                type="button"
                onClick={performForcedLogout}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 px-4 py-2.5 text-xs font-black text-slate-950 shadow-[0_0_24px_rgba(251,191,36,0.35)] transition hover:brightness-105"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log Out Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {supportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-[520px] rounded-2xl border border-cyan-300/70 bg-gradient-to-b from-[#132659] via-[#0d1c42] to-[#08122b] p-6 sm:p-7 shadow-[0_0_65px_rgba(34,211,238,0.35),0_0_40px_rgba(217,70,239,0.22)]">
            <button
              type="button"
              onClick={() => setSupportOpen(false)}
              aria-label="Close Maintenance Support Ticket"
              className="absolute top-6 right-6 rounded-lg border border-cyan-300/40 bg-cyan-400/15 p-1.5 text-cyan-100 transition hover:border-fuchsia-300 hover:bg-fuchsia-500/25 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-start gap-3.5 pr-8 pb-5 border-b border-cyan-300/30">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-fuchsia-300/70 bg-gradient-to-br from-cyan-400/35 via-indigo-500/45 to-fuchsia-500/45 text-white shadow-[0_0_24px_rgba(232,121,249,0.35)]">
                <LifeBuoy className="h-5 w-5 text-cyan-100" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-cyan-200 to-fuchsia-200 bg-clip-text text-transparent">
                  Maintenance Support Ticket
                </h2>
                <p className="mt-0.5 text-xs font-medium text-sky-200">
                  Report system inconveniences directly to CUST IT.
                </p>
              </div>
            </div>

            {submitStatus === "success" ? (
              <div className="mt-6 rounded-xl border border-emerald-300/60 bg-emerald-400/20 p-5 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-300" />
                <h3 className="mt-2.5 text-sm font-bold text-white">
                  Support Ticket Transmitted
                </h3>
                <p className="mt-1 text-xs text-emerald-100">
                  Submitted under {LOCKED_STUDENT_NAME} ({LOCKED_STUDENT_EMAIL}).
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitStatus("idle");
                    setSupportOpen(false);
                  }}
                  className="mt-4 w-full rounded-xl bg-gradient-to-r from-emerald-300 via-cyan-300 to-fuchsia-400 py-2.5 text-xs font-extrabold text-slate-950 transition hover:brightness-105"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSupportSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="flex items-center justify-between text-[11px] font-extrabold tracking-wider text-cyan-200 uppercase">
                      <span>Student Name</span>
                      <Lock className="h-3 w-3 text-amber-300" />
                    </label>
                    <input
                      type="text"
                      readOnly
                      aria-readonly="true"
                      tabIndex={-1}
                      value={LOCKED_STUDENT_NAME}
                      className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-cyan-300/50 bg-gradient-to-r from-[#122659] to-[#0e1e47] px-3.5 py-2.5 text-sm font-bold text-white shadow-[0_0_16px_rgba(34,211,238,0.14)] outline-none select-none"
                    />
                  </div>

                  <div>
                    <label className="flex items-center justify-between text-[11px] font-extrabold tracking-wider text-cyan-200 uppercase">
                      <span>Portal Email</span>
                      <Lock className="h-3 w-3 text-amber-300" />
                    </label>
                    <input
                      type="email"
                      readOnly
                      aria-readonly="true"
                      tabIndex={-1}
                      value={LOCKED_STUDENT_EMAIL}
                      className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-cyan-300/60 bg-gradient-to-r from-[#132b66] to-[#102252] px-3 py-2.5 text-xs sm:text-[13px] font-bold text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.2)] outline-none select-none"
                    />
                  </div>
                </div>

                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>
                    Identity fields are locked to your registered portal account
                    and cannot be modified.
                  </span>
                </p>

                <div>
                  <label
                    htmlFor="cust-issue-category"
                    className="block text-[11px] font-extrabold tracking-wider text-cyan-200 uppercase"
                  >
                    Issue Category
                  </label>
                  <select
                    id="cust-issue-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-sky-300/50 bg-[#0e1e47] px-3.5 py-2.5 text-sm font-semibold text-white shadow-[0_0_14px_rgba(56,189,248,0.14)] outline-none transition focus:border-cyan-200 focus:shadow-[0_0_20px_rgba(34,211,238,0.35)]"
                  >
                    <option value="Timetable / Clash Issue">
                      Timetable / Clash Issue
                    </option>
                    <option value="Biometric Prompt Timeout">
                      Biometric Prompt Timeout
                    </option>
                    <option value="Venue / Lab Access">
                      Venue / Lab Access
                    </option>
                    <option value="Portal Bug / Maintenance">
                      Portal Bug / Maintenance
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="cust-issue-description"
                    className="block text-[11px] font-extrabold tracking-wider text-cyan-200 uppercase"
                  >
                    Detailed Description
                  </label>
                  <textarea
                    id="cust-issue-description"
                    rows={4}
                    required
                    placeholder="Describe the technical issue, steps to reproduce, or affected page..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-1.5 w-full resize-none rounded-xl border border-sky-300/50 bg-[#0e1e47] px-3.5 py-2.5 text-sm font-medium text-white placeholder-sky-200/60 shadow-[0_0_14px_rgba(56,189,248,0.14)] outline-none transition focus:border-fuchsia-300 focus:shadow-[0_0_22px_rgba(232,121,249,0.3)]"
                  />
                </div>

                {submitStatus === "error" && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-300/60 bg-rose-500/20 px-3.5 py-2.5 text-xs font-semibold text-rose-100">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                    <span>
                      Unable to transmit ticket. Verify RESEND_API_KEY or
                      Formspree configuration and try again.
                    </span>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSupportOpen(false)}
                    className="rounded-xl border border-cyan-300/50 bg-cyan-400/15 px-4 py-2.5 text-xs font-bold text-cyan-100 transition hover:border-cyan-200 hover:bg-cyan-400/25 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 via-sky-400 to-fuchsia-400 px-5 py-2.5 text-xs font-black text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.45),0_0_20px_rgba(232,121,249,0.3)] transition hover:brightness-105 disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {submitting ? "Transmitting..." : "Transmit Support Ticket"}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}