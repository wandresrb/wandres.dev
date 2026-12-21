import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { planEjercicio, type Runners } from "./version";

export type Invalidacion = { hash: string; motivo: string; parte: string };

export type Hechos = {
  conceptos: { id: string; nivel: number }[];
  invalida: Invalidacion[];
  manifiesto: string;
  partes: Record<string, string>;
  problema: string;
  runner: { commit: string; id: string; repo: string };
  tarea?: { grado: string; id: string };
  tipo: string;
  titulo?: string;
  variantes: {
    concepto: string;
    forma: string;
    nivel: number;
    variante: string;
  }[];
};

type Concepto = { id?: unknown; nivel?: unknown };
type Meta = {
  id?: unknown;
  tipo?: unknown;
  conceptos?: { principal?: Concepto; otros?: Concepto[] };
  tarea?: { id?: unknown; grado?: unknown };
  perfiles?: unknown;
  variantes?: Record<string, Record<string, unknown>>;
  invalida?: unknown;
};

const MOTIVOS: Record<string, string[]> = {
  "casos-incompletos": ["casos-publicos", "casos-ocultos"],
  "enunciado-ambiguo": ["enunciado"],
};

const HEX64 = /^[0-9a-f]{64}$/;

const porTexto = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function tituloDe(enunciado: string): string | undefined {
  let cercado = false;
  for (const linea of enunciado.split(/\r?\n/)) {
    const t = linea.trimStart();
    if (t.startsWith("```") || t.startsWith("~~~")) cercado = !cercado;
    else if (!cercado && linea.startsWith("# ")) {
      const titulo = linea.slice(2).trim();
      return titulo === "" ? undefined : titulo;
    }
  }
  return undefined;
}

function texto(valor: unknown, que: string): string {
  if (typeof valor !== "string" || valor === "")
    throw new Error(`${que} no es un texto`);
  return valor;
}

function nivel(valor: unknown, que: string): number {
  if (!Number.isInteger(valor) || (valor as number) < 1)
    throw new Error(`${que} no es un entero >= 1`);
  return valor as number;
}

function invalidaciones(
  crudo: unknown,
  variantes: Set<string>,
): Invalidacion[] {
  if (crudo === undefined || crudo === null) return [];
  if (!Array.isArray(crudo)) throw new Error("invalida no es una lista");
  const lista = crudo.map((e: Record<string, unknown>) => {
    const claves = Object.keys(e ?? {}).sort();
    if (claves.join() !== "hash,motivo,parte")
      throw new Error("invalida: solo parte, hash y motivo");
    const parte = texto(e.parte, "invalida.parte");
    const hash = texto(e.hash, "invalida.hash");
    const motivo = texto(e.motivo, "invalida.motivo");
    const base = parte.split("@")[0]!;
    if (!MOTIVOS[motivo]?.includes(base))
      throw new Error(`invalida: ${motivo} no invalida ${parte}`);
    if (parte.includes("@")) {
      const variante = parte.slice(parte.indexOf("@") + 1);
      if (!variantes.has(variante))
        throw new Error(`invalida: ${parte} nombra una variante inexistente`);
    }
    if (!HEX64.test(hash))
      throw new Error(`invalida: el hash de ${parte} no son 64 hex`);
    return { hash, motivo, parte };
  });
  lista.sort((a, b) => porTexto(a.parte, b.parte) || porTexto(a.hash, b.hash));
  for (let i = 1; i < lista.length; i++)
    if (
      lista[i]!.parte === lista[i - 1]!.parte &&
      lista[i]!.hash === lista[i - 1]!.hash
    )
      throw new Error(
        `invalida: ${lista[i]!.parte} ${lista[i]!.hash} repetida`,
      );
  return lista;
}

export function hechosDe(
  dirEjercicio: string,
  id: string,
  runners: Runners,
): { version: string; hechos: Hechos } {
  const meta = parse(
    readFileSync(join(dirEjercicio, "problema.yaml"), "utf8"),
  ) as Meta;
  if (meta.id !== id)
    throw new Error(`${id}: el id de problema.yaml no coincide con la carpeta`);
  const tipo = texto(meta.tipo, `${id}: tipo`);
  const principal = meta.conceptos?.principal;
  const otros = meta.conceptos?.otros ?? [];
  if (!principal) throw new Error(`${id}: falta conceptos.principal`);
  const conceptos = [principal, ...otros].map((c) => ({
    id: texto(c?.id, `${id}: concepto`),
    nivel: nivel(c?.nivel, `${id}: nivel de ${c?.id}`),
  }));
  const tarea = meta.tarea
    ? {
        grado: texto(meta.tarea.grado, `${id}: tarea.grado`),
        id: texto(meta.tarea.id, `${id}: tarea.id`),
      }
    : undefined;
  const perfiles = meta.perfiles as unknown;
  if (!Array.isArray(perfiles) || perfiles.length !== 1)
    throw new Error(`${id}: un problema declara un solo runner`);
  const runnerId = texto(perfiles[0], `${id}: perfil`);
  const fijo = runners.get(runnerId);
  if (!fijo) throw new Error(`${id}: el runner ${runnerId} no está fijado`);
  const mapa = meta.variantes as Record<string, Record<string, unknown>>;
  if (!mapa || Object.keys(mapa).length === 0)
    throw new Error(`${id}: no declara ninguna variante`);
  const variantes = Object.keys(mapa)
    .sort(porTexto)
    .flatMap((variante) =>
      Object.keys(mapa[variante]!)
        .sort(porTexto)
        .map((concepto) => {
          const c = conceptos.find((x) => x.id === concepto);
          if (!c)
            throw new Error(
              `${id}: la variante ${variante} declara ${concepto}, que no es del problema`,
            );
          return {
            concepto,
            forma: texto(mapa[variante]![concepto], `${id}: forma`),
            nivel: c.nivel,
            variante,
          };
        }),
    );
  for (const variante of Object.keys(mapa))
    for (const c of conceptos)
      if (!(c.id in mapa[variante]!))
        throw new Error(
          `${id}: la variante ${variante} no declara forma para ${c.id}`,
        );
  const plan = planEjercicio(dirEjercicio, runners);
  const ruta = join(dirEjercicio, "enunciado.es.md");
  const titulo = existsSync(ruta)
    ? tituloDe(readFileSync(ruta, "utf8"))
    : undefined;
  return {
    version: plan.version,
    hechos: {
      conceptos,
      invalida: invalidaciones(meta.invalida, new Set(Object.keys(mapa))),
      manifiesto: plan.manifiesto,
      partes: plan.partes,
      problema: id,
      runner: { commit: fijo.commit, id: runnerId, repo: fijo.repo },
      ...(tarea && { tarea }),
      tipo,
      ...(titulo !== undefined && { titulo }),
      variantes,
    },
  };
}
