import { describe, expect, test } from "bun:test";
import {
  CacheLru,
  DIJKSTRA,
  MESES,
  POR_LINEA,
  PREPROCESAR,
  buscarEnArbol,
  buscarEnArray,
  costoTotal,
  cruceVolumen,
  medirBusqueda,
  medirOrden,
  medirResumen,
  memoriaResumen,
  ordenarConCorte,
  pasosAmortiza,
  pasosCorte,
  pasosCruce,
  pasosDecision,
  pasosFallo,
  pasosPaginas,
  pasosPista,
  pasosRango,
  pasosRecorrido,
  pasosResumen,
  pasosSuma,
  pasosSupuestos,
  pasosTamano,
  pasosTecho,
  pasosCola,
  percentil,
  recuperacion,
  trazaArbol,
  trazaTabla,
} from "./restricciones-reales";

const ordenado = (a: readonly number[]) =>
  a.every((v, k) => k === 0 || a[k - 1]! <= v);

describe("el mismo programa con otro corte", () => {
  test("ordena con cualquier corte", () => {
    const a = [9, 3, 7, 1, 8, 2, 6, 5, 4, 0, 3, 3];
    for (const corte of [1, 2, 4, 8, 12])
      expect(ordenado(ordenarConCorte(a, corte).valores)).toBe(true);
  });

  test("inserción ya ordenada no mueve nada de sitio", () => {
    const { ops } = ordenarConCorte([1, 2, 3, 4], 4);
    expect(ops).toBe(3 * 3);
  });

  test("con pocos valores gana inserción y con muchos gana merge sort", () => {
    const filas = medirOrden([8, 16, 64, 256], 40, 3);
    expect(filas[0]!.insercion).toBeLessThan(filas[0]!.mezcla);
    expect(filas[3]!.insercion).toBeGreaterThan(filas[3]!.mezcla);
  });

  test("el corte intermedio gana a los dos extremos", () => {
    const pasos = pasosCorte(1000, 1);
    const fin = pasos.at(-1)!;
    const [v] = fin.series;
    const valores = v!.valores as number[];
    const mejor = Math.min(...valores);
    expect(mejor).toBeLessThan(valores[0]!);
    expect(mejor).toBeLessThan(valores.at(-1)!);
  });
});

test("el tamaño se cruza entre 16 y 24, y pregunta antes de enseñarlo", () => {
  const pasos = pasosTamano(1);
  const q = pasos.find((p) => p.pregunta)!;
  expect(q.marcas[q.hasta - 1]).toBe(24);
  expect(q.pregunta!.respuesta).toBe("Merge sort");
  expect(q.texto).toContain("entre 16 y 24");
});

describe("la carrera", () => {
  const pasos = pasosPista([5, 2, 8, 1, 9, 3, 7, 4]);

  test("la pregunta no enseña el resultado", () => {
    const p = pasos.find((x) => x.pregunta)!;
    expect(p.pregunta!.opciones).toContain(p.pregunta!.respuesta);
    expect(p.insercion.termino || p.mezcla.termino).toBe(false);
  });

  test("termina con los dos carriles ordenados", () => {
    const fin = pasos.at(-1)!;
    for (const c of [fin.insercion, fin.mezcla]) {
      expect(c.termino).toBe(true);
      expect(ordenado(c.orden.map((id) => fin.a[id]!))).toBe(true);
    }
  });

  test("nunca gasta más que el presupuesto del paso", () => {
    for (const p of pasos) {
      expect(p.insercion.ops).toBeLessThanOrEqual(p.gasto);
      expect(p.mezcla.ops).toBeLessThanOrEqual(p.gasto);
    }
  });
});

describe("el techo de n y la caché", () => {
  test("la caché echa la línea más vieja", () => {
    const c = new CacheLru(2);
    expect(c.leer(1)).toBe(false);
    expect(c.leer(2)).toBe(false);
    expect(c.leer(1)).toBe(true);
    expect(c.leer(3)).toBe(false);
    expect(c.leer(2)).toBe(false);
  });

  test("el array toca las líneas seguidas; el árbol, una por nodo", () => {
    const a = buscarEnArray(20, 17, new CacheLru(64));
    expect(a.comparaciones).toBe(17);
    expect(a.fallos).toBe(Math.ceil(17 / POR_LINEA));
    const b = buscarEnArbol(20, 17, new CacheLru(64));
    expect(b.comparaciones).toBeLessThanOrEqual(5);
    expect(b.fallos).toBe(b.comparaciones);
  });

  test("con la caché fría y n = 20 el array sale más barato", () => {
    const m = medirBusqueda(20, 100, "fria");
    expect(m.comparacionesArbol).toBeLessThan(m.comparacionesArray);
    expect(m.array).toBeLessThan(m.arbol);
  });

  test("con n grande gana el árbol, y sin precio de memoria gana antes", () => {
    expect(medirBusqueda(2560, 100, "fria").arbol).toBeLessThan(
      medirBusqueda(2560, 100, "fria").array,
    );
    expect(medirBusqueda(20, 0, "fria").arbol).toBeLessThan(
      medirBusqueda(20, 0, "fria").array,
    );
  });

  test("con la caché tibia y n = 20 no hay fallos que pagar", () => {
    const m = medirBusqueda(20, 100, "tibia");
    expect(m.array).toBeCloseTo(m.comparacionesArray);
    expect(m.arbol).toBeCloseTo(m.comparacionesArbol);
  });

  test("el recorrido suma lo mismo que la búsqueda", () => {
    const fin = pasosRecorrido(14, 100).at(-1)!;
    expect(fin.comparacionesArray).toBe(14);
    expect(fin.fallosArray).toBe(2);
    expect(fin.costoArray).toBe(14 + 200);
  });

  test("las curvas pasan por n = 20 y preguntan antes de enseñarlo", () => {
    const pasos = pasosTecho(100, "fria");
    expect(pasos[0]!.marcas).toContain(20);
    const q = pasos.find((p) => p.pregunta)!;
    expect(q.pregunta!.opciones).toContain(q.pregunta!.respuesta);
  });
});

describe("el modelo de costo", () => {
  test("da las cifras del ejemplo resuelto", () => {
    expect(costoTotal(DIJKSTRA, MESES, 100)).toBe(29200);
    expect(costoTotal(PREPROCESAR, MESES, 100)).toBe(86800);
    expect(costoTotal(DIJKSTRA, MESES, 500)).toBe(101200);
    expect(costoTotal(PREPROCESAR, MESES, 500)).toBe(101200);
    expect(costoTotal(DIJKSTRA, MESES, 1000)).toBe(191200);
    expect(costoTotal(PREPROCESAR, MESES, 1000)).toBe(119200);
  });

  test("encuentra el cruce, o dice que no lo hay", () => {
    expect(cruceVolumen(DIJKSTRA, PREPROCESAR, MESES)).toBe(500);
    expect(cruceVolumen(DIJKSTRA, { ...PREPROCESAR, fijo: 700 }, MESES)).toBe(
      375,
    );
    expect(
      cruceVolumen(DIJKSTRA, { ...DIJKSTRA, construir: 9000 }, MESES),
    ).toBeUndefined();
    expect(
      cruceVolumen(
        { nombre: "A", construir: 1, fijo: 1, unidad: 1 },
        { nombre: "B", construir: 2, fijo: 2, unidad: 2 },
        MESES,
      ),
    ).toBeUndefined();
  });

  test("la inversión se recupera en el mes del texto", () => {
    expect(recuperacion(DIJKSTRA, PREPROCESAR, 1000, 60)).toBe(12);
    expect(recuperacion(DIJKSTRA, PREPROCESAR, 100, 60)).toBeUndefined();
  });

  test("la suma enseña las piezas una a una", () => {
    const pasos = pasosSuma(DIJKSTRA, PREPROCESAR, MESES, 100);
    expect(pasos[0]!.piezas).toBe(0);
    expect(pasos.at(-1)!.piezas).toBe(3);
    const q = pasos.find((p) => p.pregunta)!;
    expect(q.piezas).toBeLessThan(3);
    expect(q.pregunta!.respuesta).toBe("Dijkstra");
  });

  test("la cuenta del cruce sale de las opciones", () => {
    const pasos = pasosCruce(DIJKSTRA, PREPROCESAR, MESES);
    const fin = pasos.at(-1)!;
    expect(fin.cruce).toBe(500);
    expect(pasos.flatMap((p) => p.ecuacion ?? []).join(" ")).toContain(
      "144V = 72 000",
    );
    const sin = pasosCruce(DIJKSTRA, { ...DIJKSTRA, construir: 9000 }, MESES);
    expect(sin.at(-1)!.cruce).toBeUndefined();
  });

  test("ninguna pregunta del plano enseña la línea que pregunta", () => {
    for (const pasos of [
      pasosCruce(DIJKSTRA, PREPROCESAR, MESES),
      pasosAmortiza(DIJKSTRA, PREPROCESAR, 1000, MESES),
    ]) {
      const q = pasos.find((p) => p.pregunta)!;
      expect(q.visible).toBeLessThan(q.xMax);
      expect(q.cruce).toBeUndefined();
    }
  });

  test("la amortización para en el mes 12", () => {
    const pasos = pasosAmortiza(DIJKSTRA, PREPROCESAR, 1000, MESES);
    expect(pasos.some((p) => p.cursor === 12 && p.cruce === 12)).toBe(true);
  });

  test("bajar el fijo mueve el cruce a 375", () => {
    const pasos = pasosSupuestos(DIJKSTRA, PREPROCESAR, MESES, 700);
    expect(pasos[0]!.cruce).toBe(500);
    expect(pasos.at(-1)!.cruce).toBe(375);
  });

  test("con el factor del equipo los tres escenarios coinciden", () => {
    const pasos = pasosRango(DIJKSTRA, PREPROCESAR, MESES, [200, 400, 700], 2);
    const antes = pasos.find((p) => p.marcas?.length)!;
    expect(new Set(antes.marcas!.map((m) => m.gana)).size).toBe(2);
    const fin = pasos.at(-1)!;
    expect(fin.cruce).toBe(750);
    expect(new Set(fin.marcas!.map((m) => m.gana)).size).toBe(1);
  });

  test("la decisión escribe qué la haría cambiar", () => {
    const fin = pasosDecision(DIJKSTRA, PREPROCESAR, MESES, 100).at(-1)!;
    expect(fin.partes).toBe(fin.total);
    expect(fin.cambia).toContain("500");
    expect(fin.gana).toBe("Dijkstra");
  });
});

describe("exacto o aproximado", () => {
  test("da las cifras del texto", () => {
    const m = memoriaResumen(90, 10);
    expect(m.exactoGb).toBe(900);
    expect(m.costoExacto).toBe(4500);
    expect(m.resumenBytes).toBe(900 * 12288);
    expect(Math.round(m.resumenBytes / 1e6)).toBe(11);
  });

  test("el resumen real se equivoca poco y se une sin datos crudos", () => {
    const r = medirResumen(1);
    expect(r.error).toBeLessThan(0.02);
    expect(r.errorUnion).toBeLessThan(0.03);
    expect(r.bytes).toBe(12288);
  });

  test("la pregunta oculta el total que pide", () => {
    const pasos = pasosResumen(90, 10, 1);
    const q = pasos.find((p) => p.pregunta)!;
    expect(q.memoria.exactoGb).toBe(1);
    expect(q.pregunta!.opciones).toContain("900");
    expect(pasos.at(-1)!.memoria.exactoGb).toBe(900);
  });
});

describe("la cola y los modos de fallo", () => {
  test("el percentil es el de la posición", () => {
    const v = Array.from({ length: 100 }, (_, k) => k + 1);
    expect(percentil(v, 50)).toBe(50);
    expect(percentil(v, 99)).toBe(99);
    expect(percentil(v, 100)).toBe(100);
  });

  test("la tabla gana en promedio y pierde en la cola", () => {
    const t = trazaTabla(256, 1);
    const a = trazaArbol(256, 1);
    const media = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;
    expect(t.length).toBe(256);
    expect(media(t)).toBeLessThan(media(a));
    expect(percentil(t, 99)).toBeGreaterThan(percentil(a, 99));
  });

  test("la pregunta de la cola llega antes de revelar el percentil", () => {
    const pasos = pasosCola(256, 1);
    const qs = pasos.filter((p) => p.pregunta);
    expect(qs.length).toBeGreaterThanOrEqual(2);
    expect(qs[0]!.medias).toBe(false);
    expect(qs[1]!.percentil).toBe(false);
    expect(qs[1]!.tapado).toBe(true);
  });

  test("las páginas lentas siguen la cuenta de la probabilidad", () => {
    for (const p of pasosPaginas(1).filter((x) => !x.pregunta)) {
      const s = p.lentas / p.n;
      const cuenta = 1 - (1 - s) ** p.k;
      expect(Math.abs(p.fraccion - cuenta)).toBeLessThan(0.02);
      expect(p.muestra.length).toBe(100);
    }
  });

  test("cada fallo se ve en sus datos", () => {
    const ataque = pasosFallo("ataque", 300).at(-1)!;
    const antes = ataque.valores.slice(0, ataque.frontera!);
    const tras = ataque.valores.slice(ataque.frontera!);
    expect(Math.max(...tras)).toBeGreaterThan(100);
    expect(percentil(antes, 50)).toBeLessThan(5);

    const barrido = pasosFallo("barrido", 60).at(-1)!;
    expect(barrido.valores.filter((v) => v > 1).length).toBeGreaterThan(60);

    const noche = pasosFallo("noche", 3).at(-1)!;
    expect(noche.valores[0]!).toBeCloseTo(2);
    expect(noche.valores.at(-1)!).toBeGreaterThan(noche.limite!);
  });
});
