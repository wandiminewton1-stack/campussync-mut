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
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Search,
  CheckCircle2,
  Sparkles,
  Mail,
} from "lucide-react";

type UnitTrack = "Forensics & Systems" | "Computing & Foundation";

interface EnrolledUnit {
  id: string;
  code: string;
  title: string;
  lecturer: string;
  hoursPerWeek: number;
  loadLabel: string;
  track: UnitTrack;
  venue: string;
  summary: string;
  topics: string[];
}

const INITIAL_UNITS: EnrolledUnit[] = [
  {
    id: "unit-sit-101",
    code: "SIT 101",
    title: "Foundations of Cyber Security & Forensics",
    lecturer: "Eng. Kamau",
    hoursPerWeek: 3,
    loadLabel: "3 Hrs/Week",
    track: "Forensics & Systems",
    venue: "F3_Lab",
    summary:
      "Core principles of threat modeling, CIA triad, chain of custody, digital evidence preservation, and incident response workflows.",
    topics: [
      "Chain of Custody & Evidence Integrity",
      "Threat Actors & Attack Surfaces",
      "Disk & Volatile Memory Forensics Intro",
    ],
  },
  {
    id: "unit-sit-107",
    code: "SIT 107",
    title: "Introduction to Computer Systems & Hardware",
    lecturer: "Dr. Mwangi",
    hoursPerWeek: 3,
    loadLabel: "3 Hrs/Week",
    track: "Forensics & Systems",
    venue: "F3_Lab",
    summary:
      "Hardware architecture, CPU instruction execution, storage subsystems, BIOS/UEFI boot flow, and practical diagnostics.",
    topics: [
      "CPU Registers & Instruction Cycle",
      "Storage Controllers, SSDs & RAM",
      "Hardware Diagnostics & Boot Flow",
    ],
  },
  {
    id: "unit-bcb-100",
    code: "BCB 100",
    title: "Principles and Practice of Management",
    lecturer: "Prof. Otieno",
    hoursPerWeek: 2,
    loadLabel: "2 Hrs/Week",
    track: "Computing & Foundation",
    venue: "LH1",
    summary:
      "Organizational structure, planning, decision-making, team leadership, and operational governance in modern institutions.",
    topics: [
      "Planning, Organizing & Controlling",
      "Leadership & Organizational Culture",
      "Risk & Resource Coordination",
    ],
  },
  {
    id: "unit-sma-103",
    code: "SMA 103",
    title: "Discrete Mathematics for Computing",
    lecturer: "Dr. Njuguna",
    hoursPerWeek: 2.5,
    loadLabel: "2.5 Hrs/Week",
    track: "Computing & Foundation",
    venue: "LH1",
    summary:
      "Propositional and predicate logic, proof techniques, sets, relations, functions, and combinatorics for computing.",
    topics: [
      "Logic Gates & Truth Equivalences",
      "Sets, Relations & Functions",
      "Proofs & Combinatorial Counting",
    ],
  },
  {
    id: "unit-scs-100",
    code: "SCS 100",
    title: "Programming Fundamentals",
    lecturer: "Mr. Kamau",
    hoursPerWeek: 3,
    loadLabel: "3 Hrs/Week",
    track: "Forensics & Systems",
    venue: "F4_Lab",
    summary:
      "Structured programming in C: variables, data types, control flow, loops, functions, arrays, and debugging.",
    topics: [
      "Data Types, Operators & Control Flow",
      "Functions, Arrays & Modular Design",
      "Debugging & Console Problem Solving",
    ],
  },
  {
    id: "unit-ucu-104",
    code: "UCU 104",
    title: "Communication & Academic Integrity",
    lecturer: "Prof. Wanjiku",
    hoursPerWeek: 2,
    loadLabel: "2 Hrs/Week",
    track: "Computing & Foundation",
    venue: "Assembly Hall",
    summary:
      "Technical report writing, structured research, referencing standards, and academic ethics.",
    topics: [
      "Technical & Forensic Report Clarity",
      "Research Sources & Citation Ethics",
      "Structured Presentations",
    ],
  },
];

export default function UnitsPage() {
  const [expandedUnitId, setExpandedUnitId] = useState<string | null>(
    "unit-sit-101"
  );
  const [trackFilter, setTrackFilter] = useState<"All" | UnitTrack>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [masteredTopics, setMasteredTopics] = useState<Record<string, boolean>>({
    "unit-sit-101-0": true,
    "unit-sit-107-2": true,
  });
  const [supportOpen, setSupportOpen] = useState(false);

  const filteredUnits = useMemo(() => {
    return INITIAL_UNITS.filter((unit) => {
      const matchesTrack = trackFilter === "All" || unit.track === trackFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        unit.code.toLowerCase().includes(q) ||
        unit.title.toLowerCase().includes(q) ||
        unit.lecturer.toLowerCase().includes(q) ||
        unit.venue.toLowerCase().includes(q);
      return matchesTrack && matchesQuery;
    });
  }, [trackFilter, searchQuery]);

  const totalWeeklyHours = useMemo(() => {
    return INITIAL_UNITS.reduce((sum, u) => sum + u.hoursPerWeek, 0);
  }, []);

  const totalTopics = useMemo(() => {
    return INITIAL_UNITS.reduce((sum, u) => sum + u.topics.length, 0);
  }, []);

  const completedTopicsCount = useMemo(() => {
    return Object.values(masteredTopics).filter(Boolean).length;
  }, [masteredTopics]);

  const toggleTopicMastery = (key: string) => {
    setMasteredTopics((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard, active: false },
    { label: "Timetable", href: "/timetable", icon: Calendar, active: false },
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
      active: true,
    },
    { label: "Profile", href: "/profile", icon: User, active: false },
  ];

  const getCodeBadgeStyle = (code: string) => {
    if (code.includes("101")) {
      return "border-indigo-300 bg-indigo-50 text-indigo-700";
    }
    if (code.includes("107")) {
      return "border-sky-300 bg-sky-50 text-sky-700";
    }
    if (code.includes("BCB")) {
      return "border-violet-300 bg-violet-50 text-violet-700";
    }
    if (code.includes("SMA")) {
      return "border-cyan-300 bg-cyan-50 text-cyan-800";
    }
    if (code.includes("SCS")) {
      return "border-emerald-300 bg-emerald-50 text-emerald-700";
    }
    return "border-rose-300 bg-rose-50 text-rose-700";
  };

  return (
    <div className="portal-bg relative min-h-screen w-full flex flex-col justify-between text-slate-900 overflow-x-hidden">
      {/* Soft Institutional Ambient Glows */}
      <div className="pointer-events-none fixed -top-24 left-1/4 h-[420px] w-[420px] rounded-full bg-sky-300/35 blur-[130px]" />
      <div className="pointer-events-none fixed top-1/3 right-1/6 h-[380px] w-[380px] rounded-full bg-indigo-300/30 blur-[130px]" />
      <div className="pointer-events-none fixed -bottom-24 right-1/4 h-[400px] w-[400px] rounded-full bg-cyan-200/40 blur-[135px]" />

      {/* Main Layout */}
      <div className="relative z-10 flex flex-1">
        {/* Left Sidebar */}
        <aside className="w-60 shrink-0 border-r border-cyan-500/20 bg-[#080f22] text-slate-100 flex flex-col justify-between shadow-xl">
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
                        ? "border border-cyan-400/50 bg-gradient-to-r from-cyan-500/25 to-indigo-500/15 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.14)]"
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
                onClick={() => setSupportOpen((prev) => !prev)}
                className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium text-rose-400 transition hover:bg-rose-500/15 hover:text-rose-300"
              >
                <Headphones className="h-4 w-4 text-rose-400" />
                <span>Contact Support</span>
              </button>
            </nav>

            {supportOpen && (
              <div className="mx-3 mt-3 rounded-xl border border-cyan-500/30 bg-[#0d1832] p-3 text-xs text-slate-200">
                <p className="font-semibold text-white">
                  Forensics &amp; Portal Desk
                </p>
                <p className="mt-1 text-[11px] text-slate-300">
                  Direct dispatch to{" "}
                  <a
                    href="mailto:wandiminewton1@gmail.com"
                    className="text-cyan-300 hover:underline"
                  >
                    wandiminewton1@gmail.com
                  </a>
                </p>
              </div>
            )}
          </div>

          <div className="p-3">
            <div className="rounded-xl border border-cyan-500/25 bg-[#0c162e] p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.08em] text-cyan-300 uppercase">
                <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
                <span>SECURE NODE</span>
              </div>
              <div className="mt-2.5 flex items-center gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-400/40 bg-gradient-to-br from-cyan-500/25 to-indigo-500/25 text-xs font-bold text-white">
                  N
                </div>
                <div className="min-w-0 text-[11px] leading-tight text-slate-300 truncate">
                  Forensics • AES-256
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 px-6 py-7 lg:px-9">
          <div className="mx-auto max-w-5xl space-y-5">
            {/* Top Header + View Schedule Button */}
            <section className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-md flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/90 px-3 py-0.5 text-[10px] font-bold tracking-[0.1em] text-indigo-700 uppercase">
                  <GraduationCap className="h-3 w-3" />
                  <span>CUST ACADEMIC REGISTRY</span>
                </div>
                <h1 className="mt-2 text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900">
                  Enrolled Units
                </h1>
                <p className="mt-1 text-xs sm:text-[13px] text-slate-600">
                  Bachelor of Science in Computer Security and Forensics - Year 1
                </p>
              </div>

              <Link
                href="/timetable"
                className="inline-flex shrink-0 items-center gap-2 self-start sm:self-auto rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(79,70,229,0.25)] transition hover:brightness-105"
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>View Schedule</span>
              </Link>
            </section>

            {/* Institutional Summary Strip */}
            <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div className="flex items-center justify-between rounded-2xl border border-white/80 bg-white/90 p-4 shadow-[0_6px_24px_rgba(15,23,42,0.05)]">
                <div>
                  <div className="text-[10px] font-bold tracking-[0.1em] text-sky-700 uppercase">
                    WEEKLY CONTACT LOAD
                  </div>
                  <div className="mt-1 text-lg font-bold text-slate-900">
                    {totalWeeklyHours} Hrs / Week
                  </div>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-700">
                  <Clock className="h-4 w-4" />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-white/80 bg-white/90 p-4 shadow-[0_6px_24px_rgba(15,23,42,0.05)]">
                <div>
                  <div className="text-[10px] font-bold tracking-[0.1em] text-indigo-700 uppercase">
                    ACTIVE SEMESTER UNITS
                  </div>
                  <div className="mt-1 text-lg font-bold text-slate-900">
                    {INITIAL_UNITS.length} Enrolled Units
                  </div>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700">
                  <BookOpen className="h-4 w-4" />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-white/80 bg-white/90 p-4 shadow-[0_6px_24px_rgba(15,23,42,0.05)]">
                <div>
                  <div className="text-[10px] font-bold tracking-[0.1em] text-emerald-700 uppercase">
                    SYLLABUS TOPICS REVIEWED
                  </div>
                  <div className="mt-1 text-lg font-bold text-slate-900">
                    {completedTopicsCount} / {totalTopics} Topics
                  </div>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                  <Sparkles className="h-4 w-4" />
                </div>
              </div>
            </section>

            {/* Filter & Search Bar */}
            <section className="flex flex-col gap-3 rounded-2xl border border-white/80 bg-white/85 p-4 shadow-[0_6px_24px_rgba(15,23,42,0.05)] sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    "All",
                    "Forensics & Systems",
                    "Computing & Foundation",
                  ] as const
                ).map((track) => (
                  <button
                    key={track}
                    type="button"
                    onClick={() => setTrackFilter(track)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      trackFilter === track
                        ? "border-indigo-500 bg-indigo-600 text-white shadow-sm"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-white hover:text-slate-900"
                    }`}
                  >
                    {track}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search unit code, lecturer, lab..."
                  className="w-full sm:w-60 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </section>

            {/* Stacked Unit Cards */}
            <section className="space-y-3.5">
              {filteredUnits.map((unit) => {
                const isExpanded = expandedUnitId === unit.id;
                const unitCompletedCount = unit.topics.filter(
                  (_, idx) => masteredTopics[`${unit.id}-${idx}`]
                ).length;

                return (
                  <div
                    key={unit.id}
                    className="rounded-2xl border border-white/85 bg-white/92 p-5 sm:p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)] transition hover:border-indigo-300"
                  >
                    <div
                      onClick={() =>
                        setExpandedUnitId(isExpanded ? null : unit.id)
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setExpandedUnitId(isExpanded ? null : unit.id);
                        }
                      }}
                      className="flex cursor-pointer flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-block rounded-md border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${getCodeBadgeStyle(
                              unit.code
                            )}`}
                          >
                            {unit.code}
                          </span>
                          <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-700">
                            {unit.venue}
                          </span>
                          <span className="text-[11px] font-semibold text-indigo-700">
                            {unitCompletedCount}/{unit.topics.length} topics
                            reviewed
                          </span>
                        </div>

                        <h2 className="text-base sm:text-[17px] font-bold text-slate-900">
                          {unit.title}
                        </h2>

                        <p className="text-xs text-slate-600">
                          Lecturer: {unit.lecturer} | Load: {unit.loadLabel}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 self-start text-xs font-semibold text-indigo-700">
                        <span>{isExpanded ? "Hide Syllabus" : "Syllabus"}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </div>
                    </div>

                    {/* Expandable Syllabus & Interactive Topic Checklist */}
                    {isExpanded && (
                      <div className="mt-4 border-t border-slate-200/80 pt-4 space-y-3.5">
                        <p className="text-xs leading-relaxed text-slate-700">
                          {unit.summary}
                        </p>

                        <div>
                          <div className="text-[10.5px] font-bold tracking-[0.08em] text-indigo-700 uppercase">
                            CORE FOCUS TOPICS (CLICK TO MARK REVIEWED)
                          </div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {unit.topics.map((topic, idx) => {
                              const key = `${unit.id}-${idx}`;
                              const checked = Boolean(masteredTopics[key]);
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => toggleTopicMastery(key)}
                                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                    checked
                                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-white"
                                  }`}
                                >
                                  <CheckCircle2
                                    className={`h-3.5 w-3.5 ${
                                      checked
                                        ? "text-emerald-600"
                                        : "text-slate-400"
                                    }`}
                                  />
                                  <span>{topic}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          </div>
        </main>
      </div>

      {/* Bottom Developer & Contact Footer */}
      <footer className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-200/90 bg-white/85 px-6 py-3 text-xs text-slate-600 backdrop-blur-md">
        <span>SyncCUST Portal © 2026</span>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span>
            developed with{" "}
            <span role="img" aria-label="heart">
              ❤️
            </span>{" "}
            by{" "}
            <span className="font-semibold text-slate-900">
              Newton Wandimi
            </span>
          </span>
          <span className="text-slate-400">•</span>
          <a
            href="mailto:wandiminewton1@gmail.com"
            className="inline-flex items-center gap-1 font-semibold text-indigo-700 transition hover:text-indigo-600 hover:underline"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>wandiminewton1@gmail.com</span>
          </a>
        </div>
      </footer>
    </div>
  );
}