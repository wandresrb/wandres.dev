import { describe, expect, test } from "bun:test";
import {
  CON_PREFIJO,
  JUGUETE,
  Objetos,
  SHA,
  buscarColision,
  caminoDe,
  construir,
  corto,
  diferencias,
  encadenar,
  falsificarJuguete,
  medirMerkle,
  pruebaDe,
  raizDe,
  sha256,
  verificar,
} from "./merkle";
import { planoM, type FotoM, type PasoM } from "./merkle-foto";
import {
  TROZOS,
  guionArbol,
  guionDiferencias,
  guionManipular,
  guionNumeros,
  guionProblema,
  guionPrueba,
  guionTodo,
  subidaManipular,
} from "./merkle-guiones";
import {
  guionCadena,
  guionCosto,
  guionGit,
  guionLlevar,
  guionRompe,
  guionUsos,
} from "./merkle-guiones-usos";
import { Bancada } from "./merkle-libre";

describe("sha256", () => {
  test("coincide con los vectores del estándar", () => {
    expect(sha256("")).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    );
    expect(sha256("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
    expect(sha256("río")).toBe(
      new Bun.CryptoHasher("sha256").update("río").digest("hex"),
    );
    const largo = "a".repeat(119);
    expect(sha256(largo)).toBe(
      new Bun.CryptoHasher("sha256").update(largo).digest("hex"),
    );
  });
});

describe("árbol de Merkle", () => {
  test("el hash de juguete da las cuentas de la clase", () => {
    const n = construir(["12", "30", "45", "8"], JUGUETE);
    expect(n[1]).toEqual(["42", "53"]);
    expect(raizDe(n)).toBe("95");
    expect(raizDe(construir(["12", "30", "46", "8"], JUGUETE))).toBe("96");
  });

  test("cada caja es el hash de sus dos hijos", () => {
    const n = construir(TROZOS);
    expect(n.map((x) => x.length)).toEqual([8, 4, 2, 1]);
    expect(n[1]![0]).toBe(corto(n[0]![0]! + n[0]![1]!));
    expect(raizDe(n)).toBe(corto(n[2]![0]! + n[2]![1]!));
  });

  test("un cambio altera solo su camino", () => {
    const a = construir(TROZOS);
    const otro = [...TROZOS];
    otro[5] = "avx";
    const b = construir(otro);
    let distintas = 0;
    a.forEach((nivel, k) =>
      nivel.forEach((h, i) => {
        if (h !== b[k]![i]) distintas++;
      }),
    );
    expect(distintas).toBe(caminoDe(8, 5).length);
  });

  test("una prueba honesta llega a la raíz con log n hashes", () => {
    const n = construir(TROZOS);
    TROZOS.forEach((t, i) => {
      const p = pruebaDe(n, i);
      expect(p.length).toBe(3);
      expect(verificar(t, p).raiz).toBe(raizDe(n));
    });
  });

  test("un hermano falso o un trozo falso no llegan", () => {
    const n = construir(TROZOS);
    const p = pruebaDe(n, 2);
    const falsa = p.map((h, k) => (k === 1 ? { ...h, hash: "beef" } : h));
    expect(verificar("pan", falsa).raiz).not.toBe(raizDe(n));
    expect(verificar("pam", p).raiz).not.toBe(raizDe(n));
  });

  test("comparar copias baja solo por lo que difiere", () => {
    const a = construir(TROZOS);
    const otro = [...TROZOS];
    otro[5] = "avx";
    const d = diferencias(a, construir(otro));
    expect(d.hojas).toEqual([5]);
    expect(d.visitas.length).toBe(7);
    expect(diferencias(a, a).visitas.length).toBe(1);
  });

  test("el juguete se falsifica y SHA-256 se resiste", () => {
    const f = falsificarJuguete(["12", "30", "45", "8"], 2);
    expect(f.raiz).toBe("95");
    expect(f.x).not.toBe(45);
    expect((f.x + f.y) % 100).toBe(53);
    expect(sha256(`falso-${buscarColision("ab12", 2)}`).slice(0, 2)).toBe("ab");
  });

  test("sin prefijo un nodo pasa por hoja, y con prefijo no", () => {
    const c = ["ana", "beto", "cami", "dani"];
    const n = construir(c);
    const dos = [n[0]![0]! + n[0]![1]!, n[0]![2]! + n[0]![3]!];
    expect(raizDe(construir(dos, SHA))).toBe(raizDe(n));
    expect(raizDe(construir(dos, CON_PREFIJO))).not.toBe(
      raizDe(construir(c, CON_PREFIJO)),
    );
  });

  test("las medidas crecen como log n", () => {
    const [m8, m8192] = medirMerkle([8, 8192]) as [
      ReturnType<typeof medirMerkle>[0],
      ReturnType<typeof medirMerkle>[0],
    ];
    expect(m8.prueba).toBe(3);
    expect(m8192.prueba).toBe(13);
    expect(m8192.guardados).toBe(2 * 8192 - 1);
    expect(m8192.comparados).toBe(2 * 13 + 1);
  });
});

describe("git y cadena", () => {
  test("lo idéntico se guarda una vez", () => {
    const o = new Objetos();
    const a = o.archivo("a", "uno");
    expect(o.archivo("a", "uno")).toBe(a);
    expect(o.guardados.size).toBe(1);
  });

  test("cambiar una transacción altera los bloques siguientes", () => {
    const lotes = [
      ["a", "b"],
      ["c", "d"],
    ];
    const buena = encadenar(lotes);
    const mala = encadenar([["a", "x"], lotes[1]!]);
    expect(mala[0]!.hash).not.toBe(buena[0]!.hash);
    expect(mala[1]!.hash).not.toBe(buena[1]!.hash);
    expect(mala[1]!.anterior).toBe(mala[0]!.hash);
  });

  test("git guarda 4 objetos por el cambio y 1 al volver atrás", () => {
    const g = guionGit();
    expect(g[1]!.predice!.respuesta).toBe(4);
    expect(g[3]!.predice!.respuesta).toBe(1);
  });
});

function cabe(f: FotoM, angosto: boolean) {
  const p = planoM(f, angosto);
  for (const c of f.cajas) {
    const x = p.x(c.nivel, c.i);
    expect(x - p.w / 2).toBeGreaterThanOrEqual(0);
    expect(x + p.w / 2).toBeLessThanOrEqual(p.ancho);
  }
  expect(p.alto).toBeGreaterThan(p.yTrozo);
}

function revisar(pasos: readonly PasoM[]) {
  for (const p of pasos) {
    expect(p.texto.length).toBeGreaterThan(0);
    expect(p.texto).not.toContain("**");
    expect(
      p.foto || p.git || p.cadena || p.medida || p.tabla || p.tarjetas,
    ).toBeTruthy();
    if (p.predice?.opciones)
      expect(
        p.predice.opciones.some((o) => o.valor === p.predice!.respuesta),
      ).toBe(true);
    if (p.foto) {
      cabe(p.foto, true);
      cabe(p.foto, false);
    }
  }
}

describe("guiones", () => {
  const guiones = {
    problema: guionProblema,
    todo: guionTodo,
    arbol: guionArbol,
    numeros: guionNumeros,
    manipular: guionManipular,
    subida: () => subidaManipular(5),
    prueba: () => guionPrueba(false),
    pruebaFalsa: () => guionPrueba(true),
    diferencias: () => guionDiferencias([5]),
    variasDiferencias: () => guionDiferencias([1, 6]),
    sinDiferencias: () => guionDiferencias([]),
    costo: guionCosto,
    rompe: guionRompe,
    git: guionGit,
    cadena: guionCadena,
    usos: guionUsos,
    llevar: guionLlevar,
  };
  for (const [nombre, g] of Object.entries(guiones))
    test(`${nombre}: cada paso se dibuja y cabe`, () => revisar(g()));

  test("una prueba falsa acaba rechazada y una honesta aceptada", () => {
    const signo = (falso: boolean) =>
      guionPrueba(falso)
        .at(-2)!
        .foto!.cajas.find((c) => c.nivel === 3)!.signo;
    expect(signo(false)).toBe("=");
    expect(signo(true)).toBe("≠");
  });

  test("mientras espera, la prueba no muestra la caja que pide", () => {
    for (const p of guionPrueba(false)) {
      if (p.toque !== "caja") continue;
      const pedida = p.predice!.respuesta;
      const caja = p.foto!.cajas.find((c) => `${c.nivel}:${c.i}` === pedida)!;
      expect(caja.hash).toBeNull();
      expect(caja.tocable).toBe(true);
    }
  });
});

describe("bancada", () => {
  test("escribir sube hasta la raíz y volver atrás la devuelve", () => {
    const b = new Bancada();
    b.elegir(3);
    expect(b.escribir("lux").length).toBe(4);
    expect(b.coincide).toBe(false);
    b.escribir("luz");
    expect(b.coincide).toBe(true);
  });

  test("una prueba falsa falla y publicar mueve la confianza", () => {
    const b = new Bancada();
    expect(b.probar(false).ok).toBe(true);
    expect(b.probar(true).ok).toBe(false);
    b.elegir(1);
    b.escribir("mal");
    expect(b.probar(false).ok).toBe(false);
    b.publicar();
    expect(b.probar(false).ok).toBe(true);
  });
});
