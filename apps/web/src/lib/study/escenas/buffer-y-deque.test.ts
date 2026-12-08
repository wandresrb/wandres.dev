import { describe, expect, test } from "bun:test";
import {
  Anillo,
  AnilloCeldaLibre,
  AnilloDosIndices,
  type PasoAnillo,
  type Valor,
} from "./buffer-y-deque";
import {
  AnilloLibre,
  guionAnillo,
  guionCrecer,
  guionLleno,
  guionPolitica,
  guionProblema,
  guionResta,
  restoConSigno,
  restoHaciaAbajo,
} from "./buffer-y-deque-guiones";

const conLetras = (a: Anillo<Valor>) => a.celdas.map((v) => v ?? "-").join(" ");

describe("Anillo", () => {
  test("repite la traza de capacidad 4 de la clase", () => {
    const a = new Anillo<Valor>(4);
    a.agregarAtras(10);
    a.agregarAtras(20);
    a.agregarAtras(30);
    expect(a.quitarFrente()).toBe(10);
    expect(a.quitarFrente()).toBe(20);
    a.agregarAtras(40);
    a.agregarAtras(50);
    a.agregarAtras(60);
    expect(conLetras(a)).toBe("50 60 30 40");
    expect([a.inicio, a.longitud]).toEqual([2, 4]);
    expect(a.agregarAtras(70)).toBe(false);
    expect(a.orden()).toEqual([30, 40, 50, 60]);
    expect(a.quitarFrente()).toBe(30);
    expect([a.inicio, a.longitud]).toEqual([3, 3]);
  });

  test("repite la traza de los dos extremos", () => {
    const a = new Anillo<Valor>(4);
    a.agregarAtras(1);
    a.agregarFrente(2);
    expect(a.inicio).toBe(3);
    a.agregarFrente(3);
    a.agregarAtras(4);
    expect(conLetras(a)).toBe("1 4 3 2");
    expect(a.orden()).toEqual([3, 2, 1, 4]);
    expect(a.quitarFrente()).toBe(3);
    expect(a.quitarAtras()).toBe(4);
    expect(conLetras(a)).toBe("1 - - 2");
    expect(a.orden()).toEqual([2, 1]);
  });

  test("se comporta como un array cuando se opera al azar", () => {
    const a = new Anillo<number>(16);
    const espejo: number[] = [];
    let semilla = 7;
    const azar = () => (semilla = (semilla * 1103515245 + 12345) % 2147483648);
    for (let i = 0; i < 2000; i++) {
      const op = azar() % 4;
      if (op === 0 && a.agregarAtras(i)) espejo.push(i);
      if (op === 1 && a.agregarFrente(i)) espejo.unshift(i);
      if (op === 2) expect(a.quitarFrente()).toBe(espejo.shift() ?? null);
      if (op === 3) expect(a.quitarAtras()).toBe(espejo.pop() ?? null);
      expect(a.orden()).toEqual(espejo);
      expect(a.inicio).toBeGreaterThanOrEqual(0);
      expect(a.inicio).toBeLessThan(a.c);
    }
  });

  test("crecer en orden lógico conserva el orden; tal cual lo rompe", () => {
    const bien = Anillo.desde<Valor>([7, 8, 5, 6], 2, 4);
    bien.crecer("logico");
    expect(bien.celdas.slice(0, 4)).toEqual([5, 6, 7, 8]);
    expect(bien.orden()).toEqual([5, 6, 7, 8]);
    expect(bien.inicio).toBe(0);

    const mal = Anillo.desde<Valor>([7, 8, 5, 6], 2, 4);
    mal.crecer("tal-cual");
    expect(mal.celdas.slice(0, 4)).toEqual([7, 8, 5, 6]);
    expect(mal.orden()).toEqual([5, 6, null, null]);
  });

  test("sobrescribir pierde el más viejo y sigue lleno", () => {
    const a = Anillo.desde<Valor>([50, 60, 30, 40], 2, 4);
    a.sobrescribir(70);
    expect(a.orden()).toEqual([40, 50, 60, 70]);
    expect(a.lleno).toBe(true);
  });
});

describe("lleno o vacío", () => {
  test("con dos índices, llena se ve vacía", () => {
    const a = new AnilloDosIndices<number>(4);
    expect(a.pareceVacia).toBe(true);
    for (const x of [1, 2, 3, 4]) a.agregar(x);
    expect(a.pareceVacia).toBe(true);
    expect(a.celdas).toEqual([1, 2, 3, 4]);
  });

  test("con una celda libre, solo caben c − 1", () => {
    const a = new AnilloCeldaLibre<number>(4);
    expect([1, 2, 3, 4].map((x) => a.agregar(x))).toEqual([
      true,
      true,
      true,
      false,
    ]);
    expect(a.inicio).not.toBe(a.fin);
  });

  test("el guion de cada diseño termina donde debe", () => {
    expect(guionLleno("dos-indices").at(-1)!.foto.inicio).toBe(
      guionLleno("dos-indices").at(-1)!.foto.fin,
    );
    expect(guionLleno("longitud").at(-1)!.foto.longitud).toBe(0);
    expect(guionLleno("celda-libre").at(-1)!.reservada).toBe(3);
  });
});

function preguntasBienHechas(pasos: readonly PasoAnillo[]) {
  for (const p of pasos) {
    if (!p.predice) continue;
    if (p.toca === "celda") {
      expect(typeof p.predice.respuesta).toBe("number");
      expect(p.predice.respuesta as number).toBeLessThan(p.foto.c);
    } else
      expect(
        p.predice.opciones?.some((o) => o.valor === p.predice!.respuesta),
      ).toBe(true);
  }
}

describe("guiones", () => {
  test("cada capítulo pregunta y sus preguntas tienen respuesta", () => {
    for (const c of [
      "problema",
      "vuelta",
      "resto",
      "cuenta",
      "deque",
    ] as const) {
      const pasos = guionAnillo(c);
      expect(pasos.some((p) => p.predice)).toBe(true);
      preguntasBienHechas(pasos);
    }
    preguntasBienHechas(guionLleno("dos-indices"));
    preguntasBienHechas(guionResta(true));
    preguntasBienHechas(guionCrecer("logico"));
  });

  test("el problema acaba con sitio libre y sin poder escribir", () => {
    const ultimo = guionProblema().at(-1)!;
    expect(ultimo.foto.fin).toBe(8);
    expect(ultimo.foto.inicio).toBe(3);
    expect(ultimo.foto.celdas.filter((v) => v === null)).toHaveLength(3);
  });

  test("ningún paso de la cola mueve un valor ya escrito", () => {
    for (const c of ["vuelta", "cuenta", "deque"] as const) {
      const pasos = guionAnillo(c);
      for (let i = 1; i < pasos.length; i++) {
        const antes = pasos[i - 1]!.foto.celdas;
        const ahora = pasos[i]!.foto.celdas;
        const cambian = ahora.filter((v, k) => v !== antes[k]);
        expect(cambian.length).toBeLessThanOrEqual(1);
      }
    }
  });

  test("la cuenta de cada escritura coincide con la celda escrita", () => {
    for (const p of guionAnillo("cuenta").filter((p) => p.fase === "entra")) {
      expect(p.foco).toEqual([p.calculo!.res]);
      expect(p.calculo!.a % p.calculo!.c).toBe(p.calculo!.res);
      expect(p.foto.celdas[p.calculo!.res]).not.toBeNull();
    }
  });

  test("el orden del módulo da vueltas de 0 a 7", () => {
    const restos = guionAnillo("resto").map((p) => p.conteo!.resto);
    expect(restos).toEqual([5, 6, 7, 0, 1, 2, 3]);
    const bits = guionAnillo("resto").at(-1)!.bits!;
    expect(parseInt(bits.resto, 2)).toBe(11 % 8);
  });

  test("las tres políticas dejan estados distintos", () => {
    expect(guionPolitica("rechazar").at(-1)!.foto.celdas).toEqual([
      50, 60, 30, 40,
    ]);
    expect(guionPolitica("sobrescribir").at(-1)!.foto.celdas).toEqual([
      50, 60, 70, 40,
    ]);
    const crece = guionPolitica("crecer").at(-1)!.foto;
    expect(crece.c).toBe(8);
    expect(crece.celdas.slice(0, 5)).toEqual([30, 40, 50, 60, 70]);
  });

  test("restar sin + c sale del array, y con + c da la vuelta", () => {
    expect(restoConSigno(-1, 4)).toBe(-1);
    expect(restoHaciaAbajo(-1, 4)).toBe(3);
    const mal = guionResta(true).at(-1)!;
    expect(mal.fase).toBe("fuera");
    expect(mal.foto.inicio).toBe(-1);
    const bien = guionResta(false).find((p) => p.fase === "frente")!;
    expect(bien.foto.inicio).toBe(3);
  });

  test("crecer copia celda a celda en el orden que corresponde", () => {
    const orden = (m: "logico" | "tal-cual") =>
      guionCrecer(m)
        .filter((p) => p.fase === "copia")
        .map((p) => p.foco![0]);
    expect(orden("logico")).toEqual([2, 3, 0, 1]);
    expect(orden("tal-cual")).toEqual([0, 1, 2, 3]);
    expect(guionCrecer("logico").at(-1)!.foto.celdas[4]).toBe(9);
    expect(guionCrecer("tal-cual").at(-1)!.foto.celdas[6]).toBe(9);
  });
});

describe("el escenario libre", () => {
  const logros = (ps: readonly PasoAnillo[]) =>
    ps.flatMap((p) => p.logros ?? []);

  test("alcanza los retos con operaciones reales", () => {
    const l = new AnilloLibre();
    expect(logros(l.frente(1))).toContain("salto");
    expect(logros(l.atras(2))).toContain("partido");
    l.frente(3);
    l.atras(4);
    const crecio = l.atras(5);
    expect(logros(crecio)).toContain("crece");
    expect(l.anillo.orden()).toEqual([3, 1, 2, 4, 5]);
    expect(l.anillo.c).toBe(8);
  });

  test("agrega hasta 8 y luego avisa", () => {
    const l = new AnilloLibre();
    for (let i = 0; i < 8; i++) l.atras(i);
    expect(l.atras(99).at(-1)!.fase).toBe("lleno");
    expect(l.anillo.longitud).toBe(8);
  });

  test("cada error se ve y deja el anillo sin tocar", () => {
    const sinC = new AnilloLibre({ sinC: true });
    expect(sinC.frente(1).at(-1)!.fase).toBe("fuera");
    expect(sinC.anillo.longitud).toBe(0);

    const sinMod = new AnilloLibre({ sinMod: true });
    for (const x of [1, 2, 3, 4]) sinMod.atras(x);
    sinMod.quitaFrente();
    const fuera = sinMod.atras(5).at(-1)!;
    expect(fuera.fase).toBe("fuera");
    expect(fuera.foto.fin).toBe(4);

    const talCual = new AnilloLibre({ talCual: true });
    talCual.frente(1);
    talCual.frente(2);
    talCual.atras(3);
    talCual.atras(4);
    expect(logros(talCual.atras(5))).toContain("rompe");
    expect(talCual.anillo.orden()).toContain(null);
  });
});
