import { describe, expect, test } from "bun:test";
import {
  FiltroBloom,
  FiltroContador,
  bitsPorClave,
  hashCon,
  kOptimo,
  leerPalabra,
  tasaFormula,
} from "./filtros-de-bloom";
import {
  ARCHIVOS,
  ausenteCon,
  ausentes,
  discoReal,
  medirAdversario,
  medirAperturas,
  medirDoble,
  medirK,
  medirLados,
  medirMemoria,
  medirMiradas,
  medirPresupuesto,
  medirRechazos,
  medirSiExisten,
  medirTasa,
  palabrasAzar,
} from "./filtros-de-bloom-medidas";

import {
  guionAgrandar,
  guionBits,
  guionEjemplo,
  guionFalso,
  guionInsertar,
  guionLado,
  guionPreguntar,
  guionProblema,
} from "./filtros-de-bloom-guiones";
import {
  guionCuantas,
  guionCuenta,
  guionDoble,
  guionPresupuesto,
  guionTasa,
} from "./filtros-de-bloom-guiones-tasa";
import {
  guionAhorro,
  guionBorrar,
  guionContador,
  guionLlevar,
  guionMemoria,
  guionRompe,
  guionUsos,
} from "./filtros-de-bloom-guiones-mas";
import {
  anadirLibre,
  apagarLibre,
  consultarLibre,
  filtroLibre,
} from "./filtros-de-bloom-libre";

const ejemplo = () => {
  const f = new FiltroBloom({ m: 17, k: 3, conDuenos: true });
  for (const p of ["ana", "eva", "elena"]) f.anadir(p);
  return f;
};

describe("hash", () => {
  test("repite la receta de la tabla hash", () => {
    expect(hashCon("sol", 31)).toBe(19 * 961 + 15 * 31 + 12);
  });
  test("es determinista y la semilla lo cambia", () => {
    expect(hashCon("gato", 37)).toBe(hashCon("gato", 37));
    expect(hashCon("gato", 37, 99)).not.toBe(hashCon("gato", 37));
  });
  test("lee solo palabras", () => {
    expect(leerPalabra(" Gato ")).toBe("gato");
    expect(leerPalabra("g4to")).toBeUndefined();
  });
});

describe("filtro", () => {
  test("el ejemplo de la clase: 9 escrituras y 7 bits", () => {
    const f = ejemplo();
    expect(f.escrituras).toBe(9);
    expect(f.unos()).toBe(7);
  });
  test("lo añadido dice quizá", () => {
    const f = ejemplo();
    for (const p of ["ana", "eva", "elena"])
      expect(f.consultar(p).quiza).toBe(true);
  });
  test("se detiene en el primer cero", () => {
    const f = ejemplo();
    const juan = f.consultar("juan");
    expect(juan.quiza).toBe(false);
    expect(juan.miradas).toHaveLength(1);
    expect(f.mirarTodo("juan").filter((v) => v.valor).length).toBe(2);
    expect(f.mirarTodo("lucia").every((v) => v.valor === 0)).toBe(true);
  });
  test("laura es un falso positivo con bits de tres palabras", () => {
    const f = ejemplo();
    expect(f.consultar("laura").quiza).toBe(true);
    const duenos = f.tiros("laura").map((t) => f.duenos![t.posicion]![0]);
    expect(new Set(duenos)).toEqual(new Set(["ana", "eva", "elena"]));
  });
  test("apagar crea un falso negativo real", () => {
    const f = ejemplo();
    f.apagar("ana");
    expect(f.consultar("elena").quiza).toBe(false);
  });
  test("cambiar m sin reconstruir pierde claves", () => {
    const f = ejemplo().conOtroTamano(34);
    expect(["ana", "eva", "elena"].some((p) => !f.consultar(p).quiza)).toBe(
      true,
    );
  });
  test("el doble hash da las posiciones de la suma", () => {
    const f = new FiltroBloom({ m: 17, k: 4, doble: true });
    const h1 = hashCon("ana", 31);
    const h2 = hashCon("ana", 37);
    expect(f.tiros("ana").map((t) => t.posicion)).toEqual(
      [0, 1, 2, 3].map((i) => (h1 + i * h2) % 17),
    );
  });
});

describe("contador", () => {
  test("borrar una clave no toca a la que comparte posición", () => {
    const f = new FiltroContador(17, 3);
    for (const p of ["ana", "eva", "elena"]) f.anadir(p);
    expect(f.contadores[1]).toBe(2);
    f.borrar("ana");
    expect(f.contadores[1]).toBe(1);
    expect(f.consultar("elena").quiza).toBe(true);
    expect(f.consultar("eva").quiza).toBe(true);
    expect(f.consultar("ana").quiza).toBe(false);
  });
  test("borrar lo que nunca entró sí crea un falso negativo", () => {
    const f = new FiltroContador(17, 3);
    for (const p of ["ana", "eva", "elena"]) f.anadir(p);
    expect(f.consultar("diego").quiza).toBe(true);
    f.borrar("diego");
    expect(f.consultar("ana").quiza).toBe(false);
  });
});

describe("medidas", () => {
  test("las ausentes están ausentes", () => {
    const dentro = new Set(palabrasAzar(100, 1));
    for (const p of ausentes(100, dentro, 2)) expect(dentro.has(p)).toBe(false);
  });
  test("la tasa medida sigue a la fórmula", () => {
    const puntos = medirTasa();
    const mil = puntos.find((p) => p.n === 1000)!;
    expect(mil.medida).toBeGreaterThan(0.004);
    expect(mil.medida).toBeLessThan(0.013);
    expect(mil.unos).toBeCloseTo(0.5, 1);
    for (const p of puntos.filter((v) => v.n >= 2000))
      expect(Math.abs(p.medida - p.formula)).toBeLessThan(0.03);
    expect(puntos.at(-1)!.unos).toBeGreaterThan(0.95);
  });
  test("la tasa crece con cada clave", () => {
    const m = medirTasa().map((p) => p.medida);
    expect(m.at(-1)!).toBeGreaterThan(m[3]! * 20);
  });
  test("con k hay un mínimo interior cerca de 7", () => {
    const c = medirK();
    const min = c.reduce((a, b) => (b.medida < a.medida ? b : a));
    expect(min.k).toBeGreaterThanOrEqual(5);
    expect(min.k).toBeLessThanOrEqual(9);
    expect(c[0]!.medida).toBeGreaterThan(min.medida * 5);
    expect(c[19]!.medida).toBeGreaterThan(min.medida * 3);
    expect(c[6]!.unos).toBeCloseTo(0.5, 1);
  });
  test("el presupuesto cumple cada tasa", () => {
    for (const f of medirPresupuesto()) {
      expect(f.medida).toBeLessThan(f.tasa * 1.6);
      expect(f.medida).toBeGreaterThan(f.tasa * 0.4);
    }
    expect(bitsPorClave(0.01)).toBeCloseTo(9.57, 1);
    expect(kOptimo(10, 1)).toBe(7);
  });
  test("el doble hash no empeora de forma apreciable", () => {
    const d = medirDoble();
    expect(Math.abs(d.doble - d.separadas)).toBeLessThan(0.004);
  });
  test("el filtro pesa mucho menos que las claves", () => {
    const m = medirMemoria();
    expect(m.bytesFiltro * 20).toBeLessThan(m.bytesClaves);
    expect(m.medida).toBeLessThan(0.02);
  });
  test("cero falsos negativos, algunos positivos", () => {
    const l = medirLados();
    expect(l.negativos).toBe(0);
    expect(l.positivos).toBeGreaterThan(0);
  });
  test("una clave ausente cuesta menos miradas que una presente", () => {
    const m = medirMiradas();
    expect(m.presentes).toBe(7);
    expect(m.ausentes).toBeLessThan(2.5);
  });
  test("el disco descarta casi todo y la clave ausente existe", () => {
    expect(discoReal().filtros).toHaveLength(ARCHIVOS);
    const a = medirAperturas();
    expect(a.media).toBeGreaterThan(0.05);
    expect(a.media).toBeLessThan(0.4);
    const p = ausenteCon(1);
    expect(
      discoReal().filtros.filter((f) => f.consultar(p).quiza),
    ).toHaveLength(1);
    expect(ausenteCon(0)).toBeDefined();
  });
  test("tratar el quizá como sí rechaza a gente nueva", () => {
    const r = medirRechazos();
    expect(r.rechazados).toBeGreaterThan(0);
    expect(r.rechazados / r.nuevos).toBeLessThan(0.02);
  });
  test("si casi todo existe, el filtro ahorra menos", () => {
    const pocas = medirSiExisten(0);
    const muchas = medirSiExisten(0.95);
    expect(pocas.sin / Math.max(pocas.con, 0.01)).toBeGreaterThan(
      muchas.sin / muchas.con,
    );
  });
  test("las claves forjadas dejan de pasar con semilla secreta", () => {
    const a = medirAdversario();
    expect(a.pasanConocido).toBe(1);
    expect(a.pasanSecreto).toBeLessThan(0.05);
  });
});

test("la fórmula da el 0,8 % de la clase", () => {
  expect(tasaFormula(10_000, 1000, 7)).toBeCloseTo(0.0082, 3);
});

describe("guiones", () => {
  const todos = {
    guionProblema,
    guionBits,
    guionInsertar,
    guionPreguntar,
    guionEjemplo,
    guionFalso,
    guionLado,
    guionAgrandar,
    guionMemoria,
    guionTasa,
    guionCuenta,
    guionCuantas,
    guionPresupuesto,
    guionDoble,
    guionContador,
    guionAhorro,
    guionRompe,
    guionUsos,
    guionLlevar,
    borrarSin: () => guionBorrar(false),
    borrarCon: () => guionBorrar(true),
  };
  for (const [nombre, g] of Object.entries(todos))
    test(`${nombre} tiene escenario en cada paso y sin NaN`, () => {
      for (const p of g()) {
        expect(
          Boolean(
            p.foto ||
            p.estante ||
            p.area ||
            p.medida ||
            p.filas ||
            p.tarjetas ||
            p.tabla ||
            p.muestra,
          ),
        ).toBe(true);
        expect(JSON.stringify(p)).not.toContain("NaN");
        expect(p.texto).not.toContain("undefined");
        if (p.predice?.opciones)
          expect(p.predice.opciones.map((o) => o.valor)).toContain(
            p.predice.respuesta,
          );
      }
    });
  test("insertar: la pregunta de posición coincide con la flecha", () => {
    for (const p of guionInsertar().filter((x) => x.predice)) {
      const f = p.foto!.flechas.at(-1)!;
      expect(f.oculta).toBe(true);
      expect(p.predice!.respuesta).toBe(f.destino);
    }
  });
  test("preguntar: gato quizá, perro no, tigre falso positivo", () => {
    const v = guionPreguntar()
      .map((p) => p.foto?.veredicto?.texto)
      .filter(Boolean);
    expect(v).toEqual(["quizá", "seguro que no", "falso positivo"]);
  });
  test("ejemplo: juan se detiene en el primer bit", () => {
    const g = guionEjemplo();
    const j = g.find((p) => p.foto?.palabra === "juan")!;
    expect(j.foto!.flechas).toHaveLength(1);
    expect(j.foto!.veredicto?.texto).toBe("seguro que no");
    expect(g.filter((p) => p.foto?.palabra === "juan")).toHaveLength(1);
  });
  test("falso: laura viene de tres palabras", () => {
    const p = guionFalso().find((x) => x.foto?.arcos)!;
    expect(new Set(p.foto!.arcos!.map((a) => a.palabra)).size).toBe(3);
  });
  test("borrar con error acaba en falso negativo real", () => {
    expect(
      guionBorrar(true).some(
        (p) => p.foto?.veredicto?.texto === "falso negativo",
      ),
    ).toBe(true);
  });
  test("el doble hash del ejemplo da 5, 8, 11, 14", () => {
    const p = guionDoble()[2]!;
    expect(p.foto!.flechas.map((f) => f.destino)).toEqual([5, 8, 11, 14]);
  });
  test("ahorro: la clave del archivo 15 abre un solo archivo", () => {
    const p = guionAhorro()[4]!;
    expect(p.estante!.archivos[14]).toBe("encontrada");
    expect(p.estante!.archivos.filter((e) => e === "vano")).toHaveLength(0);
  });
  test("libre: apagar y preguntar da falso negativo", () => {
    const c = filtroLibre(17, 3);
    apagarLibre(c, "ana");
    const r = consultarLibre(c, "elena");
    expect(r.negativo).toBe(true);
    expect(r.pasos.at(-1)!.foto!.veredicto?.texto).toBe("falso negativo");
  });
  test("libre: añadir cuenta bits compartidos", () => {
    const c = filtroLibre(17, 3, []);
    anadirLibre(c, "ana");
    expect(anadirLibre(c, "elena").compartidos).toBeGreaterThan(0);
  });
});
