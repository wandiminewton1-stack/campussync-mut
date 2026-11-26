 "use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const AUTH_STORAGE_KEY = "campussync_cust_authenticated";
const LOGIN_ROUTE = "/login";

interface PortalAuthGuardProps {
  children: React.ReactNode;
}

export default function PortalAuthGuard({ children }: PortalAuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [checkedStorage, setCheckedStorage] = useState<boolean>(false);

  useEffect(() => {
    const checkSession = () => {
      try {
        const saved = window.localStorage.getItem(AUTH_STORAGE_KEY);
        if (saved === "false" && pathname !== LOGIN_ROUTE) {
          router.replace(LOGIN_ROUTE);
        }
      } catch {
        // Ignore storage errors
      } finally {
        setCheckedStorage(true);
      }
    };

    checkSession();

    window.addEventListener("campussync-auth-change", checkSession);
    window.addEventListener("storage", checkSession);
    return () => {
      window.removeEventListener("campussync-auth-change", checkSession);
      window.removeEventListener("storage", checkSession);
    };
  }, [pathname, router]);

  if (!checkedStorage && pathname !== LOGIN_ROUTE) {
    return <div className="min-h-screen w-full bg-[#060b19]" />;
  }

  return <>{children}</>;
}