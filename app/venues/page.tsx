"use client";

import React, { useState } from "react";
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
  MapPin,
  Clock,
  Mail,
} from "lucide-react";

interface ScheduleEntry {
  day: string;
  course: string;
  lecturer: string;
  time: string;
}

interface VenueItem {
  id: string;
  name: string;
  location: string;
  capacity: string;
  status: "Currently Occupied" | "Available";
  activeSession: {
    codeAndTitle: string;
    instructor: string;
    time: string;
  } | null;
  weeklySchedule: ScheduleEntry[];
}

const VENUES_DATA: VenueItem[] = [
  {
    id: "F3_Lab",
    name: "F3_Lab",
    location: "Computer Complex - Floor 1",
    capacity: "45 Workstations",
    status: "Currently Occupied",
    activeSession: {
      codeAndTitle: "SIT 107: Introduction to Computer Systems & Hardware",
      instructor: "Dr. Muli iembe",
      time: "07:00 AM - 10:00 AM",
    },
    weeklySchedule: [
      {
        day: "Monday",
        course: "SIT 107 — Introduction to Computer Systems & Hardware",
        lecturer: "Lecturer: Dr. Muli iembe",
        time: "07:00 AM - 10:00 AM",
      },
      {
        day: "Wednesday",
        course: "CSF 311 — Digital Forensics Lab",
        lecturer: "Lecturer: Dr. Mwangangi",
        time: "01:00 PM - 04:00 PM",
      },
      {
        day: "Friday",
        course: "NET 315 — Ethical Hacking Practice",
        lecturer: "Lecturer: Dr. Kistern",
        time: "10:00 AM - 1:00 PM",
      },
    ],
  },
  {
    id: "F4_Lab",
    name: "F4_Lab",
    location: "Computer Complex - Floor 2",
    capacity: "40 Workstations",
    status: "Currently Occupied",
    activeSession: {
      codeAndTitle: "SCS 100: Programming Fundamentals & C Lab",
      instructor: "Mr. Kamau",
      time: "10:00 AM - 12:00 PM",
    },
    weeklySchedule: [
      {
        day: "Tuesday",
        course: "SCS 100 — Programming Fundamentals & C Lab",
        lecturer: "Lecturer: Mr. Kamau",
        time: "10:00 AM - 12:00 PM",
      },
      {
        day: "Thursday",
        course: "CSF 204 — Memory & Disk Acquisition",
        lecturer: "Lecturer: Dr. Kiprono",
        time: "01:00 PM - 04:00 PM",
      },
    ],
  },
  {
    id: "Assembly Hall",
    name: "Assembly Hall",
    location: "Main Administration Block",
    capacity: "350 Seats",
    status: "Available",
    activeSession: null,
    weeklySchedule: [
      {
        day: "Monday",
        course: "UCU 104 — Communication & Academic Integrity",
        lecturer: "Lecturer: Prof. Wanjiku",
        time: "10:00 AM - 01:00 PM",
      },
      {
        day: "Friday",
        course: "CUST Cyber & Forensics Briefing",
        lecturer: "Coordinator: Dr. Mwangi",
        time: "01:00 PM - 04:00 PM",
      },
    ],
  },
  {
    id: "LH1",
    name: "LH1",
    location: "Lecture Hall Complex",
    capacity: "120 Seats",
    status: "Available",
    activeSession: null,
    weeklySchedule: [
      {
        day: "Tuesday",
        course: "BCB 100 — Principles of Management",
        lecturer: "Lecturer: Ms. Njeri",
        time: "08:00 AM - 10:00 AM",
      },
      {
        day: "Thursday",
        course: "SIT 107 — Computer Architecture Seminar",
        lecturer: "Lecturer: Dr. Mwangangi",
        time: "07:00 AM - 10:00 AM",
      },
    ],
  },
];

export default function VenuesPage() {
  const [selectedVenueId, setSelectedVenueId] = useState<string>("F3_Lab");
  const [supportOpen, setSupportOpen] = useState<boolean>(false);

  const selectedVenue =
    VENUES_DATA.find((v) => v.id === selectedVenueId) || VENUES_DATA[0];

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard, active: false },
    { label: "Timetable", href: "/timetable", icon: Calendar, active: false },
    { label: "Venue Status", href: "/venues", icon: Building2, active: true },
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
    <div className="portal-bg relative min-h-screen w-full flex flex-col justify-between bg-[#050917] text-slate-100 overflow-x-hidden">
      {/* Styles Matching Dashboard Background & Accents */}
      <style jsx global>{`
        .portal-bg {
          background-image:
            radial-gradient(
              circle at 55% 25%,
              rgba(34, 211, 238, 0.16) 0%,
              rgba(99, 102, 241, 0.08) 42%,
              rgba(5, 9, 23, 0.94) 100%
            ),
            linear-gradient(
              to right,
              rgba(56, 189, 248, 0.14) 1px,
              transparent 1px
            ),
            linear-gradient(
              to bottom,
              rgba(129, 140, 248, 0.14) 1px,
              transparent 1px
            );
          background-size:
            100% 100%,
            44px 44px,
            44px 44px;
        }
      `}</style>

      {/* Ambient Background Glow Pools */}
      <div className="pointer-events-none fixed -top-24 left-1/4 h-[420px] w-[420px] rounded-full bg-cyan-400/25 blur-[140px]" />
      <div className="pointer-events-none fixed top-1/3 right-1/6 h-[380px] w-[380px] rounded-full bg-indigo-500/25 blur-[140px]" />
      <div className="pointer-events-none fixed -bottom-24 right-1/4 h-[420px] w-[420px] rounded-full bg-fuchsia-500/20 blur-[145px]" />

      {/* Main Layout */}
      <div className="relative z-10 flex flex-1">
        {/* Left Sidebar */}
        <aside className="w-60 shrink-0 border-r border-cyan-500/20 bg-[#080f22]/95 flex flex-col justify-between backdrop-blur-xl">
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
            {/* Top Banner Card */}
            <section className="rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-[#0e1934]/95 via-[#0b1328]/95 to-[#121938]/95 p-6 backdrop-blur-xl shadow-[0_10px_40px_rgba(2,6,23,0.65)]">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/45 bg-cyan-500/15 px-3 py-1 text-[10px] font-semibold tracking-[0.08em] text-cyan-200 uppercase">
                <Building2 className="h-3 w-3 text-cyan-300" />
                <span>CUST CAMPUS INFRASTRUCTURE</span>
              </div>

              <h1 className="mt-3 text-2xl sm:text-[26px] font-bold tracking-tight text-white">
                Venue Occupancy &amp; Lab Status
              </h1>
              <p className="mt-1 text-xs sm:text-[13px] text-slate-300">
                Check live room availability, lab schedules, and open time blocks
                automatically.
              </p>
            </section>

            {/* 4 Venue Selector Tabs */}
            <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {VENUES_DATA.map((venue) => {
                const isSelected = venue.id === selectedVenue.id;
                const isOccupied = venue.status === "Currently Occupied";

                return (
                  <button
                    key={venue.id}
                    type="button"
                    onClick={() => setSelectedVenueId(venue.id)}
                    className={`flex items-start justify-between rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? "border-cyan-400/70 bg-gradient-to-br from-[#132247]/95 to-[#0c1630]/95 shadow-[0_0_24px_rgba(34,211,238,0.16)]"
                        : "border-slate-700/70 bg-gradient-to-br from-[#0e1934]/90 to-[#091022]/90 hover:border-cyan-400/40"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-white">
                        {venue.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {venue.location}
                      </div>
                    </div>

                    <span
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        isOccupied
                          ? "bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.85)]"
                          : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]"
                      }`}
                    />
                  </button>
                );
              })}
            </section>

            {/* Selected Venue Detail & Schedule Card */}
            <section className="rounded-2xl border border-slate-700/70 bg-gradient-to-br from-[#0e1934]/95 via-[#0a1226]/95 to-[#0d1730]/95 p-6 backdrop-blur-xl shadow-[0_12px_40px_rgba(2,6,23,0.65)]">
              {/* Venue Title + Status Badge */}
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-white">
                  {selectedVenue.name}
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    selectedVenue.status === "Currently Occupied"
                      ? "border-rose-500/40 bg-rose-950/60 text-rose-300"
                      : "border-emerald-500/40 bg-emerald-950/60 text-emerald-300"
                  }`}
                >
                  <Clock className="h-3 w-3" />
                  <span>{selectedVenue.status}</span>
                </span>
              </div>

              {/* Venue Location & Capacity */}
              <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-cyan-300" />
                <span>
                  {selectedVenue.location} • Capacity: {selectedVenue.capacity}
                </span>
              </div>

              {/* Active Session Banner */}
              {selectedVenue.activeSession ? (
                <div className="mt-5 rounded-xl border border-rose-500/30 bg-gradient-to-r from-rose-950/55 via-[#1a132b]/80 to-[#0e172d]/90 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-[10px] font-bold tracking-[0.1em] text-rose-300 uppercase">
                      ACTIVE SESSION IN PROGRESS
                    </div>
                    <div className="mt-1 text-sm font-bold text-white">
                      {selectedVenue.activeSession.codeAndTitle}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-300">
                      Instructor: {selectedVenue.activeSession.instructor}
                    </div>
                  </div>

                  <div className="inline-flex shrink-0 items-center gap-1.5 self-start sm:self-center rounded-lg border border-cyan-400/35 bg-cyan-950/50 px-3 py-1.5 text-xs font-semibold text-cyan-200">
                    <Clock className="h-3.5 w-3.5 text-cyan-300" />
                    <span>{selectedVenue.activeSession.time}</span>
                  </div>
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-950/35 p-4 text-xs text-emerald-200">
                  No active class right now. This venue is open for scheduled
                  use.
                </div>
              )}

              {/* Full Weekly Schedule & Occupancy Log */}
              <div className="mt-6">
                <h3 className="text-xs font-bold tracking-wide text-slate-200">
                  Full Weekly Schedule &amp; Occupancy Log
                </h3>

                <div className="mt-3 space-y-2.5">
                  {selectedVenue.weeklySchedule.map((entry) => (
                    <div
                      key={`${selectedVenue.id}-${entry.day}-${entry.time}`}
                      className="flex flex-col gap-2.5 rounded-xl border border-slate-800/90 bg-[#070d1d]/90 px-4 py-3 sm:flex-row sm:items-center sm:justify-between transition hover:border-cyan-400/35"
                    >
                      <div className="flex items-start sm:items-center gap-3.5">
                        <span className="inline-flex min-w-[74px] justify-center rounded-md border border-cyan-500/30 bg-cyan-950/60 px-2.5 py-1 text-xs font-semibold text-cyan-200">
                          {entry.day}
                        </span>
                        <div>
                          <div className="text-xs sm:text-[13px] font-semibold text-white">
                            {entry.course}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {entry.lecturer}
                          </div>
                        </div>
                      </div>

                      <div className="inline-flex shrink-0 items-center gap-1.5 self-start sm:self-center text-xs font-medium text-cyan-300">
                        <Clock className="h-3.5 w-3.5 text-cyan-400" />
                        <span>{entry.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>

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