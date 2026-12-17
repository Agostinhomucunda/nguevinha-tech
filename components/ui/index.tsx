"use client";
import Link from "next/link";
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { AlertCircle, Loader2, X } from "lucide-react";

const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(" ");

/* ---------- Button ---------- */
type Variant = "primary" | "gold" | "outline" | "ghost" | "danger";
const variants: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  gold: "bg-gold text-brand-deep hover:bg-gold-hover font-semibold",
  outline: "border border-brand text-brand bg-white hover:bg-brand-soft",
  ghost: "text-brand hover:bg-brand-soft",
  danger: "bg-bad text-white hover:opacity-90",
};
interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: Variant; loading?: boolean; href?: string; size?: "sm" | "md" }
export function Button({ variant = "primary", loading, href, size = "md", className, children, disabled, ...rest }: BtnProps) {
  const cls = cx("inline-flex items-center justify-center gap-2 rounded-btn font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50", size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2.5 text-sm", variants[variant], className);
  if (href && !disabled) return <Link href={href} className={cls}>{children}</Link>;
  return (
    <button className={cls} disabled={disabled || loading} aria-busy={loading} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}{children}
    </button>
  );
}

/* ---------- Card / Badge ---------- */
export function Card({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return <div id={id} className={cx("rounded-card border border-line bg-white p-5 shadow-card transition-shadow hover:shadow-lg", className)}>{children}</div>;
}
const tones = { brand: "bg-brand-soft text-brand", gold: "bg-[#FFF3CC] text-[#7A5A00]", ok: "bg-[#DDF3EC] text-ok", bad: "bg-[#FBE3E5] text-bad", gray: "bg-gray-100 text-gray-600" };
export function Badge({ children, tone = "brand" }: { children: ReactNode; tone?: keyof typeof tones }) {
  return <span className={cx("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
}
export const DemoTag = () => <Badge tone="gold">Demonstração</Badge>;

/* ---------- Page header ---------- */
export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-bold text-brand-dark sm:text-3xl">{title}</h1>{subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}</div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/* ---------- Form fields ---------- */
function FieldShell({ label, error, hint, id, children }: { label: string; error?: string; hint?: string; id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="mt-1 flex items-center gap-1 text-xs text-bad"><AlertCircle className="h-3 w-3" />{error}</p>}
    </div>
  );
}
const inputCls = (err?: string) => cx("w-full rounded-btn border bg-white px-3 py-2.5 text-sm placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-400", err ? "border-bad" : "border-line hover:border-brand/50");
type FP = { label: string; error?: string; hint?: string };
export function Input({ label, error, hint, ...p }: FP & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return <FieldShell label={label} error={error} hint={hint} id={id}><input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={inputCls(error)} {...p} /></FieldShell>;
}
export function Textarea({ label, error, hint, ...p }: FP & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return <FieldShell label={label} error={error} hint={hint} id={id}><textarea id={id} rows={4} aria-invalid={!!error} className={inputCls(error)} {...p} /></FieldShell>;
}
export function Select({ label, error, hint, options, ...p }: FP & SelectHTMLAttributes<HTMLSelectElement> & { options: (string | { value: string; label: string })[] }) {
  const id = useId();
  return <FieldShell label={label} error={error} hint={hint} id={id}><select id={id} aria-invalid={!!error} className={inputCls(error)} {...p}>{options.map((o) => { const option = typeof o === "string" ? { value: o, label: o } : o; return <option key={option.value} value={option.value}>{option.label}</option>; })}</select></FieldShell>;
}
export function Checkbox({ label, error, ...p }: { label: ReactNode; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-2 text-sm"><input id={id} type="checkbox" className="mt-0.5 h-4 w-4 accent-[#7024D6]" {...p} /><span>{label}</span></label>
      {error && <p role="alert" className="mt-1 text-xs text-bad">{error}</p>}
    </div>
  );
}

/* ---------- Tabs / Chips ---------- */
export function Tabs({ tabs, value, onChange }: { tabs: { id: string; label: string }[]; value: string; onChange: (id: string) => void }) {
  return (
    <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={cx("whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium", value === t.id ? "border-brand text-brand" : "border-transparent text-muted hover:text-brand")}>{t.label}</button>
      ))}
    </div>
  );
}
export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return <button type="button" onClick={onClick} aria-pressed={active} className={cx("rounded-full border px-3 py-1 text-sm transition-colors", active ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand")}>{children}</button>;
}

/* ---------- Modal ---------- */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h); ref.current?.focus();
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-brand-deep/60 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-card bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold text-brand-dark">{title}</h2><button onClick={onClose} aria-label="Fechar" className="rounded-lg p-1 hover:bg-brand-soft"><X className="h-5 w-5" /></button></div>
        {children}
      </div>
    </div>
  );
}

/* ---------- Progress / States ---------- */
export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? "Progresso"} className="h-2 w-full overflow-hidden rounded-full bg-brand-soft"><div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>;
}
export function Spinner({ label = "A carregar…" }: { label?: string }) {
  return <div className="mx-auto w-full max-w-3xl space-y-3 p-4 sm:p-6" role="status" aria-label={label}>
    <span className="sr-only">{label}</span>
    <div aria-hidden="true" className="space-y-3">
      <Skeleton className="h-7 w-2/5" />
      <Skeleton className="h-24 w-full sm:h-32" />
      <div className="grid grid-cols-3 gap-2 sm:gap-4">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-24 sm:h-36" />)}</div>
    </div>
  </div>;
}
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <Card className="border-bad text-center"><AlertCircle className="mx-auto mb-2 h-8 w-8 text-bad" /><p className="font-medium">Algo correu mal</p><p className="mb-3 text-sm text-muted">{message}</p>{onRetry && <Button variant="outline" onClick={onRetry}>Tentar novamente</Button>}</Card>;
}
export function Skeleton({ className }: { className?: string }) { return <div className={cx("animate-pulse rounded-xl bg-brand-soft", className)} />; }
export { cx };
