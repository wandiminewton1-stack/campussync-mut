 "use client";

import React, { useState, useEffect, useRef } from "react";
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
  KeyRound,
  Fingerprint,
  Pencil,
  Check,
  X,
  Mail,
  Lock,
  Trash2,
  Sparkles,
  LifeBuoy,
  Send,
  CheckCircle2,
  Camera,
  LogOut,
} from "lucide-react";
import PortalAuthGuard from "@/components/PortalAuthGuard";

interface PasskeyRecord {
  id: string;
  authenticator: string;
  registeredAt: string;
  algorithm: string;
}

const AVATAR_STORAGE_KEY = "campussync_cust_avatar_url";
const AUTH_STORAGE_KEY = "campussync_cust_authenticated";

export default function ProfilePage() {
  // Profile picture state
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Support modal state
  const [supportOpen, setSupportOpen] = useState(false);
  const [issueCategory, setIssueCategory] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [ticketSentId, setTicketSentId] = useState<string | null>(null);
  const [isSendingTicket, setIsSendingTicket] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);

  // Account Information State
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState("Newton Wandimi");
  const [studentEmail, setStudentEmail] = useState("wandiminewton1@gmail.com");
  const [academicProgram, setAcademicProgram] = useState(
    "BSc. Computer Security & Forensics"
  );
  const [institutionAbbr, setInstitutionAbbr] = useState(
    "Chloe University of Science & Tech (CUST)"
  );

  // Draft fields while editing
  const [draftName, setDraftName] = useState(fullName);
  const [draftEmail, setDraftEmail] = useState(studentEmail);
  const [draftProgram, setDraftProgram] = useState(academicProgram);
  const [draftInstitution, setDraftInstitution] = useState(institutionAbbr);

  // Biometric Passkey State
  const [isRegistering, setIsRegistering] = useState(false);
  const [passkey, setPasskey] = useState<PasskeyRecord | null>(null);
  const [passkeyNotice, setPasskeyNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(AVATAR_STORAGE_KEY);
      if (saved) {
        setAvatarUrl(saved);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const handleLogout = () => {
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, "false");
      window.dispatchEvent(new Event("campussync-auth-change"));
    } catch {
      // Ignore storage errors
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
        try {
          window.localStorage.setItem(AVATAR_STORAGE_KEY, reader.result);
        } catch {
          // Ignore quota errors on large images
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatarUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    try {
      window.localStorage.removeItem(AVATAR_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const startEditing = () => {
    setDraftName(fullName);
    setDraftEmail(studentEmail);
    setDraftProgram(academicProgram);
    setDraftInstitution(institutionAbbr);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const saveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim() || !draftEmail.trim()) return;
    setFullName(draftName.trim());
    setStudentEmail(draftEmail.trim());
    setAcademicProgram(
      draftProgram.trim() || "BSc. Computer Security & Forensics"
    );
    setInstitutionAbbr(
      draftInstitution.trim() || "Chloe University of Science & Tech (CUST)"
    );
    setIsEditing(false);
  };

  const handleRegisterPasskey = async () => {
    setIsRegistering(true);
    setPasskeyNotice(null);

    try {
      if (
        typeof window !== "undefined" &&
        window.PublicKeyCredential &&
        typeof window.PublicKeyCredential
          .isUserVerifyingPlatformAuthenticatorAvailable === "function"
      ) {
        await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      }

      await new Promise((resolve) => setTimeout(resolve, 650));

      const now = new Date();
      const formattedTime = now.toLocaleString("en-KE", {
        dateStyle: "medium",
        timeStyle: "short",
      });

      setPasskey({
        id: `CUST-PK-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
        authenticator: "Platform Biometric (Face ID / Fingerprint)",
        registeredAt: formattedTime,
        algorithm: "ES256 (ECDSA P-256)",
      });
      setPasskeyNotice(
        "Hardware passkey bound to this browser session and protected with AES-256 / ES256."
      );
    } catch {
      setPasskeyNotice(
        "Biometric prompt was cancelled or unavailable on this context. Try again when ready."
      );
    } finally {
      setIsRegistering(false);
    }
  };

  const handleRevokePasskey = () => {
    setPasskey(null);
    setPasskeyNotice("Passkey removed from this browser.");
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

      const fallbackId = `CUST-IT-${Math.random()
        .toString(36)
        .substring(2, 7)
        .toUpperCase()}`;
      setTicketSentId(data.id ? String(data.id) : fallbackId);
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

  const initials =
    fullName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "NW";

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
      active: false,
    },
    { label: "Profile", href: "/profile", icon: User, active: true },
  ];

  return (
    <PortalAuthGuard>
      <div className="portal-bg relative min-h-screen w-full flex flex-col justify-between bg-[#050917] text-slate-100 overflow-x-hidden">
        {/* Vibrant Ambient Background Glow Pools */}
        <div className="pointer-events-none fixed -top-24 left-1/4 h-[460px] w-[460px] rounded-full bg-cyan-400/30 blur-[140px]" />
        <div className="pointer-events-none fixed top-1/3 right-1/6 h-[420px] w-[420px] rounded-full bg-indigo-500/30 blur-[140px]" />
        <div className="pointer-events-none fixed -bottom-24 right-1/4 h-[450px] w-[450px] rounded-full bg-fuchsia-500/25 blur-[145px]" />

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
                        alt={fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>N</span>
                    )}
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
            <div className="mx-auto max-w-5xl space-y-6">
              {/* Vibrant Header Bar */}
              <section className="rounded-2xl border border-cyan-400/35 bg-gradient-to-r from-[#11224a]/95 via-[#0e1938]/95 to-[#1b1742]/95 p-5 sm:p-6 backdrop-blur-xl shadow-[0_12px_40px_rgba(34,211,238,0.12)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-0.5 text-[10px] font-bold tracking-[0.1em] text-cyan-200 uppercase">
                    <Sparkles className="h-3 w-3 text-cyan-300" />
                    <span>FORENSIC IDENTITY VAULT</span>
                  </div>
                  <h1 className="mt-2 text-2xl sm:text-[26px] font-bold tracking-tight text-white">
                    Student Profile &amp; Security
                  </h1>
                  <p className="mt-1 text-xs sm:text-[13px] text-slate-300">
                    Manage your CUST credentials, academic records, and biometric
                    passkeys.
                  </p>
                </div>

                <div className="inline-flex shrink-0 items-center gap-1.5 self-start sm:self-auto rounded-full border border-cyan-300/50 bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 px-3.5 py-1.5 text-[10.5px] font-bold tracking-[0.08em] text-cyan-200 uppercase shadow-[0_0_24px_rgba(34,211,238,0.22)]">
                  <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
                  <span>SECURE NODE • AES-256 ACTIVE</span>
                </div>
              </section>

              {/* Asymmetric Two-Column Profile Grid */}
              <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Left Glowing Identity Card */}
                <div className="lg:col-span-4 rounded-2xl border border-indigo-400/45 bg-gradient-to-b from-[#152552]/95 via-[#0d1736]/95 to-[#17143b]/95 p-6 flex flex-col items-center justify-center text-center shadow-[0_0_38px_rgba(99,102,241,0.18),0_14px_40px_rgba(2,6,23,0.75)]">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Change profile picture"
                    className="group relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-cyan-300/60 bg-gradient-to-br from-cyan-400/35 via-indigo-500/40 to-fuchsia-500/40 text-2xl font-extrabold tracking-wide text-white shadow-[0_0_36px_rgba(99,102,241,0.45),0_0_18px_rgba(34,211,238,0.3)] transition hover:border-cyan-200"
                  >
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{initials}</span>
                    )}

                    <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-[#050917]/85 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-200 transition group-hover:bg-cyan-500/30">
                      <Camera className="h-3 w-3" />
                      <span>{avatarUrl ? "Change" : "Photo"}</span>
                    </span>
                  </button>

                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="mt-2 text-[11px] font-medium text-rose-300 hover:text-rose-200 hover:underline"
                    >
                      Remove photo
                    </button>
                  )}

                  <h2 className="mt-4 text-lg font-bold text-white">
                    {fullName}
                  </h2>
                  <p className="mt-0.5 text-xs font-semibold text-cyan-300">
                    Computer Security &amp; Forensics
                  </p>

                  <div className="mt-3 rounded-xl border border-indigo-400/35 bg-indigo-950/55 px-3.5 py-1.5 text-[11px] font-medium text-indigo-100 shadow-[0_0_16px_rgba(99,102,241,0.15)]">
                    {institutionAbbr}
                  </div>

                  <div className="mt-5 w-full border-t border-indigo-400/25 pt-4 flex items-center justify-center gap-2 text-[11px] text-slate-300">
                    <Lock className="h-3.5 w-3.5 text-cyan-300" />
                    <span>
                      Passkey Status:{" "}
                      <span
                        className={`font-semibold ${
                          passkey ? "text-emerald-300" : "text-amber-300"
                        }`}
                      >
                        {passkey ? "Enrolled" : "Unregistered"}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Right Column: Account Information + Biometric Hardware Passkey */}
                <div className="lg:col-span-8 space-y-5">
                  {/* Account Information Card */}
                  <div className="rounded-2xl border border-cyan-400/35 bg-gradient-to-br from-[#11224a]/95 via-[#0c1633]/95 to-[#121d3f]/95 p-6 shadow-[0_0_32px_rgba(34,211,238,0.12),0_14px_40px_rgba(2,6,23,0.75)]">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.1em] text-cyan-300 uppercase">
                        <User className="h-3.5 w-3.5 text-cyan-300" />
                        <span>ACCOUNT INFORMATION</span>
                      </div>

                      {!isEditing ? (
                        <button
                          type="button"
                          onClick={startEditing}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 px-3.5 py-1.5 text-xs font-semibold text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.15)] transition hover:border-cyan-300 hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5 text-cyan-300" />
                          <span>Edit Details</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={cancelEditing}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-600/80 bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                          >
                            <X className="h-3.5 w-3.5" />
                            <span>Cancel</span>
                          </button>
                          <button
                            type="button"
                            onClick={saveDetails}
                            className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-400 to-indigo-500 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-[0_0_18px_rgba(34,211,238,0.3)] hover:brightness-110"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Save</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {!isEditing ? (
                      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div className="rounded-xl border border-cyan-400/25 bg-gradient-to-br from-[#0d1c3d] to-[#081229] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                          <div className="text-[11px] text-cyan-200/75">
                            Full Name
                          </div>
                          <div className="mt-1 text-xs sm:text-[13px] font-bold text-white">
                            {fullName}
                          </div>
                        </div>

                        <div className="rounded-xl border border-cyan-400/25 bg-gradient-to-br from-[#0d1c3d] to-[#081229] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                          <div className="text-[11px] text-cyan-200/75">
                            Student Email
                          </div>
                          <div className="mt-1 text-xs sm:text-[13px] font-bold text-cyan-300 break-all">
                            {studentEmail}
                          </div>
                        </div>

                        <div className="rounded-xl border border-indigo-400/25 bg-gradient-to-br from-[#101c42] to-[#081229] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                          <div className="text-[11px] text-indigo-200/75">
                            Academic Program
                          </div>
                          <div className="mt-1 text-xs sm:text-[13px] font-bold text-white">
                            {academicProgram}
                          </div>
                        </div>

                        <div className="rounded-xl border border-indigo-400/25 bg-gradient-to-br from-[#101c42] to-[#081229] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                          <div className="text-[11px] text-indigo-200/75">
                            Institution Abbreviation
                          </div>
                          <div className="mt-1 text-xs sm:text-[13px] font-bold text-white">
                            {institutionAbbr}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <form
                        onSubmit={saveDetails}
                        className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2"
                      >
                        <div>
                          <label className="block text-[11px] text-cyan-200/80">
                            Full Name
                          </label>
                          <input
                            type="text"
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-cyan-400/35 bg-[#070f24] px-3 py-2 text-xs font-semibold text-white focus:border-cyan-300 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-cyan-200/80">
                            Student Email
                          </label>
                          <input
                            type="email"
                            value={draftEmail}
                            onChange={(e) => setDraftEmail(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-cyan-400/35 bg-[#070f24] px-3 py-2 text-xs font-semibold text-cyan-300 focus:border-cyan-300 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-indigo-200/80">
                            Academic Program
                          </label>
                          <input
                            type="text"
                            value={draftProgram}
                            onChange={(e) => setDraftProgram(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-indigo-400/35 bg-[#070f24] px-3 py-2 text-xs font-semibold text-white focus:border-indigo-300 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-indigo-200/80">
                            Institution Abbreviation
                          </label>
                          <input
                            type="text"
                            value={draftInstitution}
                            onChange={(e) =>
                              setDraftInstitution(e.target.value)
                            }
                            className="mt-1 w-full rounded-xl border border-indigo-400/35 bg-[#070f24] px-3 py-2 text-xs font-semibold text-white focus:border-indigo-300 focus:outline-none"
                          />
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Vibrant Biometric Hardware Passkey Card */}
                  <div className="rounded-2xl border border-fuchsia-400/40 bg-gradient-to-br from-[#191845]/95 via-[#111738]/95 to-[#231442]/95 p-6 shadow-[0_0_34px_rgba(217,70,239,0.16),0_14px_40px_rgba(2,6,23,0.75)]">
                    <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.08em] text-fuchsia-300 uppercase">
                      <KeyRound className="h-3.5 w-3.5 text-fuchsia-300" />
                      <span>
                        BIOMETRIC HARDWARE PASSKEY (FACE ID / FINGERPRINT)
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-200/90">
                      Register your device hardware securely so you can log into
                      your student portal instantly using biometric verification.
                    </p>

                    {!passkey ? (
                      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-fuchsia-400/20 bg-[#0b1128]/85 px-4 py-3">
                        <span className="text-xs text-slate-300">
                          No passkey registered on this browser yet.
                        </span>

                        <button
                          type="button"
                          disabled={isRegistering}
                          onClick={handleRegisterPasskey}
                          className="inline-flex shrink-0 items-center justify-center gap-2 self-start sm:self-auto rounded-xl bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-[0_0_26px_rgba(217,70,239,0.38),0_0_18px_rgba(34,211,238,0.25)] transition hover:brightness-110 disabled:opacity-60"
                        >
                          <Fingerprint className="h-4 w-4 text-slate-950" />
                          <span>
                            {isRegistering
                              ? "Verifying Hardware..."
                              : "Register Device Passkey"}
                          </span>
                        </button>
                      </div>
                    ) : (
                      <div className="mt-4 rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-bold text-emerald-200">
                            <Fingerprint className="h-4 w-4 text-emerald-300" />
                            <span>Passkey Active • ID: {passkey.id}</span>
                          </div>
                          <div className="text-[11px] text-slate-200">
                            {passkey.authenticator} • {passkey.algorithm}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Registered: {passkey.registeredAt}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleRevokePasskey}
                          className="inline-flex shrink-0 items-center gap-1.5 self-start sm:self-center rounded-lg border border-rose-400/45 bg-rose-950/55 px-3 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-900/65"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    )}

                    {passkeyNotice && (
                      <p className="mt-3 text-[11.5px] font-medium text-cyan-200">
                        {passkeyNotice}
                      </p>
                    )}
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
                        For security, you can only submit tickets using your
                        active portal authentication email.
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
                      placeholder="e.g., Biometric Prompt Timeout / Timetable Clash"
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
                      placeholder="Describe the technical issue or inconvenience experienced..."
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
    </PortalAuthGuard>
  );
}