import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import GlobalPortalShell from "@/components/GlobalPortalShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CampusSync | CUST Portal",
  description:
    "BSc. Computer Security & Forensics student portal for timetables, clash detection, venues, exams, and academic units.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-[#060b19] text-slate-100 antialiased`}
        suppressHydrationWarning
      >
        <GlobalPortalShell>{children}</GlobalPortalShell>
      </body>
    </html>
  );
}