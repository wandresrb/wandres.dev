import { describe, expect, test } from "bun:test";
import { Banco, PROGRAMAS, pasosDe, type Capitulo } from "./cpp-objetos-y-vida";

const capitulos = Object.keys(PROGRAMAS) as Exclude<Capitulo, "libre">[];
const final = (c: Exclude<Capitulo, "libre">) => pasosDe(c).at(-1)!;

describe("la máquina contra clang", () => {
  const DURACIONES = `nace 1
empieza main
nace 2
nace 3
cuerpo de llamada
muere 3
nace 3
cuerpo de llamada
muere 3
nace 4
antes de delete
muere 4
termina main
muere 2
muere 1`.split("\n");

  test("the four durations print what the compiled program prints", () => {
    expect(final("duraciones").foto.salida).toEqual(DURACIONES);
  });

  test("construct_at and destroy_at print where the real ones do", () => {
    expect(final("mitades").foto.salida).toEqual(["nace 7", "7", "muere 7"]);
    expect(final("intervalos").foto.salida).toEqual(["nace 4", "4", "muere 4"]);
  });

  test("a full vector grows as libc++ does and moves", () => {
    const pasos = pasosDe("mudanza");
    const antes = pasos.findIndex((p) => p.predice);
    expect(pasos[antes]!.foto.monton[0]!.cajas).toHaveLength(3);
    expect(pasos.at(-1)!.foto.monton[1]!.cajas).toHaveLength(6);
    expect(pasos.at(-1)!.foto.monton[0]!.liberado).toBe(true);
  });
});

describe("los órdenes que parecen funcionar", () => {
  test("free after new never runs the destructor", () => {
    const f = final("pareja").foto;
    expect(f.salida).toEqual(["nace 1"]);
    expect(f.fallo?.id).toBe("liberar-con-vida");
  });

  test("a static local outlives its name", () => {
    const f = final("alcance").foto;
    expect(f.fallo).toBeUndefined();
    expect(f.estaticos.map((c) => c.nombre)).toEqual(["s"]);
    expect(f.pila).toHaveLength(1);
  });

  test("building twice loses the first object and destroying twice is caught", () => {
    const pasos = pasosDe("reconstruir");
    expect(pasos.at(-1)!.foto.salida).toEqual(["nace 6", "nace 7", "muere 7"]);
    expect(pasos.at(-1)!.foto.fallo?.id).toBe("doble-destruir");
    expect(pasos.some((p) => p.foto.fallo?.id === "construir-encima")).toBe(
      true,
    );
  });

  test("malloc gives a Par its life, and not a Usuario", () => {
    const pasos = pasosDe("implicita");
    expect(pasos.at(-1)!.foto.fallo?.id).toBe("sin-objeto");
    expect(pasos.at(-2)!.foto.fallo).toBeUndefined();
    expect(pasos.at(-1)!.foto.monton[0]!.cajas[0]!.estado).toBe("vivo");
  });
});

describe("lo que detecta sola", () => {
  test("the broken program uses bytes with no object", () => {
    expect(final("roto").foto.fallo?.id).toBe("sin-objeto");
  });

  test("a returned reference to a local dangles", () => {
    const f = final("colgante").foto;
    expect(f.fallo?.id).toBe("local-muerto");
    expect(f.punteros[0]!.colgante).toBe(true);
    expect(f.pila.at(-1)).toMatchObject({
      funcion: "nombre()",
      terminado: true,
    });
  });

  test("a reference into a moved vector dangles", () => {
    const f = final("mudanza").foto;
    expect(f.fallo?.id).toBe("liberado");
    expect(f.punteros.find((p) => p.hacia.startsWith("o"))?.colgante).toBe(
      true,
    );
  });

  test("the programs that are right fail nowhere", () => {
    for (const c of [
      "intervalos",
      "duraciones",
      "mitades",
      "referencia",
    ] as const)
      expect(pasosDe(c).filter((p) => p.foto.fallo)).toEqual([]);
  });

  test("the two intervals are nested, as [basic.life] says", () => {
    const { almacenamiento, vida } = final("mitades").foto.intervalos;
    expect(almacenamiento!.desde).toBeLessThan(vida!.desde);
    expect(vida!.hasta!).toBeLessThan(almacenamiento!.hasta!);
  });
});

describe("el banco del estudiante", () => {
  const fallosDe = (...ops: Parameters<Banco["operar"]>[0][]) => {
    const b = new Banco();
    ops.forEach((op) => b.operar(op));
    return b.memoria.fallos;
  };

  test("a clean cycle has no failure", () => {
    expect(
      fallosDe("reservar", "construir", "usar", "destruir", "liberar"),
    ).toEqual([]);
  });

  test("it catches each way of breaking the cycle", () => {
    expect(fallosDe("reservar", "usar")).toEqual(["sin-objeto"]);
    expect(fallosDe("construir")).toEqual(["sin-memoria"]);
    expect(fallosDe("reservar", "construir", "destruir", "usar")).toEqual([
      "destruido",
    ]);
    expect(fallosDe("reservar", "construir", "destruir", "destruir")).toEqual([
      "doble-destruir",
    ]);
    expect(fallosDe("reservar", "construir", "liberar")).toEqual([
      "liberar-con-vida",
    ]);
    expect(fallosDe("reservar", "construir", "construir")).toEqual([
      "construir-encima",
    ]);
    expect(fallosDe("reservar", "liberar", "liberar")).toEqual([
      "doble-liberar",
    ]);
    expect(fallosDe("reservar", "reservar")).toEqual(["doble-reservar"]);
  });

  test("a reference outlives what it names and the machine sees it", () => {
    expect(
      fallosDe("reservar", "construir", "atar", "destruir", "usar-r"),
    ).toEqual(["destruido"]);
  });

  test("a reference needs a living object", () => {
    const b = new Banco();
    b.operar("atar");
    expect(b.codigo).toHaveLength(1);
  });

  test("the steps keep the code the student wrote", () => {
    const b = new Banco();
    const p = b.operar("reservar");
    expect(p.codigo).toHaveLength(2);
    expect(p.lineas).toEqual([1]);
  });
});

test("every question has an answer the machine computed", () => {
  for (const c of capitulos) {
    const preguntas = pasosDe(c).flatMap((p) => p.predice ?? []);
    for (const p of preguntas)
      expect(
        p.opciones.map((o) => o.id),
        `${c}: ${p.pregunta}`,
      ).toContain(p.respuesta);
  }
  expect(
    capitulos.flatMap((c) => pasosDe(c).filter((p) => p.predice)).length,
  ).toBeGreaterThanOrEqual(7);
});
