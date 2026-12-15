import { countryName } from "./countries";
import type { Guest } from "./types";

/**
 * Exportação dos boletins para introdução no SIBA.
 *
 * IMPORTANTE: este CSV NÃO é o formato oficial de envio. O SIBA aceita envio
 * por ficheiro e por webservice, com um formato definido no manual de
 * utilizador (siba.ssi.gov.pt). Quando tiveres esse formato, implementa aqui
 * `toOfficialFile` / um envio automático e mantém o CSV como cópia de segurança.
 */
const HEADERS = [
  "Casa",
  "Nº RNAL",
  "Entrada",
  "Saída",
  "Nome",
  "Nacionalidade",
  "Data de nascimento",
  "Tipo de documento",
  "Nº do documento",
  "País emissor",
  "País de residência",
];

const DOC: Record<Guest["document_type"], string> = { passport: "Passaporte", id_card: "Cartão de identidade", other: "Outro" };

function esc(v: string): string {
  return /[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export type SibaRow = {
  property: { name: string; rnal: string | null };
  booking: { check_in: string; check_out: string };
  guest: Guest;
};

export function toCsv(rows: SibaRow[]): string {
  const lines = [HEADERS.join(";")];
  for (const { property, booking, guest } of rows) {
    lines.push(
      [
        property.name,
        property.rnal ?? "",
        booking.check_in,
        booking.check_out,
        guest.full_name,
        countryName(guest.nationality),
        guest.birth_date,
        DOC[guest.document_type],
        guest.document_number,
        countryName(guest.document_country),
        countryName(guest.residence_country),
      ]
        .map((v) => esc(String(v)))
        .join(";"),
    );
  }
  // BOM para o Excel abrir os acentos corretamente
  return "﻿" + lines.join("\n");
}
