import type { SupabaseClient } from "@supabase/supabase-js";
import { demoDb, withDefaults } from "./store";

/**
 * Cliente falso, só com as partes da API do Supabase que a app usa,
 * para correr sem base de dados (modo demonstração).
 */

type Row = Record<string, unknown> & { id: string };
type Rel = { kind: "one"; fk: string } | { kind: "many"; fk: string } | { kind: "reverse"; fk: string };

// Relações entre tabelas (equivalente às chaves estrangeiras do esquema)
const RELATIONS: Record<string, Record<string, Rel>> = {
  bookings: { properties: { kind: "one", fk: "property_id" }, guests: { kind: "many", fk: "booking_id" } },
  properties: {
    tourist_tax_rules: { kind: "one", fk: "tax_rule_id" },
    ical_feeds: { kind: "many", fk: "property_id" },
    cleaners: { kind: "one", fk: "default_cleaner_id" },
  },
  cleanings: {
    properties: { kind: "one", fk: "property_id" },
    cleaners: { kind: "one", fk: "cleaner_id" },
    bookings: { kind: "one", fk: "booking_id" },
  },
  expenses: { properties: { kind: "one", fk: "property_id" } },
  guides: { properties: { kind: "one", fk: "property_id" } },
  messages: { bookings: { kind: "one", fk: "booking_id" } },
  guests: { siba_bulletins: { kind: "reverse", fk: "guest_id" }, bookings: { kind: "one", fk: "booking_id" } },
  siba_bulletins: { guests: { kind: "one", fk: "guest_id" } },
  ical_feeds: { properties: { kind: "one", fk: "property_id" } },
};

type Embed = { alias: string; table: string; inner: Embed[] };

/** Lê as relações de um select como "*, property:properties(id, tax_rule:tourist_tax_rules(*))". */
function parseSelect(str: string): Embed[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of str) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      parts.push(cur);
      cur = "";
    } else cur += ch;
  }
  parts.push(cur);
  const out: Embed[] = [];
  for (const raw of parts) {
    const p = raw.trim();
    const open = p.indexOf("(");
    if (open === -1) continue; // coluna simples: devolvemos sempre todas
    const head = p.slice(0, open).trim();
    const inner = p.slice(open + 1, p.lastIndexOf(")"));
    const [alias, table] = head.includes(":") ? head.split(":").map((s) => s.trim()) : [head, head];
    out.push({ alias, table, inner: parseSelect(inner) });
  }
  return out;
}

function expand(table: string, row: Row, embeds: Embed[]): Row {
  const db = demoDb();
  const out: Row = { ...row };
  for (const e of embeds) {
    const rel = RELATIONS[table]?.[e.table];
    if (!rel) continue;
    const target = db[e.table] ?? [];
    if (rel.kind === "one") {
      const t = target.find((r) => r.id === row[rel.fk]);
      out[e.alias] = t ? expand(e.table, t, e.inner) : null;
    } else if (rel.kind === "many") {
      out[e.alias] = target.filter((r) => r[rel.fk] === row.id).map((r) => expand(e.table, r, e.inner));
    } else {
      const t = target.find((r) => r[rel.fk] === row.id);
      out[e.alias] = t ? expand(e.table, t, e.inner) : null;
    }
  }
  return out;
}

type Filter = (r: Row) => boolean;
type Result = { data: unknown; error: { message: string } | null; count?: number | null };

class Query implements PromiseLike<Result> {
  private op: "select" | "insert" | "update" | "delete" = "select";
  private selectStr: string | null = null;
  private filters: Filter[] = [];
  private orderCol: string | null = null;
  private asc = true;
  private limitN: number | null = null;
  private isSingle = false;
  private payload: Record<string, unknown> | Record<string, unknown>[] | null = null;
  private wantCount = false;
  private head = false;
  private maybe = false;

  constructor(private table: string) {}

  select(str = "*", opts?: { count?: string; head?: boolean }) {
    this.selectStr = str;
    if (opts?.count) this.wantCount = true;
    if (opts?.head) this.head = true;
    return this;
  }
  insert(values: Record<string, unknown> | Record<string, unknown>[]) {
    this.op = "insert";
    this.payload = values;
    return this;
  }
  update(values: Record<string, unknown>) {
    this.op = "update";
    this.payload = values;
    return this;
  }
  delete(opts?: { count?: string }) {
    this.op = "delete";
    if (opts?.count) this.wantCount = true;
    return this;
  }
  eq(col: string, v: unknown) {
    this.filters.push((r) => r[col] === v);
    return this;
  }
  gte(col: string, v: string) {
    this.filters.push((r) => String(r[col]) >= v);
    return this;
  }
  lte(col: string, v: string) {
    this.filters.push((r) => String(r[col]) <= v);
    return this;
  }
  lt(col: string, v: string) {
    this.filters.push((r) => String(r[col]) < v);
    return this;
  }
  in(col: string, vs: unknown[]) {
    this.filters.push((r) => vs.includes(r[col]));
    return this;
  }
  order(col: string, opts?: { ascending?: boolean }) {
    this.orderCol = col;
    this.asc = opts?.ascending ?? true;
    return this;
  }
  limit(n: number) {
    this.limitN = n;
    return this;
  }
  single() {
    this.isSingle = true;
    return this;
  }
  maybeSingle() {
    this.isSingle = true;
    this.maybe = true;
    return this;
  }

  private run(): Result {
    const db = demoDb();
    db[this.table] ??= [];
    const rows = db[this.table];
    const match = (r: Row) => this.filters.every((f) => f(r));
    let result: Row[];

    if (this.op === "insert") {
      const list = Array.isArray(this.payload) ? this.payload : [this.payload ?? {}];
      result = list.map((v) => withDefaults(this.table, v));
      rows.push(...result);
    } else if (this.op === "update") {
      result = rows.filter(match);
      result.forEach((r) => Object.assign(r, this.payload));
    } else if (this.op === "delete") {
      result = rows.filter(match);
      db[this.table] = rows.filter((r) => !match(r));
    } else {
      result = rows.filter(match);
    }

    if (this.orderCol) {
      const c = this.orderCol;
      result = [...result].sort((a, b) => (String(a[c]) < String(b[c]) ? -1 : String(a[c]) > String(b[c]) ? 1 : 0) * (this.asc ? 1 : -1));
    }
    if (this.limitN !== null) result = result.slice(0, this.limitN);
    const count = this.wantCount ? result.length : null;
    if (this.head) return { data: null, error: null, count };

    const embeds = this.selectStr ? parseSelect(this.selectStr) : [];
    const data = this.op === "select" || this.selectStr ? result.map((r) => expand(this.table, r, embeds)) : null;
    if (this.isSingle) {
      const first = Array.isArray(data) ? data[0] : null;
      if (first) return { data: first, error: null };
      return this.maybe ? { data: null, error: null } : { data: null, error: { message: "Não encontrado" } };
    }
    return { data, error: null, count };
  }

  then<A = Result, B = never>(onOk?: ((v: Result) => A | PromiseLike<A>) | null, onErr?: ((e: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    return Promise.resolve()
      .then(() => this.run())
      .then(onOk, onErr);
  }
}

const DEMO_USER = { id: "demo", email: "demo@alfacil.pt" };

export function createDemoClient(): SupabaseClient {
  const client = {
    from: (table: string) => new Query(table),
    auth: {
      getUser: async () => ({ data: { user: DEMO_USER }, error: null }),
      admin: { getUserById: async () => ({ data: { user: DEMO_USER }, error: null }) },
      signInWithPassword: async () => ({ data: { user: DEMO_USER, session: {} }, error: null }),
      signUp: async () => ({ data: { user: DEMO_USER, session: {} }, error: null }),
      signOut: async () => ({ error: null }),
    },
  };
  return client as unknown as SupabaseClient;
}
