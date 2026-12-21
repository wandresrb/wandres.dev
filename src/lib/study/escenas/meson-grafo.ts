export type Clase =
  | "fuente"
  | "cabecera"
  | "objeto"
  | "biblioteca"
  | "programa"
  | "generado"
  | "herramienta";

export interface Archivo {
  id: string;
  clase: Clase;
}

export interface Regla {
  salida: string;
  regla: string;
  comando: string;
  entradas: readonly string[];
  implicitas?: readonly string[];
  orden?: readonly string[];
  lee?: readonly string[];
  restat?: boolean;
}

export type Motivo =
  "no existe" | "comando cambió" | "entrada más nueva" | "entrada se rehace";

export interface Tarea {
  salida: string;
  inicio: number;
  fin: number;
  nucleo: number;
  fallo?: string;
  igual?: boolean;
}

export class GrafoBuild {
  readonly archivos: readonly Archivo[];
  readonly reglas: readonly Regla[];
  private reloj = 1;
  private fechas = new Map<string, number>();
  private log = new Map<string, string>();
  private deps = new Map<string, readonly string[]>();
  private comandos = new Map<string, string>();
  private miradas = new Map<string, number>();

  constructor(archivos: readonly Archivo[], reglas: readonly Regla[]) {
    this.archivos = archivos;
    this.reglas = reglas;
    const salidas = new Set(reglas.map((r) => r.salida));
    for (const a of archivos)
      if (!salidas.has(a.id)) this.fechas.set(a.id, this.reloj);
    for (const r of reglas) this.comandos.set(r.salida, r.comando);
    this.orden();
  }

  regla(salida: string) {
    return this.reglas.find((r) => r.salida === salida);
  }

  existe(id: string) {
    return this.fechas.has(id);
  }

  descubiertas(salida: string): readonly string[] {
    return this.deps.get(salida) ?? [];
  }

  tocar(id: string) {
    this.reloj += 1;
    this.fechas.set(id, this.reloj);
  }

  cambiarComando(regla: string, comando: string) {
    for (const r of this.reglas)
      if (r.regla === regla) this.comandos.set(r.salida, comando);
  }

  orden(): Regla[] {
    const hechas = new Set<string>();
    const lista: Regla[] = [];
    const visitando = new Set<string>();
    const visitar = (r: Regla) => {
      if (hechas.has(r.salida)) return;
      if (visitando.has(r.salida))
        throw new Error(`ciclo en el grafo: ${r.salida}`);
      visitando.add(r.salida);
      for (const e of this.requisitos(r)) {
        const previa = this.regla(e);
        if (previa) visitar(previa);
      }
      visitando.delete(r.salida);
      hechas.add(r.salida);
      lista.push(r);
    };
    for (const r of this.reglas) visitar(r);
    return lista;
  }

  private requisitos(r: Regla) {
    return [...r.entradas, ...(r.implicitas ?? []), ...(r.orden ?? [])];
  }

  private sensibles(r: Regla) {
    return [
      ...r.entradas,
      ...(r.implicitas ?? []),
      ...(this.deps.get(r.salida) ?? []),
    ];
  }

  private subgrafo(objetivo?: string) {
    if (objetivo === undefined) return this.orden();
    const quiero = new Set<string>();
    const subir = (id: string) => {
      const r = this.regla(id);
      if (!r || quiero.has(id)) return;
      quiero.add(id);
      this.requisitos(r).forEach(subir);
    };
    subir(objetivo);
    return this.orden().filter((r) => quiero.has(r.salida));
  }

  private motivoPropio(r: Regla): Motivo | undefined {
    const fecha = this.fechas.get(r.salida);
    if (fecha === undefined) return "no existe";
    if (this.log.get(r.salida) !== this.comandos.get(r.salida))
      return "comando cambió";
    const visto = Math.max(fecha, this.miradas.get(r.salida) ?? 0);
    if (this.sensibles(r).some((e) => (this.fechas.get(e) ?? 0) > visto))
      return "entrada más nueva";
    return undefined;
  }

  desactualizados(objetivo?: string): Map<string, Motivo> {
    const fuera = new Map<string, Motivo>();
    for (const r of this.subgrafo(objetivo)) {
      const propio = this.motivoPropio(r);
      if (propio) fuera.set(r.salida, propio);
      else if (this.sensibles(r).some((e) => fuera.has(e)))
        fuera.set(r.salida, "entrada se rehace");
    }
    return fuera;
  }

  construir(
    j = Infinity,
    opciones: { objetivo?: string; igual?: readonly string[] } = {},
  ): Tarea[] {
    const pendientes = new Set(this.desactualizados(opciones.objetivo).keys());
    const tareas: Tarea[] = [];
    const roto = new Set<string>();
    let t = 0;
    while (pendientes.size) {
      const listas = [...pendientes]
        .map((s) => this.regla(s)!)
        .filter((r) =>
          this.requisitos(r).every((e) => !pendientes.has(e) && !roto.has(e)),
        );
      if (!listas.length) break;
      const tanda: Regla[] = [];
      for (const r of listas) {
        pendientes.delete(r.salida);
        if (!this.motivoPropio(r)) continue;
        if (tanda.length < j) tanda.push(r);
        else pendientes.add(r.salida);
      }
      const faltas = new Map<string, string>();
      for (const r of tanda) {
        const falta = (r.lee ?? []).find((f) => !this.fechas.has(f));
        if (falta) faltas.set(r.salida, falta);
      }
      this.reloj += 1;
      tanda.forEach((r, nucleo) => {
        const fallo = faltas.get(r.salida);
        const igual =
          r.restat === true &&
          this.fechas.has(r.salida) &&
          (opciones.igual ?? []).includes(r.salida);
        tareas.push({
          salida: r.salida,
          inicio: t,
          fin: t + 1,
          nucleo,
          ...(fallo ? { fallo } : {}),
          ...(igual ? { igual } : {}),
        });
        if (fallo) {
          roto.add(r.salida);
          return;
        }
        if (igual) this.miradas.set(r.salida, this.reloj);
        else this.fechas.set(r.salida, this.reloj);
        this.log.set(r.salida, this.comandos.get(r.salida)!);
        if (r.lee) this.deps.set(r.salida, r.lee);
      });
      if (tanda.length) t += 1;
    }
    return tareas;
  }
}

const cxx = (fuente: string, lee: readonly string[] = [fuente]) => ({
  salida: `${fuente.replace(/\.cpp$/, "")}.o`,
  regla: "cxx",
  comando: "c++ -std=c++23 -Wall",
  entradas: [fuente],
  lee: lee.filter((f) => f !== fuente),
});

export function proyectoApp() {
  return new GrafoBuild(
    [
      { id: "main.cpp", clase: "fuente" },
      { id: "util.cpp", clase: "fuente" },
      { id: "otro.cpp", clase: "fuente" },
      { id: "util.hpp", clase: "cabecera" },
      { id: "main.o", clase: "objeto" },
      { id: "util.o", clase: "objeto" },
      { id: "otro.o", clase: "objeto" },
      { id: "app", clase: "programa" },
    ],
    [
      cxx("main.cpp", ["util.hpp"]),
      cxx("util.cpp", ["util.hpp"]),
      cxx("otro.cpp"),
      {
        salida: "app",
        regla: "link",
        comando: "c++",
        entradas: ["main.o", "util.o", "otro.o"],
      },
    ],
  );
}
