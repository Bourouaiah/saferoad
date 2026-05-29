import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

/* ── Helpers ── */
function StatCard({
  icon, label, value, sub, color = "var(--accent)", accent,
}: { icon: string; label: string; value: string | number; sub?: string; color?: string; accent?: string }) {
  return (
    <div style={{
      background: "#fff",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-lg)",
      padding: "1.5rem",
      boxShadow: "var(--shadow)",
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: color }} />
      <div style={{ width: 42, height: 42, borderRadius: 12, background: "var(--sand)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem", marginBottom: ".875rem" }}>
        {icon}
      </div>
      <div style={{ fontSize: "2rem", fontWeight: 700, color: accent ?? "var(--text-1)", lineHeight: 1, marginBottom: ".25rem" }}>{value}</div>
      <div style={{ fontSize: ".875rem", fontWeight: 500, color: "var(--text-2)" }}>{label}</div>
      {sub && <div style={{ fontSize: ".8rem", color: "var(--text-3)", marginTop: ".25rem" }}>{sub}</div>}
    </div>
  );
}

function ViolationItem({ plate, type, status, penalty, time, id }: {
  plate: string; type: string; status: string; penalty: number; time: Date; id: string;
}) {
  const isPaid = status === "PAID";
  const isUnderReview = status === "UNDER_REVIEW";
  const statusColor = isPaid ? "var(--green)" : isUnderReview ? "#7c3aed" : "#d97706";
  const statusBg   = isPaid ? "#ecfdf5"      : isUnderReview ? "#f5f3ff"  : "#fffbeb";
  const statusLabel = isPaid ? "Paid ✓"      : isUnderReview ? "Under review" : "Unpaid";

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "1rem",
      padding: ".875rem 1.25rem",
      borderBottom: "1px solid var(--border)",
      transition: "background .15s",
    }} className="vrow">
      <div style={{
        width: 38, height: 38, borderRadius: "50%",
        background: isPaid ? "#ecfdf5" : "#fffbeb",
        border: `1px solid ${isPaid ? "#a7f3d0" : "#fde68a"}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "1rem", flexShrink: 0,
      }}>
        {isPaid ? "✅" : "⚠️"}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: ".9375rem", color: "var(--text-1)" }}>{plate}</div>
        <div style={{ fontSize: ".8125rem", color: "var(--text-3)", marginTop: ".125rem" }}>
          {type.replace(/_/g, " ")} • {time.toLocaleDateString("en-DZ", { day: "numeric", month: "short", year: "numeric" })}
        </div>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ fontWeight: 700, fontSize: ".9375rem", color: isPaid ? "var(--green)" : "var(--text-1)", marginBottom: ".25rem" }}>
          {penalty.toLocaleString()} DZD
        </div>
        <span style={{ fontSize: ".75rem", fontWeight: 600, color: statusColor, background: statusBg, borderRadius: 99, padding: ".15rem .625rem", border: `1px solid ${statusColor}30` }}>
          {statusLabel}
        </span>
      </div>
    </div>
  );
}

/* ── Page ── */
export default async function DriverDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await auth();
  const userId  = (session as any)?.userId as string | undefined;
  const userName = (session as any)?.user?.name ?? "Driver";

  const [unpaid, paid, underReview, violations] = userId
    ? await Promise.all([
        prisma.violation.count({ where: { driverId: userId, status: "UNPAID"       as any } }).catch(() => 0),
        prisma.violation.count({ where: { driverId: userId, status: "PAID"         as any } }).catch(() => 0),
        prisma.violation.count({ where: { driverId: userId, status: "UNDER_REVIEW" as any } }).catch(() => 0),
        prisma.violation.findMany({
          where: { driverId: userId },
          orderBy: { occurredAt: "desc" },
          take: 8,
        }).catch(() => []),
      ])
    : [0, 0, 0, []];

  const totalFines  = violations.reduce((s, v) => s + v.penaltyDzd, 0);
  const paidFines   = violations.filter((v) => v.status === "PAID").reduce((s, v) => s + v.penaltyDzd, 0);
  const unpaidFines = violations.filter((v) => v.status !== "PAID").reduce((s, v) => s + v.penaltyDzd, 0);

  const navItems = [
    { icon: "🏠", label: "Dashboard",    href: `/${locale}/driver/dashboard` },
    { icon: "⚠️", label: "My Violations", href: `/${locale}/driver/violations` },
    { icon: "💳", label: "Payments",      href: `/${locale}/driver/payments` },
    { icon: "👤", label: "Profile",       href: `/${locale}/driver/profile` },
  ];

  const TIPS = [
    { icon: "🚦", text: "Always respect traffic lights — cameras operate 24/7." },
    { icon: "📱", text: "Using your phone while driving results in a 15,000 DZD fine." },
    { icon: "🪑", text: "Seatbelts save lives. Buckle up before every journey." },
    { icon: "🏎️", text: "Speed limits are enforced on all major highways." },
  ];

  return (
    <DashboardLayout role="driver" userName={userName} locale={locale} navItems={navItems}>

      {/* ── Header ── */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "1.625rem", fontWeight: 700, color: "var(--text-1)", letterSpacing: "-.02em", marginBottom: ".25rem" }}>
              Welcome back, {userName} 👋
            </h1>
            <p style={{ color: "var(--text-2)", fontSize: ".9375rem" }}>
              Here's your driving record summary.
            </p>
          </div>
          <Link href={`/${locale}/driver/violations`} className="btn btn-primary btn-sm">
            View violations →
          </Link>
        </div>
      </div>

      {/* ── Stats ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1.25rem", marginBottom: "2rem" }}>
        <StatCard icon="⚠️"  label="Unpaid fines"    value={unpaid}      sub="Action required"      color="#d97706" accent="#d97706" />
        <StatCard icon="✅"  label="Paid fines"       value={paid}        sub="Completed"            color="var(--green)"  />
        <StatCard icon="🔎"  label="Under review"     value={underReview} sub="Awaiting decision"    color="#7c3aed" />
        <StatCard icon="💰"  label="Total due (DZD)"  value={unpaidFines.toLocaleString()} sub="Outstanding balance" color="#dc2626" accent="#dc2626" />
      </div>

      {/* ── Middle grid ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "1.25rem", marginBottom: "2rem" }}>

        {/* Violations list */}
        <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow)", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--border)" }}>
            <div>
              <h2 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-1)" }}>My Violations</h2>
              <p style={{ fontSize: ".8125rem", color: "var(--text-3)", marginTop: ".125rem" }}>Most recent 8 records</p>
            </div>
            <Link href={`/${locale}/driver/violations`} style={{ fontSize: ".8125rem", fontWeight: 600, color: "var(--accent)", textDecoration: "none" }}>
              See all →
            </Link>
          </div>

          {violations.length ? (
            violations.map((v) => (
              <ViolationItem
                key={v.id}
                id={v.id}
                plate={v.plateNormalized}
                type={v.violationType}
                status={v.status}
                penalty={v.penaltyDzd}
                time={v.occurredAt}
              />
            ))
          ) : (
            <div style={{ padding: "3rem 2rem", textAlign: "center" }}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🎉</div>
              <h3 style={{ fontWeight: 700, color: "var(--text-1)", marginBottom: ".5rem" }}>Clean record!</h3>
              <p style={{ color: "var(--text-3)", fontSize: ".9rem" }}>
                You have no violations on file. Keep driving safely!
              </p>
            </div>
          )}
        </div>

        {/* Right panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

          {/* Finance card */}
          <div style={{ background: "var(--text-1)", borderRadius: "var(--radius-lg)", padding: "1.5rem", color: "#fff" }}>
            <div style={{ fontSize: ".75rem", color: "rgba(255,255,255,.4)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: ".5rem" }}>
              Fine Summary
            </div>
            <div style={{ fontSize: "1.625rem", fontWeight: 700 }}>
              {totalFines.toLocaleString()} <span style={{ fontSize: ".9rem", opacity: .5 }}>DZD</span>
            </div>
            <div style={{ fontSize: ".8125rem", color: "rgba(255,255,255,.45)", marginBottom: "1.25rem" }}>Total across all violations</div>
            <div style={{ height: 1, background: "rgba(255,255,255,.1)", marginBottom: "1.25rem" }} />
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: ".75rem", color: "rgba(255,255,255,.45)" }}>Paid</div>
                <div style={{ fontWeight: 700, color: "#34d399" }}>{paidFines.toLocaleString()} DZD</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: ".75rem", color: "rgba(255,255,255,.45)" }}>Outstanding</div>
                <div style={{ fontWeight: 700, color: "#fbbf24" }}>{unpaidFines.toLocaleString()} DZD</div>
              </div>
            </div>
            {unpaid > 0 && (
              <Link href={`/${locale}/driver/payments`} style={{
                display: "block", marginTop: "1.25rem",
                background: "var(--accent)", color: "#fff",
                textAlign: "center", borderRadius: 8, padding: ".625rem",
                fontWeight: 700, fontSize: ".875rem", textDecoration: "none",
                transition: "opacity .15s",
              }}>
                Pay now →
              </Link>
            )}
          </div>

          {/* Compliance score */}
          <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow)", padding: "1.25rem" }}>
            <h2 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-1)", marginBottom: ".25rem" }}>
              Compliance Score
            </h2>
            <p style={{ fontSize: ".8125rem", color: "var(--text-3)", marginBottom: "1rem" }}>Based on your violation history</p>
            {(() => {
              const total = paid + unpaid + underReview;
              const score = total === 0 ? 100 : Math.max(0, Math.round(100 - (unpaid / Math.max(total, 1)) * 100));
              const color = score >= 80 ? "var(--green)" : score >= 50 ? "#d97706" : "#dc2626";
              const label = score >= 80 ? "Excellent" : score >= 50 ? "Moderate" : "Needs attention";
              return (
                <>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: ".5rem" }}>
                    <span style={{ fontSize: "1.5rem", fontWeight: 700, color }}>{score}%</span>
                    <span style={{ fontSize: ".8rem", fontWeight: 600, color, background: color + "18", borderRadius: 99, padding: ".25rem .75rem" }}>{label}</span>
                  </div>
                  <div style={{ height: 8, background: "var(--sand)", borderRadius: 99, overflow: "hidden", border: "1px solid var(--border)" }}>
                    <div style={{ height: "100%", width: `${score}%`, background: color, borderRadius: 99, transition: "width 1s ease" }} />
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* ── Safety Tips ── */}
      <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow)", overflow: "hidden" }}>
        <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--border)" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-1)" }}>🛡️ Road Safety Tips</h2>
          <p style={{ fontSize: ".8125rem", color: "var(--text-3)", marginTop: ".125rem" }}>Stay violation-free on Algeria's roads</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 0 }}>
          {TIPS.map((tip, i) => (
            <div key={i} style={{
              padding: "1.25rem 1.5rem",
              borderRight: i < TIPS.length - 1 ? "1px solid var(--border)" : "none",
              display: "flex", gap: ".875rem", alignItems: "flex-start",
            }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--sand)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0 }}>
                {tip.icon}
              </div>
              <p style={{ fontSize: ".875rem", color: "var(--text-2)", lineHeight: 1.6 }}>{tip.text}</p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .vrow:hover { background: var(--sand) !important; }
      `}</style>
    </DashboardLayout>
  );
}
