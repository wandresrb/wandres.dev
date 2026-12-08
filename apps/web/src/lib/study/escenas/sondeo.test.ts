import { describe, expect, test } from "bun:test";
import {
  CLAVES_SIMPLES,
  TablaSondeo,
  atraccion,
  racimos,
  type Foto,
} from "./sondeo";
import {
  guionAtaque,
  guionChoque,
  guionCostoReal,
  guionIgualdad,
  guionMuta,
  guionNoDa,
  guionReales,
  guionRompe,
  guionSemilla,
  guionSwiss,
  hex,
} from "./sondeo-claves";
import {
  guionCarga,
  guionComparar,
  guionProblema,
  guionSecuencias,
} from "./sondeo-costos";
import {
  guionAbierto,
  guionBorrar,
  guionBuscar,
  guionDuplicado,
  guionJuntan,
  guionLapida,
  guionLlena,
  guionRacimos,
  guionTraza,
  guionVuelta,
  lineasDe,
  nuevaTabla,
  type PasoSondeo,
} from "./sondeo-guiones";
import {
  conSemilla,
  fabricarClaves,
  formulaSinExito,
  medirCarga,
  medirChoque,
  medirComparar,
  medirSecuencias,
} from "./sondeo-medidas";
import { indice, type Clave } from "./tabla-hash";

const claves = (f: Foto) =>
  f.celdas.map((c) =>
    c.estado === "viva" ? c.rotulo : c.estado === "lapida" ? "✝" : null,
  );

const ruta = (
  t: TablaSondeo<Clave>,
  op: "poner" | "buscar" | "borrar",
  k: Clave,
) => t.ejecutar(op, k).at(-1)!.ruta;

describe("TablaSondeo", () => {
  test("coloca con sondeo lineal como el ejemplo del tema", () => {
    const t = nuevaTabla(7);
    for (const k of [23, 9, 10, 16]) t.ejecutar("poner", k);
    expect(claves(t.foto())).toEqual([null, null, "23", "9", "10", "16", null]);
    expect(ruta(t, "buscar", 16)).toEqual([2, 3, 4, 5]);
    expect(ruta(t, "buscar", 30)).toEqual([2, 3, 4, 5, 6]);
  });

  test("da la vuelta por la cubeta 0", () => {
    const t = nuevaTabla(7);
    for (const k of [6, 13, 20]) t.ejecutar("poner", k);
    expect(claves(t.foto())).toEqual(["13", "20", null, null, null, null, "6"]);
    expect(ruta(t, "buscar", 20)).toEqual([6, 0, 1]);
  });

  test("reproduce la traza completa con lápidas", () => {
    const t = nuevaTabla(7);
    expect(ruta(t, "poner", 10)).toEqual([3]);
    expect(ruta(t, "poner", 17)).toEqual([3, 4]);
    expect(ruta(t, "poner", 24)).toEqual([3, 4, 5]);
    expect(ruta(t, "borrar", 17)).toEqual([3, 4]);
    expect([t.vivas, t.lapidas]).toEqual([2, 1]);
    expect(ruta(t, "buscar", 24)).toEqual([3, 4, 5]);
    expect(ruta(t, "buscar", 31)).toEqual([3, 4, 5, 6]);
    expect(ruta(t, "poner", 31)).toEqual([3, 4, 5, 6]);
    expect(claves(t.foto())).toEqual([
      null,
      null,
      null,
      "10",
      "31",
      "24",
      null,
    ]);
    expect([t.vivas, t.lapidas]).toEqual([3, 0]);
  });

  test("vaciar al borrar corta la búsqueda y pierde la clave", () => {
    const t = nuevaTabla(7, { vaciarAlBorrar: true });
    for (const k of [23, 9, 10, 16]) t.ejecutar("poner", k);
    t.ejecutar("borrar", 9);
    const fin = t.ejecutar("buscar", 16).at(-1)!;
    expect(fin.fase).toBe("no-esta");
    expect(fin.cursor).toBe(3);
    expect(fin.perdida).toBe(true);
    expect(fin.foto.celdas[5]!.fuera).toBe(true);
  });

  test("las lápidas cuentan en la carga y el crecimiento las limpia", () => {
    const t = nuevaTabla(10);
    for (const k of [1, 2, 3, 4, 5, 6, 7]) t.ejecutar("poner", k);
    for (const k of [5, 6, 7]) t.ejecutar("borrar", k);
    expect([t.vivas, t.lapidas]).toEqual([4, 3]);
    const pasos = t.ejecutar("poner", 11);
    expect(pasos.some((p) => p.fase === "crece")).toBe(true);
    expect(t.m).toBe(20);
    expect(t.lapidas).toBe(0);
    expect(t.vivas).toBe(5);
  });

  test("sin contar lápidas se queda sin vacías y buscar recorre todo", () => {
    const pasos = guionLlena(true);
    const sinVacias = pasos.find((p) => p.fase === "sin-vacias");
    expect(sinVacias?.ruta?.length).toBe(7);
    const fin = pasos.at(-1)!.foto!;
    expect(fin.lapidas).toBe(0);
    expect(fin.vivas).toBe(2);
    expect(fin.m).toBe(7);
  });

  test("contando las lápidas siempre queda alguna vacía", () => {
    for (const p of guionLlena(false))
      expect(p.foto?.celdas.some((c) => c.estado === "vacia")).toBe(true);
  });

  test("reutilizar la lápida sin comprobar duplica la clave", () => {
    const fin = guionDuplicado().at(-1)!;
    expect(fin.fase).toBe("encuentra");
    expect(claves(fin.foto!)).toContain("24");
    const antes = guionDuplicado().find((p) => p.fase === "reusa")!;
    expect(antes.foto!.celdas.filter((c) => c.repetida).length).toBe(2);
  });

  test("toda clave viva es alcanzable tras una mezcla de operaciones", () => {
    const t = nuevaTabla(11);
    const vivas = new Set<number>();
    for (let i = 0; i < 400; i++) {
      const k = (i * 37) % 53;
      if (i % 3 === 2) {
        t.ejecutar("borrar", k);
        vivas.delete(k);
      } else {
        t.ejecutar("poner", k);
        vivas.add(k);
      }
      expect(t.foto().celdas.some((c) => c.fuera)).toBe(false);
      expect(t.vivas).toBe(vivas.size);
      expect(t.foto().celdas.some((c) => c.estado === "vacia")).toBe(true);
    }
    for (const k of vivas) expect(t.localizar(k)).toBeGreaterThanOrEqual(0);
  });

  test("las tres secuencias visitan cubetas distintas", () => {
    const secuencia = (sondeo: "lineal" | "cuadratico" | "doble") => {
      const t = nuevaTabla(13, { sondeo });
      return [0, 1, 2, 3].map((k) => t.posicion(26, k));
    };
    expect(secuencia("lineal")).toEqual([0, 1, 2, 3]);
    expect(secuencia("cuadratico")).toEqual([0, 1, 4, 9]);
    expect(secuencia("doble")).toEqual([0, 3, 6, 9]);
  });

  test("los totales de sondeos coinciden con correr cada búsqueda", () => {
    const t = new TablaSondeo<Clave>({
      m: 31,
      reglas: CLAVES_SIMPLES,
      umbral: 1,
      grabar: false,
    });
    for (let i = 0; i < 24; i++) t.ejecutar("poner", (i * i * 7 + i) % 97);
    let conExito = 0;
    for (let i = 0; i < 24; i++) {
      t.ejecutar("buscar", (i * i * 7 + i) % 97);
      conExito += t.ultimos;
    }
    expect(t.sumaSondeosConExito()).toBe(conExito);
    let sinExito = 0;
    for (let c = 0; c < 31; c++) {
      t.ejecutar("buscar", 31000 + c);
      sinExito += t.ultimos;
    }
    expect(t.sumaSondeosSinExito()).toBe(sinExito);
  });
});

describe("racimos", () => {
  test("mide los tramos y lo que atrae cada cubeta libre", () => {
    const t = nuevaTabla(10);
    for (const k of [3, 4, 5, 9, 0]) t.ejecutar("poner", k);
    const foto = t.foto();
    expect(racimos(foto)).toEqual([
      { inicio: 3, largo: 3 },
      { inicio: 9, largo: 2 },
    ]);
    const atrae = atraccion(foto);
    expect(atrae[6]).toBe(4);
    expect(atrae[1]).toBe(3);
    expect(atrae.reduce((a, b) => a + b, 0)).toBe(10);
  });

  test("el guion de racimos llega a juntar dos", () => {
    const pasos = guionJuntan();
    const mayores = pasos.map((p) => p.datos![1]!.valor).map(Number);
    expect(mayores.at(-1)!).toBeGreaterThan(mayores[1]!);
    expect(mayores.some((v, i) => i > 0 && v - mayores[i - 1]! >= 2)).toBe(
      true,
    );
  });
});

describe("claves", () => {
  test("iguales con distinto hash dejan un duplicado", () => {
    const mal = guionIgualdad(true);
    const dup = mal.find((p) => p.foto?.celdas.some((c) => c.repetida));
    expect(dup).toBeDefined();
    const bien = guionIgualdad(false);
    expect(bien.some((p) => p.foto?.celdas.some((c) => c.repetida))).toBe(
      false,
    );
    expect(bien.some((p) => p.fase === "reemplaza")).toBe(true);
    expect(mal.filter((p) => p.perdida).length).toBeGreaterThanOrEqual(2);
    expect(bien.some((p) => p.perdida)).toBe(false);
  });

  test("la clave que muta queda en una cubeta que no le corresponde", () => {
    const pasos = guionMuta();
    const muta = pasos.find((p) => p.fase === "muta")!;
    const celda = muta.foto!.celdas[3]!;
    expect(celda.rotulo).toBe("[1, 2, 5]");
    expect(celda.hogar).toBe(0);
    expect(celda.fuera).toBe(true);
    const busca = pasos.filter((p) => p.fase === "no-esta");
    expect(busca[0]!.cursor).toBe(0);
    expect(busca[0]!.perdida).toBe(true);
    expect(busca[1]!.ruta).toEqual([3, 4]);
    expect(pasos.some((p) => p.fase === "encuentra")).toBe(true);
    expect(claves(pasos.at(-1)!.foto!)[0]).toBe("[1, 2, 5]");
  });

  test("NaN nunca se encuentra, y 0 y -0 son dos entradas", () => {
    const pasos = guionReales();
    expect(hex(0)).not.toBe(hex(-0));
    const fin = pasos.at(-1)!.foto!;
    const vistas = claves(fin);
    expect(vistas.filter((c) => c === "NaN").length).toBe(2);
    expect(vistas).toContain("0,0");
    expect(vistas).toContain("−0,0");
    expect(pasos.some((p) => p.fase === "no-esta" && p.perdida)).toBe(true);
  });
});

describe("peor caso", () => {
  test("las palabras fabricadas caen en la misma cubeta", () => {
    const palabras = fabricarClaves(13, 6, 5);
    expect(new Set(palabras).size).toBe(6);
    const t = nuevaTabla(13, { umbral: 1 });
    for (const p of palabras) {
      const paso = t.ejecutar("poner", p).at(-1)!;
      expect(paso.hogar).toBe(5);
    }
    expect(t.total).toBe(21);
  });

  test("todas chocando cuesta la suma 1 + … + n, y la semilla lo evita", () => {
    const [p] = medirChoque([1000]);
    expect(p!.choque).toBe(500500);
    expect(p!.reparto).toBeLessThan(2000);
    expect(p!.semilla).toBeLessThan(2000);
    expect(p!.arbol).toBeLessThan(p!.choque / 10);
  });

  test("el mismo ataque falla con cualquier semilla probada", () => {
    for (const semilla of [1, 22, 333, 4444]) {
      const pasos = guionSemilla(semilla);
      const sinFoto = pasos.filter((p) => p.fase === "coloca");
      const homes = new Set(sinFoto.map((p) => p.hogar));
      expect(homes.size).toBeGreaterThan(1);
    }
    const fijo = guionSemilla(undefined).filter((p) => p.fase === "coloca");
    expect(new Set(fijo.map((p) => p.hogar)).size).toBe(1);
    expect(conSemilla(1).hash("sol")).not.toBe(conSemilla(2).hash("sol"));
  });
});

describe("medidas", () => {
  test("la carga medida sigue a la fórmula y se dispara", () => {
    const [a, b] = medirCarga([0.5, 0.9]);
    expect(Math.abs(a!.sinExito - formulaSinExito(0.5))).toBeLessThan(0.3);
    expect(b!.sinExito).toBeGreaterThan(a!.sinExito * 10);
    expect(b!.conExito).toBeLessThan(b!.sinExito);
  });

  test("el lineal hace más sondeos y toca menos líneas", () => {
    const [lineal, cuadratico, doble] = medirSecuencias();
    expect(lineal!.sondeos).toBeGreaterThan(cuadratico!.sondeos);
    expect(lineal!.sondeos).toBeGreaterThan(doble!.sondeos);
    expect(lineal!.lineas).toBeLessThan(cuadratico!.lineas);
    expect(lineal!.lineas).toBeLessThan(doble!.lineas);
  });

  test("la cadena mira menos claves y falla más en la caché", () => {
    const [p] = medirComparar([0.7]);
    expect(p!.sondeosCadena).toBeLessThan(p!.sondeosAbierta);
    expect(p!.fallosCadena).toBeGreaterThan(p!.fallosAbierta);
    expect(p!.bytesCadena).toBeGreaterThan(p!.bytesAbierta);
  });
});

const GUIONES: Record<string, () => PasoSondeo[]> = {
  abierto: guionAbierto,
  ataque: guionAtaque,
  borrarMal: () => guionBorrar(true),
  borrarBien: () => guionBorrar(false),
  buscar: guionBuscar,
  carga: guionCarga,
  choque: guionChoque,
  comparar: guionComparar,
  costo: guionCostoReal,
  duplicado: guionDuplicado,
  juntan: guionJuntan,
  lapida: guionLapida,
  noDa: guionNoDa,
  problema: guionProblema,
  racimos: guionRacimos,
  rompe: guionRompe,
  secuencias: guionSecuencias,
  semilla: () => guionSemilla(0x5eed),
  swiss: guionSwiss,
  traza: guionTraza,
  vuelta: guionVuelta,
  reales: guionReales,
};

describe("guiones", () => {
  for (const [nombre, guion] of Object.entries(GUIONES))
    test(`${nombre}: las preguntas tienen respuesta y hay algo que dibujar`, () => {
      const pasos = guion();
      expect(pasos.length).toBeGreaterThan(2);
      for (const p of pasos) {
        expect(p.texto.length).toBeGreaterThan(0);
        expect(
          p.foto ?? p.medida ?? p.filas ?? p.tabla ?? p.tiras,
        ).toBeDefined();
        expect(lineasDe(p, false).length).toBeGreaterThan(0);
        const q = p.predice;
        if (!q) continue;
        if (q.opciones)
          expect(q.opciones.map((o) => o.valor)).toContain(q.respuesta);
        else {
          expect(typeof q.respuesta).toBe("number");
          expect(q.respuesta as number).toBeGreaterThanOrEqual(0);
          expect(q.respuesta as number).toBeLessThan(p.foto!.m);
        }
      }
      if (nombre !== "problema" && pasos.some((p) => p.foto))
        expect(
          pasos.some((p) => lineasDe(p, false).some((l) => l.activa)),
        ).toBe(true);
    });

  test("borrar: con el error se detiene antes y sin él llega a la clave", () => {
    const mal = guionBorrar(true).find((p) => p.predice)!;
    const bien = guionBorrar(false).find((p) => p.predice)!;
    expect(mal.predice!.respuesta).toBe(3);
    expect(bien.predice!.respuesta).toBe(5);
  });

  test("la traza termina con la bitácora del tema", () => {
    const fin = guionTraza().at(-1)!;
    expect(fin.tabla!.filas.map((f) => f[1])).toEqual([
      "3",
      "3, 4",
      "3, 4, 5",
      "3, 4",
      "3, 4, 5",
      "3, 4, 5, 6",
      "3, 4, 5, 6",
    ]);
    expect(fin.tabla!.filas.at(-1)!.slice(2)).toEqual(["3", "0"]);
  });

  test("la tercera regla crece con 5 de 7 en uso", () => {
    const pasos = guionLapida();
    const crece = pasos.find((p) => p.fase === "crece")!;
    expect(crece.foto!.m).toBe(14);
    expect(crece.foto!.lapidas).toBe(0);
    expect(crece.foto!.vivas).toBe(3);
  });

  test("indice sigue siendo el de tablas-hash", () => {
    const t = nuevaTabla(7);
    expect(t.posicion(-1, 0)).toBe(indice(-1, 7));
  });
});
