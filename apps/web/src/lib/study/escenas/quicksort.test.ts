import { expect, test } from "bun:test";
import {
  TAMANOS,
  ascendente,
  barajado,
  cifra,
  corridasAzar,
  correr,
  correrIntrosort,
  descendente,
  igualesEnOrden,
  medirExtremos,
  medirIntrosort,
  medirReglas,
  mejorEntrada,
  pasosEsperado,
  pasosExtremos,
  pasosHastaUno,
  pasosIntrosort,
  pasosReduccion,
  pasosReglas,
  trampaDelMedio,
  trazarIdea,
  trazarIguales,
  trazarParticion,
  trazarPruebaParticion,
  trazarPruebaQuicksort,
  trazarQuicksort,
  trazarTres,
} from "./quicksort";

const EJEMPLO = [7, 2, 1, 6, 8, 5, 3, 4];
const orden = (a: Iterable<number>) => [...a].sort((p, q) => p - q);

test("the partition reproduces the worked example of the class", () => {
  const pasos = trazarParticion(EJEMPLO);
  const fin = pasos.at(-1)!;
  expect(fin.celdas).toEqual([2, 1, 3, 4, 8, 5, 7, 6]);
  expect(fin.comparaciones).toBe(7);
  expect(fin.filas.map((f) => f.i)).toEqual([0, 1, 2, 2, 2, 2, 3, 3]);
  expect(fin.filas[6]!.celdas).toEqual([2, 1, 3, 6, 8, 5, 7, 4]);
  expect(fin.zonas.find((z) => z.tipo === "pivote")!.desde).toBe(3);
});

test("the partition of the first exercise lands as its answer says", () => {
  const fin = trazarParticion([5, 3, 8, 1, 9, 2, 7]).at(-1)!;
  expect(fin.celdas).toEqual([5, 3, 1, 2, 7, 8, 9]);
  expect(fin.foco).toEqual([4]);
});

test("the invariant holds on every photo of every partition", () => {
  for (let semilla = 1; semilla <= 40; semilla += 1) {
    const a = barajado(9, semilla).map((v) => v % 5);
    const pasos = trazarParticion(a);
    for (const p of pasos) {
      expect(p.zonasBien).toBe(true);
      expect(orden(p.celdas)).toEqual(orden(a));
      p.posicion.forEach((cel, id) => expect(p.celdas[cel]).toBe(a[id]!));
    }
    expect(pasos.at(-1)!.comparaciones).toBe(a.length - 1);
  }
});

test("a question never comes on a photo that already moved the answer", () => {
  const pasos = trazarParticion(EJEMPLO, true);
  const preguntas = pasos.filter((p) => p.pregunta);
  expect(preguntas.length).toBeGreaterThanOrEqual(3);
  for (const p of preguntas)
    expect(p.pregunta!.opciones).toContain(p.pregunta!.respuesta);
  const k = pasos.findIndex(
    (p) => p.fase === "compara" && p.pregunta && p.foco[0] === 0,
  );
  expect(pasos[k]!.pregunta!.respuesta).toBe("Solo avanza j");
  const final = pasos.find((p) => p.fase === "coloca")!;
  expect(final.celdas.at(-1)).toBe(4);
  expect(final.pregunta!.respuesta).toBe("3");
});

test("the proof finds each case, and says so when the data has none", () => {
  const pasos = trazarPruebaParticion(EJEMPLO);
  expect(pasos).toHaveLength(5);
  expect(pasos.every((p) => p.zonasBien)).toBe(true);
  expect(trazarPruebaParticion([1, 2, 3])[1]!.texto).toContain("Prueba otro");
  expect(trazarPruebaParticion([3, 2, 1])[2]!.texto).toContain("Prueba otro");
});

test("the idea lands any chosen pivot where the sorted array has it", () => {
  for (const a of [EJEMPLO, [3, 3, 1, 3, 2]])
    a.forEach((_, k) => {
      const pasos = trazarIdea(a, k);
      const ultimo = pasos.at(-1)!;
      const p = ultimo.foco[0]!;
      expect(ultimo.celdas[p]).toBe(a[k]!);
      expect(ultimo.ordenado![p]).toBe(a[k]!);
      expect(ultimo.celdas.slice(0, p).every((v) => v <= a[k]!)).toBe(true);
      expect(ultimo.celdas.slice(p + 1).every((v) => v > a[k]!)).toBe(true);
      expect(ultimo.zonasBien).toBe(true);
      const q = pasos.find((x) => x.pregunta)!;
      expect(q.pregunta!.opciones).toContain(String(p));
      expect(new Set(q.pregunta!.opciones).size).toBe(
        q.pregunta!.opciones.length,
      );
      expect(q.celdas).toEqual(a);
    });
  expect(trazarIdea(EJEMPLO, 7).at(-1)!.celdas).toEqual([
    2, 1, 3, 4, 8, 5, 7, 6,
  ]);
});

test("three zones hold on every photo and join the equal values", () => {
  for (let semilla = 1; semilla <= 40; semilla += 1) {
    const a = barajado(9, semilla).map((v) => v % 4);
    const pasos = trazarTres(a);
    for (const p of pasos) {
      expect(p.zonasBien).toBe(true);
      expect(orden(p.celdas)).toEqual(orden(a));
    }
    const fin = pasos.at(-1)!;
    const iguales = fin.zonas.find((z) => z.tipo === "iguales")!;
    expect(iguales.hasta - iguales.desde).toBe(
      a.filter((v) => v === a.at(-1)).length,
    );
    expect(fin.comparaciones).toBe(a.length - 1);
  }
});

test("equal values can be jumped over: quicksort is not stable", () => {
  const fin = trazarIguales([5, 5, 3, 7, 2]).at(-1)!;
  expect(fin.celdas).toEqual([2, 5, 3, 7, 5]);
  expect(igualesEnOrden(fin)).toBe(false);
  expect(fin.datos.at(-1)!.valor).toBe("No");
  expect(trazarIguales([1, 2, 2, 3]).at(-1)!.datos.at(-1)!.valor).toBe("Sí");
  expect(trazarIguales([1, 2, 3]).at(-1)!.datos.at(-1)!.valor).toBe(
    "Sin iguales",
  );
});

test("the recursion reproduces the table of partitions", () => {
  const pasos = trazarQuicksort(EJEMPLO);
  const partes = pasos.filter((p) => p.fase === "parte");
  const fin = pasos.at(-1)!;
  expect(
    partes.map((p) => p.celdas[p.trozos[p.activo!]!.fijos!.desde]),
  ).toEqual([4, 3, 1, 6, 8]);
  expect(partes.map((p) => p.trozos[p.activo!]!.fijos!.desde)).toEqual([
    3, 2, 0, 5, 7,
  ]);
  expect(partes[2]!.celdas).toEqual([1, 2, 3, 4, 8, 5, 7, 6]);
  expect(partes[3]!.celdas).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  expect(partes.map((p) => p.trozos[p.activo!]!.comparaciones)).toEqual([
    7, 2, 1, 3, 1,
  ]);
  expect(fin.comparaciones).toBe(14);
  expect(fin.porNivel.reduce((s, v) => s + (v ?? 0), 0)).toBe(14);
  expect(fin.celdas).toEqual(orden(EJEMPLO));
  expect(fin.fijos.every(Boolean)).toBe(true);
  expect(fin.pila).toBe(0);
});

test("the question hides what is asked, and the answers are real", () => {
  const costo = trazarQuicksort(ascendente(8), { preguntas: "costo" });
  const [llamada, total] = costo.filter((p) => p.pregunta);
  expect(llamada!.pregunta!.respuesta).toBe("6");
  expect(total!.pregunta!.respuesta).toBe("28");
  expect(total!.pregunta!.opciones).toContain("28");
  expect(total!.datos.find((d) => d.nombre === "Comparaciones")!.oculto).toBe(
    true,
  );
  const posicion = trazarQuicksort(EJEMPLO, { preguntas: "posicion" }).find(
    (p) => p.pregunta,
  )!;
  expect(posicion.pregunta!.respuesta).toBe("2");
  expect(posicion.celdas.slice(0, 3)).toEqual([2, 1, 3]);
});

test("a sorted array, or one in reverse, is a staircase of n frames", () => {
  for (const a of [ascendente(8), descendente(8)]) {
    const fin = trazarQuicksort(a).at(-1)!;
    expect(fin.comparaciones).toBe(28);
    expect(fin.pilaMax).toBe(8);
  }
  expect(trazarQuicksort(ascendente(8)).at(-1)!.porNivel.slice(0, 7)).toEqual([
    7, 6, 5, 4, 3, 2, 1,
  ]);
});

test("the second exercise's count comes out of the run", () => {
  expect(trazarQuicksort(ascendente(16)).at(-1)!.comparaciones).toBe(120);
  expect(correr(ascendente(16), "ultimo").comparaciones).toBe(120);
});

test("keeping the pivot in the left call never ends", () => {
  const pasos = trazarQuicksort([3, 1, 2], { conPivote: true });
  const ultimo = pasos.at(-1)!;
  expect(ultimo.fase).toBe("cuelga");
  const t = ultimo.trozos.at(-1)!;
  expect(ultimo.trozos.at(-2)!.lo).toBe(t.lo);
  expect(ultimo.trozos.at(-2)!.hi).toBe(t.hi);
  expect(ultimo.pila).toBeGreaterThan(3);
  expect(trazarQuicksort([2, 1], { conPivote: true }).at(-1)!.fase).toBe("fin");
});

test("three zones skip the equal values: one partition instead of n − 1", () => {
  const iguales = new Array<number>(8).fill(5);
  const dos = trazarQuicksort(iguales).at(-1)!;
  const tres = trazarQuicksort(iguales, { tres: true }).at(-1)!;
  expect(dos.comparaciones).toBe(28);
  expect(dos.pilaMax).toBe(8);
  expect(tres.comparaciones).toBe(7);
  expect(tres.particiones).toBe(1);
  expect(tres.fijos.every(Boolean)).toBe(true);
  for (let s = 1; s <= 20; s += 1) {
    const a = barajado(10, s).map((v) => v % 3);
    expect(trazarQuicksort(a, { tres: true }).at(-1)!.celdas).toEqual(orden(a));
  }
});

test("the dice sort too, and the same seed repeats the run", () => {
  const a = ascendente(10);
  for (let s = 1; s <= 30; s += 1) {
    const fin = trazarQuicksort(a, { regla: "azar", semilla: s }).at(-1)!;
    expect(fin.celdas).toEqual(a);
    expect(fin.centrales).toBeLessThanOrEqual(fin.medidos);
  }
  const uno = trazarQuicksort(a, { regla: "azar", semilla: 3 }).at(-1)!;
  const otro = trazarQuicksort(a, { regla: "azar", semilla: 3 }).at(-1)!;
  expect(uno.comparaciones).toBe(otro.comparaciones);
});

test("the proof walks a run from its base to its end", () => {
  const pasos = trazarPruebaQuicksort(EJEMPLO);
  expect(pasos).toHaveLength(4);
  expect(pasos[0]!.fase).toBe("base");
  expect(pasos.at(-1)!.celdas).toEqual(orden(EJEMPLO));
});

test("correr agrees with the traced run and sorts", () => {
  for (let s = 1; s <= 30; s += 1) {
    const a = barajado(10, s);
    const c = correr(a, "ultimo");
    const t = trazarQuicksort(a).at(-1)!;
    expect(c.comparaciones).toBe(t.comparaciones);
    expect(c.profundidad).toBe(t.pilaMax);
    expect(c.particiones).toBe(t.particiones);
    expect([...correr(a, "medio").ordenado]).toEqual(orden(a));
    expect([...correr(a, "azar", s).ordenado]).toEqual(orden(a));
  }
});

test("the numbers of the class are the numbers of the run", () => {
  const f = medirExtremos().find((x) => x.n === 1000)!;
  expect(f.peor.comparaciones).toBe(499500);
  expect(f.peor.profundidad).toBe(1000);
  expect(f.mejor.comparaciones).toBe(7987);
  expect(f.mejor.profundidad).toBeLessThanOrEqual(11);
  expect(correr(descendente(1000), "ultimo").comparaciones).toBe(499500);
  expect(cifra(499500)).toBe("499 500");
  expect(cifra(7987)).toBe("7987");
});

test("the best input halves every trozo", () => {
  for (const n of [1, 2, 3, 7, 8, 16]) {
    const a = mejorEntrada(n);
    expect(orden(a)).toEqual(ascendente(n));
    expect(correr(a, "ultimo").profundidad).toBeLessThanOrEqual(
      Math.floor(Math.log2(n)) + 2,
    );
  }
  expect(correr(mejorEntrada(8), "ultimo").comparaciones).toBe(13);
});

test("every fixed rule has its bad input; the dice do not", () => {
  const ordenado = medirReglas("ordenado").find((f) => f.n === 1000)!;
  const trampa = medirReglas("trampa").find((f) => f.n === 1000)!;
  expect(ordenado.ultimo).toBe(499500);
  expect(ordenado.medio).toBeLessThan(10000);
  expect(trampa.medio).toBe(499500);
  expect(ordenado.azar).toBeLessThan(13000);
  expect(trampa.azar).toBeLessThan(13000);
  expect(orden(trampaDelMedio(9))).toEqual(ascendente(9));
});

test("the expected cost is near 2(n + 1)H(n) − 4n on any input", () => {
  const n = 1000;
  let h = 0;
  for (let k = 1; k <= n; k += 1) h += 1 / k;
  const exacto = 2 * (n + 1) * h - 4 * n;
  expect(Math.round(exacto / 1000)).toBe(11);
  for (const a of [ascendente(n), barajado(n, 5)]) {
    const { cuentas, centrales, medidos } = corridasAzar(a, 200, 1);
    const media = cuentas.reduce((s, c) => s + c, 0) / cuentas.length;
    expect(Math.abs(media - exacto)).toBeLessThan(200);
    expect(Math.max(...cuentas)).toBeLessThan(20000);
    expect(centrales / medidos).toBeGreaterThan(0.45);
  }
});

test("equal values cost the most even with dice", () => {
  const { cuentas } = corridasAzar(new Array<number>(1000).fill(5), 3, 1);
  expect(new Set(cuentas)).toEqual(new Set([499500]));
});

test("multiplying by 3/4 takes a constant times the steps of halving", () => {
  expect(pasosHastaUno(1000, 1 / 2)).toBe(10);
  expect(pasosHastaUno(1000, 3 / 4)).toBe(25);
  for (const n of [1000, 100000, 1000000]) {
    const r = pasosHastaUno(n, 3 / 4) / pasosHastaUno(n, 1 / 2);
    expect(r).toBeGreaterThan(2.2);
    expect(r).toBeLessThan(2.7);
  }
  expect(pasosReduccion(1000).at(-1)!.hasta).toBe(26);
});

test("introsort sorts and cuts the fall of a fragile pivot", () => {
  for (let s = 1; s <= 10; s += 1) {
    const a = barajado(500, s);
    expect([...correrIntrosort(a).ordenado]).toEqual(orden(a));
  }
  const a = ascendente(500);
  const r = correrIntrosort(a);
  expect([...r.ordenado]).toEqual(a);
  expect(r.cambios).toBeGreaterThan(0);
  const f = medirIntrosort().at(-1)!;
  expect(f.intro * 10).toBeLessThan(f.solo);
});

test("every measured chapter ends with all its marks and one hero", () => {
  const capitulos = [
    pasosExtremos("comparaciones"),
    pasosExtremos("profundidad"),
    pasosReglas("ordenado"),
    pasosReglas("trampa"),
    pasosReglas("azar"),
    pasosReduccion(1000),
    pasosEsperado("ordenado", 1),
    pasosEsperado("azar", 1),
    pasosEsperado("iguales", 1),
    pasosIntrosort(),
  ];
  for (const pasos of capitulos) {
    const fin = pasos.at(-1)!;
    expect(fin.hasta ?? fin.marcas.length).toBe(fin.marcas.length);
    expect(fin.series.filter((s) => s.tono === "heroe")).toHaveLength(1);
    for (const p of pasos) {
      for (const s of p.series) expect(s.valores).toHaveLength(p.marcas.length);
      if (p.pregunta)
        expect(p.pregunta.opciones).toContain(p.pregunta.respuesta);
    }
  }
  expect(TAMANOS).toContain(1000);
  expect(pasosEsperado("iguales", 1).at(-1)!.marcas).toEqual(["499 500"]);
});
