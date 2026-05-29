"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

type Vehicle = { id: string; plate: string; isPrimary: boolean; isActive: boolean };

export default function DriverProfilePage() {
  const params = useParams();
  const locale = (params?.locale as string) ?? "en";

  const navItems = [
    { icon: "🏠", label: "Dashboard",     href: `/${locale}/driver/dashboard` },
    { icon: "⚠️", label: "My Violations", href: `/${locale}/driver/violations` },
    { icon: "💳", label: "Payments",      href: `/${locale}/driver/payments` },
    { icon: "👤", label: "Profile",       href: `/${locale}/driver/profile` },
  ];

  const [items,   setItems]   = useState<Vehicle[]>([]);
  const [plate,   setPlate]   = useState("");
  const [error,   setError]   = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy,    setBusy]    = useState(false);

  /* ── password change state ── */
  const [oldPw,  setOldPw]  = useState("");
  const [newPw,  setNewPw]  = useState("");
  const [pwMsg,  setPwMsg]  = useState<{ ok: boolean; text: string } | null>(null);
  const [pwBusy, setPwBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/driver/vehicles");
    if (!res.ok) { setError(`Failed: ${res.status}`); return; }
    const data = await res.json();
    setItems(data.items ?? []);
  }

  useEffect(() => { load(); }, []);

  async function addPlate() {
    if (!plate.trim()) return;
    setBusy(true); setError(null); setSuccess(null);
    const res = await fetch("/api/driver/vehicles", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ plate, isPrimary: false }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error ?? `Failed: ${res.status}`);
      setBusy(false); return;
    }
    setPlate("");
    setSuccess("Vehicle plate added successfully!");
    setBusy(false);
    await load();
  }

  async function removePlate(id: string) {
    setError(null); setSuccess(null);
    const res = await fetch(`/api/driver/vehicles/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error ?? `Failed: ${res.status}`);
      return;
    }
    setSuccess("Plate removed.");
    await load();
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPw.length < 8) { setPwMsg({ ok: false, text: "New password must be at least 8 characters." }); return; }
    setPwBusy(true); setPwMsg(null);
    const res = await fetch("/api/driver/password", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ oldPassword: oldPw, newPassword: newPw }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setPwMsg({ ok: false, text: data?.error ?? "Password change failed." });
    } else {
      setPwMsg({ ok: true, text: "Password updated successfully!" });
      setOldPw(""); setNewPw("");
    }
    setPwBusy(false);
  }

  return (
    <DashboardLayout role="driver" locale={locale} navItems={navItems}>

      {/* ── Header ── */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-1)", letterSpacing: "-.02em", marginBottom: ".25rem" }}>
          My Profile
        </h1>
        <p style={{ color: "var(--text-2)", fontSize: ".9375rem" }}>
          Manage your vehicles and account settings.
        </p>
      </div>

      {/* ── Global alerts ── */}
      {success && (
        <div style={{ display: "flex", alignItems: "center", gap: ".75rem", background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: "var(--radius)", padding: ".875rem 1.25rem", marginBottom: "1.5rem", color: "#065f46" }}>
          <span>✅</span><span style={{ fontWeight: 500, flex: 1 }}>{success}</span>
          <button onClick={() => setSuccess(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#065f46" }}>✕</button>
        </div>
      )}
      {error && (
        <div className="error-box" style={{ marginBottom: "1.5rem" }}>
          <span>⚠️</span><span style={{ flex: 1 }}>{error}</span>
          <button onClick={() => setError(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#991b1b" }}>✕</button>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "1.5rem", alignItems: "start" }}>

        {/* ── Left: Vehicles ── */}
        <div>
          {/* Add vehicle */}
          <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow)", overflow: "hidden", marginBottom: "1.5rem" }}>
            <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--border)" }}>
              <h2 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-1)" }}>🚗 Vehicle Plates</h2>
              <p style={{ fontSize: ".8125rem", color: "var(--text-3)", marginTop: ".125rem" }}>Plates linked to your account for violation matching.</p>
            </div>
            <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--border)" }}>
              <label style={{ display: "block", fontSize: ".875rem", fontWeight: 500, color: "var(--text-2)", marginBottom: ".5rem" }}>
                Add a new plate
              </label>
              <div style={{ display: "flex", gap: ".75rem" }}>
                <div style={{ position: "relative", flex: 1 }}>
                  <span style={{ position: "absolute", left: ".875rem", top: "50%", transform: "translateY(-50%)", fontSize: ".9rem", color: "var(--text-3)" }}>🚘</span>
                  <input
                    type="text"
                    placeholder="e.g. 16 · 412 · A"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addPlate()}
                    className="sr-field"
                    style={{ paddingLeft: "2.5rem" }}
                  />
                </div>
                <button
                  onClick={addPlate}
                  disabled={busy || !plate.trim()}
                  className="btn btn-primary"
                  style={{ flexShrink: 0 }}
                >
                  {busy ? "Adding…" : "Add plate"}
                </button>
              </div>
            </div>

            {/* Plate list */}
            {items.length === 0 ? (
              <div style={{ padding: "2.5rem", textAlign: "center", color: "var(--text-3)" }}>
                <div style={{ fontSize: "2rem", marginBottom: ".75rem" }}>🚘</div>
                <p>No plates linked yet. Add your first vehicle above.</p>
              </div>
            ) : (
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {items.map((v) => (
                  <li key={v.id} style={{
                    display: "flex", alignItems: "center", gap: "1rem",
                    padding: ".875rem 1.5rem", borderBottom: "1px solid var(--border)",
                    transition: "background .15s",
                  }} className="prow">
                    <div style={{
                      width: 40, height: 40, borderRadius: 10,
                      background: "var(--sand)", border: "1px solid var(--border)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "1rem",
                    }}>🚗</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: "1rem", color: "var(--text-1)" }}>{v.plate}</div>
                      <div style={{ fontSize: ".78rem", color: "var(--text-3)", marginTop: ".1rem" }}>
                        {v.isPrimary ? "Primary vehicle" : "Secondary vehicle"} · {v.isActive ? "Active" : "Inactive"}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
                      {v.isPrimary && (
                        <span style={{ fontSize: ".72rem", fontWeight: 700, color: "var(--accent)", background: "#fff7ed", borderRadius: 99, padding: ".2rem .625rem", border: "1px solid #fde68a" }}>
                          PRIMARY
                        </span>
                      )}
                      <button
                        onClick={() => removePlate(v.id)}
                        disabled={v.isPrimary}
                        style={{
                          padding: ".375rem .875rem", borderRadius: 8, fontSize: ".8rem", fontWeight: 600,
                          background: v.isPrimary ? "var(--sand)" : "#fef2f2",
                          color: v.isPrimary ? "var(--text-3)" : "#dc2626",
                          border: `1px solid ${v.isPrimary ? "var(--border)" : "#fecaca"}`,
                          cursor: v.isPrimary ? "not-allowed" : "pointer", transition: "all .15s",
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Info tip */}
          <div style={{ background: "var(--sand)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "1rem 1.25rem", display: "flex", gap: ".75rem", fontSize: ".875rem", color: "var(--text-2)" }}>
            <span style={{ fontSize: "1.1rem" }}>ℹ️</span>
            <span>Your primary plate is linked to your NIN and cannot be removed without contacting support. Violations are automatically matched to your registered plates.</span>
          </div>
        </div>

        {/* ── Right: Security + safety score ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

          {/* Change password */}
          <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow)", overflow: "hidden" }}>
            <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--border)" }}>
              <h2 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-1)" }}>🔒 Security</h2>
              <p style={{ fontSize: ".8125rem", color: "var(--text-3)", marginTop: ".125rem" }}>Change your account password.</p>
            </div>
            <form onSubmit={changePassword} style={{ padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: ".875rem" }}>
              <div>
                <label className="sr-label" htmlFor="old-pw">Current password</label>
                <div className="field-wrap">
                  <span className="field-icon">🔑</span>
                  <input id="old-pw" type="password" value={oldPw} onChange={(e) => setOldPw(e.target.value)} className="sr-field" placeholder="Current password" required />
                </div>
              </div>
              <div>
                <label className="sr-label" htmlFor="new-pw">New password</label>
                <div className="field-wrap">
                  <span className="field-icon">🔒</span>
                  <input id="new-pw" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} className="sr-field" placeholder="Min. 8 characters" required minLength={8} />
                </div>
              </div>
              {pwMsg && (
                <div style={{ display: "flex", alignItems: "center", gap: ".5rem", fontSize: ".8125rem", fontWeight: 500, color: pwMsg.ok ? "#065f46" : "#991b1b", background: pwMsg.ok ? "#ecfdf5" : "#fef2f2", border: `1px solid ${pwMsg.ok ? "#a7f3d0" : "#fecaca"}`, borderRadius: "var(--radius)", padding: ".625rem .875rem" }}>
                  {pwMsg.ok ? "✅" : "⚠️"} {pwMsg.text}
                </div>
              )}
              <button type="submit" disabled={pwBusy} className="btn btn-primary" style={{ width: "100%" }}>
                {pwBusy ? "Updating…" : "Update password"}
              </button>
            </form>
          </div>

          {/* Account info card */}
          <div style={{ background: "var(--text-1)", borderRadius: "var(--radius-lg)", padding: "1.5rem", color: "#fff" }}>
            <div style={{ fontSize: ".75rem", color: "rgba(255,255,255,.4)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "1rem" }}>
              Account
            </div>
            {[
              { icon: "🛡️", label: "Platform", value: "SafeRoad Algeria" },
              { icon: "🚗", label: "Vehicles",  value: `${items.length} plate${items.length !== 1 ? "s" : ""}` },
              { icon: "🟢", label: "Status",    value: "Active" },
            ].map((row) => (
              <div key={row.label} style={{ display: "flex", alignItems: "center", gap: ".75rem", marginBottom: ".75rem" }}>
                <span style={{ fontSize: ".9rem", width: 20, textAlign: "center" }}>{row.icon}</span>
                <span style={{ fontSize: ".8rem", color: "rgba(255,255,255,.4)", width: 60 }}>{row.label}</span>
                <span style={{ fontSize: ".875rem", fontWeight: 600, color: "#fff" }}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`.prow:hover { background: var(--sand) !important; }`}</style>
    </DashboardLayout>
  );
}
