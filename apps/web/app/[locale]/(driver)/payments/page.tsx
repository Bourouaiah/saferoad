"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { formatDzd, formatDateTime } from "@/lib/i18n/format";
import Link from "next/link";

type Item = {
  id: string;
  occurredAt: string;
  status: string;
  penaltyDzd: number;
  plate: string;
  violationType: string;
};

export default function DriverPaymentsPage() {
  const params = useParams();
  const locale = (params?.locale as string) ?? "en";

  const navItems = [
    { icon: "🏠", label: "Dashboard",     href: `/${locale}/driver/dashboard` },
    { icon: "⚠️", label: "My Violations", href: `/${locale}/driver/violations` },
    { icon: "💳", label: "Payments",      href: `/${locale}/driver/payments` },
    { icon: "👤", label: "Profile",       href: `/${locale}/driver/profile` },
  ];

  const [items,   setItems]   = useState<Item[]>([]);
  const [error,   setError]   = useState<string | null>(null);
  const [busyId,  setBusyId]  = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true); setError(null);
    const res = await fetch("/api/violations");
    if (!res.ok) { setError(`Failed: ${res.status}`); setLoading(false); return; }
    const data = await res.json();
    const all = (data.items ?? []) as any[];
    setItems(all.map((v) => ({
      id: v.id, occurredAt: v.occurredAt, status: v.status,
      penaltyDzd: v.penaltyDzd, plate: v.plate, violationType: v.violationType,
    })));
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function pay(id: string) {
    setBusyId(id); setError(null); setSuccess(null);
    const res = await fetch(`/api/violations/${id}/pay`, { method: "POST" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error ?? `Payment failed: ${res.status}`);
      setBusyId(null);
      return;
    }
    setSuccess("Payment successful! Your fine has been marked as paid.");
    setBusyId(null);
    await load();
  }

  const unpaid = useMemo(() => items.filter((i) => i.status === "UNPAID"), [items]);
  const paid   = useMemo(() => items.filter((i) => i.status === "PAID"),   [items]);
  const totalDue = useMemo(() => unpaid.reduce((s, i) => s + i.penaltyDzd, 0), [unpaid]);
  const totalPaidAmt = useMemo(() => paid.reduce((s, i) => s + i.penaltyDzd, 0), [paid]);

  return (
    <DashboardLayout role="driver" locale={locale} navItems={navItems}>

      {/* ── Header ── */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-1)", letterSpacing: "-.02em", marginBottom: ".25rem" }}>
          Payments
        </h1>
        <p style={{ color: "var(--text-2)", fontSize: ".9375rem" }}>
          Pay outstanding fines securely and view your payment history.
        </p>
      </div>

      {/* ── Balance cards ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.25rem", marginBottom: "2rem" }}>
        <div style={{ background: unpaid.length ? "#fffbeb" : "#ecfdf5", border: `1px solid ${unpaid.length ? "#fde68a" : "#a7f3d0"}`, borderRadius: "var(--radius-lg)", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: unpaid.length ? "#d97706" : "var(--green)" }} />
          <div style={{ fontSize: "1.25rem", marginBottom: ".5rem" }}>{unpaid.length ? "⚠️" : "🎉"}</div>
          <div style={{ fontSize: "1.625rem", fontWeight: 700, color: unpaid.length ? "#d97706" : "var(--green)" }}>
            {formatDzd(locale, totalDue)}
          </div>
          <div style={{ fontSize: ".875rem", fontWeight: 500, color: "var(--text-2)", marginTop: ".25rem" }}>
            {unpaid.length ? `Outstanding balance (${unpaid.length} fine${unpaid.length !== 1 ? "s" : ""})` : "No outstanding balance!"}
          </div>
        </div>

        <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "var(--green)" }} />
          <div style={{ fontSize: "1.25rem", marginBottom: ".5rem" }}>✅</div>
          <div style={{ fontSize: "1.625rem", fontWeight: 700, color: "var(--text-1)" }}>
            {formatDzd(locale, totalPaidAmt)}
          </div>
          <div style={{ fontSize: ".875rem", fontWeight: 500, color: "var(--text-2)", marginTop: ".25rem" }}>
            Total paid ({paid.length} fine{paid.length !== 1 ? "s" : ""})
          </div>
        </div>

        <div style={{ background: "var(--text-1)", borderRadius: "var(--radius-lg)", padding: "1.5rem", color: "#fff" }}>
          <div style={{ fontSize: "1.25rem", marginBottom: ".5rem" }}>💳</div>
          <div style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: ".25rem" }}>Simulated Payment</div>
          <div style={{ fontSize: ".8125rem", color: "rgba(255,255,255,.5)", lineHeight: 1.6 }}>
            SafeRoad uses a simulated gateway. In production, real DZ payment providers will be integrated.
          </div>
        </div>
      </div>

      {/* ── Alerts ── */}
      {success && (
        <div style={{ display: "flex", alignItems: "center", gap: ".75rem", background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: "var(--radius)", padding: ".875rem 1.25rem", marginBottom: "1.5rem", color: "#065f46" }}>
          <span>✅</span>
          <span style={{ fontWeight: 500 }}>{success}</span>
          <button onClick={() => setSuccess(null)} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#065f46", fontSize: ".875rem" }}>✕</button>
        </div>
      )}
      {error && (
        <div className="error-box" style={{ marginBottom: "1.5rem" }}>
          <span>⚠️</span> {error}
          <button onClick={() => setError(null)} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#991b1b", fontSize: ".875rem" }}>✕</button>
        </div>
      )}

      {/* ── Unpaid violations ── */}
      <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow)", overflow: "hidden", marginBottom: "1.5rem" }}>
        <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h2 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-1)" }}>Outstanding Fines</h2>
            <p style={{ fontSize: ".8125rem", color: "var(--text-3)", marginTop: ".125rem" }}>
              {unpaid.length} fine{unpaid.length !== 1 ? "s" : ""} requiring payment
            </p>
          </div>
          {unpaid.length > 1 && (
            <button
              onClick={() => unpaid.forEach((v) => !busyId && pay(v.id))}
              disabled={!!busyId}
              className="btn btn-accent btn-sm"
            >
              Pay all {formatDzd(locale, totalDue)} →
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--text-3)" }}>
            <div style={{ fontSize: "1.5rem", animation: "spin .8s linear infinite", display: "inline-block" }}>⟳</div>
            <p style={{ marginTop: ".5rem" }}>Loading…</p>
          </div>
        ) : unpaid.length === 0 ? (
          <div style={{ padding: "3rem 2rem", textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🎉</div>
            <h3 style={{ fontWeight: 700, color: "var(--green)", marginBottom: ".5rem" }}>All clear!</h3>
            <p style={{ color: "var(--text-3)", fontSize: ".9rem" }}>You have no outstanding fines. Keep it up!</p>
          </div>
        ) : (
          unpaid.map((v) => (
            <div key={v.id} className="prow" style={{
              display: "flex", alignItems: "center", gap: "1.25rem",
              padding: "1rem 1.5rem", borderBottom: "1px solid var(--border)",
              transition: "background .15s",
            }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#fffbeb", border: "1px solid #fde68a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", flexShrink: 0 }}>
                ⚠️
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: ".9375rem", color: "var(--text-1)" }}>{v.plate}</div>
                <div style={{ fontSize: ".8rem", color: "var(--text-3)", marginTop: ".125rem" }}>
                  {v.violationType.replace(/_/g, " ")} · {formatDateTime(locale, v.occurredAt)}
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: "1.0625rem", color: "#d97706", flexShrink: 0 }}>
                {formatDzd(locale, v.penaltyDzd)}
              </div>
              <button
                onClick={() => pay(v.id)}
                disabled={!!busyId}
                style={{
                  padding: ".5rem 1.25rem", borderRadius: 8, fontWeight: 700, fontSize: ".875rem",
                  background: busyId === v.id ? "var(--sand)" : "var(--text-1)",
                  color: busyId === v.id ? "var(--text-3)" : "#fff",
                  border: "none", cursor: busyId ? "not-allowed" : "pointer",
                  transition: "all .15s", flexShrink: 0,
                }}
              >
                {busyId === v.id ? "Paying…" : "Pay now"}
              </button>
            </div>
          ))
        )}
      </div>

      {/* ── Payment history ── */}
      <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow)", overflow: "hidden" }}>
        <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--border)" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-1)" }}>Payment History</h2>
          <p style={{ fontSize: ".8125rem", color: "var(--text-3)", marginTop: ".125rem" }}>{paid.length} completed payment{paid.length !== 1 ? "s" : ""}</p>
        </div>
        {paid.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-3)", fontSize: ".9rem" }}>
            No payments made yet.
          </div>
        ) : (
          paid.map((v) => (
            <div key={v.id} style={{ display: "flex", alignItems: "center", gap: "1.25rem", padding: "1rem 1.5rem", borderBottom: "1px solid var(--border)" }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#ecfdf5", border: "1px solid #a7f3d0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: ".9rem", flexShrink: 0 }}>✅</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "monospace", fontWeight: 600, fontSize: ".9rem", color: "var(--text-1)" }}>{v.plate}</div>
                <div style={{ fontSize: ".78rem", color: "var(--text-3)" }}>{v.violationType.replace(/_/g, " ")} · {formatDateTime(locale, v.occurredAt)}</div>
              </div>
              <div style={{ fontWeight: 700, color: "var(--green)", fontSize: ".9375rem" }}>{formatDzd(locale, v.penaltyDzd)}</div>
              <span style={{ fontSize: ".75rem", fontWeight: 700, color: "var(--green)", background: "#ecfdf5", borderRadius: 99, padding: ".2rem .75rem", border: "1px solid #a7f3d0" }}>Paid</span>
            </div>
          ))
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .prow:hover { background: var(--sand) !important; }
      `}</style>
    </DashboardLayout>
  );
}
