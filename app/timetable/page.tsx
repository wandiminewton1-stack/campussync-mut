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
  Clock,
  MapPin,
  AlertTriangle,
  Search,
  Sparkles,
  Layers,
  CheckCircle2,
  X,
  Mail,
  Lock,
  LifeBuoy,
  Send,
} from "lucide-react";

type DayKey = "Mon" | "Tue" | "Wed" | "Thu" | "Fri";
type SessionType = "Lecture" | "Lab" | "Tutorial";

interface TimetableSession {
  id: string;
  code: string;
  title: string;
  day: DayKey;
  startHour: number; // e.g., 8 = 08:00, 10.5 = 10:30
  durationHours: number;
  venue: string;
  instructor: string;
  type: SessionType;
  accent: "cyan" | "indigo" | "fuchsia" | "emerald";
  notes: string;
}

const DAYS: { key: DayKey; fullName: string }[] = [
  { key: "Mon", fullName: "Monday" },
  { key: "Tue", fullName: "Tuesday" },
  { key: "Wed", fullName: "Wednesday" },
  { key: "Thu", fullName: "Thursday" },
  { key: "Fri", fullName: "Friday" },
];

const INITIAL_SESSIONS: TimetableSession[] = [
  {
    id: "ses-1",
    code: "SIT 107",
    title: "Object-Oriented & Structured Systems",
    day: "Mon",
    startHour: 8,
    durationHours: 2,
    venue: "ICT Block • Lab 02",
    instructor: "Dr. K. Mwangi",
    type: "Lecture",
    accent: "cyan",
    notes: "Bring laptop with C / modular design exercises ready.",
  },
  {
    id: "ses-2",
    code: "PROG 101",
    title: "Programming Fundamentals (C)",
    day: "Mon",
    startHour: 11,
    durationHours: 2,
    venue: "Computing Lab • Room 104",
    instructor: "Eng. P. Kamau",
    type: "Lab",
    accent: "fuchsia",
    notes: "Pointers, arrays, file I/O, and grading/payroll console tasks.",
  },
  {
    id: "ses-3",
    code: "BCB 100",
    title: "Principles of Management",
    day: "Tue",
    startHour: 9,
    durationHours: 2,
    venue: "Main Lecture Hall • LH-B",
    instructor: "Prof. D. Wanjiku",
    type: "Lecture",
    accent: "indigo",
    notes: "Organizational structures, planning, and case study review.",
  },
  {
    id: "ses-4",
    code: "CSYS 102",
    title: "Computer Systems",
    day: "Tue",
    startHour: 14,
    durationHours: 2,
    venue: "Security Wing • Room 208",
    instructor: "Dr. S. Otieno",
    type: "Tutorial",
    accent: "emerald",
    notes: "OS processes, memory paging, and system call walkthroughs.",
  },
  {
    id: "ses-5",
    code: "CARCH 103",
    title: "Computer Architecture",
    day: "Wed",
    startHour: 8,
    durationHours: 2,
    venue: "Hardware Lab • HL-01",
    instructor: "Mr. J. Njoroge",
    type: "Lab",
    accent: "cyan",
    notes: "Instruction pipelines, ALU logic gates, and cache hierarchy.",
  },
  {
    id: "ses-6",
    code: "UCU 104",
    title: "Communication & Academic Skills",
    day: "Wed",
    startHour: 11,
    durationHours: 1.5,
    venue: "Humanities Block • HB-12",
    instructor: "Ms. R. Muthoni",
    type: "Lecture",
    accent: "indigo",
    notes: "Technical report writing, citations, and structured briefing.",
  },
  {
    id: "ses-7",
    code: "PROG 101",
    title: "Programming Fundamentals (C)",
    day: "Thu",
    startHour: 10,
    durationHours: 2,
    venue: "ICT Block • Lab 01",
    instructor: "Eng. P. Kamau",
    type: "Lecture",
    accent: "fuchsia",
    notes: "Memory allocation, structs, and debugging compilation errors.",
  },
  {
    id: "ses-8",
    code: "SIT 107",
    title: "Object-Oriented & Structured Systems",
    day: "Thu",
    startHour: 14,
    durationHours: 1.5,
    venue: "Security Wing • Room 204",
    instructor: "Dr. K. Mwangi",
    type: "Tutorial",
    accent: "cyan",
    notes: "Problem set review and UML/state transition practice.",
  },
  {
    id: "ses-9",
    code: "CSYS 102",
    title: "Computer Systems",
    day: "Fri",
    startHour: 9,
    durationHours: 2,
    venue: "ICT Block • Lab 03",
    instructor: "Dr. S. Otieno",
    type: "Lab",
    accent: "emerald",
    notes: "Storage media, filesystem forensics basics, and shell scripting.",
  },
  {
    id: "ses-10",
    code: "CARCH 103",
    title: "Computer Architecture",
    day: "Fri",
    startHour: 11.5,
    durationHours: 1.5,
    venue: "Main Lecture Hall • LH-A",
    instructor: "Mr. J. Njoroge",
    type: "Lecture",
    accent: "indigo",
    notes: "Bus arbitration, interrupts, and weekly recap quiz.",
  },
];

function formatHour(hour: number): string {
  const whole = Math.floor(hour);
  const mins = Math.round((hour - whole) * 60);
  const hh = String(whole).padStart(2, "0");
  const mm = String(mins).padStart(2, "0");
  return `${hh}:${mm}`;
}

function getAccentClasses(accent: TimetableSession["accent"]) {
  switch (accent) {
    case "cyan":
      return "border-cyan-400/45 bg-gradient-to-br from-cyan-500/20 via-[#0d1c3d]/90 to-[#081229]/95 text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.14)]";
    case "indigo":
      return "border-indigo-400/45 bg-gradient-to-br from-indigo-500/20 via-[#12193d]/90 to-[#090f26]/95 text-indigo-100 shadow-[0_0_24px_rgba(99,102,241,0.14)]";
    case "fuchsia":
      return "border-fuchsia-400/45 bg-gradient-to-br from-fuchsia-500/20 via-[#1c1338]/90 to-[#0c0a21]/95 text-fuchsia-100 shadow-[0_0_24px_rgba(217,70,239,0.14)]";
    case "emerald":
      return "border-emerald-400/45 bg-gradient-to-br from-emerald-500/20 via-[#0a2424]/90 to-[#061418]/95 text-emerald-100 shadow-[0_0_24px_rgba(16,185,129,0.14)]";
  }
}

function getBadgeClasses(type: SessionType) {
  switch (type) {
    case "Lecture":
      return "border-cyan-400/40 bg-cyan-500/15 text-cyan-200";
    case "Lab":
      return "border-fuchsia-400/40 bg-fuchsia-500/15 text-fuchsia-200";
    case "Tutorial":
      return "border-emerald-400/40 bg-emerald-500/15 text-emerald-200";
  }
}

export default function TimetablePage() {
  const [sessions, setSessions] = useState<TimetableSession[]>(INITIAL_SESSIONS);
  const [selectedDay, setSelectedDay] = useState<DayKey | "ALL">("ALL");
  const [typeFilter, setTypeFilter] = useState<SessionType | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSession, setActiveSession] = useState<TimetableSession | null>(
    null
  );
  const [simulateClash, setSimulateClash] = useState(false);

  // Support modal state
  const [supportOpen, setSupportOpen] = useState(false);
  const [issueCategory, setIssueCategory] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [ticketSentId, setTicketSentId] = useState<string | null>(null);
  const [isSendingTicket, setIsSendingTicket] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const studentEmail = "wandiminewton1@gmail.com";

  const displayedSessions = useMemo(() => {
    const base = simulateClash
      ? [
          ...sessions,
          {
            id: "ses-clash-demo",
            code: "UCU 104",
            title: "Communication & Academic Skills (Rescheduled)",
            day: "Mon" as DayKey,
            startHour: 11.5,
            durationHours: 1.5,
            venue: "Humanities Block • HB-04",
            instructor: "Ms. R. Muthoni",
            type: "Tutorial" as SessionType,
            accent: "emerald" as const,
            notes: "Simulated timetable clash with PROG 101 Lab.",
          },
        ]
      : sessions;

    return base.filter((s) => {
      const matchesDay = selectedDay === "ALL" || s.day === selectedDay;
      const matchesType = typeFilter === "ALL" || s.type === typeFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.code.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.venue.toLowerCase().includes(q) ||
        s.instructor.toLowerCase().includes(q);
      return matchesDay && matchesType && matchesQuery;
    });
  }, [sessions, selectedDay, typeFilter, searchQuery, simulateClash]);

  const clashes = useMemo(() => {
    const found: { a: TimetableSession; b: TimetableSession }[] = [];
    const pool = simulateClash
      ? [
          ...sessions,
          {
            id: "ses-clash-demo",
            code: "UCU 104",
            title: "Communication & Academic Skills (Rescheduled)",
            day: "Mon" as DayKey,
            startHour: 11.5,
            durationHours: 1.5,
            venue: "Humanities Block • HB-04",
            instructor: "Ms. R. Muthoni",
            type: "Tutorial" as SessionType,
            accent: "emerald" as const,
            notes: "Simulated timetable clash with PROG 101 Lab.",
          },
        ]
      : sessions;

    for (let i = 0; i < pool.length; i++) {
      for (let j = i + 1; j < pool.length; j++) {
        const a = pool[i];
        const b = pool[j];
        if (a.day !== b.day) continue;
        const aEnd = a.startHour + a.durationHours;
        const bEnd = b.startHour + b.durationHours;
        if (a.startHour < bEnd && b.startHour < aEnd) {
          found.push({ a, b });
        }
      }
    }
    return found;
  }, [sessions, simulateClash]);

  const totalWeeklyHours = useMemo(
    () =>
      sessions.reduce((sum, item) => sum + item.durationHours, 0).toFixed(1),
    [sessions]
  );

  const handleResolveClash = () => {
    setSimulateClash(false);
    setSessions((prev) => prev.filter((item) => item.id !== "ses-clash-demo"));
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
      setTicketSentId(data.id ? String(data.id) : "CUST-IT-TICKET");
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
    { label: "Timetable", href: "/timetable", icon: Calendar, active: true },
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

  const daysToRender =
    selectedDay === "ALL"
      ? DAYS
      : DAYS.filter((d) => d.key === selectedDay);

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
            {/* Header Banner */}
            <section className="rounded-2xl border border-cyan-400/35 bg-gradient-to-r from-[#11224a]/95 via-[#0e1938]/95 to-[#1b1742]/95 p-5 sm:p-6 backdrop-blur-xl shadow-[0_12px_40px_rgba(34,211,238,0.12)] flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-0.5 text-[10px] font-bold tracking-[0.1em] text-cyan-200 uppercase">
                  <Sparkles className="h-3 w-3 text-cyan-300" />
                  <span>SEMESTER SCHEDULE &amp; CLASH ENGINE</span>
                </div>
                <h1 className="mt-2 text-2xl sm:text-[26px] font-bold tracking-tight text-white">
                  Academic Timetable
                </h1>
                <p className="mt-1 text-xs sm:text-[13px] text-slate-300">
                  BSc. Computer Security &amp; Forensics •{" "}
                  <span className="text-cyan-300 font-semibold">
                    {sessions.length} weekly sessions ({totalWeeklyHours} hrs)
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSimulateClash((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    simulateClash
                      ? "border-amber-400/60 bg-amber-500/20 text-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.2)]"
                      : "border-cyan-400/35 bg-cyan-500/10 text-cyan-200 hover:border-cyan-300"
                  }`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>
                    {simulateClash ? "Stop Clash Demo" : "Test Clash Detector"}
                  </span>
                </button>

                <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                  <span>
                    {clashes.length === 0
                      ? "0 Clashes Detected"
                      : `${clashes.length} Clash Found`}
                  </span>
                </div>
              </div>
            </section>

            {/* Clash Alert Banner (when active) */}
            {clashes.length > 0 && (
              <section className="rounded-2xl border border-amber-400/50 bg-gradient-to-r from-amber-950/70 via-[#1d1726]/90 to-rose-950/70 p-4 sm:px-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between shadow-[0_0_30px_rgba(251,191,36,0.14)]">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-amber-300 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-amber-200 uppercase tracking-wider text-[11px]">
                      Timetable Overlap Alert
                    </div>
                    {clashes.map(({ a, b }, idx) => (
                      <p key={idx} className="text-slate-200">
                        <span className="font-semibold text-white">{a.day}</span>
                        :{" "}
                        <span className="text-cyan-300 font-semibold">
                          {a.code}
                        </span>{" "}
                        ({formatHour(a.startHour)}–
                        {formatHour(a.startHour + a.durationHours)}) overlaps
                        with{" "}
                        <span className="text-emerald-300 font-semibold">
                          {b.code}
                        </span>{" "}
                        ({formatHour(b.startHour)}–
                        {formatHour(b.startHour + b.durationHours)}).
                      </p>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResolveClash}
                  className="shrink-0 self-start sm:self-center rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:brightness-110"
                >
                  Clear Overlap
                </button>
              </section>
            )}

            {/* Filter & Day Selector Bar */}
            <section className="rounded-2xl border border-indigo-400/30 bg-[#0b142c]/90 p-4 backdrop-blur-xl flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              {/* Day Tabs */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedDay("ALL")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    selectedDay === "ALL"
                      ? "bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-bold"
                      : "border border-slate-700/80 bg-[#070d1e] text-slate-300 hover:text-white"
                  }`}
                >
                  Full Week
                </button>
                {DAYS.map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => setSelectedDay(d.key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      selectedDay === d.key
                        ? "bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-bold"
                        : "border border-slate-700/80 bg-[#070d1e] text-slate-300 hover:text-white"
                    }`}
                  >
                    {d.key}
                  </button>
                ))}
              </div>

              {/* Type Filter & Search */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#060b18] p-1">
                  {(["ALL", "Lecture", "Lab", "Tutorial"] as const).map(
                    (type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setTypeFilter(type)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                          typeFilter === type
                            ? "bg-indigo-500/30 text-cyan-200 border border-cyan-400/40"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {type}
                      </button>
                    )
                  )}
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter unit, lab, lecturer..."
                    className="w-full sm:w-52 rounded-xl border border-slate-800 bg-[#060b18] pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400/60 focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Day Columns Grid */}
            <section
              className={`grid grid-cols-1 gap-4 ${
                daysToRender.length === 1
                  ? "md:grid-cols-1 max-w-2xl"
                  : "md:grid-cols-2 xl:grid-cols-5"
              }`}
            >
              {daysToRender.map((dayObj) => {
                const daySessions = displayedSessions
                  .filter((s) => s.day === dayObj.key)
                  .sort((a, b) => a.startHour - b.startHour);

                return (
                  <div
                    key={dayObj.key}
                    className="rounded-2xl border border-cyan-400/25 bg-[#091229]/90 p-3.5 flex flex-col gap-3 shadow-[0_10px_30px_rgba(2,6,23,0.65)]"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800/90 pb-2.5">
                      <div>
                        <div className="text-xs font-bold text-white">
                          {dayObj.fullName}
                        </div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300/80">
                          {daySessions.length}{" "}
                          {daySessions.length === 1 ? "Session" : "Sessions"}
                        </div>
                      </div>
                      <Layers className="h-4 w-4 text-indigo-300/80" />
                    </div>

                    {daySessions.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-800 bg-[#060b18]/60 p-5 text-center text-xs text-slate-500">
                        No matching sessions on {dayObj.key}.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {daySessions.map((session) => {
                          const endHour =
                            session.startHour + session.durationHours;
                          return (
                            <button
                              key={session.id}
                              type="button"
                              onClick={() => setActiveSession(session)}
                              className={`w-full text-left rounded-xl border p-3.5 transition hover:-translate-y-0.5 ${getAccentClasses(
                                session.accent
                              )}`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-extrabold tracking-wide text-white">
                                  {session.code}
                                </span>
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${getBadgeClasses(
                                    session.type
                                  )}`}
                                >
                                  {session.type}
                                </span>
                              </div>

                              <div className="mt-1.5 text-xs font-semibold text-white/95 line-clamp-2">
                                {session.title}
                              </div>

                              <div className="mt-3 space-y-1 text-[11px] text-slate-200/85">
                                <div className="flex items-center gap-1.5">
                                  <Clock className="h-3 w-3 shrink-0 text-cyan-300" />
                                  <span>
                                    {formatHour(session.startHour)} –{" "}
                                    {formatHour(endHour)} ({session.durationHours}
                                    h)
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <MapPin className="h-3 w-3 shrink-0 text-fuchsia-300" />
                                  <span className="truncate">
                                    {session.venue}
                                  </span>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          </div>
        </main>
      </div>

      {/* Session Details Modal */}
      {activeSession && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030612]/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-cyan-400/40 bg-gradient-to-b from-[#0d1834] to-[#060b18] p-6 text-slate-100 shadow-[0_0_50px_rgba(34,211,238,0.2)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-block rounded-md border px-2.5 py-0.5 text-[10px] font-bold uppercase ${getBadgeClasses(
                    activeSession.type
                  )}`}
                >
                  {activeSession.code} • {activeSession.type}
                </span>
                <h2 className="mt-2 text-lg font-bold text-white">
                  {activeSession.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveSession(null)}
                aria-label="Close session details"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 rounded-2xl border border-slate-800 bg-[#060c1d] p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Day &amp; Time</span>
                <span className="font-semibold text-cyan-200">
                  {activeSession.day}, {formatHour(activeSession.startHour)} –{" "}
                  {formatHour(
                    activeSession.startHour + activeSession.durationHours
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Venue</span>
                <span className="font-semibold text-white">
                  {activeSession.venue}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Instructor</span>
                <span className="font-semibold text-white">
                  {activeSession.instructor}
                </span>
              </div>
            </div>

            <p className="mt-3.5 text-xs text-slate-300 leading-relaxed">
              {activeSession.notes}
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <Link
                href="/venues"
                className="rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                Check Venue Status
              </Link>
              <button
                type="button"
                onClick={() => setActiveSession(null)}
                className="rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 py-2 text-xs font-bold text-slate-950"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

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
                    placeholder="e.g., Timetable Clash / Wrong Venue Room"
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
                    placeholder="Describe the timetable issue or inconvenience experienced..."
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