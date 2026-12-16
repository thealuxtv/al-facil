import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand";
import { LEGAL, isPlaceholder } from "@/lib/legal";

/** Mostra um dado do responsável; se ainda faltar preencher, fica destacado. */
export function V({ k }: { k: keyof typeof LEGAL }) {
  const v = LEGAL[k];
  return isPlaceholder(v) ? <mark className="rounded bg-[#fff1d6] px-1 text-[#7a4a06]">{v}</mark> : <>{v}</>;
}

export function LegalPage({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-5">
          <Link href="/" aria-label="AL Fácil, início"><Logo light={false} /></Link>
          <nav className="flex gap-1 text-[14px]">
            <Link href="/termos" className="rounded-md px-3 py-2 hover:bg-canvas">Termos</Link>
            <Link href="/privacidade" className="rounded-md px-3 py-2 hover:bg-canvas">Privacidade</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-[36px] font-bold leading-tight tracking-[-0.02em]">{title}</h1>
        <p className="mt-2 text-[14px] text-muted">Última atualização: {LEGAL.updated}</p>
        <div className="mt-6 text-[17px] leading-relaxed text-[#2e3850]">{intro}</div>
        <div className="legal mt-4">{children}</div>
      </main>
    </div>
  );
}
