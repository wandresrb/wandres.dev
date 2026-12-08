import { expect, test } from "bun:test";
import {
  CON_NO_EXISTE,
  CONFLICTO,
  EN_ENCABEZADO,
  Instanciador,
  SEPARADA,
  SIN_NO_EXISTE,
  compilar,
  correrContadores,
  cuantosBytes,
  tamanoPila,
  deducir,
  enlazar,
  pasosDe,
  primeraLectura,
  segundaLectura,
  usarMiembro,
  type Capitulo,
  type Llamada,
} from "./cpp-plantillas";
import { distribuirFichas } from "./cpp-fichas";

const NM = [
  "double mayor<double>(double, double)",
  "int mayor<int>(int, int)",
  "long mayor<long>(long, long)",
];

test("five calls leave the three functions nm lists", () => {
  const c = new Instanciador();
  const llamadas: Llamada[] = [
    { a: "1", b: "2" },
    { a: "1.5", b: "2.5" },
    { a: "3", b: "4" },
    { a: "1", b: "2.5", explicito: "double" },
    { a: "1", b: "2", explicito: "long" },
  ];
  llamadas.forEach((l) => c.llamar(l));
  expect([...c.simbolos].sort()).toEqual(NM);
  expect(c.reusos).toBe(2);
});

test("deduction refuses what clang refuses, in clang's words", () => {
  const d = deducir({ a: "1", b: "2.5" });
  expect(CONFLICTO(...d.conflicto!)).toBe(
    "deduced conflicting types for parameter 'T' ('int' vs. 'double')",
  );
  expect(deducir({ a: "1", b: "2.5", explicito: "double" }).t).toBe("double");
});

test("only a member that is used can fail", () => {
  expect(usarMiembro("push", [])).toEqual({});
  expect(usarMiembro("esta", [])).toEqual({ falta: "==" });
  expect(usarMiembro("esta", ["=="])).toEqual({});
  const fin = pasosDe("perezosa").pasos.at(-1)!.foto;
  expect(fin.fallo?.titulo).toBe(
    "invalid operands to binary expression ('const SinIgual' and 'const SinIgual')",
  );
});

test("each instance counts on its own, as the program prints", () => {
  expect(correrContadores().salida).toEqual([
    "siguiente<int> 1",
    "siguiente<int> 2",
    "siguiente<double> 1",
    "siguiente<int> 3",
    "siguiente<double> 2",
    "Caja<int> 3",
    "Caja<char> 1",
  ]);
});

test("the two readings fail where clang fails", () => {
  expect(primeraLectura(CON_NO_EXISTE).error).toBe(
    "use of undeclared identifier 'no_existe'",
  );
  expect(primeraLectura(SIN_NO_EXISTE).error).toBeUndefined();
  expect(segundaLectura(SIN_NO_EXISTE, "int").error).toBe(
    "member reference base type 'int' is not a structure or union",
  );
});

test("object files and the link match nm and ld", () => {
  expect(SEPARADA.map(compilar)).toEqual([[], ["U int doble<int>(int)"]]);
  expect(enlazar(SEPARADA).indefinido).toBe("int doble<int>(int)");
  expect(EN_ENCABEZADO.map(compilar)).toEqual([
    ["T int doble<int>(int)"],
    ["T int doble<int>(int)"],
  ]);
  expect(enlazar(EN_ENCABEZADO).binario).toEqual(["T int doble<int>(int)"]);
});

const CAPITULOS: Capitulo[] = [
  "llamadas",
  "deduccion",
  "perezosa",
  "contadores",
  "fases",
  "enlace",
];

test("every chapter asks, and its answers come from running it", () => {
  for (const c of CAPITULOS) {
    const { pasos, codigo } = pasosDe(c);
    const preguntas = pasos.flatMap((p) => p.predice ?? []);
    expect(preguntas.length, c).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(
        p.opciones.map((o) => o.id),
        c,
      ).toContain(p.respuesta);
    for (const p of pasos)
      for (const l of p.lineas)
        expect((p.codigo ?? codigo)[l], `${c} ${l}`).toBeDefined();
  }
});

test("no card sits outside the stage on a phone", () => {
  for (const c of CAPITULOS)
    for (const { foto } of pasosDe(c).pasos) {
      const mapa = distribuirFichas(foto, true);
      for (const r of mapa.fichas.values())
        expect(r.x + r.w).toBeLessThanOrEqual(mapa.ancho);
    }
});

test("each size is one type, whatever the variables", () => {
  expect([tamanoPila(16), tamanoPila(32)]).toEqual([72, 136]);
  const fin = pasosDe("valores").pasos.at(-1)!.foto;
  expect(fin.zonas[1]!.fichas).toHaveLength(2);
});

test("the specialization beats the general recipe", () => {
  expect([cuantosBytes(1), cuantosBytes("abcde")]).toEqual([4, 5]);
  expect(pasosDe("especializar").pasos.at(-1)!.foto.salida).toEqual(["4", "5"]);
});
