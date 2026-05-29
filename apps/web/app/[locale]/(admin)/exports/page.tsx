"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

const FORMATS = [
  { id: "csv",  icon: "📄", label: "CSV",  desc: "Excel, Google Sheets, or any spreadsheet app.",  ext: "csv",  mime: "text/csv",           accent: "#059669", bg: "#d1fae5" },
  { id: "json", icon: "🗂️", label: "JSON", desc: "Structured data for APIs and system integrations.", ext: "json", mime: "application/json", accent: "#3b82f6", bg: "#dbeafe" },
];

const PRESETS = [
  { id: "all",          label: "All violations",     icon: "📋", desc: "Complete dataset up to 5 000 records.",  color: "#1a1814", bg: "#f1ece3" },
  { id: "unpaid",       label: "Unpaid only",         icon: "⚠️", desc: "All violations with UNPAID status.",     color: "#d97706", bg: "#fef3c7" },
  { id: "today",        label: "Today's detections",  icon: "📅", desc: "Violations logged since midnight.",       color: "#3b82f6", bg: "#dbeafe" },
  { id: "under_review", label: "Under review",        icon: "🔎", desc: "Violations pending officer review.",      color: "#8b5cf6", bg: "#ede9fe" },
];

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);
const CheckCircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
);
const SpinnerIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin .7s linear infinite", display: "inline-block" }}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);
const InfoIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
  </svg>
);

export default function AdminExportsPage() {
  const params = useParams();
  const locale = (params?.locale as string) ?? "en";

  const navItems = [
    { icon: "📊", label: "Dashboard",  href: `/${locale}/admin/dashboard` },
    { icon: "⚠️", label: "Violations", href: `/${locale}/admin/violations` },
    { icon: "👥", label: "Drivers",    href: `/${locale}/admin/drivers` },
    { icon: "📁", label: "Exports",    href: `/${locale}/admin/exports` },
  ];

  const [fmt,    setFmt]    = useState("csv");
  const [preset, setPreset] = useState("all");
  const [busy,   setBusy]   = useState(false);
  const [error,  setError]  = useState<string | null>(null);
  const [done,   setDone]   = useState<string | null>(null);

  async function doExport() {
    setBusy(true); setError(null); setDone(null);
    try {
      const qs = new URLSearchParams({ format: fmt, preset });
      const res = await fetch(`/api/admin/exports?${qs.toString()}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? `Failed: ${res.status}`);
      }
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = `saferoad-violations-${preset}-${Date.now()}.${fmt}`;
      a.click();
      URL.revokeObjectURL(url);
      setDone(`Export downloaded as .${fmt} file!`);
    } catch (e: any) {
      setError(e.message ?? "Export failed");
    }
    setBusy(false);
  }

  const selectedFmt    = FORMATS.find((f) => f.id === fmt)!;
  const selectedPreset = PRESETS.find((p) => p.id === preset)!;

  return (
    <DashboardLayout role="admin" locale={locale} navItems={navItems}>

      {/* ── Header ── */}
      <div className="fade-up" style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-1)", letterSpacing: "-.03em", marginBottom: ".25rem" }}>
          Data Exports
        </h1>
        <p style={{ color: "var(--text-2)", fontSize: ".9rem" }}>
          Download violation records for reporting, analysis, or system integrations.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 308px", gap: "1.5rem", alignItems: "start" }}>

        {/* ── Left column ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.375rem" }}>

          {/* Step 1: Dataset */}
          <div className="fade-up d2" style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-sm)", overflow: "hidden" }}>
            <div style={{ padding: ".875rem 1.25rem", borderBottom: "1px solid var(--border)", background: "var(--sand)", display: "flex", alignItems: "center", gap: ".75rem" }}>
              <div style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--text-1)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: ".7rem", fontWeight: 800, flexShrink: 0 }}>1</div>
              <div>
                <h2 style={{ fontWeight: 700, fontSize: ".9375rem", color: "var(--text-1)" }}>Choose dataset</h2>
                <p style={{ fontSize: ".75rem", color: "var(--text-3)", marginTop: ".05rem" }}>Which violations should the export include?</p>
              </div>
            </div>
            <div style={{ padding: "1.125rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".75rem" }}>
              {PRESETS.map((p) => {
                const selected = preset === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setPreset(p.id)}
                    style={{
                      display: "flex", flexDirection: "column", gap: ".375rem",
                      padding: "1rem 1.125rem", borderRadius: "var(--radius)", textAlign: "left",
                      background: selected ? p.bg : "#fff",
                      border: `1.5px solid ${selected ? p.color : "var(--border)"}`,
                      cursor: "pointer", transition: "all .18s",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontSize: "1.25rem" }}>{p.icon}</span>
                      {selected && (
                        <span style={{ width: 18, height: 18, borderRadius: "50%", background: p.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                        </span>
                      )}
                    </div>
                    <span style={{ fontWeight: 700, fontSize: ".875rem", color: selected ? p.color : "var(--text-1)" }}>{p.label}</span>
                    <span style={{ fontSize: ".76rem", color: selected ? p.color : "var(--text-3)", opacity: selected ? .8 : 1, lineHeight: 1.4 }}>{p.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Format */}
          <div className="fade-up d3" style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-sm)", overflow: "hidden" }}>
            <div style={{ padding: ".875rem 1.25rem", borderBottom: "1px solid var(--border)", background: "var(--sand)", display: "flex", alignItems: "center", gap: ".75rem" }}>
              <div style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--text-1)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: ".7rem", fontWeight: 800, flexShrink: 0 }}>2</div>
              <div>
                <h2 style={{ fontWeight: 700, fontSize: ".9375rem", color: "var(--text-1)" }}>Choose format</h2>
                <p style={{ fontSize: ".75rem", color: "var(--text-3)", marginTop: ".05rem" }}>Select the file format for your download.</p>
              </div>
            </div>
            <div style={{ padding: "1.125rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".75rem" }}>
              {FORMATS.map((f) => {
                const selected = fmt === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setFmt(f.id)}
                    style={{
                      display: "flex", gap: "1rem", alignItems: "flex-start",
                      padding: "1rem 1.125rem", borderRadius: "var(--radius)", textAlign: "left",
                      background: selected ? f.bg : "#fff",
                      border: `1.5px solid ${selected ? f.accent : "var(--border)"}`,
                      cursor: "pointer", transition: "all .18s",
                    }}
                  >
                    <span style={{ fontSize: "1.5rem", flexShrink: 0 }}>{f.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: ".875rem", color: selected ? f.accent : "var(--text-1)", marginBottom: ".25rem" }}>{f.label}</div>
                      <div style={{ fontSize: ".76rem", color: "var(--text-3)", lineHeight: 1.4 }}>{f.desc}</div>
                      <div style={{ marginTop: ".5rem", fontSize: ".7rem", fontWeight: 600, color: selected ? f.accent : "var(--text-3)", background: selected ? `${f.accent}15` : "var(--sand)", borderRadius: 99, display: "inline-block", padding: ".1rem .5rem" }}>
                        .{f.ext}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Right column: summary + action ── */}
        <div className="fade-up d4" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

          {/* Export summary card */}
          <div style={{
            background: "linear-gradient(160deg, var(--sidebar-bg) 0%, #1a1f2e 100%)",
            borderRadius: "var(--radius-lg)", padding: "1.375rem",
            border: "1px solid rgba(255,255,255,.06)",
            color: "#fff",
          }}>
            <div style={{ fontSize: ".65rem", color: "rgba(255,255,255,.35)", textTransform: "uppercase", letterSpacing: ".12em", marginBottom: ".875rem" }}>
              Export summary
            </div>

            {[
              { label: "Dataset",  value: selectedPreset.label, icon: selectedPreset.icon },
              { label: "Format",   value: `${selectedFmt.label} (.${selectedFmt.ext})`, icon: selectedFmt.icon },
              { label: "Max rows", value: "5 000 records", icon: "📊" },
              { label: "MIME",     value: selectedFmt.mime, icon: "📎" },
            ].map((row) => (
              <div key={row.label} style={{ display: "flex", alignItems: "center", gap: ".625rem", marginBottom: ".625rem", padding: ".5rem .75rem", background: "rgba(255,255,255,.05)", borderRadius: 8 }}>
                <span style={{ fontSize: ".85rem", width: 20, textAlign: "center" }}>{row.icon}</span>
                <span style={{ fontSize: ".75rem", color: "rgba(255,255,255,.4)", flex: "0 0 60px" }}>{row.label}</span>
                <span style={{ fontSize: ".8rem", fontWeight: 600, color: "rgba(255,255,255,.9)" }}>{row.value}</span>
              </div>
            ))}

            <div style={{ height: 1, background: "rgba(255,255,255,.08)", margin: "1rem 0" }} />

            <button
              onClick={doExport}
              disabled={busy}
              style={{
                width: "100%", padding: ".75rem", borderRadius: 10,
                fontWeight: 700, fontSize: ".9375rem",
                background: busy ? "rgba(255,255,255,.1)" : "linear-gradient(135deg, #f59e0b, #d97706)",
                color: busy ? "rgba(255,255,255,.4)" : "#fff",
                border: "none", cursor: busy ? "not-allowed" : "pointer",
                transition: "all .2s",
                display: "flex", alignItems: "center", justifyContent: "center", gap: ".5rem",
                boxShadow: busy ? "none" : "0 4px 16px rgba(245,158,11,.4)",
              }}
            >
              {busy ? <><SpinnerIcon /> Exporting…</> : <><DownloadIcon /> Download .{fmt}</>}
            </button>
          </div>

          {/* Feedback */}
          {done && (
            <div className="fade-in" style={{ background: "#d1fae5", border: "1.5px solid #6ee7b7", borderRadius: "var(--radius)", padding: ".875rem 1rem", display: "flex", gap: ".625rem", color: "#065f46", fontWeight: 600, fontSize: ".875rem", alignItems: "center" }}>
              <CheckCircleIcon /> {done}
            </div>
          )}
          {error && (
            <div className="error-box fade-in">{error}</div>
          )}

          {/* Info box */}
          <div style={{ background: "var(--sand)", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", padding: ".875rem 1rem", fontSize: ".8rem", color: "var(--text-2)", display: "flex", gap: ".625rem", alignItems: "flex-start" }}>
            <span style={{ color: "var(--blue)", flexShrink: 0, marginTop: ".05rem" }}><InfoIcon /></span>
            <span>Exports are capped at <strong>5 000 records</strong> per download. For larger datasets, contact the system administrator.</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </DashboardLayout>
  );
}
