import type { CSSProperties, ReactNode } from "react";

/** Título da página. A descrição fica por baixo, em texto normal. */
export function PageHeader({ eyebrow, title, actions }: { eyebrow?: string; title: string; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
      <div className="min-w-0">
        <h1 className="text-[28px] font-bold leading-tight">{title}</h1>
        {eyebrow && <p className="mt-1.5 text-[15px] text-muted">{eyebrow}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

const TONES = {
  green: { dot: "#1f8a55", text: "#17603a" },
  amber: { dot: "#c27803", text: "#7a4a06" },
  blue: { dot: "#1e3a8a", text: "#1e3a8a" },
  gray: { dot: "#a3acbd", text: "#4a5468" },
  red: { dot: "#b42318", text: "#8a1f1f" },
} as const;

export function Chip({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  const t = TONES[tone];
  return (
    <span className="chip" style={{ color: t.text, "--dot": t.dot } as CSSProperties}>
      {children}
    </span>
  );
}

/** Uma célula da faixa de números (usar dentro de <section className="stat-strip">). */
export function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: "amber" }) {
  return (
    <div className="bg-white px-5 py-4">
      <p className="text-[13px] text-muted">{label}</p>
      <p className={`mt-1 text-[26px] font-bold leading-tight ${tone === "amber" ? "text-warn" : ""}`}>{value}</p>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="px-5 py-10 text-center text-sm text-muted">{children}</p>;
}
