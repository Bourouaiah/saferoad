"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const SpinnerIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin .7s linear infinite", display: "inline-block" }}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);
const CarIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v9a2 2 0 0 1-2 2h-3"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>
  </svg>
);

export default function AdminDriversPage() {
  const params = useParams();
  const locale = (params?.locale as string) ?? "en";

  const navItems = [
    { icon: "📊", label: "Dashboard",  href: `/${locale}/admin/dashboard` },
    { icon: "⚠️", label: "Violations", href: `/${locale}/admin/violations` },
    { icon: "👥", label: "Drivers",    href: `/${locale}/admin/drivers` },
    { icon: "📁", label: "Exports",    href: `/${locale}/admin/exports` },
  ];

  const [nin,    setNin]    = useState("");
  const [plate,  setPlate]  = useState("");
  const [result, setResult] = useState<any>(null);
  const [error,  setError]  = useState<string | null>(null);
  const [loading,setLoading]= useState(false);

  async function search() {
    if (!nin.trim() && !plate.trim()) return;
    setLoading(true); setError(null); setResult(null);
    const qs = new URLSearchParams();
    if (nin)   qs.set("nin",   nin);
    if (plate) qs.set("plate", plate);
    const res = await fetch(`/api/admin/drivers?${qs.toString()}`);
    if (!res.ok) {
      setError(res.status === 404 ? "No driver found with those details." : `Error: ${res.status}`);
      setLoading(false); return;
    }
    setResult(await res.json());
    setLoading(false);
  }

  const initials = result?.fullName
    ? result.fullName.split(" ").map((w: string) => w[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  return (
    <DashboardLayout role="admin" locale={locale} navItems={navItems}>

      {/* ── Header ── */}
      <div className="fade-up" style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-1)", letterSpacing: "-.03em", marginBottom: ".25rem" }}>
          Driver Lookup
        </h1>
        <p style={{ color: "var(--text-2)", fontSize: ".9rem" }}>Search for any registered driver by NIN or vehicle plate.</p>
      </div>

      {/* ── Search card ── */}
      <div className="fade-up d2" style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-sm)", overflow: "hidden", marginBottom: "1.5rem", maxWidth: 700 }}>
        <div style={{ padding: ".875rem 1.25rem", borderBottom: "1px solid var(--border)", background: "var(--sand)", display: "flex", alignItems: "center", gap: ".5rem" }}>
          <SearchIcon />
          <div>
            <h2 style={{ fontWeight: 700, fontSize: ".9375rem", color: "var(--text-1)" }}>Search driver</h2>
            <p style={{ fontSize: ".75rem", color: "var(--text-3)", marginTop: ".05rem" }}>Enter a NIN or plate number to find a driver's profile.</p>
          </div>
        </div>
        <div style={{ padding: "1.375rem 1.25rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
            <div>
              <label className="sr-label" htmlFor="nin-input">National ID (NIN)</label>
              <div className="field-wrap">
                <span className="field-icon">🪪</span>
                <input
                  id="nin-input" type="text" placeholder="e.g. 1990XXXXXXXXXX" value={nin}
                  onChange={(e) => setNin(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && search()}
                  className="sr-field"
                />
              </div>
            </div>
            <div>
              <label className="sr-label" htmlFor="plate-input">Vehicle plate</label>
              <div className="field-wrap">
                <span className="field-icon">🚘</span>
                <input
                  id="plate-input" type="text" placeholder="e.g. 16412A" value={plate}
                  onChange={(e) => setPlate(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && search()}
                  className="sr-field"
                />
              </div>
            </div>
          </div>
          <button
            onClick={search}
            disabled={loading || (!nin.trim() && !plate.trim())}
            className="btn btn-primary"
            style={{ display: "flex", alignItems: "center", gap: ".5rem" }}
          >
            {loading ? <SpinnerIcon /> : <SearchIcon />}
            {loading ? "Searching…" : "Search driver"}
          </button>
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="error-box fade-in" style={{ marginBottom: "1.5rem", maxWidth: 700 }}>
          <span>⚠️</span> {error}
          <button onClick={() => setError(null)} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#b91c1c" }}>✕</button>
        </div>
      )}

      {/* ── Result card ── */}
      {result && (
        <div className="scale-in" style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-md)", overflow: "hidden", maxWidth: 700 }}>

          {/* Banner */}
          <div style={{ background: "linear-gradient(135deg, var(--sidebar-bg) 0%, #1a1f2e 100%)", padding: "1.5rem 1.5rem 3.5rem", position: "relative" }}>
            {/* Status badge */}
            <span style={{
              position: "absolute", top: "1rem", right: "1.25rem",
              fontSize: ".72rem", fontWeight: 700,
              color: result.isActive ? "#065f46" : "#7f1d1d",
              background: result.isActive ? "#d1fae5" : "#fee2e2",
              borderRadius: 99, padding: ".25rem .875rem",
            }}>
              {result.isActive ? "● Active" : "● Inactive"}
            </span>
            <p style={{ fontSize: ".65rem", color: "rgba(255,255,255,.35)", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: ".375rem" }}>Driver Profile</p>
            <h2 style={{ fontSize: "1.375rem", fontWeight: 800, color: "#fff", letterSpacing: "-.02em" }}>{result.fullName ?? "Unknown"}</h2>
          </div>

          {/* Avatar overlapping banner */}
          <div style={{ position: "relative", padding: "0 1.5rem" }}>
            <div style={{
              width: 64, height: 64, borderRadius: "50%",
              background: "linear-gradient(135deg, var(--accent), var(--accent-h))",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "1.4rem", fontWeight: 800, color: "#fff",
              border: "4px solid #fff", boxShadow: "var(--shadow-md)",
              marginTop: "-32px", marginBottom: "1.25rem",
            }}>{initials}</div>
          </div>

          {/* Info grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderTop: "1px solid var(--border)" }}>
            {[
              { icon: "🪪",  label: "NIN",          value: result.nin ?? "—" },
              { icon: "✉️",  label: "Email",         value: result.email ?? "—" },
              { icon: "📱",  label: "Phone",         value: result.phone ?? "—" },
              { icon: "📍",  label: "Wilaya",        value: result.wilayaCode ? `Wilaya ${result.wilayaCode}` : "—" },
              { icon: "📅",  label: "Date of birth", value: result.dateOfBirth ? new Date(result.dateOfBirth).toLocaleDateString("en-DZ") : "—" },
              { icon: "🚗",  label: "Vehicles",      value: `${(result.vehicles ?? []).length} registered` },
            ].map((row, i) => (
              <div key={row.label} style={{
                display: "flex", gap: ".75rem", padding: "1rem 1.5rem",
                borderBottom: "1px solid var(--border)",
                borderRight: i % 2 === 0 ? "1px solid var(--border)" : "none",
                transition: "background .12s",
              }} className="vrow">
                <span style={{ fontSize: ".9rem", width: 20, textAlign: "center", flexShrink: 0 }}>{row.icon}</span>
                <div>
                  <div style={{ fontSize: ".67rem", fontWeight: 700, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: ".08em" }}>{row.label}</div>
                  <div style={{ fontSize: ".875rem", fontWeight: 600, color: "var(--text-1)", marginTop: ".15rem" }}>{row.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Vehicles */}
          {(result.vehicles ?? []).length > 0 && (
            <div style={{ padding: "1.125rem 1.5rem", borderTop: "1px solid var(--border)", background: "var(--sand)" }}>
              <p style={{ fontSize: ".75rem", fontWeight: 700, color: "var(--text-2)", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: ".75rem", display: "flex", alignItems: "center", gap: ".4rem" }}>
                <CarIcon /> Registered vehicles
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem" }}>
                {(result.vehicles as any[]).map((v) => (
                  <span key={v.id} style={{
                    fontFamily: "monospace", fontWeight: 700, fontSize: ".875rem",
                    padding: ".375rem 1rem", borderRadius: 8,
                    background: v.isPrimary ? "var(--text-1)" : "#fff",
                    color: v.isPrimary ? "#fff" : "var(--text-1)",
                    border: "1.5px solid var(--border)",
                    display: "flex", alignItems: "center", gap: ".375rem",
                  }}>
                    {v.plate ?? v.plateNormalized}
                    {v.isPrimary && <span style={{ fontSize: ".65rem", color: "var(--accent)", fontWeight: 800 }}>★ PRIMARY</span>}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Idle placeholder ── */}
      {!result && !error && !loading && (
        <div className="fade-in" style={{ textAlign: "center", padding: "4rem 2rem", color: "var(--text-3)", maxWidth: 440, margin: "0 auto" }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--sand)", border: "2px dashed var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", margin: "0 auto 1.25rem" }}>👤</div>
          <h3 style={{ fontWeight: 700, color: "var(--text-2)", marginBottom: ".5rem", fontSize: "1.0625rem" }}>Search for a driver</h3>
          <p style={{ fontSize: ".9rem", lineHeight: 1.6 }}>Enter a NIN or vehicle plate above to look up a registered driver's profile and violation history.</p>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </DashboardLayout>
  );
}
