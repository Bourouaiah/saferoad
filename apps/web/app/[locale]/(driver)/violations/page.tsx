"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { formatDzd, formatDateTime } from "@/lib/i18n/format";
import Link from "next/link";

type Item = {
  id: string;
  occurredAt: string;
  violationType: string;
  confidence: number;
  status: string;
  penaltyDzd: number;
  plate: string;
  cameraId: string | null;
  evidenceUrl: string;
};

const STATUS_META: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  UNPAID:               { label: "Unpaid",       color: "#d97706", bg: "#fffbeb", icon: "⚠️" },
  PAID:                 { label: "Paid",          color: "#059669", bg: "#ecfdf5", icon: "✅" },
  UNDER_REVIEW:         { label: "Under Review",  color: "#7c3aed", bg: "#f5f3ff", icon: "🔎" },
  DISMISSED:            { label: "Dismissed",     color: "#6b7280", bg: "#f9fafb", icon: "🚫" },
  UNREGISTERED_VEHICLE: { label: "Unregistered",  color: "#dc2626", bg: "#fef2f2", icon: "🚗" },
};

export default function DriverViolationsPage() {
  const params = useParams();
  const locale = (params?.locale as string) ?? "en";

  const navItems = [
    { icon: "🏠", label: "Dashboard",     href: `/${locale}/driver/dashboard` },
    { icon: "⚠️", label: "My Violations", href: `/${locale}/driver/violations` },
    { icon: "💳", label: "Payments",      href: `/${locale}/driver/payments` },
    { icon: "👤", label: "Profile",       href: `/${locale}/driver/profile` },
  ];

  const [items,   setItems]   = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);
  const [filter,  setFilter]  = useState<"ALL" | "UNPAID" | "PAID" | "UNDER_REVIEW">("ALL");
  const [search,  setSearch]  = useState("");

  const totalUnpaid = useMemo(
    () => items.filter((i) => i.status === "UNPAID").reduce((s, i) => s + i.penaltyDzd, 0),
    [items],
  );
  const totalPaid = useMemo(
    () => items.filter((i) => i.status === "PAID").reduce((s, i) => s + i.penaltyDzd, 0),
    [items],
  );

  const filtered = useMemo(() => {
    let list = filter === "ALL" ? items : items.filter((i) => i.status === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((i) => i.plate?.toLowerCase().includes(q) || i.violationType.toLowerCase().includes(q));
    }
    return list;
  }, [items, filter, search]);

  async function load() {
    setLoading(true); setError(null);
    const res = await fetch("/api/violations");
    if (!res.ok) { setError(`Failed: ${res.status}`); setLoading(false); return; }
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const TAB_COUNTS: Record<string, number> = {
    ALL:          items.length,
    UNPAID:       items.filter((i) => i.status === "UNPAID").length,
    PAID:         items.filter((i) => i.status === "PAID").length,
    UNDER_REVIEW: items.filter((i) => i.status === "UNDER_REVIEW").length,
  };

  return (
    <DashboardLayout role="driver" locale={locale} navItems={navItems}>

      {/* ── Header ── */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-1)", letterSpacing: "-.02em", marginBottom: ".25rem" }}>
          My Violations
        </h1>
        <p style={{ color: "var(--text-2)", fontSize: ".9375rem" }}>
          Track and manage all your recorded traffic violations.
        </p>
      </div>

      {/* ── Summary strip ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem", marginBottom: "1.75rem" }}>
        {[
          { label: "Total violations", value: items.length, color: "var(--text-1)", icon: "📋" },
          { label: "Unpaid fines",     value: formatDzd(locale, totalUnpaid), color: "#d97706", icon: "⚠️" },
          { label: "Total paid",       value: formatDzd(locale, totalPaid),   color: "var(--green)", icon: "✅" },
          { label: "Under review",     value: TAB_COUNTS.UNDER_REVIEW,        color: "#7c3aed", icon: "🔎" },
        ].map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "1rem 1.25rem", boxShadow: "var(--shadow-sm)", display: "flex", alignItems: "center", gap: ".75rem" }}>
            <span style={{ fontSize: "1.25rem" }}>{s.icon}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: "1.1rem", color: s.color }}>{s.value}</div>
              <div style={{ fontSize: ".78rem", color: "var(--text-3)", fontWeight: 500 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Filter tabs + search ── */}
      <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow)", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)", flexWrap: "wrap" }}>
          {/* Tabs */}
          <div style={{ display: "flex", gap: ".375rem", flexWrap: "wrap" }}>
            {(["ALL", "UNPAID", "PAID", "UNDER_REVIEW"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                style={{
                  padding: ".375rem .875rem", borderRadius: 8,
                  fontSize: ".8125rem", fontWeight: 600, cursor: "pointer", transition: "all .15s",
                  background: filter === t ? "var(--text-1)" : "var(--sand)",
                  color:      filter === t ? "#fff"          : "var(--text-2)",
                  border:     filter === t ? "none"          : "1px solid var(--border)",
                }}
              >
                {t.replace("_", " ")} <span style={{ opacity: .65 }}>({TAB_COUNTS[t]})</span>
              </button>
            ))}
          </div>
          {/* Search */}
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: ".75rem", top: "50%", transform: "translateY(-50%)", fontSize: ".875rem", color: "var(--text-3)" }}>🔍</span>
            <input
              type="text" placeholder="Search plate or type…" value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                paddingLeft: "2.25rem", paddingRight: ".875rem", paddingTop: ".4375rem", paddingBottom: ".4375rem",
                border: "1px solid var(--border)", borderRadius: 8, fontSize: ".875rem",
                color: "var(--text-1)", background: "var(--sand)", outline: "none",
                width: 220,
              }}
            />
          </div>
        </div>

        {/* ── Table header ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 160px 100px 120px 80px", gap: "1rem", padding: ".625rem 1.25rem", background: "var(--sand)", borderBottom: "1px solid var(--border)" }}>
          {["Plate / Type", "Date & Time", "Confidence", "Penalty", "Status"].map((h) => (
            <span key={h} style={{ fontSize: ".72rem", fontWeight: 700, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: ".06em" }}>{h}</span>
          ))}
        </div>

        {/* ── Rows ── */}
        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--text-3)" }}>
            <div style={{ fontSize: "1.5rem", marginBottom: ".5rem", animation: "spin .8s linear infinite", display: "inline-block" }}>⟳</div>
            <p>Loading violations…</p>
          </div>
        ) : error ? (
          <div style={{ padding: "2rem 1.5rem" }}>
            <div className="error-box"><span>⚠️</span> {error}</div>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "4rem 2rem", textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🎉</div>
            <h3 style={{ fontWeight: 700, color: "var(--text-1)", marginBottom: ".5rem" }}>
              {filter === "ALL" ? "No violations yet" : `No ${filter.toLowerCase()} violations`}
            </h3>
            <p style={{ color: "var(--text-3)", fontSize: ".9rem" }}>Keep driving safely!</p>
          </div>
        ) : (
          filtered.map((v) => {
            const meta = STATUS_META[v.status] ?? STATUS_META.UNPAID;
            return (
              <div key={v.id} className="vrow" style={{
                display: "grid", gridTemplateColumns: "1fr 160px 100px 120px 80px",
                gap: "1rem", padding: ".875rem 1.25rem",
                borderBottom: "1px solid var(--border)", alignItems: "center",
                transition: "background .15s",
              }}>
                <div>
                  <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: ".9375rem", color: "var(--text-1)" }}>
                    {v.plate ?? "—"}
                  </div>
                  <div style={{ fontSize: ".78rem", color: "var(--text-3)", marginTop: ".15rem" }}>
                    {v.violationType.replace(/_/g, " ")}
                  </div>
                </div>
                <div style={{ fontSize: ".8125rem", color: "var(--text-2)" }}>
                  {formatDateTime(locale, v.occurredAt)}
                </div>
                <div>
                  <div style={{ fontSize: ".8125rem", fontWeight: 600, color: "var(--text-1)" }}>
                    {(v.confidence * 100).toFixed(0)}%
                  </div>
                  <div style={{ height: 4, borderRadius: 99, background: "var(--sand)", marginTop: ".25rem", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${v.confidence * 100}%`, background: v.confidence > .9 ? "var(--green)" : "#d97706", borderRadius: 99 }} />
                  </div>
                </div>
                <div style={{ fontWeight: 700, fontSize: ".9rem", color: "var(--text-1)" }}>
                  {formatDzd(locale, v.penaltyDzd)}
                </div>
                <span style={{ fontSize: ".75rem", fontWeight: 700, color: meta.color, background: meta.bg, borderRadius: 99, padding: ".25rem .625rem", border: `1px solid ${meta.color}30`, whiteSpace: "nowrap" }}>
                  {meta.icon} {meta.label}
                </span>
              </div>
            );
          })
        )}

        {/* Footer */}
        {!loading && filtered.length > 0 && (
          <div style={{ padding: ".75rem 1.25rem", borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: ".8rem", color: "var(--text-3)" }}>{filtered.length} violation{filtered.length !== 1 ? "s" : ""} shown</span>
            <Link href={`/${locale}/driver/payments`} className="btn btn-accent btn-sm">
              Pay outstanding →
            </Link>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } } .vrow:hover { background: var(--sand) !important; }`}</style>
    </DashboardLayout>
  );
}
