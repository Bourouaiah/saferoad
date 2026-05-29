import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

/* ── Icons ── */
const TrendUpIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
  </svg>
);
const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);

/* ── Stat Card ── */
function StatCard({
  icon, label, value, sub, color, colorBg, trend,
}: {
  icon: string; label: string; value: string | number;
  sub?: string; color: string; colorBg: string; trend?: string;
}) {
  return (
    <div
      className="stat-card fade-up"
      style={{
        background: "#fff",
        border: "1.5px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        padding: "1.375rem 1.25rem",
        boxShadow: "var(--shadow-sm)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* top accent line */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: color, borderRadius: "var(--radius-lg) var(--radius-lg) 0 0" }} />

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1rem" }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: colorBg,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.25rem",
        }}>{icon}</div>
        {trend && (
          <span style={{ display: "flex", alignItems: "center", gap: ".25rem", fontSize: ".7rem", fontWeight: 700, color: "var(--green)", background: "var(--green-bg)", borderRadius: 99, padding: ".2rem .5rem" }}>
            <TrendUpIcon /> {trend}
          </span>
        )}
      </div>

      <div style={{ fontSize: "2.125rem", fontWeight: 800, color: "var(--text-1)", lineHeight: 1, marginBottom: ".3rem", letterSpacing: "-.03em", animation: "countUp .6s cubic-bezier(.16,1,.3,1) both" }}>{value}</div>
      <div style={{ fontSize: ".8125rem", fontWeight: 600, color: "var(--text-2)" }}>{label}</div>
      {sub && <div style={{ fontSize: ".75rem", color: "var(--text-3)", marginTop: ".2rem" }}>{sub}</div>}
    </div>
  );
}

/* ── Violation Row ── */
function ViolationRow({ plate, type, status, penalty, wilaya, time }: {
  plate: string; type: string; status: string; penalty: number; wilaya?: number; time: Date;
}) {
  const meta: Record<string, { label: string; color: string; bg: string }> = {
    PAID:         { label: "Paid",         color: "var(--green)",  bg: "var(--green-bg)" },
    UNPAID:       { label: "Unpaid",       color: "#d97706",       bg: "#fef3c7" },
    UNDER_REVIEW: { label: "Under Review", color: "var(--purple)", bg: "var(--purple-bg)" },
    DISMISSED:    { label: "Dismissed",    color: "var(--text-3)", bg: "var(--sand)" },
  };
  const m = meta[status] ?? meta.UNPAID;
  return (
    <div
      className="vrow"
      style={{
        display: "flex", alignItems: "center", gap: "1rem",
        padding: ".875rem 1.25rem",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: 9, background: "var(--sand)", border: "1px solid var(--border)",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: ".9rem", flexShrink: 0,
      }}>🚗</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: ".9rem", color: "var(--text-1)", letterSpacing: ".02em" }}>{plate}</div>
        <div style={{ fontSize: ".775rem", color: "var(--text-3)", marginTop: ".1rem" }}>
          {type.replace(/_/g, " ")} {wilaya ? `· Wilaya ${wilaya}` : ""} · {time.toLocaleDateString("en-DZ", { day: "numeric", month: "short" })}
        </div>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ fontWeight: 700, fontSize: ".9rem", color: "var(--text-1)", marginBottom: ".25rem" }}>
          {penalty.toLocaleString()} <span style={{ fontSize: ".7rem", color: "var(--text-3)", fontWeight: 500 }}>DZD</span>
        </div>
        <span style={{ fontSize: ".7rem", fontWeight: 700, color: m.color, background: m.bg, borderRadius: 99, padding: ".175rem .625rem" }}>
          {m.label}
        </span>
      </div>
    </div>
  );
}

/* ── Page ── */
export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await auth();
  const userName = (session as any)?.user?.name ?? "Admin";

  const [todayTotal, unpaid, paid, underReview, recentViolations, totalDrivers] = await Promise.all([
    prisma.violation.count({ where: { occurredAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } }).catch(() => 0),
    prisma.violation.count({ where: { status: "UNPAID" as any } }).catch(() => 0),
    prisma.violation.count({ where: { status: "PAID" as any } }).catch(() => 0),
    prisma.violation.count({ where: { status: "UNDER_REVIEW" as any } }).catch(() => 0),
    prisma.violation.findMany({ orderBy: { occurredAt: "desc" }, take: 8 }).catch(() => []),
    prisma.user.count().catch(() => 0),
  ]);

  const navItems = [
    { icon: "📊", label: "Dashboard",  href: `/${locale}/admin/dashboard` },
    { icon: "⚠️", label: "Violations", href: `/${locale}/admin/violations` },
    { icon: "👥", label: "Drivers",    href: `/${locale}/admin/drivers` },
    { icon: "📁", label: "Exports",    href: `/${locale}/admin/exports` },
  ];

  const QUICK_ACTIONS = [
    { icon: "⚠️", label: "Log violation",  href: `/${locale}/admin/violations`, color: "var(--accent)",  bg: "var(--accent-s)" },
    { icon: "👥", label: "View drivers",   href: `/${locale}/admin/drivers`,    color: "var(--purple)", bg: "var(--purple-bg)" },
    { icon: "📥", label: "Export report",  href: `/${locale}/admin/exports`,    color: "var(--green)",  bg: "var(--green-bg)" },
    { icon: "🔍", label: "Search plates",  href: `/${locale}/admin/violations`, color: "var(--blue)",   bg: "var(--blue-bg)" },
  ];

  const RECENT_ACTIVITY = [
    { icon: "📷", text: "Camera #04 flagged 3 speeding violations",      time: "2 min ago",  dot: "var(--red)" },
    { icon: "✅", text: "Officer Benali marked 5 violations as reviewed", time: "18 min ago", dot: "var(--green)" },
    { icon: "💸", text: "Fine payment received – plate 16412A",           time: "1 hr ago",   dot: "var(--accent)" },
    { icon: "🗂️", text: "Monthly report exported by admin",               time: "3 hr ago",   dot: "var(--blue)" },
    { icon: "🚨", text: "New camera registered in Oran (31)",             time: "Yesterday",  dot: "var(--purple)" },
  ];

  const totalFinesDzd = recentViolations.reduce((s, v) => s + v.penaltyDzd, 0);
  const greetingHour = new Date().getHours();
  const greeting = greetingHour < 12 ? "Good morning" : greetingHour < 17 ? "Good afternoon" : "Good evening";

  return (
    <DashboardLayout role="admin" userName={userName} locale={locale} navItems={navItems}>

      {/* ── Page header ── */}
      <div className="fade-up" style={{ marginBottom: "1.75rem" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "1.625rem", fontWeight: 800, color: "var(--text-1)", letterSpacing: "-.03em", marginBottom: ".25rem", lineHeight: 1.2 }}>
              {greeting}, {userName} 👋
            </h1>
            <p style={{ color: "var(--text-2)", fontSize: ".9rem", display: "flex", alignItems: "center", gap: ".5rem" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--green)", display: "inline-block", animation: "pulseGlow 2s ease-in-out infinite" }} />
              Algeria's traffic network — live
            </p>
          </div>
          <Link href={`/${locale}/admin/violations`} className="btn btn-primary btn-sm" style={{ display: "flex", alignItems: "center", gap: ".4rem" }}>
            All violations <ArrowRightIcon />
          </Link>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "1.125rem", marginBottom: "1.75rem" }}>
        <StatCard icon="⚠️"  label="Today's violations" value={todayTotal}   sub="Across 58 wilayas"    color="var(--accent)"  colorBg="var(--accent-s)"   trend="+12%" />
        <StatCard icon="💸"  label="Unpaid fines"        value={unpaid}       sub="Awaiting payment"     color="var(--red)"     colorBg="var(--red-bg)"              />
        <StatCard icon="✅"  label="Paid fines"           value={paid}         sub="Total collected"      color="var(--green)"   colorBg="var(--green-bg)"   trend="+8%" />
        <StatCard icon="🔎"  label="Under review"         value={underReview}  sub="Pending officer"      color="var(--purple)"  colorBg="var(--purple-bg)"           />
        <StatCard icon="👥"  label="Drivers"              value={totalDrivers} sub="Platform accounts"    color="var(--blue)"    colorBg="var(--blue-bg)"             />
      </div>

      {/* ── Middle row ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "1.25rem", marginBottom: "1.75rem" }}>

        {/* Recent violations */}
        <div className="fade-up d2" style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-sm)", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)", background: "var(--sand)" }}>
            <div>
              <h2 style={{ fontWeight: 700, fontSize: ".9375rem", color: "var(--text-1)" }}>Recent Violations</h2>
              <p style={{ fontSize: ".75rem", color: "var(--text-3)", marginTop: ".1rem" }}>Latest 8 detections</p>
            </div>
            <Link href={`/${locale}/admin/violations`} style={{ fontSize: ".78rem", fontWeight: 600, color: "var(--accent)", textDecoration: "none", display: "flex", alignItems: "center", gap: ".3rem" }}>
              See all <ArrowRightIcon />
            </Link>
          </div>
          {recentViolations.length ? (
            recentViolations.map((v) => (
              <ViolationRow
                key={v.id}
                plate={v.plateNormalized}
                type={v.violationType}
                status={v.status}
                penalty={v.penaltyDzd}
                wilaya={v.plateWilayaCode ?? undefined}
                time={v.occurredAt}
              />
            ))
          ) : (
            <div style={{ padding: "3.5rem 2rem", textAlign: "center", color: "var(--text-3)" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: ".75rem" }}>📭</div>
              <p style={{ fontWeight: 600, color: "var(--text-2)", marginBottom: ".375rem" }}>No violations yet</p>
              <p style={{ fontSize: ".875rem" }}>Violations will appear here as they are logged.</p>
            </div>
          )}
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.125rem" }}>

          {/* Quick actions */}
          <div className="fade-up d3" style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-sm)", padding: "1.125rem" }}>
            <h2 style={{ fontWeight: 700, fontSize: ".9375rem", color: "var(--text-1)", marginBottom: ".875rem" }}>Quick Actions</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".625rem" }}>
              {QUICK_ACTIONS.map((a) => (
                <Link
                  key={a.label}
                  href={a.href}
                  style={{
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                    gap: ".375rem", padding: ".875rem .5rem", borderRadius: "var(--radius)",
                    background: a.bg, border: `1.5px solid ${a.color}30`,
                    textDecoration: "none", transition: "all .18s", textAlign: "center",
                  }}
                  className="qa-btn"
                >
                  <span style={{ fontSize: "1.375rem" }}>{a.icon}</span>
                  <span style={{ fontSize: ".73rem", fontWeight: 600, color: a.color }}>{a.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Revenue card */}
          <div className="fade-up d4" style={{
            background: "linear-gradient(135deg, var(--sidebar-bg) 0%, #1a1f2e 100%)",
            borderRadius: "var(--radius-lg)", padding: "1.375rem",
            color: "#fff", border: "1px solid rgba(255,255,255,.06)",
          }}>
            <div style={{ fontSize: ".7rem", color: "rgba(255,255,255,.45)", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: ".5rem" }}>
              Recent Revenue
            </div>
            <div style={{ fontSize: "1.875rem", fontWeight: 800, letterSpacing: "-.03em", marginBottom: ".25rem" }}>
              {totalFinesDzd.toLocaleString()} <span style={{ fontSize: ".9rem", fontWeight: 400, opacity: .5 }}>DZD</span>
            </div>
            <div style={{ fontSize: ".775rem", color: "rgba(255,255,255,.4)", marginBottom: "1.25rem" }}>From last 8 violations</div>

            <div style={{ height: 1, background: "rgba(255,255,255,.08)", marginBottom: "1rem" }} />

            {/* Mini bars */}
            <div style={{ display: "flex", gap: ".375rem", height: 36, alignItems: "flex-end", marginBottom: "1rem" }}>
              {[60, 80, 45, 90, 70, 85, 55].map((h, i) => (
                <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 3, background: i === 6 ? "var(--accent)" : "rgba(255,255,255,.15)", transition: "height .3s" }} />
              ))}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: ".7rem", color: "rgba(255,255,255,.4)" }}>Collected</div>
                <div style={{ fontWeight: 700, color: "#34d399", fontSize: ".9rem" }}>{paid} paid</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: ".7rem", color: "rgba(255,255,255,.4)" }}>Pending</div>
                <div style={{ fontWeight: 700, color: "#fbbf24", fontSize: ".9rem" }}>{unpaid} unpaid</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Activity Feed ── */}
      <div className="fade-up d5" style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-sm)", overflow: "hidden" }}>
        <div style={{ padding: ".875rem 1.25rem", borderBottom: "1px solid var(--border)", background: "var(--sand)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h2 style={{ fontWeight: 700, fontSize: ".9375rem", color: "var(--text-1)" }}>Activity Feed</h2>
            <p style={{ fontSize: ".75rem", color: "var(--text-3)", marginTop: ".1rem" }}>Platform events — last 24 hours</p>
          </div>
          <span style={{ fontSize: ".7rem", color: "var(--text-3)", background: "var(--muted)", border: "1px solid var(--border)", borderRadius: 99, padding: ".2rem .625rem", fontWeight: 600 }}>LIVE</span>
        </div>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {RECENT_ACTIVITY.map((a, i) => (
            <li key={i} style={{
              display: "flex", alignItems: "center", gap: "1rem",
              padding: ".8rem 1.25rem",
              borderBottom: i < RECENT_ACTIVITY.length - 1 ? "1px solid var(--border)" : "none",
              transition: "background .12s",
            }} className="vrow">
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: a.dot, flexShrink: 0 }} />
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--sand)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: ".85rem", flexShrink: 0 }}>
                {a.icon}
              </div>
              <span style={{ flex: 1, fontSize: ".875rem", color: "var(--text-1)" }}>{a.text}</span>
              <span style={{ fontSize: ".72rem", color: "var(--text-3)", flexShrink: 0, whiteSpace: "nowrap" }}>{a.time}</span>
            </li>
          ))}
        </ul>
      </div>

      <style>{`
        .qa-btn:hover { transform: translateY(-1px); filter: brightness(0.97); }
      `}</style>
    </DashboardLayout>
  );
}
