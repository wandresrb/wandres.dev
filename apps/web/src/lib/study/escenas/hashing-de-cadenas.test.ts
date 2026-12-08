import { describe, expect, test } from "bun:test";
import {
  azar,
  bitsDe,
  familia,
  grupos,
  hash64,
  hashDe,
  hashRango,
  ingenua,
  leerTexto,
  mismoAlReves,
  mover,
  numeroEntero,
  paresQueChocan,
  parQueChoca,
  pesoDe,
  prefijos,
  rabinKarp,
  repetidaMasLarga,
  textoAzar,
  thueMorse,
  trozosFijos,
  trozosNuevos,
  trozosPorContenido,
  valor,
  ventanas,
} from "./hashing-de-cadenas";

describe("hash polinómico", () => {
  test("lee las letras como cifras en base B", () => {
    expect(valor("a")).toBe(1);
    expect(valor("7")).toBe(7);
    expect(hashDe("abc", 10)).toBe(123);
    expect(hashDe("abc", 10, 101)).toBe(22);
  });

  test("tomar el resto en cada paso da lo mismo que al final", () => {
    const t = textoAzar(40, 3);
    const exacto = numeroEntero(t, 257) % 1000003n;
    expect(BigInt(hashDe(t, 257, 1000003))).toBe(exacto);
  });

  test("distingue el orden de las letras", () => {
    expect(hashDe("ab", 10)).not.toBe(hashDe("ba", 10));
  });

  test("lee lo que escribe el estudiante", () => {
    expect(leerTexto(" Canción ", 20)).toBe("cancion");
    expect(leerTexto("a1", 20)).toBeUndefined();
    expect(leerTexto("abc", 2)).toBeUndefined();
  });
});

describe("mover la ventana", () => {
  test("reproduce el ejemplo sin módulo", () => {
    const m = mover(123, 1, 4, 10, 100);
    expect([m.resta, m.desplazado, m.despues]).toEqual([23, 230, 234]);
  });

  test("reproduce el ejemplo con módulo y sube los negativos", () => {
    const peso = pesoDe(10, 3, 13);
    expect(peso).toBe(9);
    const uno = mover(6, 1, 2, 10, peso, 13);
    expect([uno.resta, uno.ajuste, uno.despues]).toEqual([-3, 13, 11]);
    const tres = mover(11, 3, 4, 10, peso, 13);
    expect([tres.resta, tres.ajuste, tres.despues]).toEqual([-16, 26, 0]);
  });

  test("rodar da lo mismo que recalcular cada ventana", () => {
    const t = textoAzar(500, 7);
    const L = 12;
    const rodando = ventanas(t, L, 257, 1000003);
    expect(rodando).toHaveLength(t.length - L + 1);
    rodando.forEach((h, i) =>
      expect(h).toBe(hashDe(t.slice(i, i + L), 257, 1000003)),
    );
  });
});

describe("búsqueda ingenua", () => {
  test("cuenta las 28 comparaciones del caso malo", () => {
    const r = ingenua("aaaaaaaaab", "aaab");
    expect(r.comparaciones).toBe(28);
    expect(r.encontrados).toEqual([6]);
  });
});

describe("Rabin-Karp", () => {
  test("encuentra lo mismo que la búsqueda ingenua", () => {
    for (const semilla of [1, 2, 3, 4]) {
      const r = azar(semilla);
      const t = Array.from({ length: 300 }, () => "ab"[r() < 0.5 ? 0 : 1]).join(
        "",
      );
      const p = t.slice(50, 56);
      expect(rabinKarp(t, p, 10, 13).encontrados).toEqual(
        ingenua(t, p).encontrados,
      );
    }
  });

  test("una colisión falsa se descubre al comparar letras", () => {
    const r = rabinKarp("cadcbcd", "bcd", 10, 13);
    expect(r.hp).toBe(0);
    expect(r.falsas).toBe(1);
    expect(r.encontrados).toEqual([4]);
    expect(r.paradas[1]).toMatchObject({ i: 1, empata: true, real: false });
  });

  test("confiar en el hash da la coincidencia falsa", () => {
    const r = rabinKarp("cadcbcd", "bcd", 10, 13, { confiar: true });
    expect(r.encontrados).toEqual([1, 4]);
    expect(r.letras).toBe(0);
  });

  test("las falsas coincidencias medidas rondan n / M", () => {
    const t = textoAzar(100_000, 11);
    const p = textoAzar(8, 12);
    const M = 101;
    const falsas = rabinKarp(t, p, 257, M).falsas;
    expect(falsas).toBeGreaterThan(0.7 * (t.length / M));
    expect(falsas).toBeLessThan(1.3 * (t.length / M));
  });

  test("los pares crecen con el cuadrado", () => {
    const t = textoAzar(20_000, 5);
    const M = 100_003;
    const pocas = paresQueChocan(t, 8, 257, M, 4000);
    const muchas = paresQueChocan(t, 8, 257, M, 16000);
    expect(muchas / Math.max(1, pocas)).toBeGreaterThan(8);
  });
});

describe("adversario", () => {
  const B = 131;
  const M = 1_000_000_007;
  const { x, y } = parQueChoca(B, M, 6);

  test("fabrica dos bloques distintos con el mismo hash", () => {
    expect(x).not.toBe(y);
    expect(hashDe(x, B, M)).toBe(hashDe(y, B, M));
  });

  test("con un par se fabrican 2^k textos que chocan", () => {
    const textos = familia(x, y, 3);
    expect(new Set(textos).size).toBe(8);
    expect(new Set(textos.map((t) => hashDe(t, B, M))).size).toBe(1);
  });

  test("otra base deshace el choque", () => {
    const textos = familia(x, y, 3);
    expect(new Set(textos.map((t) => hashDe(t, 917, M))).size).toBe(8);
  });
});

describe("prefijos", () => {
  test("reproduce la tabla del ejemplo", () => {
    const { p } = prefijos("31415", 10);
    expect(p).toEqual([0, 3, 31, 314, 3141, 31415]);
    expect(hashRango(prefijos("31415", 10), 1, 3)).toBe(14);
  });

  test("cualquier subcadena sale igual que calcularla entera", () => {
    const t = textoAzar(60, 9);
    const M = 1000003;
    const tablas = prefijos(t, 257, M);
    for (let a = 0; a < 60; a += 7)
      for (let c = a + 1; c <= 60; c += 5)
        expect(hashRango(tablas, a, c, M)).toBe(hashDe(t.slice(a, c), 257, M));
  });

  test("halla la repetida más larga con pocas pruebas", () => {
    const r = repetidaMasLarga("banana", 31, 1000003);
    expect(r.mejor).toBe("ana");
    expect(r.pruebas.length).toBeLessThanOrEqual(3);
  });

  test("reconoce un palíndromo por sus dos hashes", () => {
    const si = mismoAlReves("reconocer", 257, 1000003);
    expect(si.ida).toBe(si.vuelta);
    const no = mismoAlReves("reconocen", 257, 1000003);
    expect(no.ida).not.toBe(no.vuelta);
  });
});

describe("trozos", () => {
  const texto = textoAzar(400, 21);
  const conLetra = `x${texto}`;

  test("recomponen el texto", () => {
    expect(trozosFijos(texto, 8).join("")).toBe(texto);
    expect(trozosPorContenido(texto, 4, 257, 1000003, 16).join("")).toBe(texto);
  });

  test("una letra al principio cambia todos los trozos fijos", () => {
    const antes = trozosFijos(texto, 8);
    const despues = trozosFijos(conLetra, 8);
    expect(trozosNuevos(antes, despues).length).toBe(despues.length);
  });

  test("con cortes por contenido cambia casi nada", () => {
    const antes = trozosPorContenido(texto, 4, 257, 1000003, 16);
    const despues = trozosPorContenido(conLetra, 4, 257, 1000003, 16);
    expect(trozosNuevos(antes, despues).length).toBeLessThanOrEqual(2);
    expect(despues.length).toBeGreaterThan(8);
  });
});

describe("elegir base y módulo", () => {
  test("una base pequeña escribe dos palabras con el mismo número", () => {
    expect(hashDe("ak", 10)).toBe(hashDe("ba", 10));
    expect(hashDe("ak", 31)).not.toBe(hashDe("ba", 31));
  });

  test("con base y módulo 256 solo cuenta la última letra", () => {
    const g = grupos(["gato", "pato", "dato", "rato"], 256, 256);
    expect(g.size).toBe(1);
    expect(grupos(["gato", "pato", "dato", "rato"], 257, 1000003).size).toBe(4);
  });

  test("el producto cerca de 2⁶¹ no cabe en 64 bits", () => {
    const m = 2n ** 61n - 1n;
    expect(bitsDe((m - 1n) * 257n)).toBeGreaterThan(64);
  });

  test("Thue-Morse choca módulo 2⁶⁴ con cualquier base impar", () => {
    const { t, u } = thueMorse(10);
    expect(t).toHaveLength(1024);
    expect(t).not.toBe(u);
    for (const b of [3, 131, 257, 1000003, 987654321])
      expect(hash64(t, b)).toBe(hash64(u, b));
  });

  test("una base par solo recuerda las últimas letras", () => {
    const a = `x${"q".repeat(70)}`;
    const b = `y${"q".repeat(70)}`;
    expect(hash64(a, 256)).toBe(hash64(b, 256));
  });
});
