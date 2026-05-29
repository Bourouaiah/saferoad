"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { formatDzd, formatDateTime } from "@/lib/i18n/format";

type Row = {
  id: string; occurredAt: string; plateNormalized: string;
  violationType: string; confidence: number; status: string;
  penaltyDzd: number; cameraId: string | null;
};

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  UNPAID:               { label: "Unpaid",       color: "#d97706",       bg: "#fef3c7" },
  PAID:                 { label: "Paid",          color: "#059669",       bg: "#d1fae5" },
  UNDER_REVIEW:         { label: "Under Review",  color: "#8b5cf6",       bg: "#ede9fe" },
  DISMISSED:            { label: "Dismissed",     color: "#6b7280",       bg: "#f3f4f6" },
  UNREGISTERED_VEHICLE: { label: "Unregistered",  color: "#ef4444",       bg: "#fee2e2" },
};

const RefreshIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
  </svg>
);
const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const FilterIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
  </svg>
);
const SpinnerIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin .7s linear infinite" }}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);

export default function AdminViolationsPage() {
  const params = useParams();
  const locale = (params?.locale as string) ?? "en";

  const navItems = [
    { icon: "📊", label: "Dashboard",  href: `/${locale}/admin/dashboard` },
    { icon: "⚠️", label: "Violations", href: `/${locale}/admin/violations` },
    { icon: "👥", label: "Drivers",    href: `/${locale}/admin/drivers` },
    { icon: "📁", label: "Exports",    href: `/${locale}/admin/exports` },
  ];

  const [items,   setItems]   = useState<Row[]>([]);
  const [plate,   setPlate]   = useState("");
  const [status,  setStatus]  = useState("");
  const [type,    setType]    = useState("");
  const [error,   setError]   = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy,    setBusy]    = useState<string | null>(null);

  async function load() {
    setLoading(true); setError(null);
    const qs = new URLSearchParams();
    if (plate)  qs.set("plate",  plate);
    if (status) qs.set("status", status);
    if (type)   qs.set("type",   type);
    const res = await fetch(`/api/admin/violations?${qs.toString()}`, { cache: "no-store" });
    if (!res.ok) { setError(`Failed: ${res.status}`); setLoading(false); return; }
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function setViolationStatus(id: string, to_status: "paid" | "under_review" | "dismissed") {
    setBusy(id);
    const res = await fetch(`/api/admin/violations/${id}/status`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ to_status }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error ?? `Failed: ${res.status}`);
      setBusy(null); return;
    }
    setBusy(null);
    await load();
  }

  const counts = {
    TOTAL:        items.length,
    UNPAID:       items.filter((i) => i.status === "UNPAID").length,
    PAID:         items.filter((i) => i.status === "PAID").length,
    UNDER_REVIEW: items.filter((i) => i.status === "UNDER_REVIEW").length,
    DISMISSED:    items.filter((i) => i.status === "DISMISSED").length,
  };

  const SUMMARY_PILLS = [
    { label: "Total",        value: counts.TOTAL,        color: "var(--text-1)",  bg: "var(--sand)",    icon: "📋" },
    { label: "Unpaid",       value: counts.UNPAID,       color: "#d97706",        bg: "#fef3c7",        icon: "⚠️" },
    { label: "Paid",         value: counts.PAID,         color: "#059669",        bg: "#d1fae5",        icon: "✅" },
    { label: "Under review", value: counts.UNDER_REVIEW, color: "#8b5cf6",        bg: "#ede9fe",        icon: "🔎" },
    { label: "Dismissed",    value: counts.DISMISSED,    color: "var(--text-3)",  bg: "var(--sand)",    icon: "🚫" },
  ];

  return (
    <DashboardLayout role="admin" locale={locale} navItems={navItems}>

      {/* ── Header ── */}
      <div className="fade-up" style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-1)", letterSpacing: "-.03em", marginBottom: ".25rem" }}>
              Violations
            </h1>
            <p style={{ color: "var(--text-2)", fontSize: ".9rem" }}>Review, filter and manage all traffic violations.</p>
          </div>
          <button
            onClick={load}
            disabled={loading}
            className="btn btn-ghost btn-sm"
            style={{ display: "flex", alignItems: "center", gap: ".4rem" }}
          >
            {loading ? <SpinnerIcon /> : <RefreshIcon />}
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      {/* ── Summary pills ── */}
      <div className="fade-up d2" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: ".875rem", marginBottom: "1.5rem" }}>
        {SUMMARY_PILLS.map((s) => (
          <div
            key={s.label}
            style={{
              background: "#fff", border: "1.5px solid var(--border)",
              borderRadius: "var(--radius)", padding: ".875rem 1rem",
              boxShadow: "var(--shadow-xs)", display: "flex", alignItems: "center", gap: ".75rem",
              transition: "transform .15s, box-shadow .15s",
            }}
            className="stat-card"
          >
            <div style={{ width: 36, height: 36, borderRadius: 9, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: ".9rem", flexShrink: 0 }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "1.1875rem", color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: ".72rem", color: "var(--text-3)", fontWeight: 500, marginTop: ".15rem" }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Filters ── */}
      <div className="fade-up d3" style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-sm)", overflow: "hidden", marginBottom: "1.5rem" }}>
        <div style={{ padding: ".875rem 1.25rem", borderBottom: "1px solid var(--border)", background: "var(--sand)", display: "flex", alignItems: "center", gap: ".5rem" }}>
          <FilterIcon />
          <h2 style={{ fontWeight: 700, fontSize: ".9rem", color: "var(--text-1)" }}>Filter Violations</h2>
        </div>
        <div style={{ padding: "1.125rem 1.25rem", display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "1rem", alignItems: "end" }}>
          {[
            { label: "Plate number",   value: plate,  onChange: setPlate,  placeholder: "e.g. 16412A", icon: "🚗" },
            { label: "Status",         value: status, onChange: setStatus, placeholder: "UNPAID / PAID / …", icon: "🏷️" },
            { label: "Violation type", value: type,   onChange: setType,   placeholder: "NO_SEATBELT / …", icon: "⚠️" },
          ].map((f) => (
            <div key={f.label}>
              <label style={{ display: "block", fontSize: ".775rem", fontWeight: 600, color: "var(--text-2)", marginBottom: ".3rem" }}>{f.label}</label>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: ".875rem", top: "50%", transform: "translateY(-50%)", fontSize: ".85rem", pointerEvents: "none" }}>{f.icon}</span>
                <input
                  type="text" placeholder={f.placeholder} value={f.value}
                  onChange={(e) => f.onChange(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && load()}
                  className="sr-field"
                  style={{ paddingLeft: "2.5rem" }}
                />
              </div>
            </div>
          ))}
          <button onClick={load} className="btn btn-primary" style={{ height: 44, display: "flex", alignItems: "center", gap: ".4rem" }}>
            <SearchIcon /> Apply
          </button>
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="error-box fade-in" style={{ marginBottom: "1.25rem" }}>
          <span>⚠️</span> {error}
          <button onClick={() => setError(null)} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#b91c1c", fontSize: "1rem", lineHeight: 1 }}>✕</button>
        </div>
      )}

      {/* ── Table ── */}
      <div className="fade-up d4" style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-sm)", overflow: "hidden" }}>

        {/* Header row */}
        <div style={{ display: "grid", gridTemplateColumns: "1.5fr 110px 130px 90px 140px 1fr", gap: ".625rem", padding: ".75rem 1.25rem", background: "var(--sand)", borderBottom: "1.5px solid var(--border)" }}>
          {["Plate / Type", "Date", "Penalty", "Conf.", "Status", "Actions"].map((h) => (
            <span key={h} style={{ fontSize: ".7rem", fontWeight: 700, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: ".08em" }}>{h}</span>
          ))}
        </div>

        {loading ? (
          <div style={{ padding: "4rem 2rem", textAlign: "center", color: "var(--text-3)" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: ".875rem" }}><SpinnerIcon /></div>
            <p style={{ fontSize: ".9rem", fontWeight: 500 }}>Loading violations…</p>
          </div>
        ) : items.length === 0 ? (
          <div style={{ padding: "5rem 2rem", textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📭</div>
            <h3 style={{ fontWeight: 700, color: "var(--text-1)", marginBottom: ".5rem" }}>No violations found</h3>
            <p style={{ color: "var(--text-3)", fontSize: ".9rem" }}>Try adjusting your filters or refresh.</p>
          </div>
        ) : (
          items.map((v, idx) => {
            const meta = STATUS_META[v.status] ?? STATUS_META.UNPAID;
            return (
              <div
                key={v.id}
                className="vrow"
                style={{
                  display: "grid", gridTemplateColumns: "1.5fr 110px 130px 90px 140px 1fr",
                  gap: ".625rem", padding: ".875rem 1.25rem",
                  borderBottom: "1px solid var(--border)", alignItems: "center",
                  animation: `fadeUp .35s cubic-bezier(.16,1,.3,1) ${idx * .025}s both`,
                }}
              >
                {/* Plate/Type */}
                <div>
                  <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: ".9rem", color: "var(--text-1)", letterSpacing: ".025em" }}>{v.plateNormalized}</div>
                  <div style={{ fontSize: ".72rem", color: "var(--text-3)", marginTop: ".1rem" }}>{v.violationType.replace(/_/g, " ")}</div>
                </div>
                {/* Date */}
                <div style={{ fontSize: ".78rem", color: "var(--text-2)" }}>
                  {new Date(v.occurredAt).toLocaleDateString("en-DZ", { day: "numeric", month: "short" })}
                </div>
                {/* Penalty */}
                <div style={{ fontWeight: 700, fontSize: ".875rem", color: "var(--text-1)" }}>
                  {formatDzd(locale, v.penaltyDzd)}
                </div>
                {/* Confidence */}
                <div>
                  <div style={{ fontSize: ".8rem", fontWeight: 700, color: v.confidence > .9 ? "var(--green)" : "#d97706", marginBottom: ".2rem" }}>{(v.confidence * 100).toFixed(0)}%</div>
                  <div style={{ height: 4, background: "var(--sand)", borderRadius: 99, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${v.confidence * 100}%`, background: v.confidence > .9 ? "var(--green)" : "#d97706", borderRadius: 99, transition: "width .5s" }} />
                  </div>
                </div>
                {/* Status */}
                <span style={{ display: "inline-flex", alignItems: "center", fontSize: ".7rem", fontWeight: 700, color: meta.color, background: meta.bg, borderRadius: 99, padding: ".25rem .75rem", whiteSpace: "nowrap", width: "fit-content" }}>
                  {meta.label}
                </span>
                {/* Actions */}
                <div style={{ display: "flex", gap: ".375rem", flexWrap: "wrap" }}>
                  {v.status !== "UNDER_REVIEW" && (
                    <button onClick={() => setViolationStatus(v.id, "under_review")} disabled={!!busy} style={actionBtnStyle("#8b5cf6", "#ede9fe", busy === v.id)}>
                      Review
                    </button>
                  )}
                  {v.status !== "DISMISSED" && (
                    <button onClick={() => setViolationStatus(v.id, "dismissed")} disabled={!!busy} style={actionBtnStyle("#6b7280", "#f3f4f6", busy === v.id)}>
                      Dismiss
                    </button>
                  )}
                  {v.status !== "PAID" && (
                    <button onClick={() => setViolationStatus(v.id, "paid")} disabled={!!busy} style={actionBtnStyle("#059669", "#d1fae5", busy === v.id)}>
                      ✓ Paid
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}

        {!loading && items.length > 0 && (
          <div style={{ padding: ".75rem 1.25rem", borderTop: "1px solid var(--border)", background: "var(--sand)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: ".78rem", color: "var(--text-3)", fontWeight: 500 }}>
              {items.length} violation{items.length !== 1 ? "s" : ""} found
            </span>
            <span style={{ fontSize: ".72rem", color: "var(--text-3)" }}>Last refreshed: {new Date().toLocaleTimeString("en-DZ", { hour: "2-digit", minute: "2-digit" })}</span>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </DashboardLayout>
  );
}

function actionBtnStyle(color: string, bg: string, disabled: boolean): React.CSSProperties {
  return {
    padding: ".25rem .625rem", borderRadius: 6, fontSize: ".72rem", fontWeight: 700,
    color, background: bg, border: `1px solid ${color}25`,
    cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? .5 : 1,
    transition: "all .15s", whiteSpace: "nowrap",
  };
}
