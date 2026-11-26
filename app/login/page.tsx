 "use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Fingerprint,
  ScanFace,
  UserPlus,
  Trash2,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

const AUTH_STORAGE_KEY = "campussync_cust_authenticated";
const CREDENTIAL_STORAGE_KEY = "campussync_biometric_credential_id";
const DEFAULT_EMAIL = "wandiminewton1@gmail.com";

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  window.crypto.getRandomValues(bytes);
  return bytes;
}

function bytesToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window
    .btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlToBytes(base64Url: string): Uint8Array {
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(
    base64.length + ((4 - (base64.length % 4)) % 4),
    "="
  );
  const binary = window.atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export default function CustLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [enrolledId, setEnrolledId] = useState<string | null>(null);

  const [loadingMode, setLoadingMode] = useState<
    null | "fingerprint" | "face" | "enroll" | "credentials"
  >(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CREDENTIAL_STORAGE_KEY);
      setEnrolledId(saved);
    } catch {
      setEnrolledId(null);
    }
  }, []);

  const completeLogin = () => {
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, "true");
      window.dispatchEvent(new Event("campussync-auth-change"));
    } catch {
      // Ignore storage errors
    }
    router.replace("/");
  };

  const enrollPasskey = async (targetEmail: string): Promise<string> => {
    if (
      typeof window === "undefined" ||
      !window.PublicKeyCredential ||
      !navigator.credentials
    ) {
      throw new Error("WebAuthn biometrics are not supported in this browser.");
    }

    const challenge = toArrayBuffer(randomBytes(32));
    const userId = toArrayBuffer(
      new TextEncoder().encode(targetEmail || DEFAULT_EMAIL)
    );

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: "CampusSync CUST Portal",
          id: window.location.hostname,
        },
        user: {
          id: userId,
          name: targetEmail || DEFAULT_EMAIL,
          displayName: "Newton Wandimi",
        },
        pubKeyCredParams: [
          { type: "public-key", alg: -7 },
          { type: "public-key", alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required",
        },
        timeout: 60000,
        attestation: "none",
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      throw new Error("Biometric passkey enrollment was cancelled.");
    }

    const idString = bytesToBase64Url(credential.rawId);
    window.localStorage.setItem(CREDENTIAL_STORAGE_KEY, idString);
    return idString;
  };

  const verifyPasskey = async (credentialIdBase64Url: string): Promise<void> => {
    if (
      typeof window === "undefined" ||
      !window.PublicKeyCredential ||
      !navigator.credentials
    ) {
      throw new Error("WebAuthn biometrics are not supported in this browser.");
    }

    const challenge = toArrayBuffer(randomBytes(32));
    const credentialIdBytes = toArrayBuffer(
      base64UrlToBytes(credentialIdBase64Url)
    );

    const assertion = (await navigator.credentials.get({
      publicKey: {
        challenge,
        rpId: window.location.hostname,
        allowCredentials: [
          {
            type: "public-key",
            id: credentialIdBytes,
          },
        ],
        userVerification: "required",
        timeout: 60000,
      },
    })) as PublicKeyCredential | null;

    if (!assertion) {
      throw new Error("Biometric verification was cancelled.");
    }
  };

  const handleEnrollPasskey = async () => {
    setLoadingMode("enroll");
    setStatusMessage(null);
    try {
      const targetEmail = email.trim() || DEFAULT_EMAIL;
      const credId = await enrollPasskey(targetEmail);
      setEnrolledId(credId);
      setStatusMessage({
        type: "success",
        text: "Biometric passkey active on this device.",
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not enroll biometric passkey.",
      });
    } finally {
      setLoadingMode(null);
    }
  };

  const handleResetPasskey = () => {
    setStatusMessage(null);
    try {
      window.localStorage.removeItem(CREDENTIAL_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setEnrolledId(null);
    setStatusMessage({
      type: "success",
      text: "Biometric passkey reset.",
    });
  };

  const handleBiometricAuth = async (mode: "fingerprint" | "face") => {
    setLoadingMode(mode);
    setStatusMessage(null);
    try {
      let activeId = enrolledId;
      if (!activeId) {
        const targetEmail = email.trim() || DEFAULT_EMAIL;
        activeId = await enrollPasskey(targetEmail);
        setEnrolledId(activeId);
      }
      await verifyPasskey(activeId);
      completeLogin();
    } catch (err) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : `${mode === "fingerprint" ? "Fingerprint" : "Face"} authentication failed.`,
      });
      setLoadingMode(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!email.trim() || !password.trim()) {
      setStatusMessage({
        type: "error",
        text: "Please enter both your email address and password.",
      });
      return;
    }

    setLoadingMode("credentials");
    try {
      completeLogin();
    } finally {
      setLoadingMode(null);
    }
  };

  const isBusy = loadingMode !== null;

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-[#050814] text-slate-100 relative overflow-hidden">
      <style jsx global>{`
        @keyframes spinConicEdge {
          0% {
            transform: translate(-50%, -50%) rotate(0deg);
          }
          100% {
            transform: translate(-50%, -50%) rotate(360deg);
          }
        }
        @keyframes glowStarPulse {
          0%,
          100% {
            transform: scale(1) rotate(0deg);
            filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.9))
              drop-shadow(0 0 18px rgba(244, 114, 182, 0.75));
          }
          50% {
            transform: scale(1.16) rotate(8deg);
            filter: drop-shadow(0 0 14px rgba(253, 224, 71, 1))
              drop-shadow(0 0 26px rgba(34, 211, 238, 0.85));
          }
        }
        .revolving-edge-spinner {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 220%;
          aspect-ratio: 1 / 1;
          background: conic-gradient(
            from 0deg,
            #22d3ee,
            #a855f7,
            #ec4899,
            #fbbf24,
            #34d399,
            #38bdf8,
            #22d3ee
          );
          animation: spinConicEdge 6s linear infinite;
        }
        .glowing-star {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transform-origin: center center;
          animation: glowStarPulse 2.4s ease-in-out infinite;
        }
      `}</style>

      {/* Backdrop grid + ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(34,211,238,0.14),transparent_45%),radial-gradient(circle_at_75%_80%,rgba(236,72,153,0.14),transparent_45%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.05)_1px,transparent_1px)] bg-[size:36px_36px]"
      />

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        {/* Revolving Multi-Color Border Container */}
        <div className="relative w-full max-w-[440px] rounded-3xl p-[2px] overflow-hidden shadow-[0_0_65px_rgba(34,211,238,0.22),0_0_55px_rgba(236,72,153,0.22)]">
          <div aria-hidden="true" className="revolving-edge-spinner" />

          <div className="relative z-10 rounded-[22px] bg-gradient-to-b from-[#101836] via-[#0b1026] to-[#080c1d] px-6 py-7 sm:px-8 sm:py-8">
            {/* Top Security Pill */}
            <div className="flex justify-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3.5 py-1 text-[10px] font-extrabold tracking-[0.14em] text-cyan-200 uppercase">
                <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
                <span>SECURE NODE • AES-256 ACTIVE</span>
              </div>
            </div>

            {/* Center-Aligned Badge with Centered Glowing Star */}
            <div className="mt-5 flex w-full items-center justify-center">
              <div className="grid h-12 w-12 place-items-center rounded-2xl border border-amber-300/40 bg-gradient-to-br from-amber-300/20 via-pink-500/25 to-cyan-400/25 shadow-[0_0_28px_rgba(251,191,36,0.35)]">
                <Sparkles className="glowing-star h-5 w-5 shrink-0 text-amber-200" />
              </div>
            </div>

            {/* Greeting with Glowing Stars */}
            <div className="mt-4 text-center">
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                {isSignUp ? "Create Student Account" : "Welcome back, Student!"}{" "}
                <span aria-hidden="true" className="glowing-star">
                  ✨
                </span>
              </h1>
              <p className="mt-1.5 text-xs text-slate-300">
                {isSignUp ? "Register for your " : "Sign in to your "}
                <span className="font-bold text-cyan-400">
                  CampusSync CUST
                </span>{" "}
                portal{" "}
                <span aria-hidden="true" className="glowing-star text-[11px]">
                  ✦
                </span>
              </p>
            </div>

            {/* Biometric Quick Actions */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => handleBiometricAuth("fingerprint")}
                className="flex items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-3 py-2.5 text-xs font-bold text-cyan-100 transition hover:border-cyan-300 hover:bg-cyan-400/20 hover:text-white disabled:opacity-50"
              >
                {loadingMode === "fingerprint" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-cyan-300" />
                ) : (
                  <Fingerprint className="h-4 w-4 text-cyan-300" />
                )}
                <span>Fingerprint</span>
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => handleBiometricAuth("face")}
                className="flex items-center justify-center gap-2 rounded-xl border border-pink-400/40 bg-pink-500/10 px-3 py-2.5 text-xs font-bold text-pink-100 transition hover:border-pink-300 hover:bg-pink-500/20 hover:text-white disabled:opacity-50"
              >
                {loadingMode === "face" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-pink-300" />
                ) : (
                  <ScanFace className="h-4 w-4 text-pink-300" />
                )}
                <span>Face Unlock</span>
              </button>
            </div>

            {/* Passkey Status & Management Strip */}
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#070b1a] px-3 py-2 text-[11px]">
              <span className="text-slate-400 truncate">
                {enrolledId
                  ? "Biometric passkey active on this device"
                  : "No biometric passkey enrolled yet"}
              </span>
              <div className="flex shrink-0 items-center gap-2.5">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleEnrollPasskey}
                  className="inline-flex items-center gap-1 font-bold text-cyan-300 transition hover:text-cyan-200 disabled:opacity-50"
                >
                  {loadingMode === "enroll" ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <UserPlus className="h-3 w-3" />
                  )}
                  <span>{enrolledId ? "Re-enroll" : "Enroll"}</span>
                </button>

                {enrolledId && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleResetPasskey}
                    className="inline-flex items-center gap-1 font-bold text-rose-400 transition hover:text-rose-300 disabled:opacity-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            {/* Credentials Form */}
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-[10px] font-extrabold tracking-[0.14em] text-slate-300 uppercase"
                >
                  EMAIL ADDRESS
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. wandiminewton1@student.ac.ke"
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#070b1b] px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-[10px] font-extrabold tracking-[0.14em] text-slate-300 uppercase"
                >
                  PASSWORD
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your secure password"
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#070b1b] px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 outline-none transition focus:border-pink-400/70 focus:ring-2 focus:ring-pink-400/20"
                />
              </div>

              {statusMessage && (
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                    statusMessage.type === "success"
                      ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200"
                      : "border-rose-400/40 bg-rose-500/15 text-rose-200"
                  }`}
                >
                  {statusMessage.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-pink-500 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.3),0_0_24px_rgba(236,72,153,0.25)] transition hover:brightness-105 disabled:opacity-50"
              >
                {loadingMode === "credentials" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>{isSignUp ? "Create Account" : "Log In"}</span>
                    <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                  </>
                )}
              </button>
            </form>

            {/* Sign Up / Log In Toggle */}
            <p className="mt-5 text-center text-xs text-slate-400">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setStatusMessage(null);
                  setIsSignUp((prev) => !prev);
                }}
                className="font-bold text-cyan-400 underline-offset-4 hover:text-cyan-300 hover:underline"
              >
                {isSignUp ? "Log in" : "Sign up"}
              </button>
            </p>
          </div>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#050814]/90 px-6 py-3 text-[11px] text-slate-400">
        <span>CUST Portal • Security Node</span>
        <span>
          developed with <span className="text-pink-500">♥</span> by{" "}
          <strong className="font-bold text-white">Wandimi</strong>
        </span>
      </footer>
    </div>
  );
}