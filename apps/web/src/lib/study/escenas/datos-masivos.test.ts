import { expect, test } from "bun:test";
import {
  archivoDe,
  buscarEnDisco,
  cuentaExterna,
  geometriaCinta,
  leerBusqueda,
  leerCinta,
  leerEscala,
  leerGrado,
  leerUnion,
  medirGrado,
  medirPasadas,
  ordenarExterno,
  pasosCompleto,
  pasosCorridas,
  pasosInvariante,
  pasosMezcla,
  pasosReparto,
  pasosUnion,
  pedirRegistros,
  recorrerDisco,
  relojCuenta,
  relojAcceso,
  relojExterno,
  tiempo,
  unirPorHash,
} from "./datos-masivos";

const DEL_TEXTO = { N: 12, M: 3, B: 1 };

test("the worked example of the class comes out of the run", () => {
  const e = ordenarExterno(archivoDe(12), DEL_TEXTO);
  expect(archivoDe(12)).toEqual([9, 2, 7, 4, 8, 1, 6, 3, 5, 0, 11, 10]);
  expect(e.generaciones[0]).toEqual([
    [2, 7, 9],
    [1, 4, 8],
    [3, 5, 6],
    [0, 10, 11],
  ]);
  expect(e.generaciones[1]).toEqual([
    [1, 2, 4, 7, 8, 9],
    [0, 3, 5, 6, 10, 11],
  ]);
  expect(e.resultado).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  expect(e.k).toBe(2);
  expect(e.pasadas).toBe(2);
  expect(e.lecturas + e.escrituras).toBe(72);
});

test("the simulated disk agrees with the formula of the class", () => {
  for (const t of [
    { N: 24, M: 8, B: 2 },
    { N: 23, M: 12, B: 4 },
    { N: 17, M: 9, B: 3 },
    { N: 10, M: 16, B: 4 },
    { N: 1600, M: 200, B: 10 },
    { N: 1000, M: 100, B: 10 },
    { N: 1601, M: 200, B: 10 },
  ]) {
    const e = ordenarExterno(archivoDe(t.N), t, { fotos: false });
    const c = cuentaExterna(t);
    expect(e.resultado).toEqual([...archivoDe(t.N)].sort((a, b) => a - b));
    expect(e.corridasIniciales).toBe(c.corridas);
    expect(e.k).toBe(c.k);
    expect(e.pasadas).toBe(c.pasadas!);
    expect(e.lecturas).toBe(c.transferencias! / 2);
    expect(e.escrituras).toBe(c.transferencias! / 2);
  }
});

test("merging two at a time reads the disk twice as often", () => {
  const t = { N: 1600, M: 200, B: 10 };
  const dos = ordenarExterno(archivoDe(1600), t, { k: 2, fotos: false });
  const todo = ordenarExterno(archivoDe(1600), t, { fotos: false });
  expect([dos.k, dos.pasadas, dos.lecturas + dos.escrituras]).toEqual([
    2, 3, 1280,
  ]);
  expect([todo.k, todo.pasadas, todo.lecturas + todo.escrituras]).toEqual([
    19, 1, 640,
  ]);
  expect(todo.comparaciones).not.toBe(dos.comparaciones);
});

test("the exercise of the class and the case of the start", () => {
  expect(cuentaExterna({ N: 1000, M: 100, B: 10 })).toMatchObject({
    corridas: 10,
    k: 9,
    pasadas: 2,
    transferencias: 600,
  });
  expect(cuentaExterna({ N: 1e9, M: 1e7, B: 1000 })).toMatchObject({
    corridas: 100,
    k: 9999,
    pasadas: 1,
    transferencias: 4e6,
  });
});

test("with two blocks of memory there is nothing to merge with", () => {
  const t = { N: 12, M: 4, B: 2 };
  const e = ordenarExterno(archivoDe(12), t);
  expect(e.k).toBe(1);
  expect(e.atascada).toBe(true);
  expect(e.pasos.at(-1)!.fase).toBe("atasco");
  expect(cuentaExterna(t).pasadas).toBeUndefined();
  expect(cuentaExterna(t).transferencias).toBeUndefined();
});

test("a file that fits is one run and no merge", () => {
  const e = ordenarExterno(archivoDe(6), { N: 6, M: 8, B: 2 });
  expect(e.pasadas).toBe(0);
  expect(e.lecturas + e.escrituras).toBe(6);
});

test("sorting in memory moves no block", () => {
  const pasos = pasosCorridas(ordenarExterno(archivoDe(12), DEL_TEXTO));
  const i = pasos.findIndex((p) => p.fase === "ordena");
  expect(pasos[i]!.lecturas).toBe(pasos[i - 1]!.lecturas);
  expect(pasos[i]!.escrituras).toBe(pasos[i - 1]!.escrituras);
  expect(pasos.at(-1)!.escrituras).toBe(12);
});

test("every record is in exactly one place, in every photo", () => {
  const e = ordenarExterno(archivoDe(14), { N: 14, M: 6, B: 2 });
  for (const p of e.pasos) {
    const ocupados = p.lugares.map((l) => `${l.zona}:${l.slot}`);
    expect(new Set(ocupados).size).toBe(14);
  }
});

test("the memory never holds more than M records", () => {
  for (const t of [DEL_TEXTO, { N: 24, M: 8, B: 2 }, { N: 20, M: 12, B: 4 }]) {
    for (const p of ordenarExterno(archivoDe(t.N), t).pasos) {
      const enMemoria = p.lugares.filter((l) => l.zona === "mem");
      expect(enMemoria.length).toBeLessThanOrEqual(t.M);
      for (const l of enMemoria) expect(l.slot).toBeLessThan(t.M);
    }
  }
});

test("the invariant of the merge holds in a good run, and breaks without sorting", () => {
  const bien = ordenarExterno(archivoDe(12), DEL_TEXTO);
  const mezcla = bien.pasos.filter((p) => p.cumple !== undefined);
  expect(mezcla.length).toBeGreaterThan(10);
  expect(mezcla.every((p) => p.cumple)).toBe(true);
  const mal = ordenarExterno(archivoDe(12), DEL_TEXTO, { sinOrdenar: true });
  expect(mal.pasos.some((p) => p.cumple === false)).toBe(true);
  expect(mal.resultado).not.toEqual(bien.resultado);
  expect(pasosInvariante(mal).some((p) => p.cumple === false)).toBe(true);
});

test("a question of the merge names the heads and does not take one out", () => {
  const pasos = pasosMezcla(ordenarExterno(archivoDe(12), DEL_TEXTO));
  const con = pasos.map((p, i) => [p, i] as const).filter(([p]) => p.pregunta);
  expect(con.length).toBeGreaterThanOrEqual(2);
  for (const [p, i] of con) {
    const valores = p.cabezas.map(Number);
    expect(p.pregunta!.opciones).toEqual(valores.map(String));
    expect(p.pregunta!.respuesta).toBe(String(Math.min(...valores)));
    expect(pasos[i + 1]!.fase).toBe("saca");
    expect(pasos[i + 1]!.sale).toBe(p.pregunta!.respuesta);
    expect(p.sale).toBeUndefined();
  }
});

test("the walk of the whole sort has only the milestones, and asks for the passes", () => {
  const pasos = pasosCompleto(ordenarExterno(archivoDe(12), DEL_TEXTO));
  expect(pasos.map((p) => p.fase)).toEqual([
    "inicio",
    "escribe",
    "escribe",
    "escribe",
    "escribe",
    "listas",
    "grupo",
    "grupo",
    "grupo",
    "fin",
  ]);
  expect(pasos[0]!.pregunta!.respuesta).toBe("2");
  expect(pasos.at(-1)!.lecturas + pasos.at(-1)!.escrituras).toBe(72);
});

test("a block arrives whole, and a second record of it is free", () => {
  const t = { N: 12, M: 6, B: 3 };
  const p = pedirRegistros([4, 5, 3, 7, 11, 4], t);
  const pedidos = p.filter((x) => x.fase === "pide");
  expect(pedidos.map((x) => x.transferencias)).toEqual([1, 1, 1, 2, 3, 4]);
  expect(pedidos.map((x) => x.acierto)).toEqual([
    false,
    true,
    true,
    false,
    false,
    false,
  ]);
  expect(pedidos[0]!.residentes).toEqual([1]);
  expect(pedidos[4]!.residentes).toEqual([2, 3]);
});

test("walking a contiguous file costs N / B; a scattered list, N", () => {
  const f = recorrerDisco({ N: 24, M: 4, B: 4 }).at(-1)!;
  expect(f.vistas.map((v) => v.transferencias)).toEqual([6, 24]);
  const parcial = recorrerDisco({ N: 25, M: 4, B: 4 }).at(-1)!;
  expect(parcial.vistas[0]!.transferencias).toBe(7);
  const lista = recorrerDisco({ N: 24, M: 4, B: 4 }).at(-1)!.vistas[1]!;
  expect([...lista.orden].sort((a, b) => a - b)).toEqual(
    Array.from({ length: 24 }, (_, i) => i),
  );
});

test("when every block fits in memory the list costs the same as the array", () => {
  const f = recorrerDisco({ N: 12, M: 12, B: 3 }).at(-1)!;
  expect(f.vistas.map((v) => v.transferencias)).toEqual([4, 4]);
});

test("binary search and the B-tree of the class", () => {
  const p = buscarEnDisco({ N: 1e9, B: 1000, clave: 1e9 - 1 });
  const fin = p.at(-1)!;
  expect(fin.binaria.transferencias).toBe(20);
  expect(fin.arbol.transferencias).toBe(3);
  expect(fin.binaria.lo).toBeLessThanOrEqual(1e9 - 1);
  expect(fin.binaria.hi).toBeGreaterThanOrEqual(1e9 - 1);
  for (const q of p) {
    expect(q.arbol.lo).toBeLessThanOrEqual(1e9 - 1);
    expect(q.arbol.hi).toBeGreaterThanOrEqual(1e9 - 1);
  }
});

test("both searches find every key of a small file", () => {
  for (let clave = 0; clave < 100; clave += 1) {
    const fin = buscarEnDisco({ N: 100, B: 4, clave }).at(-1)!;
    expect(fin.arbol.lo).toBeLessThanOrEqual(clave);
    expect(fin.arbol.hi).toBeGreaterThanOrEqual(clave);
    expect(fin.arbol.transferencias).toBeLessThanOrEqual(4);
    expect(fin.binaria.transferencias).toBeLessThanOrEqual(6);
  }
});

test("the hash join pairs every order with its customer", () => {
  const t = { clientes: 4, pedidos: 6, M: 6, B: 2 };
  const u = unirPorHash(t);
  expect(u.pares.length).toBe(6);
  for (const par of u.pares) {
    const [c, p] = par.split("–");
    expect(c!.slice(1)).toBe(p!.slice(1));
  }
  expect(u.lecturas).toBe(
    Math.ceil(4 / 2) + Math.ceil(6 / 2) + u.lecturasFinales,
  );
  expect(u.desborde).toBe(false);
  expect(u.escrituras).toBeGreaterThanOrEqual(5);
});

test("with blocks of one record the split costs exactly 2 × N / B", () => {
  const u = unirPorHash({ clientes: 4, pedidos: 6, M: 3, B: 1 });
  expect(u.escrituras).toBe(10);
  expect(u.lecturas - u.lecturasFinales).toBe(10);
});

test("orders of one customer land in that customer's partition", () => {
  const u = unirPorHash({ clientes: 6, pedidos: 8, M: 8, B: 2 });
  const ultimo = u.pasos.find((p) => p.fase === "repartido")!;
  const k = 3;
  for (const t of ultimo.tramos.filter((x) => x.zona === "b" && x.nombre)) {
    const n = Number(t.nombre!.slice(1));
    expect(n).toBeLessThan(k);
    const dentro = ultimo.lugares
      .map((l, i) => ({ l, i }))
      .filter(
        ({ l }) => l.zona === "b" && l.slot >= t.desde && l.slot < t.hasta,
      );
    for (const { i } of dentro)
      expect(Number(u.forma.etiquetas[i]!.slice(1)) % k).toBe(n);
  }
});

test("a hash that sends everything to one place overflows the memory", () => {
  const u = unirPorHash(
    { clientes: 6, pedidos: 4, M: 6, B: 2 },
    { malHash: true },
  );
  expect(u.desborde).toBe(true);
  expect(u.pasos.at(-1)!.fase).toBe("desborde");
  const bueno = unirPorHash({ clientes: 6, pedidos: 4, M: 6, B: 2 });
  expect(bueno.desborde).toBe(false);
});

test("the steps of the join split in two chapters", () => {
  const u = unirPorHash({ clientes: 4, pedidos: 6, M: 6, B: 2 });
  const reparto = pasosReparto(u);
  const union = pasosUnion(u);
  expect(reparto.at(-1)!.fase).toBe("repartido");
  expect(union[0]!.fase).toBe("repartido");
  expect(union.at(-1)!.fase).toBe("fin");
});

test("the clock of the class: 30 seconds, 35 days and 7 minutes", () => {
  const cuenta = relojCuenta(1e9).at(-1)!;
  expect(tiempo(cuenta.barras[0]!.segundos)).toBe("30 s");
  const acceso = relojAcceso(1e9);
  const ssd = acceso.at(-1)!.barras.find((b) => b.tono === "oro")!;
  expect(tiempo(ssd.segundos)).toBe("35 días");
  const externo = relojExterno({ N: 1e9, M: 1e7, B: 1000 }).at(-1)!;
  const barra = externo.barras.find((b) => b.tono === "oro")!;
  expect(barra.segundos).toBe(400);
  expect(tiempo(barra.segundos)).toBe("6,7 min");
});

test("the transfers fall in steps as the degree grows, and are measured", () => {
  const pasos = medirGrado({ N: 1600, M: 200, B: 10 });
  const m = pasos.at(-1)!.medida!;
  expect(m.marcas.length).toBe(18);
  const v = m.series[0]!.valores;
  expect(v[0]).toBe(1280);
  expect(v[1]).toBe(960);
  expect(v.at(-1)).toBe(640);
  expect(pasos.some((p) => p.pregunta)).toBe(true);
});

test("real files need two or three passes", () => {
  const m = medirPasadas({ M: 1e7, B: 1000 }).at(-1)!.medida!;
  expect(Math.max(...(m.series[0]!.valores as number[]))).toBe(3);
});

test("what the student types", () => {
  expect(leerCinta("12, 3, 1")).toEqual({ ok: true, tamanos: DEL_TEXTO });
  expect(leerCinta("12, 5, 2")).toMatchObject({ ok: false });
  expect(leerCinta("12, 2, 2")).toMatchObject({ ok: false });
  expect(leerCinta("99, 3, 1")).toMatchObject({ ok: false });
  expect(leerCinta("12 3")).toMatchObject({ ok: false });
  expect(leerEscala("10^9, 10^7, 1000")).toEqual({
    ok: true,
    tamanos: { N: 1e9, M: 1e7, B: 1000 },
  });
  expect(leerEscala("10⁹ 10⁷ 1000")).toMatchObject({ ok: true });
  expect(leerEscala("10, 2, 2")).toMatchObject({ ok: false });
  expect(leerGrado("1600, 200, 10")).toMatchObject({ ok: true });
  expect(leerGrado("1600, 10, 10")).toMatchObject({ ok: false });
  expect(leerBusqueda("10^9, 1000, 5")).toEqual({
    ok: true,
    busqueda: { N: 1e9, B: 1000, clave: 5 },
  });
  expect(leerBusqueda("100, 10, 100")).toMatchObject({ ok: false });
  expect(leerUnion("4, 6, 6, 2")).toEqual({
    ok: true,
    union: { clientes: 4, pedidos: 6, M: 6, B: 2 },
  });
  expect(leerUnion("4, 6, 4, 2")).toMatchObject({ ok: false });
});

test("every slot of the stage stays inside a phone's drawing", () => {
  const L = 279;
  const casos = [
    ordenarExterno(archivoDe(24), { N: 24, M: 16, B: 4 }).forma,
    ordenarExterno(archivoDe(24), { N: 24, M: 8, B: 1 }).forma,
    unirPorHash({ clientes: 8, pedidos: 12, M: 16, B: 4 }).forma,
  ];
  for (const forma of casos) {
    const g = geometriaCinta(forma, L);
    for (const [zona, cap] of [
      ["a", forma.capacidadA],
      ["b", forma.capacidadB],
      ["mem", forma.marcos * forma.B],
    ] as const)
      for (let s = 0; s < cap; s += 1) {
        const { x, y } = g.celda(zona, s);
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x + g.c).toBeLessThanOrEqual(L);
        expect(y + g.c).toBeLessThanOrEqual(g.alto);
      }
  }
});
