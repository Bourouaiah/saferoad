"use client";

import { useEffect } from "react";

type Props = { locale: string };

/** Re-validates session when the browser restores a cached (bfcache) dashboard page. */
export function AuthHistoryGuard({ locale }: Props) {
  useEffect(() => {
    async function ensureSession() {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      const session = await res.json().catch(() => null);
      const userId = session?.userId ?? session?.user?.id;
      if (!userId) {
        window.location.replace(`/${locale}/login`);
      }
    }

    function onPageShow(e: PageTransitionEvent) {
      if (e.persisted) void ensureSession();
    }

    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [locale]);

  return null;
}
