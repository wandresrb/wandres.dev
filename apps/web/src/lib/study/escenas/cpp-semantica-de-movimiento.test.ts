import { describe, expect, test } from "bun:test";
import {
  Banco,
  BancoVector,
  CAMPOS,
  PROGRAMAS,
  capacidadPara,
  componer,
  efectos,
  generar,
  pasadas,
  pasosCrecer,
  pasosDe,
  pasosEspeciales,
  type Campo,
  type Capitulo,
  type Especial,
} from "./cpp-semantica-de-movimiento";

const final = (c: Exclude<Capitulo, "libre">) => pasosDe(c).at(-1)!.foto;

describe("el modelo contra clang", () => {
  test("the buffer copies to another block and moves the same one", () => {
    const f = final("robar");
    expect(f.salida).toEqual(["copia 3", "mueve 3"]);
    expect(f.trabajo).toEqual({ reservas: 1, enteros: 3, palabras: 4 });
    const destino = (n: string) =>
      f.punteros.find(
        (p) => p.desde === f.pila[0]!.cajas.find((c) => c.nombre === n)!.id,
      )?.hacia;
    expect(destino("a")).toBeUndefined();
    expect(destino("b")).not.toBe(destino("c"));
    const a = f.pila[0]!.cajas.find((c) => c.nombre === "a")!;
    expect(a.valor).toBe("nullptr");
  });

  test("a name copies and std::move moves", () => {
    expect(final("nombre").salida).toEqual(["copia 3", "mueve 3"]);
  });
  test("moving a const object copies", () => {
    expect(final("const").salida).toEqual(["copia 3"]);
  });

  test("the vector grows and counts as libc++ does", () => {
    const capacidades = [1];
    while (capacidades.at(-1)! < 1024)
      capacidades.push(capacidadPara(capacidades.at(-1)!));
    expect(capacidades).toEqual([1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024]);
    expect(pasadas(1000)).toBe(1023);
    expect(pasadas(9)).toBe(15);
  });

  test("noexcept picks the column", () => {
    const rapido = pasosCrecer("rapido").at(-1)!.foto;
    const lento = pasosCrecer("lento").at(-1)!.foto;
    expect([rapido.copias, rapido.movimientos]).toEqual([0, pasadas(5)]);
    expect([lento.copias, lento.movimientos]).toEqual([pasadas(5), 0]);
  });

  test("the new element is built before the old ones pass", () => {
    const textos = pasosCrecer("rapido").map((p) => p.texto);
    const k = textos.findLastIndex((t) => t.startsWith("Construye"));
    expect(textos[k + 1]).toStartWith("Mueve");
  });

  const CINCO = `----- copia mueve copia mueve
----N no no no tuya
---M- no tuya no no
---MN no tuya no tuya
--A-- copia copia tuya tuya
--A-N no no tuya tuya
--AM- no tuya tuya tuya
--AMN no tuya tuya tuya
-C--- tuya tuya copia copia
-C--N tuya tuya no tuya
-C-M- tuya tuya no no
-C-MN tuya tuya no tuya
-CA-- tuya tuya tuya tuya
-CA-N tuya tuya tuya tuya
-CAM- tuya tuya tuya tuya
-CAMN tuya tuya tuya tuya
D---- copia copia copia copia
D---N no no no tuya
D--M- no tuya no no
D--MN no tuya no tuya
D-A-- copia copia tuya tuya
D-A-N no no tuya tuya
D-AM- no tuya tuya tuya
D-AMN no tuya tuya tuya
DC--- tuya tuya copia copia
DC--N tuya tuya no tuya
DC-M- tuya tuya no no
DC-MN tuya tuya no tuya
DCA-- tuya tuya tuya tuya
DCA-N tuya tuya tuya tuya
DCAM- tuya tuya tuya tuya
DCAMN tuya tuya tuya tuya`.split("\n");

  test("the 32 classes do what the compiled classes do", () => {
    for (const fila of CINCO) {
      const [mascara, ...real] = fila.split(" ");
      const declaradas = [...mascara!].filter((x) => x !== "-") as Especial[];
      const e = efectos(declaradas);
      expect([e.creaL, e.creaR, e.asignaL, e.asignaR], mascara).toEqual(
        real as (typeof e.creaL)[],
      );
    }
  });

  test("Persona copies nothing and moves everything", () => {
    expect(componer(Object.keys(CAMPOS) as Campo[])).toEqual({
      copiable: false,
      movible: true,
    });
  });
});

describe("lo que detecta sola", () => {
  test("two owners of one block are a double delete", () => {
    expect(final("sin-nullptr").fallo?.id).toBe("doble-liberar");
  });

  test("a moved vector breaks front and heals with an assignment", () => {
    const pasos = pasosDe("origen");
    expect(pasos.some((p) => p.foto.fallo?.id === "precondicion")).toBe(true);
    expect(pasos.at(-1)!.foto.fallo).toBeUndefined();
  });

  test("moving a file leaves nothing to close twice", () => {
    expect(pasosDe("archivo").filter((p) => p.foto.fallo)).toEqual([]);
  });

  test("move assignment releases what it held", () => {
    const f = final("asignar");
    expect(f.monton.filter((b) => b.liberado)).toHaveLength(1);
  });

  test("a throw with copies leaves the old block whole", () => {
    const f = pasosCrecer("falla").at(-1)!.foto;
    expect(f.monton[0]!.cajas.map((c) => c.valor)).toEqual([
      "a",
      "b",
      "c",
      "d",
    ]);
  });
});

test("generation follows the table of the class", () => {
  expect(generar(["D"])).toMatchObject({ C: "en-desuso", M: "no-se-genera" });
  expect(generar(["C"])).toMatchObject({ D: "generada", M: "no-se-genera" });
  expect(generar(["M"])).toMatchObject({
    C: "borrada",
    A: "borrada",
    N: "no-se-genera",
  });
});

describe("los bancos", () => {
  test("the buffer bench reaches every challenge", () => {
    const b = new Banco();
    b.operar("copiar");
    b.operar("mover");
    b.operar("front");
    b.operar("reasignar");
    b.operar("front");
    expect([...b.logros].sort()).toEqual([
      "copiar",
      "mover",
      "reasignado",
      "rota",
      "util",
    ]);
  });

  test("the vector bench counts what it did", () => {
    const b = new BancoVector(false);
    for (let k = 0; k < 5; k++) b.push();
    expect(b.copias).toBe(pasadas(5));
    expect(b.capacidad).toBe(8);
  });
});

test("every question has an answer the model computed", () => {
  const caps = Object.keys(PROGRAMAS) as Exclude<Capitulo, "libre">[];
  const todas = [
    ...caps.flatMap((c) => pasosDe(c)),
    ...(["rapido", "lento", "falla"] as const).flatMap((c) => pasosCrecer(c)),
    ...(["destructor", "movimiento", "cero"] as const).flatMap((c) =>
      pasosEspeciales(c),
    ),
  ].flatMap((p) => p.predice ?? []);
  expect(todas.length).toBeGreaterThanOrEqual(10);
  for (const p of todas)
    expect(
      p.opciones.map((o) => o.id),
      p.pregunta,
    ).toContain(p.respuesta);
});

describe("los pasos que antes eran texto", () => {
  test("moving an array writes every element", () => {
    expect(pasosDe("dentro").at(-1)!.foto.trabajo.enteros).toBe(1000);
  });

  test("each of the five runs where the compiled program says", () => {
    expect(pasosDe("cinco").at(-1)!.foto.salida).toEqual([
      "copia 3",
      "asigna copia 3",
      "mueve 3",
      "asigna mueve 3",
    ]);
  });

  test("deleting before reserving frees the block twice", () => {
    const pasos = pasosDe("copia-primero");
    expect(pasos[1]!.foto.monton[0]!.liberado).toBe(false);
    expect(pasos.at(-1)!.foto.fallo?.id).toBe("doble-liberar");
  });
});
