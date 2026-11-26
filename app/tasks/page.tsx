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
  Plus,
  Clock,
  CheckCircle2,
  FileCode2,
  AlertTriangle,
  Search,
  X,
  Mail,
} from "lucide-react";

type TaskStatus = "Pending" | "In Progress" | "Completed";
type TaskCategory = "Assignment" | "Lab Report" | "CAT" | "Quiz";

interface AcademicTask {
  id: string;
  unitCode: string;
  category: TaskCategory;
  title: string;
  dueLabel: string;
  status: TaskStatus;
  highPriority?: boolean;
  notes?: string;
}

const INITIAL_TASKS: AcademicTask[] = [
  {
    id: "task-1",
    unitCode: "SIT 105",
    category: "Assignment",
    title: "C Programming Assignment 1: Arithmetic & Data Types",
    dueLabel: "Due: Tomorrow, 11:59 PM",
    status: "Pending",
    highPriority: true,
    notes: "Verify scanf/printf format specifiers, overflow edge cases, and compile cleanly with -Wall.",
  },
  {
    id: "task-2",
    unitCode: "SIT 107",
    category: "Lab Report",
    title: "Submit Hardware Diagnostics Lab Report",
    dueLabel: "Due: Nov 6, 2026",
    status: "Pending",
    notes: "Include SSD health telemetry, RAM memory test results, and system boot verification notes.",
  },
  {
    id: "task-3",
    unitCode: "BCB 100",
    category: "CAT",
    title: "Principles of Management CAT 1 Revision",
    dueLabel: "Due: Nov 10, 2026",
    status: "In Progress",
    highPriority: true,
    notes: "Review planning, organizing, leadership models, and structured case study responses.",
  },
  {
    id: "task-4",
    unitCode: "SMA 103",
    category: "Assignment",
    title: "Discrete Math Problem Set 2",
    dueLabel: "Due: Nov 14, 2026",
    status: "Pending",
    notes: "Complete truth tables, logical equivalences, set proofs, and relation exercises.",
  },
  {
    id: "task-5",
    unitCode: "UCU 100",
    category: "Quiz",
    title: "Academic Writing & Library Search Quiz",
    dueLabel: "Due: Nov 2, 2026",
    status: "Completed",
    notes: "Completed citation formatting, database querying, and academic integrity check.",
  },
];

const STATUS_CYCLE: Record<TaskStatus, TaskStatus> = {
  Pending: "In Progress",
  "In Progress": "Completed",
  Completed: "Pending",
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<AcademicTask[]>(INITIAL_TASKS);
  const [statusFilter, setStatusFilter] = useState<"All" | TaskStatus>("All");
  const [categoryFilter, setCategoryFilter] = useState<"All" | TaskCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [supportOpen, setSupportOpen] = useState(false);

  // Modal state for "+ Add New Task"
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUnitCode, setNewUnitCode] = useState("SIT 107");
  const [newCategory, setNewCategory] = useState<TaskCategory>("Assignment");
  const [newTitle, setNewTitle] = useState("");
  const [newDueLabel, setNewDueLabel] = useState("Due: Next Week, 5:00 PM");
  const [newHighPriority, setNewHighPriority] = useState(false);
  const [newNotes, setNewNotes] = useState("");

  const counts = useMemo(() => {
    const pending = tasks.filter((t) => t.status === "Pending").length;
    const inProgress = tasks.filter((t) => t.status === "In Progress").length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    return { pending, inProgress, completed };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesStatus =
        statusFilter === "All" || task.status === statusFilter;
      const matchesCategory =
        categoryFilter === "All" || task.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        task.unitCode.toLowerCase().includes(q) ||
        task.title.toLowerCase().includes(q) ||
        task.category.toLowerCase().includes(q) ||
        (task.notes && task.notes.toLowerCase().includes(q));
      return matchesStatus && matchesCategory && matchesQuery;
    });
  }, [tasks, statusFilter, categoryFilter, searchQuery]);

  const handleCycleStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, status: STATUS_CYCLE[task.status] } : task
      )
    );
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const created: AcademicTask = {
      id: `task-${Date.now()}`,
      unitCode: newUnitCode.trim().toUpperCase() || "CUST 101",
      category: newCategory,
      title: newTitle.trim(),
      dueLabel: newDueLabel.trim() || "Due: Upcoming",
      status: "Pending",
      highPriority: newHighPriority,
      notes: newNotes.trim() || undefined,
    };

    setTasks((prev) => [created, ...prev]);
    setNewTitle("");
    setNewNotes("");
    setNewHighPriority(false);
    setIsModalOpen(false);
  };

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard, active: false },
    { label: "Timetable", href: "/timetable", icon: Calendar, active: false },
    { label: "Venue Status", href: "/venues", icon: Building2, active: false },
    {
      label: "Tasks & Exams",
      href: "/tasks",
      icon: ClipboardCheck,
      active: true,
    },
    {
      label: "Units & Courses",
      href: "/units",
      icon: BookOpen,
      active: false,
    },
    { label: "Profile", href: "/profile", icon: User, active: false },
  ];

  const getStatusBadgeClasses = (status: TaskStatus) => {
    switch (status) {
      case "Pending":
        return "border-amber-400/40 bg-amber-950/55 text-amber-200 hover:border-amber-300/70";
      case "In Progress":
        return "border-sky-400/45 bg-sky-950/60 text-sky-200 hover:border-sky-300/70";
      case "Completed":
        return "border-emerald-400/45 bg-emerald-950/55 text-emerald-200 hover:border-emerald-300/70";
    }
  };

  const getUnitChipClasses = (unitCode: string) => {
    if (unitCode.includes("105")) {
      return "border-cyan-400/40 bg-cyan-500/15 text-cyan-200";
    }
    if (unitCode.includes("107")) {
      return "border-indigo-400/40 bg-indigo-500/15 text-indigo-200";
    }
    if (unitCode.includes("BCB")) {
      return "border-fuchsia-400/40 bg-fuchsia-500/15 text-fuchsia-200";
    }
    if (unitCode.includes("SMA")) {
      return "border-amber-400/40 bg-amber-500/15 text-amber-200";
    }
    return "border-emerald-400/40 bg-emerald-500/15 text-emerald-200";
  };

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

      {/* Main Shell */}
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

        {/* Main Workspace */}
        <main className="flex-1 px-6 py-7 lg:px-9">
          <div className="mx-auto max-w-5xl space-y-5">
            {/* Header Row */}
            <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-white">
                  Tasks &amp; Academic Deadlines
                </h1>
                <p className="mt-1 text-xs sm:text-[13px] text-slate-300">
                  Track coursework assignments, lab submissions, and upcoming
                  CATs.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-2 self-start sm:self-auto rounded-xl border border-cyan-300/50 bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_24px_rgba(34,211,238,0.28)] transition hover:brightness-110"
              >
                <Plus className="h-4 w-4" />
                <span>+ Add New Task</span>
              </button>
            </section>

            {/* 3 Metric Cards */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <button
                type="button"
                onClick={() =>
                  setStatusFilter((prev) =>
                    prev === "Pending" ? "All" : "Pending"
                  )
                }
                className={`flex items-center justify-between rounded-2xl border p-5 text-left transition ${
                  statusFilter === "Pending"
                    ? "border-amber-400/75 bg-gradient-to-br from-[#192038]/95 to-[#10162b]/95 shadow-[0_0_24px_rgba(251,191,36,0.16)]"
                    : "border-slate-700/70 bg-gradient-to-br from-[#0e1934]/95 to-[#091022]/95 hover:border-amber-400/50"
                }`}
              >
                <div>
                  <div className="text-[10px] font-bold tracking-[0.1em] text-amber-300 uppercase">
                    PENDING
                  </div>
                  <div className="mt-1.5 text-xl font-bold text-white">
                    {counts.pending} Deadlines
                  </div>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-500/15 text-amber-300">
                  <Clock className="h-5 w-5" />
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setStatusFilter((prev) =>
                    prev === "In Progress" ? "All" : "In Progress"
                  )
                }
                className={`flex items-center justify-between rounded-2xl border p-5 text-left transition ${
                  statusFilter === "In Progress"
                    ? "border-sky-400/75 bg-gradient-to-br from-[#112447]/95 to-[#0a142b]/95 shadow-[0_0_24px_rgba(56,189,248,0.18)]"
                    : "border-slate-700/70 bg-gradient-to-br from-[#0e1934]/95 to-[#091022]/95 hover:border-sky-400/50"
                }`}
              >
                <div>
                  <div className="text-[10px] font-bold tracking-[0.1em] text-sky-300 uppercase">
                    IN PROGRESS
                  </div>
                  <div className="mt-1.5 text-xl font-bold text-white">
                    {counts.inProgress}{" "}
                    {counts.inProgress === 1 ? "Task" : "Tasks"}
                  </div>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/15 text-sky-300">
                  <FileCode2 className="h-5 w-5" />
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setStatusFilter((prev) =>
                    prev === "Completed" ? "All" : "Completed"
                  )
                }
                className={`flex items-center justify-between rounded-2xl border p-5 text-left transition ${
                  statusFilter === "Completed"
                    ? "border-emerald-400/75 bg-gradient-to-br from-[#0f2938]/95 to-[#091626]/95 shadow-[0_0_24px_rgba(52,211,153,0.18)]"
                    : "border-slate-700/70 bg-gradient-to-br from-[#0e1934]/95 to-[#091022]/95 hover:border-emerald-400/50"
                }`}
              >
                <div>
                  <div className="text-[10px] font-bold tracking-[0.1em] text-emerald-300 uppercase">
                    COMPLETED
                  </div>
                  <div className="mt-1.5 text-xl font-bold text-white">
                    {counts.completed} Finished
                  </div>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
              </button>
            </section>

            {/* Task Feed Container */}
            <section className="rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-[#0e1934]/95 via-[#0a1226]/95 to-[#0d1730]/95 p-5 sm:p-6 backdrop-blur-xl shadow-[0_12px_40px_rgba(2,6,23,0.65)]">
              {/* Top Feed Header + Search & Category Filter */}
              <div className="flex flex-col gap-3.5 pb-4 border-b border-slate-800/90 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-sm font-bold text-white">
                    All Academic Tasks
                  </h2>
                  <span className="rounded-full border border-cyan-500/30 bg-cyan-950/50 px-2.5 py-0.5 text-[11px] font-medium text-cyan-200">
                    {filteredTasks.length} shown • Click status to cycle
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Search Input */}
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter unit or task..."
                      className="w-48 rounded-lg border border-slate-700/80 bg-[#070d1d] py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  {/* Category Filter Pills */}
                  {(
                    ["All", "Assignment", "Lab Report", "CAT", "Quiz"] as const
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                        categoryFilter === cat
                          ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-200"
                          : "border-slate-800 bg-[#070d1d]/80 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}

                  <span className="hidden xl:inline text-[11px] text-slate-400">
                    Sorted by due date
                  </span>
                </div>
              </div>

              {/* Task Rows */}
              <div className="mt-4 space-y-3">
                {filteredTasks.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-[#070d1d]/80 p-8 text-center">
                    <p className="text-sm font-semibold text-slate-200">
                      No matching academic tasks found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try clearing your filters or add a new coursework deadline.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter("All");
                        setCategoryFilter("All");
                        setSearchQuery("");
                      }}
                      className="mt-3 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  filteredTasks.map((task) => {
                    const isCompleted = task.status === "Completed";
                    return (
                      <div
                        key={task.id}
                        className="group flex flex-col gap-3 rounded-xl border border-slate-800/90 bg-[#070d1d]/90 p-4 sm:flex-row sm:items-center sm:justify-between transition hover:border-cyan-400/40"
                      >
                        <div className="space-y-1.5">
                          {/* Unit + Category + High Priority */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${getUnitChipClasses(
                                task.unitCode
                              )}`}
                            >
                              {task.unitCode}
                            </span>
                            <span className="text-[11px] font-medium text-slate-400">
                              • {task.category}
                            </span>
                            {task.highPriority && (
                              <span className="inline-flex items-center gap-1 rounded-md border border-rose-400/45 bg-rose-950/60 px-2 py-0.5 text-[10.5px] font-semibold text-rose-200">
                                <AlertTriangle className="h-3 w-3 text-rose-300" />
                                <span>High Priority</span>
                              </span>
                            )}
                          </div>

                          {/* Task Title */}
                          <div
                            className={`text-sm font-bold ${
                              isCompleted
                                ? "text-slate-400 line-through decoration-slate-500"
                                : "text-white"
                            }`}
                          >
                            {task.title}
                          </div>

                          {/* Creative Quick Study / Lab Note */}
                          {task.notes && (
                            <p className="text-xs text-slate-400">
                              {task.notes}
                            </p>
                          )}
                        </div>

                        {/* Right Side: Due Date + Interactive Status Badge */}
                        <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                            <Clock className="h-3.5 w-3.5 text-cyan-300" />
                            <span>{task.dueLabel}</span>
                          </span>

                          <button
                            type="button"
                            onClick={() => handleCycleStatus(task.id)}
                            title="Click to cycle task status"
                            className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${getStatusBadgeClasses(
                              task.status
                            )}`}
                          >
                            {task.status}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* Add New Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-cyan-400/40 bg-[#0b142a] p-6 text-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
              <div>
                <div className="text-[10px] font-bold tracking-[0.12em] text-cyan-300 uppercase">
                  CUST ACADEMIC LOG
                </div>
                <h3 className="mt-0.5 text-base font-bold text-white">
                  Add New Task or Deadline
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300">
                    Unit Code
                  </label>
                  <input
                    type="text"
                    value={newUnitCode}
                    onChange={(e) => setNewUnitCode(e.target.value)}
                    placeholder="e.g. SIT 107"
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#070d1d] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300">
                    Type
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as TaskCategory)
                    }
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#070d1d] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="Assignment">Assignment</option>
                    <option value="Lab Report">Lab Report</option>
                    <option value="CAT">CAT</option>
                    <option value="Quiz">Quiz</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Digital Forensics Disk Imaging Lab"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#070d1d] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300">
                  Due Date / Window
                </label>
                <input
                  type="text"
                  value={newDueLabel}
                  onChange={(e) => setNewDueLabel(e.target.value)}
                  placeholder="Due: Nov 30, 2026"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#070d1d] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300">
                  Checklist / Revision Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Key deliverables, formulas, or lab steps..."
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#070d1d] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={newHighPriority}
                  onChange={(e) => setNewHighPriority(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-400"
                />
                <span>Mark as High Priority</span>
              </label>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_18px_rgba(34,211,238,0.25)] hover:brightness-110"
                >
                  Save Task
                </button>
              </div>
            </form>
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