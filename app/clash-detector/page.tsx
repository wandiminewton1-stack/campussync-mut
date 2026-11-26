"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Calendar,
  Building2,
  ClipboardCheck,
  BookOpen,
  User,
  Headphones,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  Trash2,
  ArrowRight,
  Sparkles,
  Radar,
  X,
  Mail,
  Lock,
  LifeBuoy,
  Send,
} from "lucide-react";

type DayKey = "Mon" | "Tue" | "Wed" | "Thu" | "Fri";
type SessionType = "Lecture" | "Lab" | "Tutorial";

interface ScheduleItem {
  id: string;
  code: string;
  title: string;
  day: DayKey;
  startHour: number;
  durationHours: number;
  venue: string;
  type: SessionType;
  isInjected?: boolean;
}

interface ClashPair {
  id: string;
  day: DayKey;
  first: ScheduleItem;
  second: ScheduleItem;
  overlapStart: number;
  overlapEnd: number;
}

const DAYS: DayKey[] = ["Mon", "Tue", "Wed", "Thu", "Fri"];

const BASE_SCHEDULE: ScheduleItem[] = [
  {
    id: "c-1",
    code: "SIT 107",
    title: "Object-Oriented & Structured Systems",
    day: "Mon",
    startHour: 8,
    durationHours: 2,
    venue: "ICT Block • Lab 02",
    type: "Lecture",
  },
  {
    id: "c-2",
    code: "PROG 101",
    title: "Programming Fundamentals (C)",
    day: "Mon",
    startHour: 11,
    durationHours: 2,
    venue: "Computing Lab • Room 104",
    type: "Lab",
  },
  {
    id: "c-3",
    code: "BCB 100",
    title: "Principles of Management",
    day: "Tue",
    startHour: 9,
    durationHours: 2,
    venue: "Main Lecture Hall • LH-B",
    type: "Lecture",
  },
  {
    id: "c-4",
    code: "CSYS 102",
    title: "Computer Systems",
    day: "Tue",
    startHour: 14,
    durationHours: 2,
    venue: "Security Wing • Room 208",
    type: "Tutorial",
  },
  {
    id: "c-5",
    code: "CARCH 103",
    title: "Computer Architecture",
    day: "Wed",
    startHour: 8,
    durationHours: 2,
    venue: "Hardware Lab • HL-01",
    type: "Lab",
  },
  {
    id: "c-6",
    code: "UCU 104",
    title: "Communication & Academic Skills",
    day: "Wed",
    startHour: 11,
    durationHours: 1.5,
    venue: "Humanities Block • HB-12",
    type: "Lecture",
  },
  {
    id: "c-7",
    code: "PROG 101",
    title: "Programming Fundamentals (C)",
    day: "Thu",
    startHour: 10,
    durationHours: 2,
    venue: "ICT Block • Lab 01",
    type: "Lecture",
  },
  {
    id: "c-8",
    code: "CSYS 102",
    title: "Computer Systems",
    day: "Fri",
    startHour: 9,
    durationHours: 2,
    venue: "ICT Block • Lab 03",
    type: "Lab",
  },
  {
    id: "c-9",
    code: "CARCH 103",
    title: "Computer Architecture",
    day: "Fri",
    startHour: 11.5,
    durationHours: 1.5,
    venue: "Main Lecture Hall • LH-A",
    type: "Lecture",
  },
];

function formatTime(hour: number): string {
  const whole = Math.floor(hour);
  const mins = Math.round((hour - whole) * 60);
  return `${String(whole).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

export default function ClashDetectorPage() {
  const [schedule, setSchedule] = useState<ScheduleItem[]>(BASE_SCHEDULE);

  // Add / test session form state
  const [code, setCode] = useState("UCU 104");
  const [title, setTitle] = useState("Communication & Academic Skills");
  const [day, setDay] = useState<DayKey>("Mon");
  const [startHour, setStartHour] = useState("11.5");
  const [durationHours, setDurationHours] = useState("1.5");
  const [venue, setVenue] = useState("Humanities Block • HB-04");
  const [type, setType] = useState<SessionType>("Tutorial");
  const [formError, setFormError] = useState<string | null>(null);

  // Support modal state
  const [supportOpen, setSupportOpen] = useState(false);
  const [issueCategory, setIssueCategory] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [ticketSentId, setTicketSentId] = useState<string | null>(null);
  const [isSendingTicket, setIsSendingTicket] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const studentEmail = "wandiminewton1@gmail.com";

  const clashes = useMemo<ClashPair[]>(() => {
    const detected: ClashPair[] = [];
    for (let i = 0; i < schedule.length; i++) {
      for (let j = i + 1; j < schedule.length; j++) {
        const a = schedule[i];
        const b = schedule[j];
        if (a.day !== b.day) continue;
        const aEnd = a.startHour + a.durationHours;
        const bEnd = b.startHour + b.durationHours;
        const overlapStart = Math.max(a.startHour, b.startHour);
        const overlapEnd = Math.min(aEnd, bEnd);
        if (overlapStart < overlapEnd) {
          detected.push({
            id: `${a.id}-${b.id}`,
            day: a.day,
            first: a,
            second: b,
            overlapStart,
            overlapEnd,
          });
        }
      }
    }
    return detected;
  }, [schedule]);

  const clashingIds = useMemo(() => {
    const set = new Set<string>();
    for (const c of clashes) {
      set.add(c.first.id);
      set.add(c.second.id);
    }
    return set;
  }, [clashes]);

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedStart = Number(startHour);
    const parsedDur = Number(durationHours);

    if (!code.trim() || !title.trim() || !venue.trim()) {
      setFormError("Please fill in unit code, title, and venue.");
      return;
    }
    if (
      Number.isNaN(parsedStart) ||
      Number.isNaN(parsedDur) ||
      parsedStart < 7 ||
      parsedStart > 20 ||
      parsedDur <= 0 ||
      parsedDur > 6
    ) {
      setFormError("Enter a valid start time (7.0–20.0) and duration (0.5–6h).");
      return;
    }

    const created: ScheduleItem = {
      id: `custom-${Date.now()}`,
      code: code.trim().toUpperCase(),
      title: title.trim(),
      day,
      startHour: parsedStart,
      durationHours: parsedDur,
      venue: venue.trim(),
      type,
      isInjected: true,
    };

    setSchedule((prev) => [...prev, created]);
  };

  const handleInjectSampleClash = () => {
    const sample: ScheduleItem = {
      id: `clash-sim-${Date.now()}`,
      code: "BCB 100",
      title: "Principles of Management (Makeup Slot)",
      day: "Mon",
      startHour: 9,
      durationHours: 1.5,
      venue: "Main Lecture Hall • LH-B",
      type: "Lecture",
      isInjected: true,
    };
    setSchedule((prev) => [...prev, sample]);
  };

  const handleShiftSession = (id: string, deltaHours: number) => {
    setSchedule((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              startHour: Math.max(7, Math.min(20, item.startHour + deltaHours)),
            }
          : item
      )
    );
  };

  const handleRemoveSession = (id: string) => {
    setSchedule((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetSchedule = () => {
    setSchedule(BASE_SCHEDULE);
  };

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketError(null);
    if (!issueCategory.trim() || !issueDescription.trim()) {
      setTicketError(
        "Please enter both an inconvenience category and a detailed description."
      );
      return;
    }
    setIsSendingTicket(true);
    try {
      const res = await fetch("/api/support-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: studentEmail,
          category: issueCategory.trim(),
          description: issueDescription.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTicketError(data.error || "Failed to send support ticket.");
        return;
      }
      setTicketSentId(data.id ? String(data.id) : "CUST-IT-CLASH");
    } catch {
      setTicketError("Network error while transmitting support ticket.");
    } finally {
      setIsSendingTicket(false);
    }
  };

  const closeSupportModal = () => {
    setSupportOpen(false);
    setIssueCategory("");
    setIssueDescription("");
    setTicketSentId(null);
    setTicketError(null);
  };

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard, active: false },
    { label: "Timetable", href: "/timetable", icon: Calendar, active: false },
    {
      label: "Clash Detector",
      href: "/clash-detector",
      icon: Radar,
      active: true,
    },
    { label: "Venue Status", href: "/venues", icon: Building2, active: false },
    {
      label: "Tasks & Exams",
      href: "/tasks",
      icon: ClipboardCheck,
      active: false,
    },
    {
      label: "Units & Courses",
      href: "/units",
      icon: BookOpen,
      active: false,
    },
    { label: "Profile", href: "/profile", icon: User, active: false },
  ];

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-[#050917] text-slate-100 overflow-x-hidden">
      {/* Ambient Background Glow Pools */}
      <div className="pointer-events-none fixed -top-24 left-1/4 h-[460px] w-[460px] rounded-full bg-cyan-400/25 blur-[140px]" />
      <div className="pointer-events-none fixed top-1/3 right-1/6 h-[420px] w-[420px] rounded-full bg-indigo-500/25 blur-[140px]" />
      <div className="pointer-events-none fixed -bottom-24 right-1/4 h-[450px] w-[450px] rounded-full bg-fuchsia-500/20 blur-[145px]" />

      {/* Main Shell */}
      <div className="relative z-10 flex flex-1">
        {/* Left Sidebar */}
        <aside className="w-60 shrink-0 border-r border-cyan-500/25 bg-[#080f22]/95 flex flex-col justify-between backdrop-blur-xl">
          <div>
            <div className="px-5 pt-6 pb-5">
              <Link href="/" className="block">
                <div className="text-[19px] font-bold tracking-tight text-white">
                  CampusSync
                </div>
                <div className="mt-0.5 text-[10px] font-bold tracking-[0.14em] text-cyan-300 uppercase">
                  CUST PORTAL
                </div>
              </Link>
            </div>

            <nav className="space-y-1 px-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium transition ${
                      item.active
                        ? "border border-cyan-400/55 bg-gradient-to-r from-cyan-500/25 to-indigo-500/20 text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.18)]"
                        : "text-slate-300 hover:bg-indigo-500/15 hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${
                        item.active ? "text-cyan-300" : "text-slate-400"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={() => setSupportOpen(true)}
                className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium text-rose-400 transition hover:bg-rose-500/15 hover:text-rose-300"
              >
                <Headphones className="h-4 w-4 text-rose-400" />
                <span>Contact Support</span>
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
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-400/50 bg-gradient-to-br from-cyan-500/30 to-indigo-500/30 text-xs font-bold text-white">
                  N
                </div>
                <div className="min-w-0 text-[11px] leading-tight text-slate-300 truncate">
                  Forensics • AES-256
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 px-6 py-7 lg:px-9">
          <div className="mx-auto max-w-6xl space-y-6">
            {/* Standalone Header */}
            <section className="rounded-2xl border border-cyan-400/35 bg-gradient-to-r from-[#11224a]/95 via-[#0e1938]/95 to-[#1b1742]/95 p-5 sm:p-6 backdrop-blur-xl shadow-[0_12px_40px_rgba(34,211,238,0.12)] flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-0.5 text-[10px] font-bold tracking-[0.1em] text-fuchsia-200 uppercase">
                  <Sparkles className="h-3 w-3 text-fuchsia-300" />
                  <span>STANDALONE CONFLICT SCANNER</span>
                </div>
                <h1 className="mt-2 text-2xl sm:text-[26px] font-bold tracking-tight text-white">
                  Timetable Clash Detector
                </h1>
                <p className="mt-1 text-xs sm:text-[13px] text-slate-300">
                  Real-time interval intersection analysis across your active CUST
                  units.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleInjectSampleClash}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-300" />
                  <span>Inject Test Clash</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetSchedule}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#080f22] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
                >
                  <span>Reset Base</span>
                </button>
              </div>
            </section>

            {/* Status Summary Strip */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div
                className={`rounded-2xl border p-4 ${
                  clashes.length > 0
                    ? "border-rose-400/50 bg-gradient-to-br from-rose-950/65 to-[#091024]"
                    : "border-emerald-400/40 bg-gradient-to-br from-emerald-950/55 to-[#091024]"
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  Detector Status
                </div>
                <div className="mt-1.5 flex items-center gap-2 text-lg font-extrabold text-white">
                  {clashes.length > 0 ? (
                    <>
                      <AlertTriangle className="h-5 w-5 text-rose-400" />
                      <span className="text-rose-200">
                        {clashes.length}{" "}
                        {clashes.length === 1 ? "Clash" : "Clashes"} Active
                      </span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      <span className="text-emerald-200">Zero Clashes</span>
                    </>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-cyan-400/30 bg-[#0a132b]/90 p-4">
                <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  Monitored Slots
                </div>
                <div className="mt-1.5 text-lg font-extrabold text-white">
                  {schedule.length} Sessions
                </div>
              </div>

              <div className="rounded-2xl border border-indigo-400/30 bg-[#0a132b]/90 p-4 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                    Full Calendar View
                  </div>
                  <div className="mt-1 text-xs font-semibold text-slate-200">
                    Open Weekly Timetable
                  </div>
                </div>
                <Link
                  href="/timetable"
                  className="inline-flex items-center gap-1 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
                >
                  <span>Timetable</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>

            {/* Detected Conflicts Section */}
            <section className="rounded-2xl border border-cyan-400/30 bg-[#091229]/90 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-cyan-300">
                  Detected Time Conflicts
                </h2>
                <span className="text-xs text-slate-400">
                  Same-day interval check
                </span>
              </div>

              {clashes.length === 0 ? (
                <div className="rounded-xl border border-emerald-400/30 bg-emerald-950/25 p-5 flex items-center gap-3 text-xs text-emerald-200">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                  <span>
                    All {schedule.length} scheduled sessions have non-overlapping
                    time windows. Click <strong>Inject Test Clash</strong> or add
                    an overlapping session below to verify conflict alerts.
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  {clashes.map((clash) => (
                    <div
                      key={clash.id}
                      className="rounded-2xl border border-rose-400/45 bg-gradient-to-r from-rose-950/55 via-[#181129]/90 to-[#0c152e]/90 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-2 text-xs font-bold text-rose-200">
                          <AlertTriangle className="h-4 w-4 text-rose-400" />
                          <span>
                            {clash.day} Overlap Window:{" "}
                            {formatTime(clash.overlapStart)} –{" "}
                            {formatTime(clash.overlapEnd)} (
                            {(clash.overlapEnd - clash.overlapStart).toFixed(1)}h
                            collision)
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {[clash.first, clash.second].map((slot) => (
                          <div
                            key={slot.id}
                            className="rounded-xl border border-slate-700/80 bg-[#060c1d]/90 p-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-white">
                                {slot.code}{" "}
                                <span className="font-medium text-slate-300">
                                  • {slot.type}
                                </span>
                              </div>
                              <div className="text-xs text-cyan-200 truncate">
                                {slot.title}
                              </div>
                              <div className="mt-1 text-[11px] text-slate-400">
                                {formatTime(slot.startHour)} –{" "}
                                {formatTime(
                                  slot.startHour + slot.durationHours
                                )}{" "}
                                • {slot.venue}
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleShiftSession(slot.id, 1)}
                                title="Shift +1 hour"
                                className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1.5 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/25"
                              >
                                +1h
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveSession(slot.id)}
                                title="Remove slot"
                                className="rounded-lg border border-rose-400/40 bg-rose-500/15 p-1.5 text-rose-200 hover:bg-rose-500/25"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Two-Column Bottom Area: Add Session Form + Monitored Slots */}
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Add Session Form */}
              <div className="lg:col-span-5 rounded-2xl border border-indigo-400/35 bg-[#0b142c]/90 p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
                  <Plus className="h-4 w-4 text-cyan-300" />
                  <span>Add or Test Session</span>
                </div>

                <form onSubmit={handleAddSession} className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-300">
                        Unit Code
                      </label>
                      <input
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-800 bg-[#060b18] px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-300">
                        Day
                      </label>
                      <select
                        value={day}
                        onChange={(e) => setDay(e.target.value as DayKey)}
                        className="mt-1 w-full rounded-xl border border-slate-800 bg-[#060b18] px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                      >
                        {DAYS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-300">
                      Session Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-[#060b18] px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-300">
                        Start (24h)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={startHour}
                        onChange={(e) => setStartHour(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-800 bg-[#060b18] px-2.5 py-2 text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-300">
                        Duration (h)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={durationHours}
                        onChange={(e) => setDurationHours(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-800 bg-[#060b18] px-2.5 py-2 text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-300">
                        Type
                      </label>
                      <select
                        value={type}
                        onChange={(e) =>
                          setType(e.target.value as SessionType)
                        }
                        className="mt-1 w-full rounded-xl border border-slate-800 bg-[#060b18] px-2 py-2 text-white focus:border-cyan-400 focus:outline-none"
                      >
                        <option value="Lecture">Lecture</option>
                        <option value="Lab">Lab</option>
                        <option value="Tutorial">Tutorial</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-300">
                      Venue
                    </label>
                    <input
                      type="text"
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-[#060b18] px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-rose-200">
                      {formError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 py-2.5 text-xs font-bold text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.25)] hover:brightness-110"
                  >
                    Run Clash Check on Session
                  </button>
                </form>
              </div>

              {/* Monitored Schedule List */}
              <div className="lg:col-span-7 rounded-2xl border border-cyan-400/25 bg-[#091229]/90 p-5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Monitored Schedule Slots
                </div>
                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {schedule.map((slot) => {
                    const isClashing = clashingIds.has(slot.id);
                    return (
                      <div
                        key={slot.id}
                        className={`rounded-xl border p-3 flex items-center justify-between gap-3 text-xs ${
                          isClashing
                            ? "border-rose-400/50 bg-rose-950/35"
                            : "border-slate-800 bg-[#060c1d]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 font-bold text-white">
                            <span className="text-cyan-300">{slot.day}</span>
                            <span>{slot.code}</span>
                            {isClashing && (
                              <span className="rounded bg-rose-500/25 px-1.5 py-0.5 text-[10px] text-rose-200">
                                CLASH
                              </span>
                            )}
                          </div>
                          <div className="text-slate-200 truncate">
                            {slot.title}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3 text-cyan-400" />
                              {formatTime(slot.startHour)} –{" "}
                              {formatTime(slot.startHour + slot.durationHours)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-fuchsia-400" />
                              {slot.venue}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveSession(slot.id)}
                          aria-label={`Remove ${slot.code}`}
                          className="rounded-lg border border-slate-700 bg-[#0a1226] p-2 text-slate-300 hover:border-rose-400/50 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* Maintenance Support Ticket Modal */}
      {supportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030612]/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl border border-cyan-400/35 bg-gradient-to-b from-[#0b1328] via-[#070d1d] to-[#060b18] p-6 text-slate-100 shadow-[0_0_55px_rgba(34,211,238,0.18)]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/20 text-fuchsia-300">
                  <LifeBuoy className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Maintenance Support Ticket
                  </h2>
                  <p className="text-xs text-slate-400">
                    Report system inconveniences directly to CUST IT.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeSupportModal}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!ticketSentId ? (
              <form onSubmit={handleTicketSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-[10.5px] font-bold tracking-[0.1em] text-slate-300 uppercase">
                    REGISTERED PORTAL EMAIL (STRICTLY LOCKED)
                  </label>
                  <input
                    type="email"
                    readOnly
                    value={studentEmail}
                    className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-800 bg-[#050914] px-3.5 py-2.5 text-xs font-semibold text-cyan-400 focus:outline-none"
                  />
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-amber-300/95">
                    <Lock className="h-3.5 w-3.5 text-amber-400" />
                    <span>
                      For security, you can only submit tickets using your active
                      portal authentication email.
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10.5px] font-bold tracking-[0.1em] text-slate-300 uppercase">
                    INCONVENIENCE / ISSUE CATEGORY
                  </label>
                  <input
                    type="text"
                    value={issueCategory}
                    onChange={(e) => setIssueCategory(e.target.value)}
                    placeholder="e.g., Unresolved Timetable Clash"
                    className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#060b18] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400/70 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10.5px] font-bold tracking-[0.1em] text-slate-300 uppercase">
                    DETAILED DESCRIPTION
                  </label>
                  <textarea
                    rows={4}
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    placeholder="Describe the clash detector or schedule issue..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-slate-800 bg-[#060b18] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400/70 focus:outline-none"
                  />
                </div>

                {ticketError && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200">
                    {ticketError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSendingTicket}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 px-5 py-3 text-xs sm:text-sm font-bold text-slate-950 shadow-[0_0_25px_rgba(34,211,238,0.25)] transition hover:brightness-110 disabled:opacity-60"
                >
                  <Send className="h-4 w-4 text-slate-950" />
                  <span>
                    {isSendingTicket
                      ? "Transmitting Ticket..."
                      : "Transmit Support Ticket"}
                  </span>
                </button>
              </form>
            ) : (
              <div className="mt-5 rounded-2xl border border-emerald-400/35 bg-emerald-950/25 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>Ticket Dispatched • {ticketSentId}</span>
                </div>
                <p className="text-xs text-slate-300">
                  Category:{" "}
                  <span className="font-semibold text-white">
                    {issueCategory}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={closeSupportModal}
                  className="rounded-lg bg-gradient-to-r from-cyan-400 to-fuchsia-500 px-4 py-1.5 text-xs font-bold text-slate-950"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Developer & Contact Footer */}
      <footer className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-cyan-500/20 bg-[#050917]/90 px-6 py-3 text-xs text-slate-300 backdrop-blur-md">
        <span>SyncCUST Portal © 2026</span>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span>
            developed with{" "}
            <span role="img" aria-label="heart">
              ❤️
            </span>{" "}
            by{" "}
            <span className="font-semibold text-white">Newton Wandimi</span>
          </span>
          <span className="text-slate-600">•</span>
          <a
            href="mailto:wandiminewton1@gmail.com"
            className="inline-flex items-center gap-1 font-medium text-cyan-300 transition hover:text-cyan-200 hover:underline"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>wandiminewton1@gmail.com</span>
          </a>
        </div>
      </footer>
    </div>
  );
}