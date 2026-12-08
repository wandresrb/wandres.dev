import { describe, expect, test } from "bun:test";
import {
  bordesDe,
  buscarKmp,
  buscarObvio,
  leerBusqueda,
  leerPalabra,
  mayorPrefijoEn,
  tablaDeBordes,
  trazarBordes,
  trazarCadena,
  trazarCalculo,
  trazarEncaje,
  trazarKmp,
  trazarObvio,
  trazarTabla,
} from "./cadenas";
import {
  arregloDeSufijos,
  contar,
  doblar,
  medirConstruir,
  medirElegir,
  medirPeor,
  ordenarContando,
  textoAzar,
  trazarConsulta,
  trazarDoblado,
  trazarOrden,
} from "./cadenas-sufijos";

const apariciones = (t: string, p: string) =>
  [...t].flatMap((_, i) => (t.startsWith(p, i) ? [i] : []));

const CASOS = [
  ["abcababcabd", "abcabd"],
  ["aaaaaaaaaaaaaaaaaaaa", "aaab"],
  ["aaabaaabaaabaaab", "aaaa"],
  ["aaaaa", "aa"],
  ["aaab", "aab"],
  ["abababab", "abab"],
  ["xyz", "q"],
] as const;

const azar = (largo: number, semilla: number) => textoAzar(largo, 3, semilla);

describe("la entrada", () => {
  test("separa texto y patrón, y dice qué falta", () => {
    expect(leerBusqueda("Abcab, AB")).toEqual({
      ok: true,
      t: "abcab",
      p: "ab",
    });
    expect(leerBusqueda("abc").ok).toBe(false);
    expect(leerBusqueda("ab, abc").ok).toBe(false);
    expect(leerBusqueda(`${"a".repeat(21)}, a`).ok).toBe(false);
    expect(leerBusqueda(`abcdefghijk, ${"a".repeat(9)}`).ok).toBe(false);
    expect(leerPalabra("a b", 2, 8).ok).toBe(false);
    expect(leerPalabra("a", 2, 8).ok).toBe(false);
  });
});

describe("los bordes", () => {
  test("la tabla del tema", () => {
    expect(tablaDeBordes("ababaca")).toEqual([0, 0, 1, 2, 3, 0, 1]);
    expect(tablaDeBordes("abcabd")).toEqual([0, 0, 0, 1, 2, 0]);
    expect(tablaDeBordes("abacabab")).toEqual([0, 0, 1, 0, 1, 2, 3, 2]);
  });

  test("los ejemplos del tema", () => {
    expect(bordesDe("abcab")).toEqual([2]);
    expect(bordesDe("aaaa")).toEqual([3, 2, 1]);
    expect(bordesDe("abc")).toEqual([]);
    expect(bordesDe("abcabc")).not.toContain(2);
  });

  test("cada celda es el mayor borde hallado por definición", () => {
    for (let s = 1; s < 30; s += 1) {
      const p = azar(12, s);
      tablaDeBordes(p).forEach((v, i) =>
        expect(v).toBe(bordesDe(p.slice(0, i + 1))[0] ?? 0),
      );
    }
  });
});

describe("la búsqueda", () => {
  test("los dos métodos encuentran lo mismo que la definición", () => {
    for (let s = 1; s < 60; s += 1) {
      const t = azar(40, s);
      const p = azar(1 + (s % 4), s + 100);
      expect(buscarKmp(t, p).apariciones).toEqual(apariciones(t, p));
      expect(buscarObvio(t, p).apariciones).toEqual(apariciones(t, p));
    }
  });

  test("las cifras del tema", () => {
    const t = `${"a".repeat(1000)}b`;
    const p = `${"a".repeat(100)}b`;
    expect(buscarKmp(t, p).comparaciones).toBe(1901);
    expect(buscarObvio(t, p).comparaciones).toBe(91001);
    expect(medirPeor(1000)[2]!.series.map((s) => s.valores[2])).toEqual([
      91001, 1901,
    ]);
  });

  test("KMP hace menos de 2n comparaciones", () => {
    for (let s = 1; s < 60; s += 1) {
      const t = azar(50, s);
      expect(buscarKmp(t, azar(5, s + 7)).comparaciones).toBeLessThan(2 * 50);
    }
    for (const [t, p] of CASOS)
      expect(buscarKmp(t, p).comparaciones).toBeLessThan(2 * t.length);
  });
});

describe("el método obvio paso a paso", () => {
  test("la traza cuenta lo mismo que el método", () => {
    for (const grano of ["letra", "posicion"] as const)
      for (const [t, p] of CASOS) {
        const fin = trazarObvio(t, p, grano).at(-1)!;
        const real = buscarObvio(t, p);
        expect(fin.comparaciones).toBe(real.comparaciones);
        expect(fin.apariciones).toEqual(real.apariciones);
        expect(fin.lecturas.reduce((a, b) => a + b)).toBe(real.comparaciones);
      }
  });

  test("el peor caso del tema, y vuelve atrás", () => {
    const pasos = trazarObvio("a".repeat(20), "aaab", "posicion", true);
    expect(pasos.at(-1)!.comparaciones).toBe(17 * 4);
    expect(pasos.at(-1)!.retrocesos).toBeGreaterThan(10);
    const p = pasos.find((x) => x.pregunta)!;
    expect(p.pregunta!.respuesta).toBe("68");
    expect(p.pregunta!.opciones).toContain("68");
  });

  test("la pregunta no enseña la posición siguiente", () => {
    const pasos = trazarObvio("abcababcabd", "abcabd", "letra", true);
    const k = pasos.findIndex((p) => p.pregunta);
    expect(pasos[k]!.s).toBe(0);
    expect(pasos[k + 1]!.s).toBe(1);
    expect(pasos[k]!.pregunta!.respuesta).toBe("1");
  });
});

describe("KMP paso a paso", () => {
  test("la traza del tema: dos caídas en i = 5", () => {
    const pasos = trazarKmp("abcababcabd", "abcabd");
    const cinco = pasos.filter((p) => p.i === 5);
    expect(cinco.filter((p) => p.fase === "cae").map((p) => p.j)).toEqual([
      2, 0,
    ]);
    expect(cinco.at(-1)!.j).toBe(1);
    expect(pasos.at(-1)!.apariciones).toEqual([5]);
  });

  test("i nunca retrocede y la cuenta coincide con la búsqueda", () => {
    for (const [t, p] of CASOS) {
      const pasos = trazarKmp(t, p);
      for (let q = 1; q < pasos.length; q += 1)
        expect(pasos[q]!.i).toBeGreaterThanOrEqual(pasos[q - 1]!.i);
      const real = buscarKmp(t, p);
      expect(pasos.at(-1)!.comparaciones).toBe(real.comparaciones);
      expect(pasos.at(-1)!.apariciones).toEqual(real.apariciones);
    }
  });

  test("el invariante se cumple donde habla", () => {
    for (const [t, p] of CASOS)
      for (const paso of trazarKmp(t, p))
        if (paso.mayorPrefijo !== undefined) {
          expect(paso.j).toBe(paso.mayorPrefijo);
          expect(paso.mayorPrefijo).toBe(mayorPrefijoEn(t, p, paso.i));
        }
  });

  test("las letras que j da por iguales lo son, en cada foto", () => {
    for (const [t, p] of CASOS)
      for (const paso of trazarKmp(t, p))
        for (let k = 0; k < paso.j; k += 1)
          if (paso.s + k < t.length) expect(t[paso.s + k]).toBe(p[k]);
  });

  test("j baja como mucho lo que subió", () => {
    for (const [t, p] of CASOS) {
      const fin = trazarKmp(t, p).at(-1)!;
      expect(fin.bajadas).toBeLessThanOrEqual(fin.subidas);
      expect(fin.subidas).toBeLessThanOrEqual(t.length);
    }
    const fin = trazarKmp("aaabaaabaaabaaab", "aaaa").at(-1)!;
    expect(fin.subidas).toBe(12);
    expect(fin.bajadas).toBe(12);
    expect(fin.comparaciones).toBe(28);
  });

  test("cada error pierde apariciones reales", () => {
    const fallar = trazarKmp("aaab", "aab", "reinicia-al-fallar").at(-1)!;
    expect(fallar.apariciones).toEqual([]);
    expect(apariciones("aaab", "aab")).toEqual([1]);
    const encontrar = trazarKmp("aaaaa", "aa", "reinicia-al-encontrar").at(-1)!;
    expect(encontrar.apariciones).toEqual([0, 2]);
    expect(apariciones("aaaaa", "aa")).toEqual([0, 1, 2, 3]);
  });
});

describe("el encaje", () => {
  test("el ejemplo del tema: desliza 3 y queda el borde ab", () => {
    const pasos = trazarEncaje("abcabd");
    const fin = pasos.at(-1)!;
    expect(fin.d).toBe(3);
    expect(fin.borde).toBe(2);
    expect(
      pasos.filter((p) => p.fase === "prueba").map((p) => p.encaja),
    ).toEqual([false, false, true]);
  });

  test("el borde es siempre el de la tabla", () => {
    for (const p of ["abcabd", "aaab", "abcd", "ababac", "ab"]) {
      const f = tablaDeBordes(p);
      expect(trazarEncaje(p).at(-1)!.borde).toBe(f[p.length - 2]!);
    }
  });
});

describe("recorrer las escenas de bordes", () => {
  test("trazarBordes acaba en lo mismo que la definición", () => {
    for (const s of ["abcab", "aaaa", "abc", "abcabc"])
      expect(trazarBordes(s).at(-1)!.bordes).toEqual(bordesDe(s));
  });

  test("trazarTabla llena la tabla", () => {
    const pasos = trazarTabla("ababaca");
    expect(pasos.at(-1)!.f).toEqual(tablaDeBordes("ababaca"));
    expect(pasos[3]!.f).toEqual([0, 0, 1, 2, -1, -1, -1]);
    for (const paso of pasos)
      if (paso.pregunta)
        expect(paso.pregunta.opciones).toContain(paso.pregunta.respuesta);
  });

  test("trazarCalculo sigue la traza del tema", () => {
    const pasos = trazarCalculo("ababaca");
    expect(pasos.at(-1)!.f).toEqual([0, 0, 1, 2, 3, 0, 1]);
    const cinco = pasos.filter((p) => p.i === 5);
    expect(cinco.filter((p) => p.fase === "cae").map((p) => p.k)).toEqual([
      1, 0,
    ]);
    expect(cinco.at(-1)!.fase).toBe("cero");
    for (const [i, paso] of pasos.entries())
      if (i > 0) expect(paso.i).toBeGreaterThanOrEqual(pasos[i - 1]!.i);
  });

  test("la cadena de la tabla son justo los que encajan", () => {
    for (const p of ["ababa", "aaaa", "abcab", "abacaba", "abcd"]) {
      const { filas } = trazarCadena(p).at(-1)!;
      expect(filas.length).toBe(p.length + 1);
      for (const f of filas) expect(f.enCadena).toBe(f.encaja);
    }
  });
});

describe("el arreglo de sufijos", () => {
  test("banana, como en el tema", () => {
    expect(arregloDeSufijos("banana")).toEqual([5, 3, 1, 0, 4, 2]);
  });

  test("el doblado da el orden de un diccionario", () => {
    for (let s = 1; s < 40; s += 1) {
      const t = azar(30, s);
      const sufijos = Array.from({ length: t.length }, (_, i) => i).sort(
        (a, b) => (t.slice(a) < t.slice(b) ? -1 : 1),
      );
      expect(arregloDeSufijos(t)).toEqual(sufijos);
      expect(ordenarContando(t).orden).toEqual(sufijos);
    }
  });

  test("las rondas de banana, como en el tema", () => {
    const { rondas } = doblar("banana");
    expect(rondas.length).toBe(2);
    expect(rondas[0]!.orden).toEqual([5, 1, 3, 0, 2, 4]);
    expect(rondas[0]!.rangos).toEqual([2, 1, 3, 1, 3, 0]);
    expect(rondas[1]!.pares).toEqual([
      [2, 3],
      [1, 1],
      [3, 3],
      [1, 0],
      [3, -1],
      [0, -1],
    ]);
    expect(rondas[1]!.orden).toEqual([5, 3, 1, 0, 4, 2]);
  });

  test("hay como mucho log₂ n rondas más una", () => {
    expect(doblar("a".repeat(64)).rondas.length).toBeLessThanOrEqual(7);
  });

  test("contar: banana y el ejemplo del ejercicio", () => {
    expect(contar("banana", arregloDeSufijos("banana"), "ana")).toMatchObject({
      lo: 1,
      hi: 3,
      veces: 2,
    });
    const m = "mississippi";
    expect(arregloDeSufijos(m)).toEqual([10, 7, 4, 1, 0, 9, 8, 6, 3, 5, 2]);
    expect(contar(m, arregloDeSufijos(m), "issi")).toMatchObject({
      lo: 2,
      hi: 4,
      veces: 2,
    });
  });

  test("contar coincide con la definición", () => {
    for (let s = 1; s < 60; s += 1) {
      const t = azar(40, s);
      const p = azar(1 + (s % 3), s + 3);
      expect(contar(t, arregloDeSufijos(t), p).veces).toBe(
        apariciones(t, p).length,
      );
    }
  });
});

describe("las escenas de sufijos", () => {
  test("trazarOrden acaba en el arreglo y su pregunta se puede responder", () => {
    for (const t of ["banana", "abracadabra", "aaaa"]) {
      const pasos = trazarOrden(t, "a");
      expect(pasos.at(-1)!.filas).toEqual(arregloDeSufijos(t));
      for (const p of pasos) {
        expect([...p.filas].sort((a, b) => a - b)).toEqual(
          [...arregloDeSufijos(t)].sort((a, b) => a - b),
        );
        if (p.pregunta)
          expect(p.pregunta.opciones).toContain(p.pregunta.respuesta);
      }
    }
  });

  test("trazarConsulta da el tramo de contar, y conserva el invariante", () => {
    for (const [t, p] of [
      ["banana", "ana"],
      ["banana", "x"],
      ["mississippi", "issi"],
      ["aaaa", "aa"],
    ] as const) {
      const pasos = trazarConsulta(t, p);
      const fin = pasos.at(-1)!;
      const real = contar(t, arregloDeSufijos(t), p);
      expect([fin.desde, fin.hasta]).toEqual([real.lo, real.hi]);
      expect(fin.letras).toBe(real.letras);
      for (const paso of pasos) expect(paso.lo).toBeLessThanOrEqual(paso.hi);
      expect(pasos.filter((x) => x.pregunta).length).toBe(2);
    }
  });

  test("trazarDoblado sigue la traza del tema", () => {
    const pasos = trazarDoblado("banana");
    expect(pasos.find((p) => p.fase === "pares")!.pares).toEqual([
      "(b, a)",
      "(a, n)",
      "(n, a)",
      "(a, n)",
      "(n, a)",
      "(a, −1)",
    ]);
    expect(pasos.filter((p) => p.fase === "pares")[1]!.pares).toEqual([
      "(2, 3)",
      "(1, 1)",
      "(3, 3)",
      "(1, 0)",
      "(3, −1)",
      "(0, −1)",
    ]);
    expect(pasos.at(-1)!.filas).toEqual([5, 3, 1, 0, 4, 2]);
    const p = pasos.find((x) => x.pregunta)!;
    expect(p.pregunta!.opciones).toContain(p.pregunta!.respuesta);
  });
});

describe("lo medido", () => {
  test("KMP casi no cambia con el patrón; el método obvio sí", () => {
    const [obvio, kmp] = medirPeor(1000)[0]!.series;
    const v = (s: typeof obvio) => s!.valores as number[];
    expect(v(obvio)[3]!).toBeGreaterThan(v(obvio)[0]! * 5);
    expect(Math.max(...v(kmp))).toBeLessThan(2 * 1001);
  });

  test("con letras iguales, ordenar comparando letras se dispara", () => {
    const [biblioteca, doblado] = medirConstruir(1)[0]!.series;
    const v = (s: typeof biblioteca) => s!.valores as number[];
    expect(v(biblioteca)[3]! / v(doblado)[3]!).toBeGreaterThan(10);
    const [azarB, azarD] = medirConstruir(4)[0]!.series;
    expect(
      (azarB!.valores[3] as number) / (azarD!.valores[3] as number),
    ).toBeLessThan(v(biblioteca)[3]! / v(doblado)[3]!);
  });

  test("con una consulta gana KMP y con mil, el arreglo", () => {
    const pasos = medirElegir(5000, 20);
    const [kmp, arreglo] = pasos[0]!.series;
    expect(kmp!.valores[0]!).toBeLessThan(arreglo!.valores[0]!);
    expect(kmp!.valores.at(-1)!).toBeGreaterThan(arreglo!.valores.at(-1)!);
  });
});
