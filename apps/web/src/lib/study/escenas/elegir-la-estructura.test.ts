import { describe, expect, test } from "bun:test";
import {
  ESTRUCTURAS,
  correr,
  corridaDe,
  crear,
  ejecutar,
  ganadora,
  generarCarga,
  medidaRanking,
  medirCostos,
  type Perfil,
} from "./elegir-la-estructura";
import {
  medirAnchura,
  medirGarantia,
  medirMarcador,
  medirMaximoUnaVez,
  medirMezclas,
  medirPequeno,
  medirPico,
  memoriaPara,
  paseoArray,
  paseoLista,
} from "./elegir-la-estructura-medidas";
import {
  DATOS_PEDIDO,
  colaHeap,
  colaOrdenando,
  comparacionesLista,
  dedupConjunto,
  dedupLista,
  deduplicarLista,
  entregaDelAgente,
  eventosDistintos,
  matrizDeTests,
  medirCaso,
  medirDeMas,
  medirMismoO,
  rangoEnTabla,
  rangoOrdenado,
  vaciarAnillo,
  vaciarArray,
} from "./elegir-la-estructura-revision";

import {
  guionEjemplo,
  guionPerfil,
  guionProblema,
  guionSimple,
} from "./elegir-la-estructura-guiones";
import {
  HOJAS,
  OBJETIVO_FRASE,
  aEscala,
  guionCombinar,
  guionCostes,
  guionDecision,
  guionFrase,
  guionFrecuencia,
  guionGarantia,
  guionTabla,
  preguntaDe,
  recorrerArbol,
  retosLogrados,
} from "./elegir-la-estructura-guiones-decidir";
import * as revision from "./elegir-la-estructura-guiones-revision";
import type { Pregunta } from "./busqueda-tipos";

const vacio: Perfil = {
  n: 300,
  buscar: 0,
  insertar: 0,
  borrar: 0,
  minimo: 0,
  enOrden: 0,
};

describe("una carga corre igual en todas las estructuras", () => {
  const perfil = {
    ...vacio,
    buscar: 200,
    insertar: 120,
    borrar: 80,
    minimo: 40,
    enOrden: 3,
  };
  const carga = generarCarga(perfil);
  const corridas = ESTRUCTURAS.map((e) => correr(e, carga));

  test("la carga tiene las operaciones del perfil", () => {
    expect(carga.acciones.length).toBe(443);
    expect(carga.acciones.filter((a) => a.op === "minimo").length).toBe(40);
  });

  test("todas acaban con las mismas claves, en orden", () => {
    const esperado = corridas[0]!.final;
    expect(esperado.length).toBe(300 + 120 - 80 - 40);
    expect([...esperado].sort((a, b) => a - b)).toEqual(esperado);
    for (const c of corridas) expect(c.final).toEqual(esperado);
  });

  test("todas encuentran todas las claves que la carga busca", () => {
    for (const c of corridas) expect(c.halladas).toBe(200);
  });

  test("el total es la suma por operación y la serie termina en él", () => {
    for (const c of corridas) {
      const suma = Object.values(c.porOp).reduce((a, b) => a + b, 0);
      expect(suma).toBe(c.total);
      expect(c.serie.at(-1)).toBe(c.total);
      expect(c.peor).toBeLessThanOrEqual(c.total);
    }
  });

  test("el mínimo sale en orden de cada estructura", () => {
    for (const e of ESTRUCTURAS) {
      const s = crear(e, [9, 4, 7, 1], 8);
      expect(s.verMinimo()).toBe(1);
      expect(s.sacarMinimo()).toBe(1);
      expect(s.sacarMinimo()).toBe(4);
      expect(s.rango(5, 9)).toEqual(expect.arrayContaining([7, 9]));
    }
  });

  test("el árbol y la tabla combinados siguen de acuerdo", () => {
    const r = correr("hash+arbol", carga);
    expect(r.final).toEqual(corridas[0]!.final);
    expect(r.halladas).toBe(200);
  });
});

describe("el perfil decide quién gana", () => {
  test("buscar por clave da la tabla hash", () => {
    expect(ganadora(ejecutar({ ...vacio, n: 1000, buscar: 1000 }))).toBe(
      "hash",
    );
  });

  test("solo insertar lo hace bien lo simple", () => {
    const r = ejecutar({ ...vacio, n: 1000, insertar: 500 });
    expect(ganadora(r)).toBe("array");
    expect(corridaDe(r, "lista").total).toBeLessThan(
      corridaDe(r, "ordenado").total,
    );
  });

  test("sacar el mínimo muchas veces descarta hash, lista y array", () => {
    const r = ejecutar({ ...vacio, n: 1000, insertar: 100, minimo: 900 });
    expect(["heap", "arbol"]).toContain(ganadora(r));
    expect(corridaDe(r, "heap").total * 10).toBeLessThan(
      corridaDe(r, "hash").total,
    );
  });

  test("recorrer en orden castiga al heap y premia lo ordenado", () => {
    const r = ejecutar({ ...vacio, n: 1000, insertar: 20, enOrden: 20 });
    expect(["ordenado", "arbol"]).toContain(ganadora(r));
    expect(r.corridas.at(-1)!.estructura).toBe("heap");
  });

  test("correr dos veces lo mismo da lo mismo", () => {
    const p = { ...vacio, buscar: 7, insertar: 3 };
    expect(correr("hash", generarCarga(p)).total).toBe(
      correr("hash", generarCarga(p)).total,
    );
  });

  test("el ranking pone a la mejor sola en oro y en orden", () => {
    const r = ejecutar({ ...vacio, buscar: 100 });
    const m = medidaRanking(r);
    expect(m.series[0]!.foco).toBe(true);
    expect(m.series[0]!.valores[0]).toBe(r.corridas[0]!.total);
    expect(m.series[1]!.valores[0]).toBeNull();
    const parcial = medidaRanking(r, 0.5).series[1]!.valores[1]!;
    expect(parcial).toBeLessThan(r.corridas[1]!.total);
  });

  test("la peor operación ordena por garantía", () => {
    const r = ejecutar({ ...vacio, n: 500, insertar: 600 });
    const m = medidaRanking(r, 1, "peor");
    expect(m.series[0]!.valores[0]).toBeLessThanOrEqual(
      m.series[1]!.valores[1]!,
    );
    expect(corridaDe(r, "hash").peor).toBeGreaterThan(500);
  });
});

describe("la tabla de costos medida", () => {
  const de = (n: number, e: string) =>
    medirCostos(n).find((f) => f.estructura === e)!;

  test("cada celda crece como dice su O", () => {
    expect(de(1600, "array").buscar).toBeGreaterThan(
      de(100, "array").buscar * 8,
    );
    expect(de(1600, "ordenado").buscar).toBeLessThan(
      de(100, "ordenado").buscar * 2,
    );
    expect(de(1600, "hash").buscar).toBeLessThanOrEqual(2);
    expect(de(1600, "ordenado").insertar).toBeGreaterThan(300);
    expect(de(1600, "heap").minimo).toBe(1);
    expect(de(1600, "hash").minimo).toBeGreaterThanOrEqual(1600);
    expect(de(1600, "arbol").rango).toBeLessThan(de(1600, "lista").rango / 5);
  });
});

describe("las medidas de cada capítulo", () => {
  test("el vector paga una copia entera y el anillo nunca", () => {
    const p = medirPico(1 << 14);
    expect(p.mayorVector).toBe((1 << 13) + 1);
    expect(p.mayorAnillo).toBe(1);
    expect(p.vector.length).toBe(p.altas.length);
  });

  test("con pocos ritmos gana lo simple; al subir, gana el árbol", () => {
    const poco = medirMarcador(1000, 50, ["array", "ordenado", "arbol"]);
    const mucho = medirMarcador(4000, 2000, ["array", "ordenado", "arbol"]);
    const de = (t: typeof poco, e: string) =>
      t.find((f) => f.estructura === e)!.total;
    expect(de(poco, "array")).toBeLessThan(de(poco, "ordenado"));
    expect(de(mucho, "arbol")).toBeLessThan(de(mucho, "ordenado"));
  });

  test("escalar una muestra respeta la cuenta", () => {
    const [a] = medirMarcador(2000, 1000, ["ordenado"], 100);
    const [b] = medirMarcador(2000, 100, ["ordenado"]);
    expect(a!.actualizar).toBe(b!.actualizar * 10);
  });

  test("con 50 elementos, el array frío no pierde con el árbol", () => {
    const [array, arbol, lista] = medirPequeno(50);
    expect(array!.pasos).toBeGreaterThan(arbol!.pasos);
    expect(array!.ns).toBeLessThan(arbol!.ns);
    expect(array!.ns).toBeLessThan(lista!.ns);
  });

  test("una sola pregunta no justifica construir un heap", () => {
    const m = medirMaximoUnaVez(1000);
    expect(m.recorrido).toBe(1000);
    expect(m.heap).toBeGreaterThan(m.recorrido);
  });

  test("la frecuencia separa al array ordenado del árbol", () => {
    const filas = medirMezclas(1000);
    expect(filas[0]!.ordenado).toBeLessThan(filas[0]!.arbol * 1.5);
    expect(filas.at(-1)!.ordenado).toBeGreaterThan(filas.at(-1)!.arbol * 10);
  });

  test("la tabla gana en total y pierde en peor caso", () => {
    const g = medirGarantia(2000);
    expect(g.totalHash).toBeLessThan(g.totalArbol);
    expect(g.peorHash).toBeGreaterThan(g.peorArbol * 10);
  });

  test("cada diseño gasta su memoria", () => {
    const m = memoriaPara(10_000_000);
    expect(m[0]!.megas).toBe(240);
    expect(m.at(-1)!.megas).toBeLessThan(m[2]!.megas);
  });

  test("dos paseos de igual largo no cuestan igual", () => {
    const a = paseoArray(16_000);
    const l = paseoLista(16_000);
    expect(a.pasos).toBe(l.pasos);
    expect(l.fallos).toBe(16_000);
    expect(l.ns).toBeGreaterThan(a.ns * 10);
  });

  test("un nodo ancho baja menos niveles", () => {
    const m = medirAnchura(4000, 63);
    expect(m.estrecho).toBeGreaterThan(m.ancho * 3);
  });
});

describe("las dos versiones del código ajeno", () => {
  const datos = eventosDistintos(600).map((e) => e.id);
  const repetidos = [...datos, ...datos];

  test("deduplicar da lo mismo con lista y con conjunto", () => {
    expect(dedupConjunto(repetidos).salida).toEqual(
      dedupLista(repetidos).salida,
    );
  });

  test("la lista compara lo que dice la cuenta", () => {
    expect(dedupLista(datos).ops).toBe(comparacionesLista(600) + 600);
  });

  test("vaciar da el mismo orden, y el array mueve n²/2", () => {
    const a = vaciarArray(datos);
    const b = vaciarAnillo(datos);
    expect(a.salida).toEqual(b.salida);
    expect(b.ops).toBe(600);
    expect(a.ops).toBe(comparacionesLista(600) + 600);
  });

  test("el rango suma lo mismo en la tabla y en el orden", () => {
    const a = rangoEnTabla(datos);
    const b = rangoOrdenado(datos);
    expect(a.salida).toEqual(b.salida);
    expect(b.ops * 10).toBeLessThan(a.ops);
  });

  test("ordenar en cada vuelta y el heap envían lo mismo", () => {
    const a = colaOrdenando(datos, 100);
    const b = colaHeap(datos, 100);
    expect(a.salida).toEqual(b.salida);
    expect(b.ops * 10).toBeLessThan(a.ops);
  });

  test("cada caso crece más deprisa en su versión equivocada", () => {
    for (const caso of [
      "lista-en-bucle",
      "borrar-inicio",
      "sin-operacion",
      "ordenar-en-vuelta",
    ] as const) {
      const p = medirCaso(caso);
      expect(p.at(-1)!.a / p.at(-1)!.b).toBeGreaterThan(p[0]!.a / p[0]!.b);
    }
  });

  test("mismo O: pasos iguales y tiempos distintos", () => {
    for (const p of medirMismoO()) {
      expect(p.pasosLista).toBe(p.pasosArray);
      expect(p.msLista).toBeGreaterThan(p.msArray * 5);
    }
  });

  test("el heap para una sola pregunta es código de más", () => {
    const m = medirDeMas(1000);
    expect(m.igual).toBe(true);
    expect(m.heap).toBeGreaterThan(m.recorrido);
  });
});

describe("los guiones de las dos escenas", () => {
  const guiones = {
    guionProblema,
    guionPerfil,
    guionMarcador: guionEjemplo,
    guionSimple,
    guionFrase,
    guionTabla,
    guionDecision,
    guionCombinar,
    guionFrecuencia,
    guionGarantia,
    guionCostes,
    ...revision,
  };

  for (const [nombre, guion] of Object.entries(guiones))
    if (typeof guion === "function" && nombre.startsWith("guion"))
      test(`${nombre}: cada paso se puede pasar y marca una línea`, () => {
        const pasos = (
          guion as () => {
            predice?: Pregunta;
            codigo: readonly { activa?: boolean }[];
          }[]
        )();
        expect(pasos.length).toBeGreaterThan(1);
        for (const p of pasos) {
          expect(p.codigo.filter((l) => l.activa).length).toBe(1);
          const o = p.predice?.opciones;
          if (o) expect(o.map((x) => x.valor)).toContain(p.predice!.respuesta);
        }
      });

  test("una pregunta sobre una línea apunta a una línea que existe", () => {
    for (const g of [
      revision.guionMetodo,
      revision.guionLista,
      revision.guionInicio,
      revision.guionOperacion,
      revision.guionOrdenar,
      revision.guionEjemplo,
    ])
      for (const p of g())
        if (p.tocar) {
          expect(p.marcada).toBe(p.predice!.respuesta as number);
          expect(p.diff![p.marcada!]).toBeDefined();
        }
  });

  test("las hojas del árbol se alcanzan todas", () => {
    const alcanzadas = new Set<string>();
    const bajar = (id: string) => {
      const p = preguntaDe(id);
      if (!p) alcanzadas.add(id);
      else p.respuestas.forEach((r) => bajar(r.va));
    };
    bajar("tamano");
    expect(alcanzadas).toEqual(new Set(HOJAS.map((h) => h.id)));
    expect(recorrerArbol(["acceso", "orden", "disco", "lsm"]).at(-1)).toBe(
      "lsm",
    );
    expect(recorrerArbol(["hash"])).toEqual(["tamano"]);
  });

  test("una carga enorme se encoge y conserva su forma", () => {
    const { perfil, factor } = aEscala(OBJETIVO_FRASE);
    expect(factor).toBe(100);
    expect(perfil.n).toBe(5000);
    expect(perfil.buscar / perfil.insertar).toBe(10);
  });

  test("los retos leen la corrida", () => {
    const r = ejecutar({ ...vacio, n: 5000, buscar: 1000 });
    expect(retosLogrados(r)).toContain("diez");
    expect(
      retosLogrados(ejecutar({ ...vacio, n: 1000, minimo: 500 })),
    ).toContain("hash-ultima");
  });
});

describe("la revisión completa", () => {
  test("ordenar cambia la lista de quien llama", () => {
    const e = [
      { id: 1, fecha: 9 },
      { id: 2, fecha: 3 },
    ];
    deduplicarLista(e);
    expect(e[0]!.id).toBe(2);
  });

  test("cada test separa lo que debe separar", () => {
    const [pequeno, costo, repetido] = matrizDeTests();
    expect(pequeno!.lista.pasa && pequeno!.conjunto.pasa).toBe(true);
    expect(costo!.lista.pasa).toBe(false);
    expect(costo!.conjunto.pasa).toBe(true);
    expect(repetido!.conjunto.pasa).toBe(false);
    expect(repetido!.bien.pasa).toBe(true);
  });

  test("el agente hace lo que el pedido le exige", () => {
    const nada = entregaDelAgente(new Set());
    expect(nada.estructura).toBe("lista");
    expect(nada.cumple).toBe(false);
    const todo = entregaDelAgente(new Set(DATOS_PEDIDO.map((d) => d.id)));
    expect(todo.estructura).toBe("conjunto");
    expect(todo.cumple).toBe(true);
    expect(todo.pasos).toBeLessThan(nada.pasos / 1000);
  });
});
