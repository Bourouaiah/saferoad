"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();
  const params = useParams();
  const locale = (params?.locale as string) ?? "fr";
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState<string | null>(null);
  const [showPw, setShowPw] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setError(null);
    const fd = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email:    String(fd.get("email")    ?? ""),
      password: String(fd.get("password") ?? ""),
      redirect: false,
    });
    if (!res || res.error) { setError("Invalid email or password."); setLoading(false); return; }
    // After sign-in, read session to route by role.
    const sessionRes = await fetch("/api/auth/session");
    const session = await sessionRes.json().catch(() => null);
    const role = session?.role ?? session?.user?.role ?? null;

    const destination =
      role === "ADMIN" || role === "SUPER_ADMIN"
        ? `/${locale}/admin/dashboard`
        : `/${locale}/driver/dashboard`;
    // Replace login in history so Back from dashboard does not return here.
    router.replace(destination);
    router.refresh();
  }

  return (
    <div style={{ minHeight:"100vh", display:"flex", background:"var(--cream)" }}>

      {/* ── Left panel ── */}
      <div style={{ flex:"0 0 44%", position:"relative", overflow:"hidden", display:"none" }} className="lg-panel">
        <Image src="/auth-bg.png" alt="" fill style={{ objectFit:"cover" }} />
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(160deg,rgba(250,249,247,.08) 0%,rgba(250,249,247,.04) 100%)" }} />
        <div style={{ position:"relative", zIndex:1, height:"100%", display:"flex", flexDirection:"column", justifyContent:"center", padding:"3rem" }}>
          <Link href={`/${locale}`} style={{ display:"flex", alignItems:"center", gap:".625rem", textDecoration:"none", marginBottom:"3rem" }}>
            <div style={{ width:36, height:36, borderRadius:10, background:"rgba(255,255,255,.9)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, boxShadow:"0 2px 8px rgba(0,0,0,.12)" }}>🛡️</div>
            <span style={{ fontWeight:700, fontSize:"1.125rem", color:"var(--text-1)" }}>SafeRoad</span>
          </Link>
          <h2 style={{ fontSize:"2.25rem", fontWeight:700, color:"var(--text-1)", letterSpacing:"-.03em", marginBottom:"1rem", lineHeight:1.15 }}>
            Welcome<br/>back.
          </h2>
          <p style={{ color:"var(--text-2)", lineHeight:1.7, marginBottom:"2.5rem", maxWidth:300 }}>
            Access your driver portal to view fines, contest violations, and manage your vehicle.
          </p>
          {[
            ["🎯","Track violations in real-time"],
            ["💳","Pay fines securely online"],
            ["📄","Download official reports"],
          ].map(([icon,text]) => (
            <div key={text as string} style={{ display:"flex", alignItems:"center", gap:".875rem", marginBottom:"1rem" }}>
              <div style={{ width:36, height:36, borderRadius:10, background:"rgba(255,255,255,.7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>{icon}</div>
              <span style={{ fontSize:".9rem", color:"var(--text-2)" }}>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel (form) ── */}
      <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", padding:"2rem 1.5rem" }}>
        <div style={{ width:"100%", maxWidth:420 }}>

          {/* Logo (mobile) */}
          <div style={{ display:"flex", alignItems:"center", gap:".625rem", marginBottom:"2.5rem" }}>
            <div style={{ width:32, height:32, borderRadius:8, background:"var(--text-1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15 }}>🛡️</div>
            <span style={{ fontWeight:700, fontSize:"1rem", color:"var(--text-1)" }}>SafeRoad</span>
          </div>

          <h1 style={{ fontSize:"1.875rem", fontWeight:700, letterSpacing:"-.025em", color:"var(--text-1)", marginBottom:".375rem" }}>Sign in</h1>
          <p style={{ fontSize:".9375rem", color:"var(--text-2)", marginBottom:"2rem" }}>Enter your email and password to continue.</p>

          <form onSubmit={onSubmit} style={{ display:"flex", flexDirection:"column", gap:"1.125rem" }}>

            {/* Email */}
            <div>
              <label className="sr-label" htmlFor="email">Email address</label>
              <div className="field-wrap">
                <span className="field-icon">✉</span>
                <input id="email" name="email" type="email" required placeholder="you@example.com" className="sr-field" autoComplete="email" />
              </div>
            </div>

            {/* Password */}
            <div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:".375rem" }}>
                <label className="sr-label" htmlFor="password" style={{ margin:0 }}>Password</label>
                <button type="button" onClick={() => setShowPw(p => !p)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:".8125rem", color:"var(--text-3)", fontWeight:500 }}>
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
              <div className="field-wrap">
                <span className="field-icon">🔒</span>
                <input id="password" name="password" type={showPw ? "text" : "password"} required placeholder="••••••••" className="sr-field" autoComplete="current-password" />
              </div>
            </div>

            {error && (
              <div className="error-box">
                <span>⚠️</span> {error}
              </div>
            )}

            <button type="submit" disabled={loading} id="btn-login-submit" className="btn btn-primary" style={{ width:"100%", marginTop:".25rem" }}>
              {loading
                ? <><span style={{ width:14,height:14,border:"2px solid #fff",borderTopColor:"transparent",borderRadius:"50%",animation:"spin .7s linear infinite",display:"inline-block" }} /> Signing in…</>
                : "Sign in →"
              }
            </button>
          </form>

          <div className="divider" style={{ margin:"1.5rem 0" }}>
            <span>or</span>
          </div>

          <p style={{ textAlign:"center", fontSize:".9rem", color:"var(--text-2)" }}>
            Don&apos;t have an account?{" "}
            <Link href={`/${locale}/register`} style={{ color:"var(--text-1)", fontWeight:600, textDecoration:"none" }}>Register as driver →</Link>
          </p>
          <p style={{ textAlign:"center", marginTop:"1.25rem" }}>
            <Link href={`/${locale}`} style={{ fontSize:".8125rem", color:"var(--text-3)", textDecoration:"none" }}>← Back to SafeRoad</Link>
          </p>
        </div>
      </div>

      <style>{`
        @media(min-width:900px){ .lg-panel{ display:flex !important; } }
        @keyframes spin{ to{ transform:rotate(360deg); } }
      `}</style>
    </div>
  );
}
