import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./luxe.css";

export const inr = (n: number | null | undefined) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

export function fmtDate(iso?: string | null, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  if (!iso) return "";
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleDateString("en-IN", opts);
}

export function daysUntil(iso?: string | null) {
  if (!iso) return null;
  const t = new Date(`${String(iso).slice(0, 10)}T00:00:00`).getTime();
  return Number.isNaN(t) ? null : Math.ceil((t - Date.now()) / 86400000);
}

export function Shell({ children }: { children: ReactNode }) {
  return <div className="luxe">{children}</div>;
}

export function Card({ children, className = "", ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`lx-card ${className}`} {...rest}>{children}</div>;
}

export function Btn({ variant, className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "ghost" | "danger" }) {
  return <button className={`lx-btn ${variant || ""} ${className}`} {...rest} />;
}

export function Field({ label, children, htmlFor }: { label: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label className="lx-label" htmlFor={htmlFor}>{label}</label>
      {children}
    </div>
  );
}

const TONES: Record<string, string> = {
  ok: "background:#E7F0EA;color:#2F5440", warn: "background:#F7EBDD;color:#7A4710", bad: "background:#F6E3E5;color:#7A2230", neutral: "background:#EFE9DF;color:#5B4B50",
};
export function Pill({ tone = "neutral", children }: { tone?: "ok" | "warn" | "bad" | "neutral"; children: ReactNode }) {
  const style = Object.fromEntries(TONES[tone].split(";").map((p) => p.split(":"))) as React.CSSProperties;
  return <span style={{ ...style, fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 999, whiteSpace: "nowrap" }}>{children}</span>;
}

export function Stat({ label, value, sub, testId }: { label: string; value: ReactNode; sub?: ReactNode; testId?: string }) {
  return (
    <Card data-testid={testId}>
      <div className="lx-label" style={{ marginBottom: 2 }}>{label}</div>
      <div className="lx-display" style={{ fontSize: 34, lineHeight: 1.1 }}>{value}</div>
      {sub ? <div style={{ fontSize: 13, color: "var(--lx-muted)", marginTop: 4 }}>{sub}</div> : null}
    </Card>
  );
}

export function Bar({ parts }: { parts: Array<{ value: number; color: string; label: string }> }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  return (
    <div role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(", ")} style={{ display: "flex", height: 10, borderRadius: 99, overflow: "hidden", background: "var(--lx-line)" }}>
      {parts.map((p) => <div key={p.label} style={{ width: `${(p.value / total) * 100}%`, background: p.color }} />)}
    </div>
  );
}

export function Notice({ tone = "neutral", children, testId }: { tone?: "ok" | "bad" | "neutral"; children: ReactNode; testId?: string }) {
  const bg = tone === "bad" ? "#F6E3E5" : tone === "ok" ? "#E7F0EA" : "#EFE9DF";
  return <div role={tone === "bad" ? "alert" : "status"} data-testid={testId} style={{ background: bg, borderRadius: 12, padding: "12px 14px", fontSize: 14 }}>{children}</div>;
}
