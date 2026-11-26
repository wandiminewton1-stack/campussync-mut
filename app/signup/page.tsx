"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, Sparkles, ArrowRight, Mail } from "lucide-react";

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (
      !fullName.trim() ||
      !email.trim() ||
      !password.trim() ||
      !confirmPassword.trim()
    ) {
      setError("Please fill in all fields to create your student account.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter them.");
      return;
    }

    setLoading(true);
    try {
      router.push("/login");
    } catch {
      setError("Unable to create account right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen w-full flex flex-col justify-between bg-[#040712] text-slate-100 overflow-hidden"
      style={{
        backgroundImage: `
          radial-gradient(circle at 50% 45%, rgba(14, 165, 233, 0.14) 0%, rgba(4, 7, 18, 0.2) 55%, rgba(4, 7, 18, 0.92) 100%),
          linear-gradient(to right, rgba(56, 189, 248, 0.13) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(99, 102, 241, 0.13) 1px, transparent 1px)
        `,
        backgroundSize: "100% 100%, 44px 44px, 44px 44px",
      }}
    >
      {/* Keyframes for Revolving Border Colors & Glittering Stars */}
      <style jsx global>{`
        @keyframes spin-border {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        @keyframes star-glitter {
          0%,
          100% {
            transform: scale(1) rotate(0deg);
            filter: drop-shadow(0 0 8px rgba(250, 204, 21, 0.85))
              drop-shadow(0 0 16px rgba(34, 211, 238, 0.55))
              brightness(1);
          }
          25% {
            transform: scale(1.22) rotate(12deg);
            filter: drop-shadow(0 0 14px rgba(255, 255, 255, 1))
              drop-shadow(0 0 24px rgba(244, 114, 182, 0.9))
              brightness(1.45);
          }
          50% {
            transform: scale(0.92) rotate(-8deg);
            filter: drop-shadow(0 0 6px rgba(103, 232, 249, 0.75))
              brightness(0.95);
          }
          75% {
            transform: scale(1.18) rotate(8deg);
            filter: drop-shadow(0 0 15px rgba(253, 224, 71, 1))
              drop-shadow(0 0 24px rgba(34, 211, 238, 0.85))
              brightness(1.4);
          }
        }

        .revolving-edge-ring {
          animation: spin-border 6s linear infinite;
        }

        .glitter-star {
          animation: star-glitter 2.2s ease-in-out infinite;
        }
      `}</style>

      {/* Ambient Background Glow Pools */}
      <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-cyan-400/25 blur-[130px]" />
      <div className="pointer-events-none absolute top-1/3 right-1/5 h-80 w-80 rounded-full bg-indigo-500/25 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-pink-500/25 blur-[130px]" />

      {/* Main Centered Sign Up Card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <div className="relative w-full max-w-[440px]">
          {/* Crisp Revolving Gradient Border Ring */}
          <div className="relative overflow-hidden rounded-[26px] p-[2px]">
            <div
              aria-hidden="true"
              className="revolving-edge-ring pointer-events-none absolute -inset-[85%] bg-[conic-gradient(from_0deg,#22d3ee,#818cf8,#f472b6,#fde047,#22d3ee)]"
            />

            {/* Inner Dark Slate Card */}
            <div className="relative z-10 rounded-[24px] bg-[#0b1121]/95 px-8 py-9 backdrop-blur-xl">
              {/* Top Security Badge */}
              <div className="mb-6 flex justify-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/40 bg-teal-950/60 px-3.5 py-1 text-[10.5px] font-semibold tracking-[0.08em] text-teal-300 uppercase">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-300" />
                  <span>SECURE NODE • AES-256 ACTIVE</span>
                </div>
              </div>

              {/* Center Glittering Sparkle Icon Box */}
              <div className="mb-5 flex justify-center">
                <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-300/45 bg-gradient-to-br from-cyan-500/20 via-indigo-500/25 to-pink-500/25">
                  <Sparkles className="glitter-star h-5 w-5 text-cyan-200" />
                </div>
              </div>

              {/* Heading & Subtitle */}
              <div className="mb-7 text-center">
                <h1 className="text-[22px] font-bold tracking-tight text-white">
                  Create Student Account{" "}
                  <span
                    role="img"
                    aria-label="sparkles"
                    className="glitter-star inline-block"
                  >
                    ✨
                  </span>
                </h1>
                <p className="mt-1.5 text-[13px] text-slate-400">
                  Join the{" "}
                  <span className="font-semibold text-cyan-400">
                    CampusSync CUST
                  </span>{" "}
                  portal
                </p>
              </div>

              {/* Sign Up Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-1.5 block text-[10.5px] font-bold tracking-[0.08em] text-slate-300 uppercase"
                  >
                    FULL NAME
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Newton Wandimi"
                    className="w-full rounded-xl border border-slate-800/90 bg-[#070b16] px-4 py-3 text-[13.5px] text-slate-100 placeholder-slate-500 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-[10.5px] font-bold tracking-[0.08em] text-slate-300 uppercase"
                  >
                    EMAIL ADDRESS
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. wandiminewton1@student.ac.ke"
                    className="w-full rounded-xl border border-slate-800/90 bg-[#070b16] px-4 py-3 text-[13.5px] text-slate-100 placeholder-slate-500 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block text-[10.5px] font-bold tracking-[0.08em] text-slate-300 uppercase"
                  >
                    PASSWORD
                  </label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a secure password"
                    className="w-full rounded-xl border border-slate-800/90 bg-[#070b16] px-4 py-3 text-[13.5px] text-slate-100 placeholder-slate-500 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-1.5 block text-[10.5px] font-bold tracking-[0.08em] text-slate-300 uppercase"
                  >
                    CONFIRM PASSWORD
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full rounded-xl border border-slate-800/90 bg-[#070b16] px-4 py-3 text-[13.5px] text-slate-100 placeholder-slate-500 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                  />
                </div>

                {error && (
                  <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                    {error}
                  </p>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-indigo-500 to-pink-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span>{loading ? "Creating Account..." : "Sign Up"}</span>
                    <ArrowRight className="h-4 w-4 stroke-[2.25]" />
                  </button>
                </div>
              </form>

              {/* Bottom Login Prompt */}
              <p className="mt-6 text-center text-xs text-slate-400">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-cyan-400 underline decoration-cyan-400/70 underline-offset-4 transition hover:text-cyan-300"
                >
                  Log in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Developer & Contact Footer */}
      <footer className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-800/70 bg-[#040712]/80 px-6 py-3 text-xs text-slate-400 backdrop-blur-md">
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
            className="inline-flex items-center gap-1 font-medium text-cyan-400 transition hover:text-cyan-300 hover:underline"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>wandiminewton1@gmail.com</span>
          </a>
        </div>
      </footer>
    </div>
  );
}