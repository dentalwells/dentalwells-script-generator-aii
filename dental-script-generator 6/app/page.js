"use client";
import { useState, useRef, useEffect } from "react";

const PROCEDURES = [
  { id: "veneers", label: "Dental Veneers", emoji: "✨" },
  { id: "implant", label: "Dental Implant", emoji: "🦷" },
  { id: "orthodontics", label: "Orthodontics / Braces", emoji: "😁" },
  { id: "whitening", label: "Teeth Whitening", emoji: "💎" },
  { id: "prosthesis", label: "Dental Prosthesis", emoji: "🔧" },
  { id: "rootcanal", label: "Root Canal Treatment", emoji: "🩺" },
  { id: "gingivoplasty", label: "Gingivoplasty", emoji: "🌸" },
  { id: "porcelain", label: "Porcelain Veneers", emoji: "💫" },
];
const PROFILES = [
  { id: "price", label: "Price-conscious", icon: "💰" },
  { id: "anxious", label: "Anxious / fearful", icon: "😰" },
  { id: "skeptic", label: "Skeptical / over-researched", icon: "🔍" },
  { id: "impulsive", label: "Wants it done fast", icon: "⚡" },
  { id: "aesthetic", label: "Aesthetic-focused", icon: "🪞" },
  { id: "referral", label: "Came by referral", icon: "🤝" },
];
const OBJECTIONS = [
  { id: "expensive", label: '"It\'s too expensive"' },
  { id: "think", label: '"I need to think about it"' },
  { id: "shop", label: '"I\'ll check other clinics"' },
  { id: "pain", label: '"I\'m afraid it\'ll hurt"' },
  { id: "time", label: '"I don\'t have time"' },
  { id: "need", label: '"Do I really need this?"' },
];
const PI = {
  starter: { name: "Starter", limit: 30, color: "#0F6E56" },
  pro: { name: "Pro", limit: 80, color: "#0F3460" },
  unlimited: { name: "Unlimited", limit: 200, color: "#16213E" },
  admin: { name: "Admin", limit: 999999, color: "#C8A96E" },
};
const S = { bg: "#F5F0E8", dark: "#0A2F1F", gold: "#C8A96E", border: "#E8E4DC", card: "#FDFCF9", text: "#3D3B36", muted: "#8A8579", font: "'DM Sans',sans-serif", serif: "'Instrument Serif',Georgia,serif" };

function ChipSelect({ options, selected, onSelect, multi }) {
  return (<div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
    {options.map((o) => { const sel = multi ? selected.includes(o.id) : selected === o.id; return (
      <button key={o.id} onClick={() => multi ? onSelect(sel ? selected.filter(s => s !== o.id) : [...selected, o.id]) : onSelect(o.id)}
        style={{ padding: "10px 18px", borderRadius: "100px", cursor: "pointer", border: sel ? `2px solid ${S.dark}` : "2px solid #D4D1C9", background: sel ? S.dark : "transparent", color: sel ? S.bg : S.text, fontFamily: S.font, fontSize: "14px", fontWeight: sel ? 600 : 400, transition: "all .25s ease", whiteSpace: "nowrap" }}>
        {o.emoji || o.icon ? `${o.emoji || o.icon} ` : ""}{o.label}</button>); })}
  </div>);
}

function ScriptSection({ title, icon, content, delay }) {
  return (<div style={{ background: S.card, border: `1px solid ${S.border}`, borderRadius: "16px", padding: "24px", marginBottom: "16px", animation: `fadeIn .6s ease ${delay}s both` }}>
    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}><span style={{ fontSize: "20px" }}>{icon}</span><h3 style={{ margin: 0, fontFamily: S.serif, fontSize: "20px", color: S.dark, fontWeight: 400 }}>{title}</h3></div>
    <div style={{ fontFamily: S.font, fontSize: "15px", lineHeight: 1.75, color: S.text, whiteSpace: "pre-wrap" }}>{content}</div>
  </div>);
}

function UsageBar({ used, limit, plan }) {
  const pct = Math.min((used / limit) * 100, 100); const info = PI[plan] || PI.starter;
  return (<div style={{ background: S.card, border: `1px solid ${S.border}`, borderRadius: "14px", padding: "16px 20px", marginBottom: "28px" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
      <span style={{ fontFamily: S.font, fontSize: "13px", color: S.muted }}><strong style={{ color: info.color }}>{info.name}</strong> plan</span>
      <span style={{ fontFamily: S.font, fontSize: "13px", color: S.muted }}>{plan === "admin" ? `${used} generated` : `${used} / ${limit} scripts this month`}</span></div>
    {plan !== "admin" && <div style={{ height: "6px", borderRadius: "3px", background: "#E8E4DC", overflow: "hidden" }}><div style={{ height: "100%", borderRadius: "3px", background: pct > 85 ? "#E24B4A" : info.color, width: `${pct}%`, transition: "width .5s ease" }} /></div>}
  </div>);
}

function LockedFeature({ label }) {
  return (<div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 16px", borderRadius: "12px", background: "rgba(10,47,31,0.04)", border: "1px dashed #D4D1C9", marginBottom: "12px" }}>
    <span style={{ fontSize: "16px" }}>🔒</span>
    <span style={{ fontFamily: S.font, fontSize: "13px", color: S.muted }}>{label}</span>
  </div>);
}

// PDF Export
function exportToPDF(script, procedure, profile) {
  const content = `DENTALWELLS — CONSULTATION SCRIPT\n${"=".repeat(45)}\nProcedure: ${procedure}\nPatient Profile: ${profile}\n\n--- OPENING & RAPPORT ---\n${script.opening}\n\n--- DISCOVERY & QUESTIONS ---\n${script.discovery}\n\n--- PROCEDURE PRESENTATION ---\n${script.presentation}\n\n--- OBJECTION HANDLING ---\n${script.objections}\n\n--- CLOSING ---\n${script.closing}\n\n--- PRO TIP ---\n${script.pro_tip}${script.training_why ? `\n\n${"=".repeat(45)}\nTRAINING MODE\n${"=".repeat(45)}\n\n--- WHY THIS WORKS ---\n${script.training_why}\n\n--- COMMON MISTAKES ---\n${script.training_mistakes}\n\n--- ROLEPLAY SIMULATION ---\n${script.training_roleplay}` : ""}`;

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `DentalWells-Script-${procedure.replace(/\s+/g, "-")}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

function copyScript(script) {
  const text = `OPENING & RAPPORT\n${script.opening}\n\nDISCOVERY & QUESTIONS\n${script.discovery}\n\nPROCEDURE PRESENTATION\n${script.presentation}\n\nOBJECTION HANDLING\n${script.objections}\n\nCLOSING\n${script.closing}\n\nPRO TIP\n${script.pro_tip}`;
  navigator.clipboard.writeText(text);
}

// AUTH
function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [name, setName] = useState(""); const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState(null); const [loading, setLoading] = useState(false);
  const inp = { width: "100%", padding: "14px 16px", borderRadius: "12px", border: `2px solid ${S.border}`, background: S.card, fontFamily: S.font, fontSize: "15px", color: S.text, outline: "none", boxSizing: "border-box" };

  async function handleSubmit() {
    setError(null); setLoading(true);
    try {
      if (mode === "signup") {
        const r1 = await fetch("/api/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, name, accessCode }) });
        const d1 = await r1.json(); if (!r1.ok) throw new Error(d1.error);
        const r2 = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
        const d2 = await r2.json(); if (!r2.ok) throw new Error(d2.error);
        onLogin(d2.user, d2.token, d2.features);
      } else {
        const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
        const d = await r.json(); if (!r.ok) throw new Error(d.error);
        onLogin(d.user, d.token, d.features);
      }
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }

  return (
    <div style={{ minHeight: "100vh", background: S.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}} input:focus{border-color:${S.dark}!important}`}</style>
      <div style={{ maxWidth: "420px", width: "100%", animation: "fadeIn .5s ease" }}>
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div style={{ display: "inline-block", background: "rgba(200,169,110,0.15)", borderRadius: "100px", padding: "6px 16px", marginBottom: "16px" }}><span style={{ color: S.gold, fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>DentalWells</span></div>
          <h1 style={{ fontFamily: S.serif, fontSize: "36px", fontWeight: 400, color: S.dark, margin: "0 0 8px" }}>Script <em style={{ color: S.gold }}>Generator</em></h1>
          <p style={{ fontFamily: S.font, fontSize: "15px", color: S.muted, margin: 0 }}>{mode === "login" ? "Sign in to your account" : "Create your account"}</p>
        </div>
        <div style={{ background: S.card, border: `1px solid ${S.border}`, borderRadius: "20px", padding: "32px" }}>
          <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
            {["login", "signup"].map(m => (<button key={m} onClick={() => { setMode(m); setError(null); }} style={{ flex: 1, padding: "10px", borderRadius: "10px", border: "none", cursor: "pointer", background: mode === m ? S.dark : "transparent", color: mode === m ? S.bg : S.muted, fontFamily: S.font, fontSize: "14px", fontWeight: 600, transition: "all .2s ease" }}>{m === "login" ? "Sign In" : "Sign Up"}</button>))}
          </div>
          {error && <div style={{ padding: "12px 16px", borderRadius: "10px", background: "#FDF0ED", border: "1px solid #F0C6BB", color: "#8B3A2A", fontSize: "13px", marginBottom: "16px" }}>{error}</div>}
          {mode === "signup" && <div style={{ marginBottom: "14px" }}><label style={{ display: "block", fontFamily: S.font, fontSize: "13px", color: S.muted, marginBottom: "6px" }}>Full name</label><input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Dr. John Smith" style={inp} /></div>}
          <div style={{ marginBottom: "14px" }}><label style={{ display: "block", fontFamily: S.font, fontSize: "13px", color: S.muted, marginBottom: "6px" }}>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@clinic.com" style={inp} /></div>
          <div style={{ marginBottom: mode === "signup" ? "14px" : "24px" }}><label style={{ display: "block", fontFamily: S.font, fontSize: "13px", color: S.muted, marginBottom: "6px" }}>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 6 characters" style={inp} /></div>
          {mode === "signup" && (<div style={{ marginBottom: "24px" }}><label style={{ display: "block", fontFamily: S.font, fontSize: "13px", color: S.muted, marginBottom: "6px" }}>Access code</label><input type="text" value={accessCode} onChange={e => setAccessCode(e.target.value.toUpperCase())} placeholder="DW-XXXXXXXX" style={{ ...inp, fontFamily: "monospace", fontSize: "18px", letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase" }} /><p style={{ fontFamily: S.font, fontSize: "12px", color: S.muted, margin: "8px 0 0", lineHeight: 1.4 }}>You received this code by email after your purchase.</p></div>)}
          <button onClick={handleSubmit} disabled={loading} style={{ width: "100%", padding: "16px", borderRadius: "100px", border: "none", background: S.dark, color: S.bg, fontFamily: S.font, fontSize: "16px", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1 }}>{loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}</button>
        </div>
      </div>
    </div>
  );
}

// ADMIN
function AdminPanel({ token }) {
  const [tab, setTab] = useState("users"); const [users, setUsers] = useState([]); const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true); const [newEmail, setNewEmail] = useState(""); const [newPlan, setNewPlan] = useState("starter");
  async function api(body) { const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }); return r.json(); }
  async function load() { setLoading(true); const u = await api({ action: "list_users" }); const c = await api({ action: "list_codes" }); setUsers(u.users || []); setCodes(c.codes || []); setLoading(false); }
  useEffect(() => { load(); }, []);
  if (loading) return <p style={{ textAlign: "center", color: S.muted, fontFamily: S.font, padding: "40px 0" }}>Loading...</p>;
  return (
    <div style={{ marginTop: "32px" }}>
      <h2 style={{ fontFamily: S.serif, fontSize: "28px", color: S.dark, fontWeight: 400, marginBottom: "20px" }}>Admin panel</h2>
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
        {["users", "codes"].map(t => (<button key={t} onClick={() => setTab(t)} style={{ padding: "8px 20px", borderRadius: "10px", border: "none", cursor: "pointer", background: tab === t ? S.dark : "#E8E4DC", color: tab === t ? S.bg : S.text, fontFamily: S.font, fontSize: "14px", fontWeight: 600 }}>{t === "users" ? `Users (${users.length})` : `Codes (${codes.length})`}</button>))}
      </div>
      {tab === "users" && users.map(u => { const info = PI[u.plan] || PI.starter; return (
        <div key={u.id} style={{ background: S.card, border: `1px solid ${S.border}`, borderRadius: "14px", padding: "20px", marginBottom: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
            <div><strong style={{ fontFamily: S.font, fontSize: "15px", color: S.dark }}>{u.name}</strong><span style={{ fontFamily: S.font, fontSize: "13px", color: S.muted, marginLeft: "8px" }}>{u.email}</span></div>
            <span style={{ fontFamily: S.font, fontSize: "12px", fontWeight: 600, color: info.color, background: `${info.color}15`, padding: "4px 12px", borderRadius: "100px" }}>{info.name}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
            <span style={{ fontFamily: S.font, fontSize: "13px", color: S.muted }}>{u.scripts_used} used{u.plan !== "admin" ? ` / ${info.limit}` : ""}</span>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {u.plan !== "admin" && ["starter", "pro", "unlimited"].map(p => (<button key={p} onClick={() => { api({ action: "update_plan", userId: u.id, newPlan: p }); load(); }} disabled={u.plan === p} style={{ padding: "5px 12px", borderRadius: "8px", border: `1px solid ${S.border}`, background: u.plan === p ? S.dark : "transparent", color: u.plan === p ? S.bg : S.muted, fontFamily: S.font, fontSize: "11px", cursor: u.plan === p ? "default" : "pointer" }}>{PI[p].name}</button>))}
              <button onClick={() => { api({ action: "reset_usage", userId: u.id }); load(); }} style={{ padding: "5px 12px", borderRadius: "8px", border: "1px solid #F0C6BB", background: "transparent", color: "#8B3A2A", fontFamily: S.font, fontSize: "11px", cursor: "pointer" }}>Reset</button></div></div>
        </div>); })}
      {tab === "codes" && (<>
        <div style={{ background: S.card, border: `1px solid ${S.border}`, borderRadius: "14px", padding: "20px", marginBottom: "20px" }}>
          <p style={{ fontFamily: S.font, fontSize: "14px", color: S.dark, fontWeight: 600, margin: "0 0 12px" }}>Create manual code</p>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="buyer@email.com" style={{ flex: 1, minWidth: "200px", padding: "10px 14px", borderRadius: "10px", border: `1px solid ${S.border}`, fontFamily: S.font, fontSize: "14px", color: S.text, background: S.bg, outline: "none", boxSizing: "border-box" }} />
            <select value={newPlan} onChange={e => setNewPlan(e.target.value)} style={{ padding: "10px 14px", borderRadius: "10px", border: `1px solid ${S.border}`, fontFamily: S.font, fontSize: "14px", color: S.text, background: S.bg }}><option value="starter">Starter</option><option value="pro">Pro</option><option value="unlimited">Unlimited</option></select>
            <button onClick={async () => { if (!newEmail) return; await api({ action: "create_code", email: newEmail, plan: newPlan }); setNewEmail(""); load(); }} style={{ padding: "10px 20px", borderRadius: "10px", border: "none", background: S.dark, color: S.bg, fontFamily: S.font, fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>Create</button></div>
        </div>
        {codes.map(c => (<div key={c.id || c.code} style={{ background: S.card, border: `1px solid ${S.border}`, borderRadius: "12px", padding: "16px 20px", marginBottom: "8px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
          <div><span style={{ fontFamily: "monospace", fontSize: "15px", fontWeight: 700, color: c.used ? S.muted : S.dark, textDecoration: c.used ? "line-through" : "none" }}>{c.code}</span><span style={{ fontFamily: S.font, fontSize: "13px", color: S.muted, marginLeft: "12px" }}>{c.email}</span></div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}><span style={{ fontFamily: S.font, fontSize: "12px", fontWeight: 600, color: (PI[c.plan] || PI.starter).color, background: `${(PI[c.plan] || PI.starter).color}15`, padding: "3px 10px", borderRadius: "100px" }}>{(PI[c.plan] || PI.starter).name}</span><span style={{ fontFamily: S.font, fontSize: "12px", color: c.used ? "#E24B4A" : "#0F6E56", fontWeight: 600 }}>{c.used ? "Used" : "Available"}</span></div>
        </div>))}
      </>)}
    </div>
  );
}

// MAIN
export default function Home() {
  const [user, setUser] = useState(null); const [token, setToken] = useState(null); const [features, setFeatures] = useState({});
  const [procedure, setProcedure] = useState(""); const [profile, setProfile] = useState(""); const [objections, setObjections] = useState([]); const [extraContext, setExtraContext] = useState("");
  const [trainingMode, setTrainingMode] = useState(false);
  const [loading, setLoading] = useState(false); const [script, setScript] = useState(null); const [error, setError] = useState(null); const [generated, setGenerated] = useState(0); const [showAdmin, setShowAdmin] = useState(false);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef(null);
  const canGenerate = procedure && profile && objections.length > 0;
  const isAdmin = user?.plan === "admin"; const planInfo = PI[user?.plan] || PI.starter;

  function handleLogin(u, t, f) { setUser(u); setToken(t); setFeatures(f || {}); }
  function handleLogout() { setUser(null); setToken(null); setFeatures({}); setScript(null); setGenerated(0); setShowAdmin(false); setTrainingMode(false); }

  async function generateScript() {
    setLoading(true); setScript(null); setError(null); setCopied(false);
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({
        procedure: PROCEDURES.find(p => p.id === procedure)?.label,
        patientProfile: PROFILES.find(p => p.id === profile)?.label,
        objections: objections.map(o => OBJECTIONS.find(x => x.id === o)?.label),
        extraContext, trainingMode,
      }) });
      const data = await res.json();
      if (!res.ok) { setError(data.message || data.error || "Failed to generate"); return; }
      if (data._usage) setUser(prev => ({ ...prev, scripts_used: data._usage.scripts_used }));
      if (data._features) setFeatures(data._features);
      setScript(data); setGenerated(g => g + 1);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) { setError("Failed to generate. Try again."); } finally { setLoading(false); }
  }

  if (!user) return <AuthScreen onLogin={handleLogin} />;

  return (
    <div style={{ minHeight: "100vh", background: S.bg, fontFamily: S.font }}>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}} @keyframes typingDot{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-6px);opacity:1}} @keyframes pulseGlow{0%,100%{box-shadow:0 0 0 0 rgba(10,47,31,.15)}50%{box-shadow:0 0 0 8px rgba(10,47,31,0)}} *{box-sizing:border-box}`}</style>

      {/* Header */}
      <div style={{ background: S.dark, padding: "32px 24px 40px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: 0.05, backgroundImage: "radial-gradient(circle at 20% 50%,#C8A96E 1px,transparent 1px)", backgroundSize: "60px 60px" }} />
        <div style={{ maxWidth: "680px", margin: "0 auto", position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "8px" }}>
            <span style={{ color: S.gold, fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>DentalWells</span>
            <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
              <span style={{ color: "rgba(245,240,232,0.5)", fontSize: "13px" }}>{user.name}</span>
              {isAdmin && <button onClick={() => setShowAdmin(!showAdmin)} style={{ padding: "5px 12px", borderRadius: "8px", border: `1px solid ${S.gold}`, background: showAdmin ? S.gold : "transparent", color: showAdmin ? S.dark : S.gold, fontFamily: S.font, fontSize: "11px", fontWeight: 600, cursor: "pointer" }}>Admin</button>}
              <button onClick={handleLogout} style={{ padding: "5px 12px", borderRadius: "8px", border: "1px solid rgba(245,240,232,0.2)", background: "transparent", color: "rgba(245,240,232,0.5)", fontFamily: S.font, fontSize: "11px", cursor: "pointer" }}>Sign out</button></div></div>
          <h1 style={{ fontFamily: S.serif, fontSize: "clamp(28px,5vw,40px)", fontWeight: 400, color: S.bg, margin: "0 0 8px", lineHeight: 1.15 }}>Consultation Script <em style={{ color: S.gold }}>Generator</em></h1>
          <p style={{ color: "rgba(245,240,232,0.5)", fontSize: "15px", margin: 0, lineHeight: 1.5 }}>AI generates a unique script every time — it never repeats.</p></div></div>

      <div style={{ maxWidth: "680px", margin: "0 auto", padding: "28px 24px 60px" }}>
        {showAdmin && isAdmin ? <AdminPanel token={token} /> : (<>
          <UsageBar used={user.scripts_used} limit={planInfo.limit} plan={user.plan} />

          {/* Training Mode Toggle — Unlimited only */}
          {features.training_mode ? (
            <div style={{ background: trainingMode ? "rgba(200,169,110,0.12)" : S.card, border: `1px solid ${trainingMode ? S.gold : S.border}`, borderRadius: "14px", padding: "16px 20px", marginBottom: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", transition: "all .3s ease" }}>
              <div>
                <span style={{ fontFamily: S.font, fontSize: "14px", fontWeight: 600, color: S.dark }}>Training Mode</span>
                <p style={{ fontFamily: S.font, fontSize: "12px", color: S.muted, margin: "4px 0 0" }}>Get detailed analysis of why each section works, common mistakes, and a roleplay simulation.</p>
              </div>
              <button onClick={() => setTrainingMode(!trainingMode)} style={{ padding: "8px 16px", borderRadius: "100px", border: "none", background: trainingMode ? S.gold : "#E8E4DC", color: trainingMode ? S.dark : S.muted, fontFamily: S.font, fontSize: "13px", fontWeight: 600, cursor: "pointer", transition: "all .2s ease", whiteSpace: "nowrap" }}>{trainingMode ? "ON" : "OFF"}</button>
            </div>
          ) : (
            <LockedFeature label="Training Mode — available on Unlimited plan" />
          )}

          {/* Steps */}
          {[
            { step: "1", label: "Procedure", content: <ChipSelect options={PROCEDURES} selected={procedure} onSelect={setProcedure} /> },
            { step: "2", label: "Patient Profile", content: <ChipSelect options={PROFILES} selected={profile} onSelect={setProfile} /> },
            { step: "3", label: "Likely Objections", extra: "(select 1+)", content: <ChipSelect options={OBJECTIONS} selected={objections} onSelect={setObjections} multi /> },
          ].map(({ step, label, extra, content }) => (
            <div key={step} style={{ marginBottom: "32px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
                <div style={{ width: "30px", height: "30px", borderRadius: "50%", background: S.dark, color: S.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 600 }}>{step}</div>
                <h2 style={{ margin: 0, fontFamily: S.serif, fontSize: "20px", color: S.dark, fontWeight: 400 }}>{label}</h2>
                {extra && <span style={{ fontSize: "13px", color: S.muted }}>{extra}</span>}</div>{content}</div>))}

          {/* Extra context */}
          <div style={{ marginBottom: "32px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "50%", background: "#D4D1C9", color: S.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 600 }}>+</div>
              <h2 style={{ margin: 0, fontFamily: S.serif, fontSize: "20px", color: S.dark, fontWeight: 400 }}>Extra Context</h2>
              <span style={{ fontSize: "13px", color: S.muted }}>(optional)</span></div>
            <textarea value={extraContext} onChange={e => setExtraContext(e.target.value)} placeholder="E.g.: elderly patient, budget of $3,000..." rows={3} style={{ width: "100%", padding: "14px", borderRadius: "12px", border: `2px solid ${S.border}`, background: S.card, fontFamily: S.font, fontSize: "14px", color: S.text, resize: "vertical", lineHeight: 1.6, boxSizing: "border-box" }} /></div>

          {/* Generate */}
          <button onClick={generateScript} disabled={!canGenerate || loading} style={{ width: "100%", padding: "16px 32px", borderRadius: "100px", border: "none", background: canGenerate && !loading ? S.dark : "#D4D1C9", color: S.bg, fontFamily: S.font, fontSize: "16px", fontWeight: 600, cursor: canGenerate && !loading ? "pointer" : "not-allowed", animation: canGenerate && !loading ? "pulseGlow 2.5s ease infinite" : "none" }}>
            {loading ? (trainingMode ? "Generating with training analysis..." : "Generating...") : generated > 0 ? "Generate new script" : "Generate personalized script"}</button>

          {/* Loading */}
          {loading && <div style={{ display: "flex", padding: "20px 0" }}><div style={{ display: "flex", gap: "5px", background: "#F0EDE5", borderRadius: "100px", padding: "14px 22px", alignItems: "center" }}>
            {[0, 1, 2].map(i => (<div key={i} style={{ width: "8px", height: "8px", borderRadius: "50%", background: S.dark, animation: `typingDot 1.4s ease-in-out ${i * .2}s infinite`, opacity: .4 }} />))}
            <span style={{ marginLeft: "10px", fontSize: "13px", color: S.muted, fontStyle: "italic" }}>{trainingMode ? "Generating script + training analysis..." : "Generating personalized script..."}</span></div></div>}

          {error && <div style={{ marginTop: "16px", padding: "16px", borderRadius: "12px", background: "#FDF0ED", border: "1px solid #F0C6BB", color: "#8B3A2A", fontSize: "14px" }}>{error}</div>}

          {/* Result */}
          {script && (
            <div ref={resultRef} style={{ marginTop: "28px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px", flexWrap: "wrap", gap: "10px" }}>
                <h2 style={{ margin: 0, fontFamily: S.serif, fontSize: "26px", color: S.dark, fontWeight: 400 }}>Your script #{generated}</h2>
                <div style={{ background: "rgba(10,47,31,0.08)", borderRadius: "100px", padding: "6px 14px", fontSize: "12px", color: S.dark, fontWeight: 500 }}>{PROCEDURES.find(p => p.id === procedure)?.emoji} {PROCEDURES.find(p => p.id === procedure)?.label}</div></div>

              {/* Export buttons — Pro & Unlimited only */}
              {features.script_export_pdf ? (
                <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
                  <button onClick={() => exportToPDF(script, PROCEDURES.find(p => p.id === procedure)?.label, PROFILES.find(p => p.id === profile)?.label)} style={{ padding: "10px 20px", borderRadius: "100px", border: `1px solid ${S.border}`, background: S.card, color: S.dark, fontFamily: S.font, fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>Download script</button>
                  <button onClick={() => { copyScript(script); setCopied(true); setTimeout(() => setCopied(false), 2000); }} style={{ padding: "10px 20px", borderRadius: "100px", border: `1px solid ${S.border}`, background: S.card, color: S.dark, fontFamily: S.font, fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>{copied ? "Copied!" : "Copy to clipboard"}</button>
                </div>
              ) : (
                <LockedFeature label="Script export (download & copy) — available on Pro and Unlimited plans" />
              )}

              <ScriptSection title="Opening & Rapport" icon="👋" content={script.opening} delay={0} />
              <ScriptSection title="Discovery & Questions" icon="🎯" content={script.discovery} delay={.1} />
              <ScriptSection title="Procedure Presentation" icon="💡" content={script.presentation} delay={.2} />
              <ScriptSection title="Objection Handling" icon="🛡️" content={script.objections} delay={.3} />
              <ScriptSection title="Closing" icon="🤝" content={script.closing} delay={.4} />
              <ScriptSection title="Pro Tip" icon="⭐" content={script.pro_tip} delay={.5} />

              {/* Training Mode sections — Unlimited only */}
              {trainingMode && script.training_why && (<>
                <div style={{ marginTop: "24px", marginBottom: "16px" }}>
                  <h2 style={{ fontFamily: S.serif, fontSize: "24px", color: S.gold, fontWeight: 400, margin: 0 }}>Training Analysis</h2>
                </div>
                <ScriptSection title="Why this works" icon="🧠" content={script.training_why} delay={.6} />
                <ScriptSection title="Common mistakes to avoid" icon="⚠️" content={script.training_mistakes} delay={.7} />
                <ScriptSection title="Roleplay simulation" icon="🎭" content={script.training_roleplay} delay={.8} />
              </>)}
            </div>)}
        </>)}
      </div>
    </div>
  );
}
