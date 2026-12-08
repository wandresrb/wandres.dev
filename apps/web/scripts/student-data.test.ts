import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  API_BY_EMAIL,
  API_OWNED,
  type Owned,
  apiDeleteSql,
} from "./student-data";

const API_MIGRATIONS = join(import.meta.dir, "../migrations");

function migrated(dir: string) {
  const db = new Database(":memory:");
  for (const file of readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort())
    db.run(readFileSync(join(dir, file), "utf8"));
  return db;
}

type Column = {
  name: string;
  type: string;
  notnull: number;
  dflt_value: unknown;
  pk: number;
};
const tablesOf = (db: Database) =>
  (
    db
      .query(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '%_cf_%' AND name <> 'd1_migrations'",
      )
      .all() as { name: string }[]
  ).map((row) => row.name);
const columnsOf = (db: Database, table: string) =>
  db.query(`PRAGMA table_info("${table}")`).all() as Column[];

function ownedTables(db: Database) {
  const found = new Set<string>();
  for (const table of tablesOf(db)) {
    if (table === "user") continue;
    const byName = columnsOf(db, table).some(
      (c) => c.name === "user_id" || c.name === "userId",
    );
    const byFk = (
      db.query(`PRAGMA foreign_key_list("${table}")`).all() as {
        table: string;
      }[]
    ).some((fk) => fk.table === "user");
    if (byName || byFk) found.add(table);
  }
  return found;
}

const HELP =
  "agrégala a apps/web/scripts/student-data.ts (y revisa la página Operacion de la Wiki)";

describe("cobertura del borrado de un alumno", () => {
  test("toda tabla de la D1 de alumnos con el id del usuario está cubierta", () => {
    const covered = new Set([
      ...API_OWNED.map((o) => o.table),
      API_BY_EMAIL.table,
    ]);
    const missing = [...ownedTables(migrated(API_MIGRATIONS))].filter(
      (t) => !covered.has(t),
    );
    expect(missing, `tablas sin cubrir: ${HELP}`).toEqual([]);
  });

  test("la lista no nombra tablas ni columnas que no existen", () => {
    const db = migrated(API_MIGRATIONS);
    for (const { table, column } of [...API_OWNED, API_BY_EMAIL] as Owned[])
      expect(
        columnsOf(db, table).map((c) => c.name),
        table,
      ).toContain(column);
  });
});

type Fk = { table: string; from: string; to: string };
const fksOf = (db: Database, table: string) =>
  db.query(`PRAGMA foreign_key_list("${table}")`).all() as Fk[];

const CHECKED: Record<string, string> = {
  source: "server_evaluated",
  status: "open",
  runtime: "precomputed",
  artifact_kind: "lib",
  origin: "web",
  verification: "client_reported",
  state: "visto",
};

function seed(
  db: Database,
  table: string,
  set: Record<string, string>,
  who: string,
  owner?: string,
): void {
  const cols = columnsOf(db, table);
  const values: Record<string, string | number> = { ...set };
  for (const fk of fksOf(db, table)) {
    if (fk.from in values || fk.table === "user") continue;
    const col = cols.find((c) => c.name === fk.from)!;
    const parentOwner = API_OWNED.find((o) => o.table === fk.table)?.column;
    const row = db
      .query(
        parentOwner && owner
          ? `SELECT "${fk.to}" AS v FROM "${fk.table}" WHERE "${parentOwner}" = ? LIMIT 1`
          : `SELECT "${fk.to}" AS v FROM "${fk.table}" LIMIT 1`,
      )
      .get(...(parentOwner && owner ? [owner] : [])) as { v: never } | null;
    if (row) values[fk.from] = row.v;
    else if (col.notnull) {
      seed(db, fk.table, {}, "shared");
      values[fk.from] = (
        db.query(`SELECT "${fk.to}" AS v FROM "${fk.table}" LIMIT 1`).get() as {
          v: never;
        }
      ).v;
    }
  }
  const oneIntPk = cols.filter((c) => c.pk).length === 1;
  for (const col of cols) {
    if (col.name in values) continue;
    if (col.pk && /INT/i.test(col.type) && oneIntPk) continue;
    if ((col.notnull || col.pk) && col.dflt_value === null) {
      if (col.name in CHECKED) values[col.name] = CHECKED[col.name]!;
      else if (/INT/i.test(col.type)) values[col.name] = 1;
      else if (/date/i.test(col.type)) values[col.name] = "2026-01-01";
      else values[col.name] = `${table}.${col.name}.${who}`;
    }
  }
  const names = Object.keys(values);
  db.query(
    `INSERT INTO "${table}" (${names.map((n) => `"${n}"`).join(",")}) VALUES (${names.map(() => "?").join(",")})`,
  ).run(...Object.values(values));
}

function seedOrder(db: Database, owned: readonly Owned[]) {
  const names = owned.map((o) => o.table);
  const done: string[] = [];
  const visit = (table: string) => {
    if (done.includes(table)) return;
    for (const fk of fksOf(db, table))
      if (names.includes(fk.table) && fk.table !== table) visit(fk.table);
    done.push(table);
  };
  names.forEach(visit);
  return done.map((t) => owned.find((o) => o.table === t)!);
}

const dump = (db: Database) =>
  Object.fromEntries(
    tablesOf(db).map((t) => [
      t,
      db.query(`SELECT * FROM "${t}" ORDER BY 1, 2`).all(),
    ]),
  );
const withoutAlice = (snapshot: ReturnType<typeof dump>) =>
  Object.fromEntries(
    Object.entries(snapshot).map(([t, rows]) => [
      t,
      (rows as Record<string, unknown>[]).filter(
        (row) => !JSON.stringify(row).includes("alice"),
      ),
    ]),
  );

const email = (who: string) => `${who}@example.test`;

function fixture() {
  const api = migrated(API_MIGRATIONS);
  api.run("PRAGMA foreign_keys = ON");
  for (const who of ["alice", "bob"]) {
    seed(api, "user", { id: who, email: email(who) }, who);
    for (const { table, column } of seedOrder(api, API_OWNED))
      seed(api, table, { [column]: who }, who, who);
    seed(
      api,
      "verification",
      {
        id: `v1-${who}`,
        identifier: `magic-link:token-${who}`,
        value: JSON.stringify({ type: "magic-link", email: email(who) }),
      },
      who,
    );
    seed(
      api,
      "verification",
      {
        id: `v2-${who}`,
        identifier: `reset-password:token-${who}`,
        value: who,
      },
      who,
    );
  }
  return { api };
}

describe("borrado de un alumno", () => {
  test("borra a alice y deja intacto a bob", () => {
    const { api } = fixture();
    const before = { api: dump(api) };
    for (const { table } of API_OWNED)
      expect(before.api[table]!.length, table).toBeGreaterThanOrEqual(2);
    expect(before.api.verification!.length).toBe(4);

    for (const sql of apiDeleteSql("alice", email("alice"))) api.run(sql);

    expect(dump(api)).toEqual(withoutAlice(before.api));
    for (const rows of Object.values(dump(api)))
      for (const row of rows as Record<string, unknown>[])
        expect(JSON.stringify(row)).not.toContain("alice");
  });

  test("un alumno que hizo un ejercicio: el evento va antes que el intento", () => {
    const { api } = fixture();
    const order = API_OWNED.map((o) => o.table);
    expect(order.indexOf("progress_event")).toBeLessThan(
      order.indexOf("learning_attempt"),
    );
    expect(
      api
        .query(
          "SELECT count(*) AS n FROM progress_event e JOIN learning_attempt a ON a.id = e.attempt_id WHERE e.user_id = 'alice'",
        )
        .get(),
    ).toEqual({ n: 1 });
    for (const sql of apiDeleteSql("alice", email("alice"))) api.run(sql);
  });

  test("borra las filas de magic link y de reinicio de contraseña de alice, no las de bob", () => {
    const { api } = fixture();
    for (const sql of apiDeleteSql("alice", email("alice"))) api.run(sql);
    expect(
      api.query("SELECT identifier FROM verification ORDER BY 1").all(),
    ).toEqual([
      { identifier: "magic-link:token-bob" },
      { identifier: "reset-password:token-bob" },
    ]);
  });

  test("el correo con comilla simple se escapa, no rompe el SQL", () => {
    const { api } = fixture();
    const sql = apiDeleteSql("alice", "o'brien@example.test").join("\n");
    expect(sql).toContain("'o''brien@example.test'");
    api.run(sql);
  });

  test("rechaza un user_id inválido o un correo con espacios", () => {
    expect(() => apiDeleteSql("a'; DROP TABLE user;--", null)).toThrow();
    expect(() => apiDeleteSql("alice", "a b@x.test")).toThrow();
  });
});
