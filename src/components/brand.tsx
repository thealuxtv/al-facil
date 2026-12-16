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
