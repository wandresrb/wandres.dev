import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export type Runner = { repo: string; commit: string };
export type Runners = Map<string, Runner>;

export type PlanEjercicio = {
  version: string;
  manifiesto: string;
  partes: Record<string, string>;
};

const sha256 = (texto: string) =>
  createHash("sha256").update(Buffer.from(texto, "utf8")).digest("hex");

const porBytes = (a: string, b: string) =>
  Buffer.compare(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));

const MINUSCULA = /^[a-z]+$/;
const VARIANTE = /^[a-z0-9]+$/;
const SEGMENTO = /^[A-Za-z0-9_.-]+$/;

const esMdDeIdioma = (nombre: string) => {
  if (!nombre.startsWith("enunciado.") || !nombre.endsWith(".md")) return false;
  const lang = nombre.slice("enunciado.".length, nombre.length - ".md".length);
  return lang.length >= 2 && lang.length <= 3 && MINUSCULA.test(lang);
};

const esSegmento = (nombre: string) =>
  SEGMENTO.test(nombre) && nombre !== "." && nombre !== "..";

const esVariante = (nombre: string) => VARIANTE.test(nombre);

const esRuta = (resto: string[]) => resto.length > 0 && resto.every(esSegmento);

export function esPublico(ruta: string): boolean {
  const p = ruta.split("/");
  if (p.length === 1) return p[0] === "problema.yaml" || esMdDeIdioma(p[0]!);
  if (p[0] === "casos") {
    return (
      p.length === 2 && (p[1] === "publicos.json" || p[1] === "prueba.json")
    );
  }
  if (p[0] === "tests") return esRuta(p.slice(1));
  if (p[0] === "inicio") return esRuta(p.slice(1));
  if (p[0] === "variantes" && p.length >= 3) {
    const v = p[1]!;
    if (!esVariante(v)) return false;
    if (p.length === 3 && esMdDeIdioma(p[2]!)) return true;
    if (p.length === 4 && p[2] === "casos") return p[3] === "publicos.json";
    if (p[2] === "tests" || p[2] === "inicio") return esRuta(p.slice(3));
  }
  return false;
}

export function leerRunners(raiz: string): Runners {
  const texto = readFileSync(join(raiz, "runners.yaml"), "utf8");
  const crudo = new Map<string, { repo?: string; commit?: string }>();
  let actual: string | null = null;
  texto.split(/\r?\n/).forEach((linea, i) => {
    const n = i + 1;
    if (linea.trim() === "" || linea.trimStart().startsWith("#")) return;
    if (!linea.startsWith(" ")) {
      if (!linea.endsWith(":")) {
        throw new Error(`runners.yaml:${n}: se esperaba \`<id>:\``);
      }
      const id = linea.slice(0, -1);
      if (crudo.has(id)) throw new Error(`runners.yaml:${n}: ${id} repetido`);
      crudo.set(id, {});
      actual = id;
      return;
    }
    if (actual === null) {
      throw new Error(`runners.yaml:${n}: línea con sangría sin runner`);
    }
    const t = linea.trim();
    const corte = t.indexOf(":");
    if (corte < 0) {
      throw new Error(`runners.yaml:${n}: se esperaba \`clave: valor\``);
    }
    const clave = t.slice(0, corte);
    const valor = t.slice(corte + 1).trim();
    if (clave !== "repo" && clave !== "commit") {
      throw new Error(`runners.yaml:${n}: clave desconocida «${clave}»`);
    }
    crudo.get(actual)![clave] = valor;
  });
  const runners: Runners = new Map();
  for (const [id, { repo, commit }] of crudo) {
    if (repo === undefined)
      throw new Error(`runners.yaml: ${id} no tiene repo`);
    if (commit === undefined) {
      throw new Error(`runners.yaml: ${id} no tiene commit`);
    }
    if (!/^[0-9a-f]{40}$/.test(commit)) {
      throw new Error(
        `runners.yaml: el commit de ${id} no es un SHA de 40 hex`,
      );
    }
    if (!repo.startsWith("https://")) {
      throw new Error(`runners.yaml: el repo de ${id} no es una URL https`);
    }
    runners.set(id, { repo, commit });
  }
  return runners;
}

function perfilesDe(yaml: string): string[] {
  let perfiles: string[] = [];
  let enBloque = false;
  for (const cruda of yaml.split(/\r?\n/)) {
    const corte = cruda.indexOf(" #");
    const linea =
      corte >= 0
        ? cruda.slice(0, corte)
        : cruda.trimStart().startsWith("#")
          ? ""
          : cruda;
    if (linea.trim() === "") continue;
    const sangrada = linea.startsWith(" ");
    if (enBloque) {
      if (sangrada) continue;
      enBloque = false;
    }
    if (sangrada) continue;
    const dos = linea.indexOf(":");
    if (dos < 0) throw new Error(`línea sin «:»: «${linea}»`);
    const clave = linea.slice(0, dos).trim();
    const valor = linea.slice(dos + 1).trim();
    if (valor === "|" || valor === ">") {
      enBloque = true;
      continue;
    }
    if (clave === "perfiles" && valor !== "") {
      if (!valor.startsWith("[") || !valor.endsWith("]")) {
        throw new Error(`se esperaba una lista [ … ]: «${valor}»`);
      }
      perfiles = valor
        .slice(1, -1)
        .split(",")
        .map((v) => v.trim())
        .filter((v) => v !== "");
    }
  }
  return perfiles;
}

function recorrer(raiz: string, dir: string, salida: Map<string, string>) {
  for (const entrada of readdirSync(dir, { withFileTypes: true })) {
    const ruta = join(dir, entrada.name);
    if (entrada.isDirectory()) {
      recorrer(raiz, ruta, salida);
      continue;
    }
    const relativa = ruta
      .slice(raiz.length + 1)
      .split("\\")
      .join("/");
    if (esPublico(relativa)) salida.set(relativa, readFileSync(ruta, "utf8"));
  }
}

export function archivosPublicos(dirEjercicio: string): Map<string, string> {
  const archivos = new Map<string, string>();
  recorrer(dirEjercicio, dirEjercicio, archivos);
  return archivos;
}

export function archivosFijados(
  dirEjercicio: string,
  runners: Runners,
): Map<string, string> {
  const archivos = archivosPublicos(dirEjercicio);
  const yaml = archivos.get("problema.yaml");
  if (yaml === undefined) throw new Error("falta problema.yaml");
  const perfiles = perfilesDe(yaml);
  if (perfiles.length !== 1) {
    throw new Error("un problema declara un solo runner");
  }
  const nombre = perfiles[0]!;
  const fijo = runners.get(nombre);
  if (fijo === undefined) {
    throw new Error(`el runner ${nombre} no está en runners.yaml`);
  }
  if (yaml.split(/\r?\n/).some((l) => l.split(":")[0] === "runner")) {
    throw new Error(
      "problema.yaml ya trae `runner`: se agrega desde runners.yaml",
    );
  }
  const base = yaml.endsWith("\n") ? yaml : `${yaml}\n`;
  archivos.set(
    "problema.yaml",
    `${base}runner: { id: ${nombre}, repo: ${fijo.repo}, commit: ${fijo.commit} }\n`,
  );
  return archivos;
}

export function versionHash(
  archivos: Map<string, string> | Record<string, string>,
): string {
  const mapa =
    archivos instanceof Map ? archivos : new Map(Object.entries(archivos));
  const rutas = [...mapa.keys()].sort(porBytes);
  const lista = rutas.map((ruta) => ({
    ruta,
    sha256: sha256(mapa.get(ruta)!),
  }));
  return sha256(JSON.stringify({ formato: 1, archivos: lista }));
}

function claveDe(ruta: string): string {
  const p = ruta.split("/");
  let variante: string | null = null;
  let resto = p;
  if (p[0] === "variantes" && p.length >= 2) {
    variante = p[1]!;
    resto = p.slice(2);
  }
  let tipo: string | null = null;
  if (resto.length === 1 && resto[0] === "problema.yaml" && variante === null) {
    tipo = "metadatos";
  } else if (
    resto.length === 2 &&
    resto[0] === "casos" &&
    (resto[1] === "publicos.json" || resto[1] === "prueba.json")
  ) {
    tipo = "casos-publicos";
  } else if (resto[0] === "tests" && resto.length > 1) {
    tipo = "casos-publicos";
  } else if (resto[0] === "inicio" && resto.length > 1) {
    tipo = "inicio";
  } else if (resto.length === 1 && resto[0]!.startsWith("enunciado.")) {
    tipo = "enunciado";
  }
  if (tipo === null) throw new Error(`${ruta}: no pertenece a ninguna parte`);
  return variante === null ? tipo : `${tipo}@${variante}`;
}

function ocultos(dirEjercicio: string): Map<string, string> {
  const hallados = new Map<string, string>();
  const candidatos: [string, string][] = [
    ["casos-ocultos", join(dirEjercicio, "casos/ocultos.json")],
  ];
  const variantes = join(dirEjercicio, "variantes");
  if (existsSync(variantes) && statSync(variantes).isDirectory()) {
    for (const nombre of readdirSync(variantes)) {
      candidatos.push([
        `casos-ocultos@${nombre}`,
        join(variantes, nombre, "casos/ocultos.json"),
      ]);
    }
  }
  for (const [clave, ruta] of candidatos) {
    if (existsSync(ruta) && statSync(ruta).isFile()) {
      hallados.set(clave, readFileSync(ruta, "utf8"));
    }
  }
  return hallados;
}

export function hashesDePartes(
  dirEjercicio: string,
  runners: Runners,
): Record<string, string> {
  return hashesDeArchivos(dirEjercicio, archivosFijados(dirEjercicio, runners));
}

function hashesDeArchivos(
  dirEjercicio: string,
  archivos: Map<string, string>,
): Record<string, string> {
  const grupos = new Map<string, Map<string, string>>();
  for (const [ruta, texto] of archivos) {
    const clave = claveDe(ruta);
    const grupo = grupos.get(clave) ?? new Map<string, string>();
    grupo.set(ruta, texto);
    grupos.set(clave, grupo);
  }
  const partes: Record<string, string> = {};
  for (const [clave, grupo] of grupos) partes[clave] = versionHash(grupo);
  for (const [clave, texto] of ocultos(dirEjercicio)) {
    partes[clave] = versionHash(new Map([[`${clave}.json`, texto]]));
  }
  return partes;
}

export function manifestHash(partes: Record<string, string>): string {
  const canonico = new Map<string, string>();
  for (const [clave, hash] of Object.entries(partes)) canonico.set(clave, hash);
  return versionHash(canonico);
}

export function planEjercicio(
  dirEjercicio: string,
  runners: Runners,
): PlanEjercicio {
  const archivos = archivosFijados(dirEjercicio, runners);
  const partes = hashesDeArchivos(dirEjercicio, archivos);
  return {
    version: versionHash(archivos),
    manifiesto: manifestHash(partes),
    partes,
  };
}
