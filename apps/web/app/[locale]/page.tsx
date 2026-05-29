import Image from "next/image";
import Link from "next/link";

const FEATURES = [
  { icon: "🎯", title: "ANPR Recognition",  desc: "AI reads plates with 99.8% accuracy across all 58 wilayas, day and night.",        color: "#f59e0b", bg: "#fef3c7" },
  { icon: "⚡", title: "Instant Alerts",    desc: "Drivers receive fine notices via SMS or app within seconds of detection.",          color: "#3b82f6", bg: "#dbeafe" },
  { icon: "🛡️", title: "Secure & Private",  desc: "End-to-end encryption with role-based access for officers and citizens.",          color: "#8b5cf6", bg: "#ede9fe" },
  { icon: "📊", title: "Live Analytics",    desc: "Command centers see real-time heat-maps, trends and enforcement stats.",            color: "#059669", bg: "#d1fae5" },
  { icon: "🗺️", title: "58 Wilayas",       desc: "Unified national coverage with one platform, one dashboard.",                      color: "#ef4444", bg: "#fee2e2" },
  { icon: "📱", title: "Driver Portal",     desc: "Check violations, contest fines, and pay securely from your phone.",               color: "#06b6d4", bg: "#cffafe" },
];

const STEPS = [
  { n: "01", title: "Camera captures",   desc: "Road cameras record vehicles 24/7 with infrared night vision.",                    icon: "📷" },
  { n: "02", title: "AI analyses",       desc: "Our model reads the plate and checks the national vehicle registry.",              icon: "🤖" },
  { n: "03", title: "Violation logged",  desc: "Infraction saved with GPS, timestamp and high-res evidence photo.",               icon: "📍" },
  { n: "04", title: "Driver notified",   desc: "Registered owner gets an instant notice and can contest online.",                  icon: "📲" },
];

const STATS = [
  { n: "2.4M+", label: "Violations processed", icon: "⚠️", color: "#f59e0b" },
  { n: "58",    label: "Wilayas covered",       icon: "🗺️", color: "#3b82f6" },
  { n: "99.8%", label: "Plate accuracy",        icon: "🎯", color: "#059669" },
  { n: "<2 s",  label: "Alert delivery",        icon: "⚡", color: "#8b5cf6" },
];

const TESTIMONIALS = [
  { quote: "SafeRoad cut our manual processing time by 80%. The real-time dashboard is exceptional.", name: "Lt. Col. Amrani", role: "Traffic Police, Algiers" },
  { quote: "I got notified of my fine within seconds and paid online — no trips to the station.", name: "Karim B.", role: "Registered driver, Oran" },
  { quote: "The analytics suite lets us see enforcement patterns across entire regions instantly.", name: "Capt. Ziani", role: "Command Center, Sétif" },
];

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <div style={{ background: "var(--cream)", minHeight: "100vh" }}>

      {/* ─── NAV ─── */}
      <nav className="sr-nav">
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 1.5rem", height: 62, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Link href={`/${locale}`} style={{ display: "flex", alignItems: "center", gap: ".625rem", textDecoration: "none" }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: "linear-gradient(135deg, #f59e0b, #d97706)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, boxShadow: "0 2px 8px rgba(245,158,11,.3)" }}>🛡️</div>
            <span style={{ fontWeight: 800, fontSize: "1.0625rem", color: "var(--text-1)", letterSpacing: "-.03em" }}>SafeRoad</span>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: ".625rem" }}>
            <Link href={`/${locale}/login`}    className="btn btn-ghost btn-sm">Sign in</Link>
            <Link href={`/${locale}/register`} className="btn btn-accent btn-sm">Get started →</Link>
          </div>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "8rem 1.5rem 5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", alignItems: "center" }}>

          {/* Left */}
          <div>
            <div className="badge fade-up d1" style={{ marginBottom: "1.375rem" }}>
              <span className="badge-dot" />
              Algeria's traffic enforcement platform — live now
            </div>

            <h1 className="fade-up d2" style={{ fontSize: "clamp(2.25rem,4.5vw,3.375rem)", fontWeight: 800, lineHeight: 1.08, letterSpacing: "-.04em", color: "var(--text-1)", margin: "0 0 1.375rem" }}>
              Smarter roads.<br />
              <span style={{ color: "var(--accent)", position: "relative" }}>
                Safer lives.
                <span style={{ position: "absolute", bottom: 4, left: 0, right: 0, height: 4, background: "rgba(245,158,11,.25)", borderRadius: 4 }} />
              </span>
            </h1>

            <p className="fade-up d3" style={{ fontSize: "1.0625rem", color: "var(--text-2)", lineHeight: 1.75, maxWidth: 460, marginBottom: "2.25rem" }}>
              SafeRoad automates traffic violation enforcement across Algeria — from camera capture to fine delivery — in under two seconds.
            </p>

            <div className="fade-up d4" style={{ display: "flex", gap: ".75rem", flexWrap: "wrap", marginBottom: "2rem" }}>
              <Link href={`/${locale}/register`} className="btn btn-primary" style={{ fontSize: "1rem", padding: ".8125rem 1.625rem" }}>Create account</Link>
              <Link href={`/${locale}/login`}    className="btn btn-ghost"   style={{ fontSize: "1rem", padding: ".8125rem 1.625rem" }}>Sign in →</Link>
            </div>

            <div className="fade-up d5" style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
              {["✓ 99.8% accuracy","✓ 58 wilayas","✓ Under 2 s alerts"].map(t => (
                <span key={t} style={{ fontSize: ".8rem", color: "var(--text-3)", fontWeight: 600, display: "flex", alignItems: "center", gap: ".25rem" }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Right */}
          <div className="fade-up d3 float" style={{ borderRadius: "var(--radius-xl)", overflow: "hidden", boxShadow: "var(--shadow-xl)", border: "1.5px solid var(--border)", position: "relative" }}>
            <Image
              src="/hero.png"
              alt="SafeRoad traffic monitoring dashboard"
              width={600} height={480}
              style={{ width: "100%", height: "auto", display: "block" }}
              priority
            />
            {/* Floating badge */}
            <div style={{ position: "absolute", bottom: "1.25rem", left: "1.25rem", background: "rgba(15,17,23,.9)", backdropFilter: "blur(8px)", borderRadius: "var(--radius)", padding: ".625rem 1rem", display: "flex", alignItems: "center", gap: ".625rem", border: "1px solid rgba(255,255,255,.12)" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#34d399", animation: "pulseGlow 2s ease-in-out infinite", flexShrink: 0 }} />
              <span style={{ fontSize: ".8rem", fontWeight: 600, color: "#fff" }}>Live monitoring active</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── STATS BAR ─── */}
      <section style={{ background: "var(--sidebar-bg)", borderTop: "1px solid rgba(255,255,255,.06)", borderBottom: "1px solid rgba(255,255,255,.06)", padding: "2.5rem 1.5rem" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1.5rem", textAlign: "center" }}>
          {STATS.map((s, i) => (
            <div key={s.label} className="fade-up" style={{ animationDelay: `${i * .08}s` }}>
              <div style={{ fontSize: "1.5rem", marginBottom: ".375rem" }}>{s.icon}</div>
              <p style={{ fontSize: "2.25rem", fontWeight: 800, color: s.color, lineHeight: 1, marginBottom: ".375rem", letterSpacing: "-.04em" }}>{s.n}</p>
              <p style={{ fontSize: ".8125rem", color: "rgba(255,255,255,.45)", fontWeight: 500 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section className="section" id="features">
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <p style={{ fontSize: ".8rem", fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: ".12em", marginBottom: ".75rem" }}>Platform</p>
            <h2 style={{ fontSize: "clamp(1.875rem,3vw,2.625rem)", fontWeight: 800, letterSpacing: "-.04em", color: "var(--text-1)", margin: "0 0 1rem" }}>Everything in one place</h2>
            <p style={{ color: "var(--text-2)", maxWidth: 480, margin: "0 auto", fontSize: "1rem", lineHeight: 1.7 }}>
              A complete end-to-end system built for Algerian enforcement agencies and drivers.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1.125rem" }}>
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="fade-up feat-card"
                style={{
                  background: "#fff", border: "1.5px solid var(--border)",
                  borderRadius: "var(--radius-lg)", padding: "1.75rem",
                  boxShadow: "var(--shadow-sm)", animationDelay: `${i * .07}s`,
                }}
              >
                <div style={{ width: 46, height: 46, borderRadius: 12, background: f.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.375rem", marginBottom: "1.125rem" }}>{f.icon}</div>
                <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-1)", marginBottom: ".5rem" }}>{f.title}</h3>
                <p style={{ fontSize: ".9rem", color: "var(--text-2)", lineHeight: 1.65 }}>{f.desc}</p>
              </div>

            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section style={{ background: "var(--sand)", borderTop: "1px solid var(--border)", padding: "5rem 1.5rem" }} id="how-it-works">
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <p style={{ fontSize: ".8rem", fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: ".12em", marginBottom: ".75rem" }}>Process</p>
            <h2 style={{ fontSize: "clamp(1.875rem,3vw,2.625rem)", fontWeight: 800, letterSpacing: "-.04em", color: "var(--text-1)" }}>From road to fine in seconds</h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "1.125rem" }}>
            {STEPS.map((s, i) => (
              <div key={s.n} className="fade-up" style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "1.75rem", display: "flex", gap: "1.25rem", alignItems: "flex-start", animationDelay: `${i * .09}s`, boxShadow: "var(--shadow-sm)" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: ".375rem", flexShrink: 0 }}>
                  <div style={{ width: 42, height: 42, borderRadius: "50%", background: "var(--text-1)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: ".75rem" }}>{s.n}</div>
                  <span style={{ fontSize: "1.25rem" }}>{s.icon}</span>
                </div>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-1)", marginBottom: ".5rem" }}>{s.title}</h3>
                  <p style={{ fontSize: ".9rem", color: "var(--text-2)", lineHeight: 1.65 }}>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section className="section">
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <p style={{ fontSize: ".8rem", fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: ".12em", marginBottom: ".75rem" }}>Testimonials</p>
            <h2 style={{ fontSize: "clamp(1.875rem,3vw,2.625rem)", fontWeight: 800, letterSpacing: "-.04em", color: "var(--text-1)" }}>Trusted by officers and drivers</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1.125rem" }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="fade-up" style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "1.625rem", boxShadow: "var(--shadow-sm)", animationDelay: `${i * .09}s` }}>
                <div style={{ fontSize: "1.5rem", marginBottom: ".875rem", lineHeight: 1 }}>"</div>
                <p style={{ fontSize: ".9375rem", color: "var(--text-2)", lineHeight: 1.7, marginBottom: "1.25rem" }}>{t.quote}</p>
                <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
                  <div style={{ width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg, var(--accent), var(--accent-h))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: ".875rem", fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: ".875rem", color: "var(--text-1)" }}>{t.name}</div>
                    <div style={{ fontSize: ".775rem", color: "var(--text-3)" }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section style={{ padding: "5rem 1.5rem", background: "var(--sidebar-bg)", position: "relative", overflow: "hidden" }}>
        {/* Decorative blobs */}
        <div style={{ position: "absolute", top: -100, right: -100, width: 400, height: 400, borderRadius: "50%", background: "rgba(245,158,11,.08)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -80, left: -80, width: 300, height: 300, borderRadius: "50%", background: "rgba(139,92,246,.08)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 560, margin: "0 auto", textAlign: "center", position: "relative" }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: "linear-gradient(135deg, #f59e0b, #d97706)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", margin: "0 auto 1.5rem", boxShadow: "0 8px 24px rgba(245,158,11,.4)" }}>🛡️</div>
          <h2 style={{ fontSize: "clamp(1.875rem,3vw,2.375rem)", fontWeight: 800, letterSpacing: "-.04em", color: "#fff", marginBottom: "1rem" }}>
            Ready to get started?
          </h2>
          <p style={{ color: "rgba(255,255,255,.5)", marginBottom: "2.25rem", lineHeight: 1.75, fontSize: "1rem" }}>
            Register as a driver to track your violations, or sign in as an officer to access the enforcement dashboard.
          </p>
          <div style={{ display: "flex", gap: ".75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href={`/${locale}/register`} className="btn btn-accent" style={{ fontSize: "1rem", padding: ".8125rem 1.75rem" }}>Register as driver</Link>
            <Link href={`/${locale}/login`}    className="btn btn-ghost"  style={{ fontSize: "1rem", padding: ".8125rem 1.75rem", borderColor: "rgba(255,255,255,.15)", color: "rgba(255,255,255,.7)" }}>Officer login</Link>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer style={{ borderTop: "1px solid var(--border)", padding: "1.875rem 1.5rem", background: "var(--sand)" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
            <div style={{ width: 28, height: 28, borderRadius: 7, background: "var(--text-1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: ".875rem" }}>🛡️</div>
            <span style={{ fontWeight: 800, fontSize: ".9375rem", color: "var(--text-1)", letterSpacing: "-.02em" }}>SafeRoad</span>
          </div>
          <p style={{ fontSize: ".8rem", color: "var(--text-3)" }}>© {new Date().getFullYear()} SafeRoad — Algeria Traffic Enforcement Platform</p>
          <div style={{ display: "flex", gap: ".75rem" }}>
            {["ar","fr","en"].map(l => (
              <Link key={l} href={`/${l}`} style={{
                fontSize: ".8rem", fontWeight: 600, textDecoration: "none",
                color: l === locale ? "var(--accent)" : "var(--text-3)",
                textTransform: "uppercase", letterSpacing: ".06em",
                transition: "color .15s",
              }}>{l}</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
