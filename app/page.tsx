 "use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Radar,
  ClipboardCheck,
  BookOpen,
  Building2,
  ShieldCheck,
  ArrowUpRight,
  Terminal,
  Clock,
  CheckCircle2,
  Sparkles,
  Lock,
} from "lucide-react";
import PortalAuthGuard from "@/components/PortalAuthGuard";
import PortalSidebar from "@/components/PortalSidebar";

interface LabMilestone {
  id: string;
  title: string;
  category: string;
  done: boolean;
}

export default function HomePage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [milestones, setMilestones] = useState<LabMilestone[]>([
    {
      id: "c-pointers",
      title: "C Console Logic: Grading, Payroll & Calculator Drills",
      category: "Programming Fundamentals",
      done: true,
    },
    {
      id: "arch-memory",
      title: "CPU Registers, Cache Hierarchy & Instruction Cycle Notes",
      category: "Computer Architecture",
      done: true,
    },
    {
      id: "net-captive",
      title: "Captive Portal Flows, Topologies & Protocol Packet Walk",
      category: "Computer Systems & Sec",
      done: false,
    },
    {
      id: "forensics-log",
      title: "Hash Verification & Timeline Artifact Write-up Draft",
      category: "Digital Forensics Lab",
      done: false,
    },
  ]);

  const toggleMilestone = (id: string) => {
    setMilestones((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
  };

  const completedCount = milestones.filter((m) => m.done).length;
  const readinessPercent = Math.round(
    (completedCount / milestones.length) * 100
  );

  const stats = [
    {
      label: "TIMETABLE CLASHES",
      value: "0 Detected",
      sub: "All weekly sessions clear",
      icon: Radar,
      accent: "text-emerald-300 border-emerald-400/30 bg-emerald-500/10",
    },
    {
      label: "UPCOMING EXAMS & TASKS",
      value: "3 Queued",
      sub: "CATs, labs & coursework",
      icon: ClipboardCheck,
      accent: "text-cyan-300 border-cyan-400/30 bg-cyan-500/10",
    },
    {
      label: "ENROLLED UNITS",
      value: "6 Units",
      sub: "BSc. Computer Security & Forensics",
      icon: BookOpen,
      accent: "text-indigo-300 border-indigo-400/30 bg-indigo-500/10",
    },
    {
      label: "NODE SECURITY",
      value: "AES-256",
      sub: "Local session active",
      icon: ShieldCheck,
      accent: "text-fuchsia-300 border-fuchsia-400/30 bg-fuchsia-500/10",
    },
  ];

  const quickModules = [
    {
      title: "Timetable & Schedule",
      desc: "View weekly lecture slots, lab hours, and room assignments.",
      href: "/timetable",
      icon: Calendar,
    },
    {
      title: "Clash Detector",
      desc: "Scan your schedule for overlapping units or double-booked venues.",
      href: "/clash-detector",
      icon: Radar,
    },
    {
      title: "Venue Status",
      desc: "Check availability and status across campus lecture halls and labs.",
      href: "/venues",
      icon: Building2,
    },
    {
      title: "Tasks & Exams",
      desc: "Track assignments, practical submissions, and upcoming exam dates.",
      href: "/tasks",
      icon: ClipboardCheck,
    },
  ];

  const upcomingSchedule = [
    {
      code: "SIT 107",
      title: "Systems & Security Lab Review",
      window: "Tomorrow • 08:00 AM",
      tag: "Lab Prep",
      badgeClass: "border-cyan-400/30 bg-cyan-500/10 text-cyan-300",
    },
    {
      code: "BCB 100",
      title: "Principles of Management Case Summary",
      window: "Fri • 02:00 PM",
      tag: "Coursework",
      badgeClass: "border-indigo-400/30 bg-indigo-500/10 text-indigo-300",
    },
    {
      code: "UCU 104",
      title: "Core University Assessment Revision",
      window: "Mon • 10:00 AM",
      tag: "CAT / Exam",
      badgeClass: "border-amber-400/30 bg-amber-500/10 text-amber-300",
    },
  ];

  return (
    <PortalAuthGuard>
      <div className="min-h-screen w-full flex bg-[#060b19] text-slate-100">
        <PortalSidebar isOpen={sidebarOpen} onToggle={setSidebarOpen} />

        <main className="flex-1 p-6 sm:p-8">
          <div className="mx-auto max-w-6xl space-y-6">
            {/* Welcome Header */}
            <div className="rounded-2xl border border-cyan-500/25 bg-[#0a1228]/90 p-6 shadow-[0_0_30px_rgba(34,211,238,0.08)]">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.14em] text-cyan-300 uppercase">
                    CUST ACADEMIC WORKSPACE
                  </p>
                  <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    CampusSync Dashboard
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-400">
                    Welcome back, Newton Wandimi. Active session verified for
                    CampusSync CUST Portal.
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-emerald-400/30 bg-emerald-950/40 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] text-emerald-300 uppercase">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>SESSION VERIFIED</span>
                </div>
              </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {stats.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-slate-800/90 bg-[#091024]/90 p-5 transition hover:border-cyan-400/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-bold tracking-[0.12em] text-slate-400 uppercase">
                        {item.label}
                      </span>
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border ${item.accent}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>
                    <div className="mt-3 text-2xl font-bold text-white">
                      {item.value}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{item.sub}</p>
                  </div>
                );
              })}
            </div>

            {/* Quick Workspace Modules */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold tracking-[0.12em] text-slate-400 uppercase">
                QUICK WORKSPACE MODULES
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quickModules.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <Link
                      key={mod.href}
                      href={mod.href}
                      className="group rounded-2xl border border-slate-800/90 bg-[#091024]/90 p-5 transition hover:border-cyan-400/50 hover:bg-[#0c1632]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-base font-semibold text-white group-hover:text-cyan-200 transition">
                              {mod.title}
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {mod.desc}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-cyan-300" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Two-Column Academic & Forensics Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Upcoming Sessions & Exam Prep */}
              <div className="rounded-2xl border border-slate-800/90 bg-[#091024]/90 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-cyan-300" />
                    <h2 className="text-xs font-bold tracking-[0.12em] text-slate-300 uppercase">
                      UPCOMING SESSIONS & DEADLINES
                    </h2>
                  </div>
                  <Link
                    href="/tasks"
                    className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                  >
                    View all →
                  </Link>
                </div>

                <div className="mt-4 space-y-3">
                  {upcomingSchedule.map((slot) => (
                    <div
                      key={slot.code}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#060c1c] px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-cyan-300">
                            {slot.code}
                          </span>
                          <span className="text-sm font-medium text-white truncate">
                            {slot.title}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {slot.window}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${slot.badgeClass}`}
                      >
                        {slot.tag}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security & Forensics Lab Readiness Checklist */}
              <div className="rounded-2xl border border-slate-800/90 bg-[#091024]/90 p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-fuchsia-300" />
                    <h2 className="text-xs font-bold tracking-[0.12em] text-slate-300 uppercase">
                      SECURITY & LAB READINESS
                    </h2>
                  </div>
                  <span className="font-mono text-xs font-semibold text-cyan-300">
                    {completedCount}/{milestones.length} ({readinessPercent}%)
                  </span>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-500 transition-all duration-300"
                    style={{ width: `${readinessPercent}%` }}
                  />
                </div>

                <div className="mt-4 space-y-2.5">
                  {milestones.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleMilestone(item.id)}
                      className="flex w-full items-start gap-3 rounded-xl border border-slate-800/80 bg-[#060c1c] px-3.5 py-2.5 text-left transition hover:border-cyan-400/35"
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 transition ${
                          item.done ? "text-emerald-400" : "text-slate-600"
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-xs sm:text-[13px] font-medium ${
                            item.done
                              ? "text-slate-400 line-through"
                              : "text-slate-100"
                          }`}
                        >
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.category}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Study & Forensics Prompt Tip Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-indigo-500/25 bg-gradient-to-r from-[#0b1530] via-[#0a1228] to-[#110e29] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-400/35 bg-indigo-500/15 text-indigo-200">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">
                    Active Recall & Forensics Case Practice
                  </p>
                  <p className="text-xs text-slate-400">
                    Test yourself by explaining a concept or trace from memory
                    before opening your notes—ideal for exams and lab reports.
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-[11px] font-medium text-slate-300">
                <Lock className="h-3.5 w-3.5 text-cyan-300" />
                <span>Client Session Guard Active</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </PortalAuthGuard>
  );
}