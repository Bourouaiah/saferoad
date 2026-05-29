"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState, useEffect, useRef } from "react";
import { AuthHistoryGuard } from "@/components/auth/AuthHistoryGuard";

export type NavItem = {
  icon: React.ReactNode;
  label: string;
  href: string;
};

export type Notification = {
  id: string;
  icon: string;
  title: string;
  body: string;
  time: string;
  read?: boolean;
};

type Props = {
  role: "admin" | "driver";
  userName?: string;
  userEmail?: string;
  userWilaya?: number;
  locale: string;
  navItems: NavItem[];
  notifications?: Notification[];
  children: React.ReactNode;
};

const DEFAULT_ADMIN_NOTIFS: Notification[] = [
  { id: "1", icon: "📷", title: "Camera #04 alert",       body: "3 new violations flagged in Algiers East.",    time: "2 min ago" },
  { id: "2", icon: "💸", title: "Payment received",       body: "Plate 16412A paid 25 000 DZD fine.",           time: "18 min ago" },
  { id: "3", icon: "🚨", title: "High-traffic zone",      body: "Oran highway exceeded 50 violations/hr.",      time: "1 hr ago" },
  { id: "4", icon: "✅", title: "Batch review complete",  body: "Officer Benali reviewed 12 violations.",       time: "3 hr ago" },
  { id: "5", icon: "🗂️", title: "Monthly report ready",  body: "May 2026 enforcement report is available.",    time: "Yesterday", read: true },
];

const DEFAULT_DRIVER_NOTIFS: Notification[] = [
  { id: "1", icon: "⚠️", title: "New violation detected",  body: "A NO_SEATBELT violation was logged for your plate.", time: "5 min ago" },
  { id: "2", icon: "📅", title: "Fine due in 7 days",      body: "25 000 DZD outstanding — avoid penalties.",         time: "1 hr ago" },
  { id: "3", icon: "✅", title: "Payment confirmed",        body: "Your fine of 15 000 DZD has been received.",         time: "2 days ago", read: true },
  { id: "4", icon: "🛡️", title: "Stay safe",               body: "Seatbelt checks are active in Wilaya 16.",           time: "3 days ago", read: true },
];

/* ── SVG Icons ── */
const BellIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
);
const ChevronRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="m9 18 6-6-6-6"/>
  </svg>
);
const LogOutIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);
const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const ShieldIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

export default function DashboardLayout({
  role, userName, userEmail, userWilaya, locale, navItems, notifications, children,
}: Props) {
  const pathname = usePathname();
  const [sidebarOpen,  setSidebarOpen]  = useState(false);
  const [notifOpen,    setNotifOpen]    = useState(false);
  const [profileOpen,  setProfileOpen]  = useState(false);
  const [readIds,      setReadIds]      = useState<Set<string>>(new Set());
  const [scrolled,     setScrolled]     = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const notifs = notifications ?? (role === "admin" ? DEFAULT_ADMIN_NOTIFS : DEFAULT_DRIVER_NOTIFS);
  const unread = notifs.filter((n) => !n.read && !readIds.has(n.id)).length;

  useEffect(() => {
    const el = document.querySelector(".sr-main-scroll");
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 8);
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!notifOpen) return;
    function handlePointerDown(e: PointerEvent) {
      if (notifRef.current?.contains(e.target as Node)) return;
      setNotifOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [notifOpen]);

  function markAllRead() { setReadIds(new Set(notifs.map((n) => n.id))); }

  async function handleSignOut() {
    await signOut({ redirect: false });
    window.location.replace(`/${locale}/login`);
  }

  const initials = userName
    ? userName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : role === "admin" ? "AD" : "DR";

  // Get current page label
  const currentPage = navItems.find((item) =>
    pathname === item.href || (item.href !== `/${locale}/${role}/dashboard` && pathname.startsWith(item.href))
  );

  return (
    <div style={{ display: "flex", height: "100dvh", overflow: "hidden", background: "var(--cream)" }}>
      <AuthHistoryGuard locale={locale} />

      {/* ── Overlay ── */}
      {(sidebarOpen || profileOpen) && (
        <div
          onClick={() => { setSidebarOpen(false); setNotifOpen(false); setProfileOpen(false); }}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 30, backdropFilter: "blur(4px)", animation: "fadeIn .15s ease" }}
        />
      )}

      {/* ════════════════════════════════════════
          SIDEBAR
      ════════════════════════════════════════ */}
      <aside
        className="sr-sidebar"
        style={{
          width: 248, flexShrink: 0,
          background: "var(--sidebar-bg)",
          display: "flex", flexDirection: "column",
          position: "fixed", top: 0, bottom: 0, left: 0,
          zIndex: 40,
          transition: "transform .28s cubic-bezier(.4,0,.2,1)",
        }}
      >
        {/* Logo */}
        <div style={{ padding: "1.25rem 1.25rem .875rem", borderBottom: "1px solid var(--sidebar-border)" }}>
          <Link href={`/${locale}`} style={{ display: "flex", alignItems: "center", gap: ".6rem", textDecoration: "none" }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, #f59e0b, #d97706)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, boxShadow: "0 0 0 3px rgba(245,158,11,.25)",
            }}>
              <ShieldIcon />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: ".9375rem", color: "#fff", lineHeight: 1.15, letterSpacing: "-.02em" }}>SafeRoad</div>
              <div style={{ fontSize: ".65rem", color: "var(--sidebar-muted)", textTransform: "uppercase", letterSpacing: ".1em", marginTop: ".05rem" }}>
                {role} portal
              </div>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: ".875rem .75rem", overflowY: "auto" }}>
          <p style={{ fontSize: ".625rem", fontWeight: 700, color: "rgba(255,255,255,.2)", textTransform: "uppercase", letterSpacing: ".14em", marginBottom: ".625rem", paddingLeft: ".5rem" }}>
            Navigation
          </p>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: ".125rem" }}>
            {navItems.map((item, idx) => {
              const isActive = pathname === item.href || (item.href !== `/${locale}/${role}/dashboard` && pathname.startsWith(item.href));
              return (
                <li key={item.href} style={{ animation: `slideIn .3s cubic-bezier(.16,1,.3,1) ${idx * .05}s both` }}>
                  <Link
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`sr-nav-item${isActive ? " active" : ""}`}
                    style={{ display: "flex", alignItems: "center", gap: ".7rem", padding: ".5625rem .75rem", borderRadius: 8, textDecoration: "none" }}
                  >
                    {isActive && (
                      <span style={{
                        position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)",
                        width: 3, height: 20, borderRadius: "0 3px 3px 0",
                        background: "var(--accent)", flexShrink: 0,
                      }} />
                    )}
                    <span style={{ fontSize: "1rem", width: 22, textAlign: "center", flexShrink: 0 }}>{item.icon}</span>
                    <span style={{ flex: 1, fontSize: ".855rem" }}>{item.label}</span>
                    {isActive && (
                      <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--accent)", opacity: .8, flexShrink: 0 }} />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User footer */}
        <div style={{ padding: ".875rem 1rem", borderTop: "1px solid var(--sidebar-border)" }}>
          <button
            onClick={() => { setProfileOpen(true); setSidebarOpen(false); }}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: ".625rem",
              background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)",
              borderRadius: 9, padding: ".5625rem .75rem", cursor: "pointer",
              transition: "all .15s", marginBottom: ".5rem",
            }}
          >
            <div style={{
              width: 30, height: 30, borderRadius: "50%",
              background: "linear-gradient(135deg, var(--accent), var(--accent-h))",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: ".7rem", fontWeight: 700, color: "#fff", flexShrink: 0,
            }}>{initials}</div>
            <div style={{ minWidth: 0, textAlign: "left", flex: 1 }}>
              <div style={{ fontSize: ".8rem", fontWeight: 600, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {userName ?? (role === "admin" ? "Admin" : "Driver")}
              </div>
              <div style={{ fontSize: ".65rem", color: "var(--sidebar-muted)", textTransform: "capitalize", marginTop: ".05rem" }}>{role}</div>
            </div>
            <ChevronRightIcon />
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            style={{
              width: "100%", background: "transparent",
              border: "1px solid rgba(255,255,255,.07)",
              color: "var(--sidebar-muted)", borderRadius: 8, padding: ".4375rem",
              fontSize: ".775rem", cursor: "pointer", transition: "all .15s", fontWeight: 500,
              display: "flex", alignItems: "center", justifyContent: "center", gap: ".4rem",
            }}
          >
            <LogOutIcon /> Sign out
          </button>
        </div>
      </aside>

      {/* ════════════════════════════════════════
          MAIN
      ════════════════════════════════════════ */}
      <div
        className="sr-main"
        style={{ flex: 1, marginLeft: 248, display: "flex", flexDirection: "column", minWidth: 0, height: "100dvh", overflow: "hidden" }}
      >
        {/* ── Topbar ── */}
        <header style={{
          height: 58, flexShrink: 0,
          background: scrolled ? "rgba(248,247,245,.95)" : "#fff",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "center", padding: "0 1.5rem", gap: "1rem",
          transition: "background .2s, box-shadow .2s",
          boxShadow: scrolled ? "0 1px 12px rgba(0,0,0,.06)" : "none",
          zIndex: 20,
        }}>
          {/* Hamburger */}
          <button
            className="sr-hamburger"
            onClick={() => setSidebarOpen((o) => !o)}
            style={{ background: "none", border: "none", cursor: "pointer", padding: ".375rem", display: "none", color: "var(--text-1)", borderRadius: 7, transition: "background .15s" }}
          >
            <MenuIcon />
          </button>

          {/* Breadcrumb */}
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: ".5rem" }}>
            {currentPage && (
              <span style={{ display: "flex", alignItems: "center", gap: ".5rem", fontWeight: 600, fontSize: ".9rem", color: "var(--text-1)", letterSpacing: "-.01em" }}>
                <span style={{ fontSize: "1rem" }}>{currentPage.icon}</span>
                <span>{currentPage.label}</span>
              </span>
            )}
          </div>

          {/* Right controls */}
          <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
            {/* Date badge */}
            <span
              className="sr-date"
              style={{ fontSize: ".78rem", color: "var(--text-3)", fontWeight: 500, display: "none", background: "var(--sand)", border: "1px solid var(--border)", borderRadius: 99, padding: ".25rem .75rem" }}
            >
              {new Date().toLocaleDateString("en-DZ", { weekday: "short", day: "numeric", month: "short" })}
            </span>

            {/* 🔔 Notifications */}
            <div ref={notifRef} style={{ position: "relative" }}>
              <button
                onClick={(e) => { e.stopPropagation(); setNotifOpen((o) => !o); setProfileOpen(false); }}
                style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: notifOpen ? "var(--sand)" : "#fff",
                  border: "1.5px solid var(--border)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", position: "relative", transition: "all .15s",
                  color: "var(--text-2)",
                }}
              >
                <BellIcon />
                {unread > 0 && (
                  <span style={{
                    position: "absolute", top: -2, right: -2,
                    width: 16, height: 16, borderRadius: "50%",
                    background: "var(--red)", color: "#fff",
                    fontSize: ".6rem", fontWeight: 700,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    border: "2px solid #fff",
                  }}>{unread}</span>
                )}
              </button>

              {notifOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    position: "absolute", top: "calc(100% + .5rem)", right: 0,
                    width: 368, background: "#fff",
                    border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)",
                    boxShadow: "var(--shadow-xl)", zIndex: 50,
                    animation: "fadeDown .2s cubic-bezier(.16,1,.3,1) both",
                    overflow: "hidden",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: ".875rem 1.25rem", borderBottom: "1px solid var(--border)", background: "var(--sand)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: ".625rem" }}>
                      <span style={{ fontWeight: 700, fontSize: ".9rem", color: "var(--text-1)" }}>Notifications</span>
                      {unread > 0 && (
                        <span style={{ fontSize: ".65rem", fontWeight: 700, background: "var(--red)", color: "#fff", borderRadius: 99, padding: ".1rem .5rem" }}>{unread} new</span>
                      )}
                    </div>
                    <button onClick={markAllRead} style={{ fontSize: ".775rem", fontWeight: 600, color: "var(--accent)", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: ".3rem" }}>
                      <CheckIcon /> Mark all read
                    </button>
                  </div>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, maxHeight: 340, overflowY: "auto" }}>
                    {notifs.map((n) => {
                      const isRead = n.read || readIds.has(n.id);
                      return (
                        <li
                          key={n.id}
                          onClick={() => setReadIds((prev) => new Set([...prev, n.id]))}
                          style={{
                            display: "flex", gap: ".875rem", padding: ".875rem 1.25rem",
                            borderBottom: "1px solid var(--border)", cursor: "pointer",
                            background: isRead ? "transparent" : "rgba(245,158,11,.04)",
                            transition: "background .15s",
                          }}
                        >
                          <div style={{
                            width: 34, height: 34, borderRadius: "50%",
                            background: isRead ? "var(--sand)" : "#fef3c7",
                            border: `1px solid ${isRead ? "var(--border)" : "#fde68a"}`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: ".85rem", flexShrink: 0,
                          }}>{n.icon}</div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: ".375rem" }}>
                              <span style={{ fontWeight: isRead ? 500 : 700, fontSize: ".855rem", color: "var(--text-1)" }}>{n.title}</span>
                              {!isRead && <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--accent)", flexShrink: 0 }} />}
                            </div>
                            <p style={{ fontSize: ".775rem", color: "var(--text-2)", marginTop: ".1rem", lineHeight: 1.5 }}>{n.body}</p>
                            <span style={{ fontSize: ".7rem", color: "var(--text-3)", marginTop: ".2rem", display: "block" }}>{n.time}</span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <div style={{ padding: ".625rem 1.25rem", background: "var(--sand)", borderTop: "1px solid var(--border)", textAlign: "center" }}>
                    <span style={{ fontSize: ".775rem", color: "var(--text-3)" }}>All caught up 🎉</span>
                  </div>
                </div>
              )}
            </div>

            {/* Avatar */}
            <button
              onClick={(e) => { e.stopPropagation(); setProfileOpen((o) => !o); setNotifOpen(false); }}
              style={{
                width: 36, height: 36, borderRadius: "50%",
                background: "linear-gradient(135deg, var(--accent), var(--accent-h))",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: ".75rem", fontWeight: 700, color: "#fff",
                cursor: "pointer", border: "2px solid #fff",
                boxShadow: "0 0 0 1.5px var(--border)",
                transition: "all .15s",
              }}
            >{initials}</button>
          </div>
        </header>

        {/* Page content */}
        <main
          className="sr-main-scroll"
          style={{ flex: 1, overflowY: "auto", padding: "1.75rem 2rem 3rem" }}
        >
          {children}
        </main>
      </div>

      {/* ════════════════════════════════════════
          PROFILE MODAL
      ════════════════════════════════════════ */}
      {profileOpen && (
        <div
          onClick={() => setProfileOpen(false)}
          style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem" }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%", maxWidth: 420,
              background: "#fff", borderRadius: "var(--radius-xl)",
              boxShadow: "var(--shadow-xl)", border: "1.5px solid var(--border)",
              animation: "scaleIn .25s cubic-bezier(.16,1,.3,1) both",
              overflow: "hidden",
            }}
          >
            {/* Banner */}
            <div style={{ height: 96, background: "var(--sidebar-bg)", position: "relative" }}>
              <div style={{
                position: "absolute", bottom: -28, left: "1.5rem",
                width: 56, height: 56, borderRadius: "50%",
                background: "linear-gradient(135deg, var(--accent), var(--accent-h))",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.2rem", fontWeight: 700, color: "#fff",
                border: "3px solid #fff", boxShadow: "var(--shadow)",
              }}>{initials}</div>
              <button
                onClick={() => setProfileOpen(false)}
                style={{
                  position: "absolute", top: ".75rem", right: ".75rem",
                  width: 28, height: 28, borderRadius: "50%",
                  background: "rgba(255,255,255,.12)", border: "none",
                  color: "#fff", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "background .15s",
                }}
              ><XIcon /></button>
            </div>

            {/* Body */}
            <div style={{ padding: "2.75rem 1.5rem 1.5rem" }}>
              <h2 style={{ fontWeight: 700, fontSize: "1.125rem", color: "var(--text-1)", marginBottom: ".125rem", letterSpacing: "-.02em" }}>
                {userName ?? (role === "admin" ? "Admin User" : "Driver User")}
              </h2>
              <p style={{ fontSize: ".8125rem", color: "var(--text-3)", textTransform: "capitalize", marginBottom: "1.5rem" }}>
                {role} account
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: ".625rem", marginBottom: "1.5rem" }}>
                {[
                  { icon: "✉️", label: "Email",  value: userEmail ?? "—" },
                  { icon: "🛡️", label: "Role",   value: role.charAt(0).toUpperCase() + role.slice(1) },
                  ...(userWilaya ? [{ icon: "📍", label: "Wilaya", value: `Wilaya ${userWilaya}` }] : []),
                  { icon: "🟢", label: "Status", value: "Active" },
                ].map((row) => (
                  <div key={row.label} style={{ display: "flex", alignItems: "center", gap: ".75rem", padding: ".625rem .875rem", background: "var(--sand)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                    <span style={{ fontSize: ".9rem", width: 18, textAlign: "center" }}>{row.icon}</span>
                    <span style={{ fontSize: ".775rem", color: "var(--text-3)", fontWeight: 500, width: 52, flexShrink: 0 }}>{row.label}</span>
                    <span style={{ fontSize: ".875rem", color: "var(--text-1)", fontWeight: 600 }}>{row.value}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: ".75rem" }}>
                {role === "driver" && (
                  <Link href={`/${locale}/driver/profile`} onClick={() => setProfileOpen(false)} style={{ flex: 1, textAlign: "center" }} className="btn btn-primary btn-sm">
                    Edit profile
                  </Link>
                )}
                <button type="button" onClick={handleSignOut} className="btn btn-ghost btn-sm" style={{ flex: 1 }}>
                  <LogOutIcon /> Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .sr-sidebar a:hover:not(.active) { color: rgba(255,255,255,.9) !important; }
        .sr-nav-item.active { color: #fff !important; }
        .sr-hamburger:hover { background: var(--sand) !important; }
        button[style*="rgba(255,255,255,.04)"]:hover { background: rgba(255,255,255,.08) !important; }
        button[style*="rgba(255,255,255,.07)"]:hover { background: rgba(255,255,255,.1) !important; color: rgba(255,255,255,.7) !important; }
      `}</style>
    </div>
  );
}
