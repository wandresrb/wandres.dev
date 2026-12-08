import { describe, expect, test } from "bun:test";
import {
  Banco,
  COMPARAR,
  EXPRESIONES,
  PROGRAMAS,
  compararLibre,
  enCruz,
  fraccion,
  lexicografico,
  ordenar,
  pasosComparar,
  pasosDe,
  reescribir,
  salidaDe,
  type Capitulo,
  type CapituloComparar,
  type Declaracion,
} from "./cpp-clases-e-invariantes";

const capitulos = Object.keys(PROGRAMAS) as Exclude<Capitulo, "libre">[];
const comparar = Object.keys(COMPARAR) as Exclude<CapituloComparar, "libre">[];

describe("el modelo contra clang", () => {
  test("the constructor leaves what the compiled class leaves", () => {
    expect(fraccion(6, -8)).toEqual([-3, 4]);
    expect(fraccion(4, -6)).toEqual([-2, 3]);
    expect(fraccion(2, 4)).toEqual([1, 2]);
    expect(fraccion(1, -2)).toEqual([-1, 2]);
    expect(fraccion(0, 5)).toEqual([0, 1]);
    expect(fraccion(1, 0)).toBeUndefined();
  });

  test("the default constructor leaves 0/1, and without it nothing compiles", () => {
    const pasos = pasosDe("defecto");
    expect(pasos[0]!.foto.fallo?.titulo).toContain(
      "no matching constructor for initialization of 'Fraccion'",
    );
    expect(pasos.at(-1)!.foto.campos.map((c) => c.valor)).toEqual(["0", "1"]);
  });

  test("crear gives nothing for a zero and an object otherwise", () => {
    const pasos = pasosDe("crear");
    expect(pasos.some((p) => p.foto.estado === "nunca-nacio")).toBe(true);
    expect(pasos.at(-1)!.foto.campos.map((c) => c.valor)).toEqual(["1", "2"]);
  });

  test("NaN answers false to all three comparisons", () => {
    const f = pasosComparar("ordenes").at(-1)!.foto;
    expect(f.filas!.slice(2, 5).map((x) => x.prueba)).toEqual([
      "false",
      "false",
      "false",
    ]);
  });

  test("equal without normalizing hash apart, and normalized they agree", () => {
    const pasos = pasosComparar("coherencia");
    expect(pasos.at(-2)!.foto.casillas.at(-1)).toMatchObject({ a: 33, b: 66 });
    expect(pasos.at(-1)!.foto.casillas[0]).toMatchObject({ a: 33, b: 33 });
  });

  test("the sum goes through the constructor", () => {
    const f = pasosDe("suma").at(-1)!.foto;
    expect(f.campos.map((c) => c.valor)).toEqual(["1", "1"]);
  });

  test("sorting and the set agree with the program", () => {
    const v = [
      [1, 2],
      [1, 3],
      [3, 4],
      [-1, 5],
    ] as const;
    expect(ordenar(v).map((f) => f.join("/"))).toEqual([
      "-1/5",
      "1/3",
      "1/2",
      "3/4",
    ]);
    expect(enCruz([1, 2], [1, 3])).toBeGreaterThan(0);
    expect(pasosComparar("coleccion").at(-1)!.foto.lista).toHaveLength(2);
  });

  test("the interval ends where the program ends", () => {
    const f = pasosDe("intervalo").at(-1)!.foto;
    expect(f.campos.map((c) => c.valor)).toEqual(["12", "15"]);
    expect(f.fallo?.id).toBe("lanza");
  });

  test("a field assigned in the body works twice, in the list once", () => {
    expect(salidaDe("lista")).toEqual([
      "en el cuerpo",
      "construye vacia",
      "asigna Ana",
      "en la lista",
      "construye con Ana",
    ]);
  });

  test("field by field agrees with defaulted comparisons", () => {
    expect(
      lexicografico(["mayor", "menor", "parche"], [1, 2, 3], [1, 10, 0]).orden,
    ).toBe(-1);
    expect(lexicografico(["n", "d"], [1, 2], [1, 3]).orden).toBe(-1);
    expect(lexicografico(["n", "d"], [2, 4], [1, 2]).orden).not.toBe(0);
    expect(
      lexicografico(["parche", "menor", "mayor"], [9, 0, 1], [0, 0, 2]).orden,
    ).toBe(1);
  });

  const CLANG: Record<Declaracion, readonly boolean[]> = {
    "==": [true, true, false, false, true, false],
    "<=>": [false, false, true, true, false, true],
    "<=> default": [true, true, true, true, true, true],
  };

  test("the rewriting table compiles where clang compiles", () => {
    for (const d of Object.keys(CLANG) as Declaracion[])
      EXPRESIONES.forEach((e, k) =>
        expect(Boolean(reescribir(d, e)), `${d}: ${e}`).toBe(CLANG[d][k]!),
      );
  });
});

describe("el invariante", () => {
  test("a public field breaks the rule and the rule says so", () => {
    const pasos = pasosDe("abierto");
    const reglas = pasos.at(-1)!.foto.reglas;
    expect(reglas.filter((r) => !r.cumple)).toHaveLength(2);
    expect(pasos.at(-1)!.foto.fallo?.id).toBe("division-cero");
  });

  test("a throwing constructor leaves no object", () => {
    const f = pasosDe("cero").at(-1)!.foto;
    expect(f.estado).toBe("nunca-nacio");
    expect(f.campos).toEqual([]);
  });

  test("a reference to a field gets past private", () => {
    const f = pasosDe("referencia").at(-1)!.foto;
    expect(f.acceso).toBe("private");
    expect(f.reglas[0]!.cumple).toBe(false);
  });

  test("a method that writes the fields by hand leaves 4/4", () => {
    const f = pasosDe("a-mano").at(-1)!.foto;
    expect(f.campos.map((c) => c.valor)).toEqual(["4", "4"]);
    expect(f.reglas.find((r) => r.texto === "está reducida")?.cumple).toBe(
      false,
    );
  });

  test("the interval's rule lapses only inside the method", () => {
    const pasos = pasosDe("intervalo");
    const rotos = pasos.filter((p) => p.foto.reglas[0]?.cumple === false);
    expect(rotos.length).toBeGreaterThan(0);
    for (const p of rotos) expect(p.foto.dentroDe).toBe("mover");
  });
});

describe("el banco", () => {
  test("private stops the write and public lets it through", () => {
    const b = new Banco();
    b.crear(1, 2);
    expect(b.escribir().foto.fallo?.id).toBe("no-compila");
    expect(b.m.leer("d_")).toBe(2);
    b.abrir();
    const p = b.escribir();
    expect(p.foto.reglas[0]!.cumple).toBe(false);
    expect([...b.logros].sort()).toEqual(["privado", "publico"]);
  });

  test("the reference breaks the rule with the fields private", () => {
    const b = new Banco();
    b.crear(6, -8);
    expect(b.logros.has("signo")).toBe(true);
    expect(b.logros.has("reduce")).toBe(true);
    b.referencia();
    expect(b.logros.has("fuga")).toBe(true);
  });

  test("a zero leaves nothing to write on", () => {
    const b = new Banco();
    b.crear(1, 0);
    expect(b.logros.has("lanza")).toBe(true);
    expect(b.m.foto().campos).toEqual([]);
    expect(b.escribir().codigo).toEqual([]);
  });
});

test("the free comparison honours the declared order", () => {
  const a = { mayor: 1, menor: 0, parche: 9 };
  const b = { mayor: 2, menor: 0, parche: 0 };
  expect(compararLibre(["mayor", "menor", "parche"], a, b).orden).toBe(-1);
  expect(compararLibre(["parche", "menor", "mayor"], a, b).orden).toBe(1);
});

test("every question has an answer the model computed", () => {
  const todas = [
    ...capitulos.flatMap((c) => pasosDe(c)),
    ...comparar.flatMap((c) => pasosComparar(c)),
  ].flatMap((p) => p.predice ?? []);
  expect(todas.length).toBeGreaterThanOrEqual(12);
  for (const p of todas)
    expect(
      p.opciones.map((o) => o.id),
      p.pregunta,
    ).toContain(p.respuesta);
});
