"use client";

import { useState, useTransition } from "react";
import { markCleaning } from "./actions";

export function CleaningCard(props: {
  token: string;
  id: string;
  title: string;
  when: string;
  window: string;
  address: string | null;
  checklist: string[];
  done: boolean;
}) {
  const [pending, start] = useTransition();
  const [checked, setChecked] = useState<boolean[]>(() => props.checklist.map(() => props.done));
  return (
    <section className={`card flex flex-col gap-3 p-4 ${props.done ? "opacity-70" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{props.when}</p>
          <h2 className="text-[17px] font-bold">{props.title}</h2>
          {props.address && <p className="text-[13px] text-muted">{props.address}</p>}
        </div>
        {props.done && <span className="chip bg-[#ddf3e4] text-[#17603a]">Feita</span>}
      </div>
      <p className="rounded-lg bg-canvas px-3 py-2 text-sm font-semibold">{props.window}</p>
      {props.checklist.length > 0 && (
        <ul className="flex flex-col gap-2">
          {props.checklist.map((item, i) => (
            <li key={i}>
              <label className="flex min-h-7 items-center gap-3 text-sm">
                <input type="checkbox" className="h-5 w-5 accent-brand" checked={checked[i]}
                  onChange={(e) => setChecked((c) => c.map((v, j) => (j === i ? e.target.checked : v)))} />
                {item}
              </label>
            </li>
          ))}
        </ul>
      )}
      <button type="button" disabled={pending}
        onClick={() => start(() => markCleaning(props.token, props.id, !props.done))}
        className={props.done ? "btn-secondary h-12" : "btn h-12 text-base"}>
        {pending ? "A guardar…" : props.done ? "Desfazer" : "Marcar como concluída"}
      </button>
    </section>
  );
}
