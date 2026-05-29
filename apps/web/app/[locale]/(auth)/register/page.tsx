"use client";

import { useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import { useToast } from "@/components/ui/use-toast";
import { isValidSupportedPlate, normalizePlate } from "@/lib/plates/normalize";

const STEPS = [
  { id:1, label:"Identity" },
  { id:2, label:"Vehicle"  },
  { id:3, label:"Account"  },
];

const ClientSchema = z.object({
  nin: z.string().min(5, "NIN must be at least 5 characters"),
  fullName: z.string().min(2, "Full name is required"),
  wilayaCode: z.coerce.number().int().min(1, "Wilaya code must be between 1 and 58").max(58, "Wilaya code must be between 1 and 58"),
  dateOfBirth: z.string().date("Date of birth is required"),
  plate: z
    .string()
    .min(1, "Plate is required")
    .max(8, "Plate must be at most 8 digits")
    .refine(
      (v) => isValidSupportedPlate(normalizePlate(v).normalized),
      "Plate must be numeric (max 8 digits), e.g. 73465763",
    ),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().min(6, "Phone is too short").optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type FieldErrors = Partial<Record<keyof z.infer<typeof ClientSchema>, string>>;

export default function RegisterPage() {
  const router = useRouter();
  const params = useParams();
  const locale  = (params?.locale as string) ?? "fr";
  const { toast } = useToast();
  const [step, setStep]     = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState<string | null>(null);
  const [showPw, setShowPw] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [form, setForm] = useState({
    nin: "",
    fullName: "",
    wilayaCode: "",
    dateOfBirth: "",
    plate: "",
    phone: "",
    email: "",
    password: "",
  });

  const fieldClass = useMemo(() => {
    return (name: keyof FieldErrors) =>
      fieldErrors[name] ? "sr-field sr-field-invalid" : "sr-field";
  }, [fieldErrors]);

  function setFieldError(name: keyof FieldErrors, message?: string) {
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (!message) delete next[name];
      else next[name] = message;
      return next;
    });
  }

  function validateAll(draft: typeof form) {
    const parsed = ClientSchema.safeParse(draft);
    if (parsed.success) {
      setFieldErrors({});
      return { ok: true as const, data: parsed.data };
    }
    const next: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof FieldErrors | undefined;
      if (key && !next[key]) next[key] = issue.message;
    }
    setFieldErrors(next);
    return { ok: false as const, data: draft };
  }

  function validateStep(targetStep: number) {
    const keysByStep: Record<number, (keyof typeof form)[]> = {
      1: ["nin", "fullName", "dateOfBirth", "wilayaCode"],
      2: ["plate", "phone"],
      3: ["email", "password"],
    };

    const parsed = ClientSchema.safeParse(form);
    if (parsed.success) return true;

    const next: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof FieldErrors | undefined;
      if (!key) continue;
      const keys = keysByStep[targetStep] ?? [];
      if (keys.includes(key as any) && !next[key]) next[key] = issue.message;
    }

    setFieldErrors((prev) => ({ ...prev, ...next }));
    if (Object.keys(next).length) {
      toast({
        title: "Please fix the highlighted fields",
        description: "Some information is missing or invalid.",
      });
      return false;
    }
    return true;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setError(null);
    const checked = validateAll(form);
    if (!checked.ok) {
      toast({
        title: "Please fix the highlighted fields",
        description: "Some information is missing or invalid.",
      });
      setLoading(false);
      return;
    }

    const res = await fetch("/api/auth/register", {
      method:"POST", headers:{"content-type":"application/json"},
      body: JSON.stringify({
        nin: checked.data.nin,
        fullName: checked.data.fullName,
        wilayaCode: checked.data.wilayaCode,
        dateOfBirth: checked.data.dateOfBirth,
        plate: checked.data.plate,
        email: checked.data.email || undefined,
        phone: checked.data.phone || undefined,
        password: checked.data.password,
      }),
    });
    if (!res.ok) {
      const d = await res.json().catch(()=>({}));
      if (d?.error === "invalid_payload" && d?.details?.fieldErrors) {
        const next: FieldErrors = {};
        const fe = d.details.fieldErrors as Record<string, string[]>;
        for (const [k, arr] of Object.entries(fe)) {
          if (arr?.length) (next as any)[k] = arr[0];
        }
        setFieldErrors(next);
        toast({ title: "Invalid form", description: "Please check the highlighted inputs." });
        setLoading(false);
        return;
      }
      toast({ title: "Registration failed", description: d?.error ?? "Please try again." });
      setError(d?.error ?? "Registration failed."); setLoading(false); return;
    }
    toast({ title: "Account created", description: "You can now sign in." });
    router.push(`/${locale}/login`);
  }

  const lbl = "sr-label";
  const fw  = "field-wrap";
  const fi  = "field-icon";
  const inp = "sr-field";

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"var(--cream)", padding:"2rem 1.5rem" }}>
      <div style={{ width:"100%", maxWidth:480 }}>

        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:".625rem", marginBottom:"2.5rem" }}>
          <div style={{ width:32, height:32, borderRadius:8, background:"var(--text-1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15 }}>🛡️</div>
          <span style={{ fontWeight:700, fontSize:"1rem", color:"var(--text-1)" }}>SafeRoad</span>
        </div>

        <h1 style={{ fontSize:"1.875rem", fontWeight:700, letterSpacing:"-.025em", color:"var(--text-1)", marginBottom:".375rem" }}>Create account</h1>
        <p style={{ fontSize:".9375rem", color:"var(--text-2)", marginBottom:"2rem" }}>Register your NIN and vehicle to access your driver portal.</p>

        {/* Step indicator */}
        <div style={{ display:"flex", alignItems:"center", gap:".5rem", marginBottom:"2rem" }}>
          {STEPS.map((s, i) => (
            <div key={s.id} style={{ display:"flex", alignItems:"center", gap:".5rem", flex: i < STEPS.length-1 ? 1 : "none" }}>
              <div style={{ display:"flex", alignItems:"center", gap:".5rem", cursor: step > s.id ? "pointer" : "default" }}
                   onClick={() => step > s.id && setStep(s.id)}>
                <div style={{
                  width:28, height:28, borderRadius:"50%",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:".75rem", fontWeight:700, flexShrink:0,
                  background: step === s.id ? "var(--text-1)" : step > s.id ? "var(--green)" : "transparent",
                  color:       step === s.id ? "#fff"          : step > s.id ? "#fff"         : "var(--text-3)",
                  border:      step === s.id ? "none"          : step > s.id ? "none"         : "1.5px solid var(--border)",
                  transition:"all .25s",
                }}>
                  {step > s.id ? "✓" : s.id}
                </div>
                <span style={{ fontSize:".8125rem", fontWeight:500, color: step === s.id ? "var(--text-1)" : "var(--text-3)", whiteSpace:"nowrap" }}>{s.label}</span>
              </div>
              {i < STEPS.length-1 && (
                <div style={{ flex:1, height:1, background: step > s.id ? "var(--green)" : "var(--border)", margin:"0 .25rem", transition:"background .3s" }} />
              )}
            </div>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={onSubmit}>

          {/* ── Step 1: Identity ── */}
          {step === 1 && (
            <div className="card fade-in" style={{ padding:"1.75rem", display:"flex", flexDirection:"column", gap:"1.125rem" }}>
              <div>
                <label className={lbl} htmlFor="nin">National ID (NIN)</label>
                <div className={fw}><span className={fi}>🪪</span>
                  <input
                    id="nin"
                    name="nin"
                    placeholder="e.g. 1990XXXXXXXXXX"
                    required
                    className={fieldClass("nin")}
                    aria-invalid={!!fieldErrors.nin}
                    value={form.nin}
                    onChange={(e) => {
                      const v = e.target.value;
                      setForm((p) => ({ ...p, nin: v }));
                      if (fieldErrors.nin) setFieldError("nin", ClientSchema.shape.nin.safeParse(v).success ? undefined : fieldErrors.nin);
                    }}
                  />
                </div>
                {fieldErrors.nin ? <div className="sr-field-help">{fieldErrors.nin}</div> : null}
              </div>
              <div>
                <label className={lbl} htmlFor="fullName">Full name</label>
                <div className={fw}><span className={fi}>👤</span>
                  <input
                    id="fullName"
                    name="fullName"
                    placeholder="Your legal full name"
                    required
                    className={fieldClass("fullName")}
                    aria-invalid={!!fieldErrors.fullName}
                    value={form.fullName}
                    onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  />
                </div>
                {fieldErrors.fullName ? <div className="sr-field-help">{fieldErrors.fullName}</div> : null}
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem" }}>
                <div>
                  <label className={lbl} htmlFor="dateOfBirth">Date of birth</label>
                  <div className={fw}><span className={fi} style={{ fontSize:".8rem" }}>📅</span>
                    <input
                      id="dateOfBirth"
                      name="dateOfBirth"
                      type="date"
                      required
                      className={fieldClass("dateOfBirth")}
                      aria-invalid={!!fieldErrors.dateOfBirth}
                      value={form.dateOfBirth}
                      onChange={(e) => setForm((p) => ({ ...p, dateOfBirth: e.target.value }))}
                    />
                  </div>
                  {fieldErrors.dateOfBirth ? <div className="sr-field-help">{fieldErrors.dateOfBirth}</div> : null}
                </div>
                <div>
                  <label className={lbl} htmlFor="wilayaCode">Wilaya code</label>
                  <div className={fw}><span className={fi} style={{ fontSize:".8rem" }}>📍</span>
                    <input
                      id="wilayaCode"
                      name="wilayaCode"
                      type="number"
                      min={1}
                      max={58}
                      placeholder="1 – 58"
                      required
                      className={fieldClass("wilayaCode")}
                      aria-invalid={!!fieldErrors.wilayaCode}
                      value={form.wilayaCode}
                      onChange={(e) => setForm((p) => ({ ...p, wilayaCode: e.target.value }))}
                    />
                  </div>
                  {fieldErrors.wilayaCode ? <div className="sr-field-help">{fieldErrors.wilayaCode}</div> : null}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (validateStep(1)) setStep(2);
                }}
                className="btn btn-primary"
                style={{ width:"100%", marginTop:".25rem" }}
              >
                Continue →
              </button>
            </div>
          )}

          {/* ── Step 2: Vehicle ── */}
          {step === 2 && (
            <div className="card fade-in" style={{ padding:"1.75rem", display:"flex", flexDirection:"column", gap:"1.125rem" }}>
              <div>
                <label className={lbl} htmlFor="plate">Vehicle plate</label>
                <div className={fw}><span className={fi}>🚘</span>
                  <input
                    id="plate"
                    name="plate"
                    placeholder="16 · 412 · A"
                    required
                    className={fieldClass("plate")}
                    aria-invalid={!!fieldErrors.plate}
                    value={form.plate}
                    onChange={(e) => setForm((p) => ({ ...p, plate: e.target.value }))}
                  />
                </div>
                <p style={{ fontSize:".8125rem", color:"var(--text-3)", marginTop:".375rem" }}>Format: [wilaya]·[number]·[letter]</p>
                {fieldErrors.plate ? <div className="sr-field-help">{fieldErrors.plate}</div> : null}
              </div>
              <div>
                <label className={lbl} htmlFor="phone">Phone <span style={{ color:"var(--text-3)", fontWeight:400 }}>(optional)</span></label>
                <div className={fw}><span className={fi}>📱</span>
                  <input
                    id="phone"
                    name="phone"
                    placeholder="+213 0XX XXX XXXX"
                    className={fieldErrors.phone ? "sr-field sr-field-invalid" : inp}
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
                {fieldErrors.phone ? <div className="sr-field-help">{fieldErrors.phone}</div> : null}
              </div>
              <div style={{ background:"var(--sand)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:".875rem 1rem", fontSize:".875rem", color:"var(--text-2)", display:"flex", gap:".625rem" }}>
                <span>ℹ️</span>
                <span>Your plate links violations directly to your account for instant alerts.</span>
              </div>
              <div style={{ display:"flex", gap:".75rem" }}>
                <button type="button" onClick={() => setStep(1)} className="btn btn-ghost" style={{ flex:"0 0 auto" }}>← Back</button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep(2)) setStep(3);
                  }}
                  className="btn btn-primary"
                  style={{ flex:1 }}
                >
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 3: Account ── */}
          {step === 3 && (
            <div className="card fade-in" style={{ padding:"1.75rem", display:"flex", flexDirection:"column", gap:"1.125rem" }}>
              <div>
                <label className={lbl} htmlFor="email">Email <span style={{ color:"var(--text-3)", fontWeight:400 }}>(optional)</span></label>
                <div className={fw}><span className={fi}>✉</span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@email.com"
                    className={fieldErrors.email ? "sr-field sr-field-invalid no-icon" : "sr-field no-icon"}
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  />
                </div>
                {fieldErrors.email ? <div className="sr-field-help">{fieldErrors.email}</div> : null}
              </div>
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:".375rem" }}>
                  <label className={lbl} htmlFor="password" style={{ margin:0 }}>Password</label>
                  <button type="button" onClick={() => setShowPw(p => !p)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:".8125rem", color:"var(--text-3)", fontWeight:500 }}>
                    {showPw ? "Hide" : "Show"}
                  </button>
                </div>
                <div className={fw}><span className={fi}>🔒</span>
                  <input
                    id="password"
                    name="password"
                    type={showPw ? "text" : "password"}
                    placeholder="Min. 8 characters"
                    required
                    minLength={8}
                    className={fieldClass("password")}
                    aria-invalid={!!fieldErrors.password}
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  />
                </div>
                {fieldErrors.password ? <div className="sr-field-help">{fieldErrors.password}</div> : null}
              </div>
              {error && (
                <div className="error-box"><span>⚠️</span> {error}</div>
              )}
              <div style={{ display:"flex", gap:".75rem" }}>
                <button type="button" onClick={() => setStep(2)} className="btn btn-ghost" style={{ flex:"0 0 auto" }}>← Back</button>
                <button type="submit" id="btn-register-submit" disabled={loading} className="btn btn-primary" style={{ flex:1 }}>
                  {loading
                    ? <><span style={{ width:14,height:14,border:"2px solid #fff",borderTopColor:"transparent",borderRadius:"50%",animation:"spin .7s linear infinite",display:"inline-block" }} /> Creating…</>
                    : "Create account →"
                  }
                </button>
              </div>
            </div>
          )}
        </form>

        <p style={{ textAlign:"center", marginTop:"1.5rem", fontSize:".9rem", color:"var(--text-2)" }}>
          Already have an account?{" "}
          <Link href={`/${locale}/login`} style={{ color:"var(--text-1)", fontWeight:600, textDecoration:"none" }}>Sign in →</Link>
        </p>
        <p style={{ textAlign:"center", marginTop:"1rem" }}>
          <Link href={`/${locale}`} style={{ fontSize:".8125rem", color:"var(--text-3)", textDecoration:"none" }}>← Back to SafeRoad</Link>
        </p>
      </div>

      <style>{`@keyframes spin{ to{ transform:rotate(360deg); } }`}</style>
    </div>
  );
}
