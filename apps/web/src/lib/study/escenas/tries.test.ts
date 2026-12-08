import { describe, expect, test } from "bun:test";
import { azar } from "./sondeo-medidas";
import { Trie, trieCon } from "./tries";
import { TrieRadix, radixCon } from "./tries-radix";
import {
  ArbolPalabras,
  TriePlano,
  capacidad,
  correr,
  costoPorCantidad,
  medirBytes,
  medirProblema,
  muestra,
  pasosPorLetra,
  primeraDesde,
  sinComienzos,
} from "./tries-medidas";
import { ESPANOL, MILLON, SILABAS, palabraDe } from "./tries-palabras";

const grabarInsertar = (t: Trie, p: string) => t.grabar(() => t.insertar(p));

describe("el trie frente a un conjunto", () => {
  test("mil operaciones al azar dan lo mismo que un Set", () => {
    const r = azar(7);
    const t = new Trie();
    const s = new Set<string>();
    const palabra = () =>
      Array.from(
        { length: 1 + Math.floor(r() * 4) },
        () => "ab"[Math.floor(r() * 2)],
      ).join("");
    for (let i = 0; i < 1000; i++) {
      const p = palabra();
      if (r() < 0.6) {
        t.insertar(p);
        s.add(p);
      } else {
        expect(t.borrar(p)).toBe(s.delete(p));
      }
      expect(t.contiene(p)).toBe(s.has(p));
      expect(t.palabras()).toEqual([...s].sort());
      for (const n of t.foto().nodos)
        if (n.padre !== null) expect(n.cuenta).toBeGreaterThan(0);
    }
  });

  test("insertar dos veces no cuenta dos veces", () => {
    const t = trieCon(["sal", "sal"]);
    expect(t.foto().nodos.at(-1)!.cuenta).toBe(1);
  });
});

describe("los nodos que crea cada palabra", () => {
  test("casa, casas, caso y cosa crean 4, 1, 1 y 3", () => {
    const t = new Trie();
    expect(["casa", "casas", "caso", "cosa"].map((p) => t.insertar(p))).toEqual(
      [4, 1, 1, 3],
    );
    expect(t.tamano).toBe(9);
  });

  test("un camino que ya existe solo gana su marca", () => {
    const t = trieCon(["sal"]);
    expect(t.contiene("sa")).toBe(false);
    expect(t.insertar("sa")).toBe(0);
    expect(t.contiene("sa")).toBe(true);
  });

  test("cada letra es un paso, y cada paso lleva su foto", () => {
    const t = new Trie();
    const pasos = grabarInsertar(t, "sol");
    expect(pasos.map((p) => p.fase)).toEqual([
      "inicio",
      "crea",
      "crea",
      "crea",
      "marca",
    ]);
    expect(pasos.map((p) => p.foto.nodos.length)).toEqual([1, 2, 3, 4, 4]);
    expect(pasos.at(-1)!.camino).toHaveLength(4);
  });
});

describe("la marca de fin", () => {
  test("el camino de sol existe y sol no está", () => {
    const t = trieCon(["solar"]);
    expect(t.prefijo("sol")).toBe(true);
    expect(t.contiene("sol")).toBe(false);
  });

  test("sin marcar al insertar, sol sigue sin estar", () => {
    const t = trieCon(["solar", "sol"], { errores: { sinMarca: true } });
    expect(t.contiene("sol")).toBe(false);
    expect(t.palabras()).toEqual([]);
  });

  test("sin mirar la marca, todo prefijo parece palabra", () => {
    const t = trieCon(["solar"], { errores: { ignoraMarca: true } });
    expect(t.contiene("so")).toBe(true);
  });
});

describe("listar", () => {
  const t = trieCon(["sol", "salsa", "sala", "sal"]);
  test("salen en orden sin ordenar nada", () => {
    expect(t.listar("sa")).toEqual(["sal", "sala", "salsa"]);
  });
  test("el tope para el recorrido", () => {
    const largo = t.grabar(() => t.listar("sa")).length;
    const pasos = t.grabar(() => t.listar("sa", 1));
    expect(pasos.at(-1)!.salida).toEqual(["sal"]);
    expect(pasos.at(-1)!.fase).toBe("tope");
    expect(pasos.length).toBeLessThan(largo);
  });
});

describe("borrar", () => {
  test("poda solo lo que queda solo", () => {
    const t = trieCon(["sal", "sala", "salsa", "sol"]);
    const antes = t.tamano;
    t.borrar("sala");
    expect(t.tamano).toBe(antes - 1);
    t.borrar("sal");
    expect(t.tamano).toBe(antes - 1);
    expect(t.palabras()).toEqual(["salsa", "sol"]);
    const pasos = t.grabar(() => t.borrar("salsa"));
    expect(pasos.filter((p) => p.fase === "poda")).toHaveLength(4);
    expect(t.palabras()).toEqual(["sol"]);
  });

  test("con el error se pierden las palabras que cuelgan", () => {
    const t = trieCon(["sal", "sala"], { errores: { podaDeMas: true } });
    t.borrar("sal");
    expect(t.palabras()).toEqual([]);
  });
});

describe("el prefijo más largo", () => {
  const t = new Trie();
  t.insertar("1", "A");
  t.insertar("10", "B");
  t.insertar("1011", "C");
  test("gana la última marca del camino", () => {
    expect(t.rutaMasLarga("1010")).toBe("B");
    expect(t.rutaMasLarga("1011")).toBe("C");
    expect(t.rutaMasLarga("1100")).toBe("A");
    expect(t.rutaMasLarga("0100")).toBeUndefined();
  });
});

describe("claves que no son letras", () => {
  test("una ruta se parte en sus trozos", () => {
    const t = new Trie({ separador: "/" });
    t.insertar("/usuarios/42/fotos");
    t.insertar("/usuarios/42");
    expect(t.tamano).toBe(3);
    expect(t.contiene("/usuarios")).toBe(false);
    expect(t.palabras()).toEqual(["/usuarios/42", "/usuarios/42/fotos"]);
  });
});

describe("el trie de radix", () => {
  test("internacional e internet quedan en tres nodos", () => {
    const t = new TrieRadix();
    Trie.prototype.insertar.call(t, "internacional");
    Trie.prototype.insertar.call(t, "internet");
    expect(t.tamano).toBe(15);
    t.compactar();
    expect(t.tamano).toBe(3);
    expect(t.foto().nodos.map((n) => n.tramo)).toEqual([
      "",
      "intern",
      "acional",
      "et",
    ]);
    expect(t.contiene("internet")).toBe(true);
    expect(t.contiene("intern")).toBe(false);
  });

  test("insertar parte un tramo cuando hace falta", () => {
    const t = radixCon(["internacional", "internet"]);
    t.insertar("interno");
    expect(t.foto().nodos.find((n) => n.tramo === "o")?.fin).toBe(true);
    const pasos = t.grabar(() => t.insertar("inter"));
    expect(pasos.some((p) => p.fase === "parte")).toBe(true);
    expect(t.palabras()).toEqual([
      "inter",
      "internacional",
      "internet",
      "interno",
    ]);
  });

  test("compacto y sin compactar guardan lo mismo", () => {
    const r = radixCon(ESPANOL);
    const t = new TrieRadix();
    for (const p of ESPANOL) Trie.prototype.insertar.call(t, p);
    t.compactar();
    expect(t.palabras()).toEqual(r.palabras());
    expect(t.tamano).toBe(r.tamano);
    for (const p of ESPANOL) expect(r.contiene(p)).toBe(true);
    expect(r.tamano).toBeLessThanOrEqual(2 * ESPANOL.length);
  });
});

describe("el diccionario de sílabas", () => {
  test("son cien sílabas y las palabras salen ordenadas", () => {
    expect(new Set(SILABAS).size).toBe(100);
    for (const i of [0, 1, 99, 100, 5_000, 999_998])
      expect(palabraDe(i, 3) < palabraDe(i + 1, 3)).toBe(true);
  });

  test("la búsqueda binaria encuentra el límite real", () => {
    const { pos } = primeraDesde(MILLON, 3, "sal");
    expect(palabraDe(pos, 3).startsWith("sal")).toBe(true);
    expect(palabraDe(pos - 1, 3).startsWith("sal")).toBe(false);
  });
});

describe("las medidas", () => {
  test("el problema cuenta sobre el millón", () => {
    const p = medirProblema();
    expect(p.lista.comparaciones).toBe(MILLON);
    expect(p.lista.coincidencias).toBe(p.fin - p.array.pos);
    expect(p.array.sondas.length).toBeLessThanOrEqual(20);
    expect(p.insertar[1]!.mueve).toBe(MILLON);
    for (const h of p.hash) expect(h.pos).toBeLessThan(MILLON);
  });

  test("el trie plano cuenta los mismos nodos que el trie", () => {
    const palabras = muestra(2_000, 3, 5);
    const a = new TriePlano();
    palabras.forEach((p) => a.insertar(p));
    expect(a.nodos).toBe(trieCon(palabras).tamano);
  });

  test("el árbol de búsqueda encuentra lo que guarda", () => {
    const palabras = muestra(500, 3, 9);
    const b = new ArbolPalabras();
    palabras.forEach((p) => b.insertar(p));
    expect(b.buscar(palabras[17]!).letras).toBeGreaterThanOrEqual(6);
  });

  test("el trie no cambia con la cantidad, el árbol sí", () => {
    const c = costoPorCantidad();
    expect(new Set(c.map((x) => x.nodosTrie))).toEqual(new Set([8]));
    expect(c.at(-1)!.letrasArbol).toBeGreaterThan(c[0]!.letrasArbol);
  });

  test("el largo sí cambia el costo del trie", () => {
    expect(correr(muestra(1_000, 6, 1), 2).nodosTrie).toBe(12);
  });

  test("los bytes salen de los hijos reales", () => {
    const t = trieCon(["sal", "sol"]);
    const b = medirBytes(t, ["sal", "sol"]);
    expect(b.nodos).toBe(6);
    expect(b.array).toBe(6 * 208);
    expect(b.lista).toBe(5 * 16);
    expect(capacidad(3)).toBe(4);
    expect(capacidad(4)).toBe(8);
    const c = pasosPorLetra(t, ["sal", "sol"]);
    expect(c.lista).toBeGreaterThan(1);
  });

  test("sin comienzos comunes se comparte menos", () => {
    const azarosas = sinComienzos(ESPANOL, 3);
    expect(trieCon(azarosas).tamano).toBeGreaterThan(trieCon(ESPANOL).tamano);
  });
});
