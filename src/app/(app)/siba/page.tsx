import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { countryName } from "@/lib/countries";
import { shortDate } from "@/lib/dates";
import { Chip, Empty, PageHeader, Stat } from "@/components/ui";
import { markSibaSent } from "../reservas/actions";

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  status: "pending" | "exported" | "sent" | "error";
  sent_at: string | null;
  guest: {
    id: string;
    full_name: string;
    nationality: string;
    booking: { id: string; check_in: string; property: { name: string } };
  };
};

const LABEL = { pending: "Por enviar", exported: "Exportado", sent: "Enviado", error: "Erro" } as const;
const TONE = { pending: "amber", exported: "blue", sent: "green", error: "red" } as const;

export default async function SibaPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("siba_bulletins")
    .select("id, status, sent_at, guest:guests(id, full_name, nationality, booking:bookings(id, check_in, property:properties(name)))")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  const rows = (data ?? []) as unknown as Row[];
  const open = rows.filter((r) => r.status !== "sent");

  return (
    <>
      <PageHeader
        eyebrow="Comunicação de hóspedes estrangeiros"
        title="Boletins SIBA"
        actions={open.length > 0 && <a href="/api/siba/export" className="btn-secondary">Exportar por enviar (CSV)</a>}
      />

      <section className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-4">
        <Stat label="Por enviar" value={open.length} tone={open.length ? "amber" : undefined} />
        <Stat label="Enviados (últimos 200)" value={rows.length - open.length} />
      </section>

      <p className="rounded-xl border border-line bg-white px-5 py-3 text-[13px] text-muted">
        Nesta versão, os boletins são exportados para introduzires no portal SIBA. Depois de os comunicares, marca-os como enviados.
        O envio automático fica para quando estiver implementado o formato oficial do SIBA.
      </p>

      <section className="card overflow-hidden">
        {rows.length === 0 ? (
          <Empty>Ainda não há boletins. Aparecem quando hóspedes estrangeiros fazem o check-in online.</Empty>
        ) : (
          <form action={markSibaSent}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-[#fafaf8] text-left text-xs text-muted">
                  <tr>
                    <th className="w-10 px-5 py-3"><span className="sr-only">Selecionar</span></th>
                    <th className="px-5 py-3 font-semibold">Hóspede</th>
                    <th className="px-5 py-3 font-semibold">Nacionalidade</th>
                    <th className="px-5 py-3 font-semibold">Casa</th>
                    <th className="px-5 py-3 font-semibold">Entrada</th>
                    <th className="px-5 py-3 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ecedea]">
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="px-5 py-3">
                        {r.status !== "sent" && (
                          <input type="checkbox" name="guest_id" value={r.guest.id} aria-label={`Selecionar ${r.guest.full_name}`}
                            className="h-4 w-4 accent-brand" />
                        )}
                      </td>
                      <td className="px-5 py-3 font-medium">
                        <Link href={`/reservas/${r.guest.booking.id}`} className="hover:underline">{r.guest.full_name}</Link>
                      </td>
                      <td className="px-5 py-3">{countryName(r.guest.nationality)}</td>
                      <td className="px-5 py-3">{r.guest.booking.property.name}</td>
                      <td className="whitespace-nowrap px-5 py-3">{shortDate(r.guest.booking.check_in)}</td>
                      <td className="px-5 py-3"><Chip tone={TONE[r.status]}>{LABEL[r.status]}</Chip></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {open.length > 0 && (
              <div className="flex justify-end border-t border-[#ecedea] px-5 py-4">
                <button type="submit" className="btn">Marcar selecionados como enviados</button>
              </div>
            )}
          </form>
        )}
      </section>
    </>
  );
}
