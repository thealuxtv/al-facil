"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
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
  { title: "Hóspedes", items: [{ href: "/mensagens", label: "Mensagens" }, { href: "/guia", label: "Guia do hóspede" }] },
  { title: "Negócio", items: [{ href: "/relatorios", label: "Relatórios" }, { href: "/definicoes", label: "Definições" }] },
];

/** Padrão de azulejo (traço branco muito ténue), repetido no fundo da barra. */
export const AZULEJO =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cg fill='none' stroke='%23ffffff' stroke-opacity='.07' stroke-width='1.2'%3E%3Cpath d='M0 28a28 28 0 0 1 28-28M28 56a28 28 0 0 1 28-28M28 0a28 28 0 0 0 28 28M0 28a28 28 0 0 1 28 28'/%3E%3Ccircle cx='28' cy='28' r='7'/%3E%3Cpath d='M28 14v-6M28 48v-6M14 28H8M48 28h-6'/%3E%3C/g%3E%3C/svg%3E\")";

export function Logo({ light = true }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="6" fill={light ? "#ffffff" : "#1e3a8a"} />
        <g fill="none" stroke={light ? "#1e3a8a" : "#ffffff"} strokeWidth="1.6">
          <path d="M14 5c0 5-4 9-9 9 5 0 9 4 9 9 0-5 4-9 9-9-5 0-9-4-9-9z" />
          <circle cx="14" cy="14" r="2" />
        </g>
      </svg>
      <span className={`text-[17px] font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>AL Fácil</span>
    </span>
  );
}

export function Sidebar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label="Menu principal" style={{ backgroundImage: AZULEJO }}
      className="flex w-full flex-col bg-brand px-3 py-4 text-[#c9d6f5] md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:px-4 md:py-6">
      <div className="flex items-center justify-between gap-2 px-2 md:pb-7">
        <Link href="/painel" aria-label="AL Fácil, ir para o painel"><Logo /></Link>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu-groups"
          className="rounded-lg border border-white/25 px-3 py-1.5 text-sm font-medium text-white md:hidden">{open ? "Fechar" : "Menu"}</button>
      </div>
      <div id="menu-groups" className={`${open ? "flex" : "hidden"} flex-col pt-4 md:flex md:flex-1 md:overflow-y-auto md:pt-0`}>
        {GROUPS.map((g) => (
          <div key={g.title} className="flex flex-col gap-px pb-5">
            <span className="px-3 pb-1.5 text-[12.5px] text-[#93a7da]">{g.title}</span>
            {g.items.map((it) => {
              const active = path === it.href || path.startsWith(it.href + "/");
              return (
                <Link key={it.href} href={it.href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
                  className={`rounded-md px-3 py-[7px] text-[14.5px] transition-colors ${active ? "bg-white/15 font-medium text-white" : "hover:bg-white/8 hover:text-white"}`}>
                  {it.label}
                </Link>
              );
            })}
          </div>
        ))}
        <form action={signOut} className="mt-auto border-t border-white/15 px-3 pt-4">
          <button type="submit" className="text-sm text-[#93a7da] hover:text-white">Terminar sessão</button>
        </form>
      </div>
    </nav>
  );
}
