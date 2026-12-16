"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/login/actions";

const GROUPS = [
  {
    title: "Operação",
    items: [
      { href: "/painel", label: "Painel" },
      { href: "/casas", label: "Casas e calendários" },
      { href: "/limpezas", label: "Limpezas" },
    ],
  },
  { title: "Obrigações legais", items: [{ href: "/siba", label: "Boletins SIBA" }, { href: "/taxa", label: "Taxa turística" }] },
  { title: "Hóspedes", items: [{ href: "/guia", label: "Guia do hóspede" }] },
  { title: "Negócio", items: [{ href: "/relatorios", label: "Relatórios" }] },
];

export function Sidebar() {
  const path = usePathname();
  return (
    <nav aria-label="Menu principal" className="flex w-full flex-col gap-0.5 bg-white px-4 py-6 md:min-h-screen md:w-56 md:border-r md:border-line">
      <div className="flex items-center gap-2.5 px-2 pb-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm font-bold text-white">AL</div>
        <span className="text-[17px] font-bold">AL Fácil</span>
      </div>
      {GROUPS.map((g) => (
        <div key={g.title} className="flex flex-col gap-0.5 pb-3">
          <span className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">{g.title}</span>
          {g.items.map((it) => {
            const active = path === it.href || path.startsWith(it.href + "/");
            return (
              <Link key={it.href} href={it.href}
                className={`rounded-lg px-3 py-2 text-sm ${active ? "bg-brand-soft font-semibold text-brand" : "text-[#3d4340] hover:bg-canvas"}`}>
                {it.label}
              </Link>
            );
          })}
        </div>
      ))}
      <form action={signOut} className="mt-auto px-3 pt-4">
        <button type="submit" className="text-sm text-muted hover:text-ink">Terminar sessão</button>
      </form>
    </nav>
  );
}
