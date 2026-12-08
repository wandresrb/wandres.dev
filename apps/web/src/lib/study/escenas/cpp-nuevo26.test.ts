import { expect, test } from "bun:test";
import { CAPITULOS_EN_SITIO, EnSitioSim, operarEnSitio } from "./cpp-en-sitio";
import { CAPITULOS_ENVOLTORIOS } from "./cpp-envoltorios";
import { distribuirFichas } from "./cpp-fichas";
import { CAPITULOS_HIVE, HiveSim, operarHive, semillaHive } from "./cpp-hive";
import type { Capitulo } from "./cpp-mesa";
import {
  CAPITULOS_NORMA,
  PIEZAS,
  VOTO_ANUNCIADO,
  consultar,
  probarVoto,
  responder,
  resultadoDis,
} from "./cpp-norma";
import { CAPITULOS_NUEVO26 } from "./cpp-nuevo26";
import { CAPITULOS_RETIRAR, Reclamo, jugar } from "./cpp-retirar";
import { CAPITULOS_SIMD } from "./cpp-simd";

test("the vote follows the rule: 12 of 20 and 9 of 22 do not pass", () => {
  expect(resultadoDis(VOTO_ANUNCIADO)).toEqual({
    llega: false,
    pasable: false,
    aprueba: false,
  });
  expect(probarVoto(14, 5).logros.has("aprueba")).toBe(true);
  expect(probarVoto(14, 9).logros.has("contras")).toBe(true);
  expect(probarVoto(12, 4).logros.has("faltan")).toBe(true);
});

test("the four questions keep the date and the sources' words", () => {
  const r = PIEZAS.find((p) => p.id === "reflexion")!;
  expect(responder(r, "gcc").bandera).toBe("-std=c++26 -freflection");
  expect(responder(r, "clang").tiene).toBe(false);
  const voto = CAPITULOS_NORMA.voto();
  const texto = voto.pasos.map((p) => p.texto).join(" ");
  expect(texto).toContain("31 de octubre de 2026");
  expect(texto).toContain("Búzios");
  expect(texto).toContain("anunciadas");
  expect(consultar("hive", "gcc").logros.has("sin-estado")).toBe(true);
  expect(consultar("indexar", "apple").logros.has("aqui")).toBe(true);
  expect(consultar("contratos", "gcc").logros.has("bandera")).toBe(true);
});

test("the free container ends in each way the draft names", () => {
  const s = new EnSitioSim(2);
  expect(operarEnSitio(s, "push_back", "1").logros.size).toBe(0);
  expect(operarEnSitio(s, "try_push_back", "2").logros.has("lleno")).toBe(true);
  expect(operarEnSitio(s, "push_back", "3").logros.has("bad_alloc")).toBe(true);
  expect(operarEnSitio(s, "try_push_back", "3").logros.has("nullopt")).toBe(
    true,
  );
  const r = operarEnSitio(s, "unchecked_push_back", "3");
  expect(r.pasos[0]!.foto.fallo?.id).toBe("lleno");
  operarEnSitio(s, "pop_back", "");
  expect(operarEnSitio(s, "pop_back", "").logros.has("vacio")).toBe(true);
});

test("hive keeps elements in place and reuses a hole", () => {
  const h = new HiveSim();
  for (const v of ["a", "b", "c"]) h.insertar(v);
  const antes = h.donde("c");
  h.borrar("b");
  expect(h.donde("c")).toEqual(antes!);
  expect(h.recorrer()).toEqual(["a", "c"]);
  expect(h.insertar("d").reusa).toBe(true);
  expect(h.recorrer()).toEqual(["a", "d", "c"]);
  const j = semillaHive();
  expect(operarHive(j, "borrar", "b1").logros.has("hueco")).toBe(true);
  expect(operarHive(j, "insertar", "b6").logros.has("reusa")).toBe(true);
  expect(operarHive(j, "insertar", "b7").logros.size).toBe(0);
  expect(operarHive(j, "insertar", "b8").logros.size).toBe(0);
  operarHive(j, "insertar", "b9");
  expect(operarHive(j, "insertar", "b1").logros.has("nuevo")).toBe(true);
});

test("a retired object waits, and only an unprotected one can dangle", () => {
  const nada = new Reclamo("nada");
  nada.cargar("lector1");
  nada.borrarYa(nada.reemplazar());
  expect(nada.usar("lector1")).toBe(true);

  const h = new Reclamo("hazard");
  h.cargar("lector1");
  expect(h.retirar(h.reemplazar())).toEqual([]);
  expect(h.usar("lector1")).toBe(false);
  expect(h.terminar("lector1")).toEqual(["v1"]);

  const r = new Reclamo("rcu", 2);
  r.cargar("lector1");
  expect(r.retirar(r.reemplazar())).toEqual([]);
  r.cargar("lector2");
  expect(r.terminar("lector2")).toEqual([]);
  expect(r.terminar("lector1")).toEqual(["v1"]);

  const libre = new Reclamo("rcu");
  expect(libre.retirar(libre.reemplazar())).toEqual(["v1"]);

  const j = new Reclamo("hazard");
  jugar(j, "cargar");
  jugar(j, "reemplazar");
  expect(jugar(j, "liberar").logros.has("espera")).toBe(true);
  expect(jugar(j, "terminar").logros.has("diferido")).toBe(true);
  const f = new Reclamo("nada");
  jugar(f, "cargar");
  jugar(f, "reemplazar");
  jugar(f, "liberar");
  expect(jugar(f, "usar").logros.has("fallo")).toBe(true);
});

test("no step leaves the side panel empty", () => {
  const todos = [
    ...Object.values(CAPITULOS_NORMA),
    ...Object.values(CAPITULOS_NUEVO26),
    ...Object.values(CAPITULOS_ENVOLTORIOS),
    ...Object.values(CAPITULOS_RETIRAR),
  ].map((f) => [f.name, f().pasos] as const);
  const celdas = [
    ...Object.values(CAPITULOS_EN_SITIO),
    ...Object.values(CAPITULOS_HIVE),
    ...Object.values(CAPITULOS_SIMD),
  ].map((f) => [f.name, f()] as const);
  for (const [nombre, pasos] of [...todos, ...celdas])
    pasos.forEach((p, k) => expect(p.texto, `${nombre} ${k}`).not.toBe(""));
});

const FICHAS: Record<string, () => Capitulo> = {
  ...CAPITULOS_NORMA,
  ...CAPITULOS_NUEVO26,
  ...CAPITULOS_ENVOLTORIOS,
  ...CAPITULOS_RETIRAR,
  indice: CAPITULOS_NUEVO26.indice,
};

test("every chapter asks something, stays on a phone and declares its model", () => {
  for (const [nombre, f] of Object.entries(FICHAS)) {
    const { pasos } = f();
    expect(
      pasos.some((p) => p.predice),
      nombre,
    ).toBe(true);
    for (const p of pasos) {
      if (p.predice) expect(p.predice.respuesta, nombre).not.toBe("");
      const mapa = distribuirFichas(p.foto, true);
      for (const r of mapa.fichas.values())
        expect(r.x + r.w, nombre).toBeLessThanOrEqual(mapa.ancho);
      if (p.predice)
        expect(
          p.predice.opciones.map((o) => o.id),
          nombre,
        ).toContain(p.predice.respuesta);
    }
  }
  const celdas = {
    ...CAPITULOS_EN_SITIO,
    ...CAPITULOS_HIVE,
    ...CAPITULOS_SIMD,
  };
  for (const [nombre, f] of Object.entries(celdas)) {
    const pasos = f();
    for (const p of pasos)
      if (p.predice)
        expect(
          p.predice.opciones.map((o) => o.id),
          nombre,
        ).toContain(p.predice.respuesta);
  }
  const declara = (t: string) => expect(t).toMatch(/[Mm]odelo/);
  declara(
    CAPITULOS_EN_SITIO.memoria()
      .map((p) => p.texto + (p.predice ? "" : ""))
      .join(" "),
  );
  declara(
    CAPITULOS_HIVE.bloques()
      .map((p) => p.texto)
      .join(" "),
  );
  declara(
    CAPITULOS_SIMD.vec()
      .map((p) => p.texto)
      .join(" "),
  );
  declara(
    CAPITULOS_RETIRAR.hazard()
      .pasos.map((p) => p.texto)
      .join(" "),
  );
  declara(
    CAPITULOS_RETIRAR.rcu()
      .pasos.map((p) => p.texto)
      .join(" "),
  );
  declara(
    CAPITULOS_ENVOLTORIOS.valor()
      .pasos.map((p) => p.texto)
      .join(" "),
  );
});
