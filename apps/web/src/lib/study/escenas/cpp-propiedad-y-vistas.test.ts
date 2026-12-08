import { describe, expect, test } from "bun:test";
import {
  Banco,
  BancoVista,
  PROGRAMAS,
  TAMANOS,
  VISTAS,
  pasosDe,
  pasosVista,
  type Capitulo,
  type CapituloVista,
} from "./cpp-propiedad-y-vistas";

const final = (c: Exclude<Capitulo, "libre">) => pasosDe(c).at(-1)!.foto;
const vfinal = (c: Exclude<CapituloVista, "libre">) =>
  pasosVista(c).at(-1)!.foto;

const cuentas = (
  c: Exclude<Capitulo, "libre">,
  predicado: (t: string) => boolean,
) => {
  const p = pasosDe(c).find((x) => predicado(x.texto))!;
  const cajas = p.foto.monton[0]!.cajas;
  return ["dueños", "débiles"].map(
    (n) => cajas.find((x) => x.nombre === n)!.valor,
  );
};

describe("el modelo contra clang", () => {
  test("the sizes are the measured ones", () => {
    expect(TAMANOS).toEqual({ unique: 8, shared: 16, vista: 16 });
  });

  test("the counts go as use_count says", () => {
    expect(cuentas("compartido", (t) => t.includes("ahora son 3"))[0]).toBe(
      "3",
    );
    expect(cuentas("compartido", (t) => t.startsWith("Al morir"))[0]).toBe("2");
    expect(cuentas("compartido", (t) => t === "Queda uno.")[0]).toBe("1");
  });

  test("the cycle counts 2 and 2 and nothing dies", () => {
    const f = final("ciclo");
    expect(f.salida).toEqual([]);
    expect(f.fallo?.id).toBe("fuga");
    for (const b of f.monton) {
      expect(b.liberado).toBe(false);
      expect(b.cajas.find((x) => x.nombre === "dueños")!.valor).toBe("1");
    }
  });

  test("the weak link lets both die, parent first", () => {
    const f = final("padre-hijo");
    expect(f.salida).toEqual(["muere padre", "muere hijo"]);
  });

  test("a moved unique_ptr is null", () => {
    const pasos = pasosDe("unico");
    const f = pasos[pasos.length - 2]!.foto;
    expect(f.pila[0]!.cajas.find((c) => c.nombre === "p")!.valor).toBe(
      "nullptr",
    );
  });

  test("lock gives an owner while it lives and null after", () => {
    const pasos = pasosDe("observar");
    expect(
      pasos.some(
        (p) =>
          p.texto.includes("da un dueño") || p.texto.includes("mientras dure"),
      ),
    ).toBe(true);
    const f = pasos.at(-1)!.foto;
    expect(f.pila[0]!.cajas.find((c) => c.nombre === "x")!.valor).toBe(
      "nullptr",
    );
    expect(f.monton[0]!.liberado).toBe(false);
    expect(f.monton[0]!.cajas[0]!.estado).toBe("destruido");
  });

  test("two groups of owners destroy twice", () => {
    expect(final("grupos").fallo?.id).toBe("doble-destruir");
  });

  test("a view cuts without copying", () => {
    expect(vfinal("cortar").salida).toEqual(["dos"]);
    expect(vfinal("span").salida).toEqual(["5"]);
    expect(vfinal("terminador").salida).toEqual(["abcdef"]);
  });

  test("a span writes on its owner", () => {
    expect(vfinal("span").monton[0]!.cajas[0]!.valor).toBe("9");
  });

  test("a dead or moved owner leaves the view dangling", () => {
    expect(vfinal("temporal").fallo?.id).toBe("liberado");
    expect(vfinal("realoja").fallo?.id).toBe("liberado");
  });
});

describe("los bancos", () => {
  test("the shared bench counts owners and observers", () => {
    const b = new Banco();
    b.operar("copiar");
    b.operar("observar");
    b.operar("reset-a");
    b.operar("lock");
    expect(b.logros.has("lock")).toBe(true);
    b.operar("reset-b");
    expect(b.logros.has("bloque-vivo")).toBe(true);
    b.operar("lock");
    expect(b.logros.has("lock-nulo")).toBe(true);
  });

  test("the view bench tells why it hung", () => {
    const b = new BancoVista();
    b.operar("vista");
    b.operar("leer");
    expect(b.logros.has("lee")).toBe(true);
    b.operar("crecer");
    b.operar("leer");
    expect(b.logros.has("realoja")).toBe(true);
    b.operar("vista");
    b.operar("morir");
    b.operar("leer");
    expect(b.logros.has("dueno")).toBe(true);
  });
});

test("every question has an answer the model computed", () => {
  const caps = Object.keys(PROGRAMAS) as Exclude<Capitulo, "libre">[];
  const vs = Object.keys(VISTAS) as Exclude<CapituloVista, "libre">[];
  const todas = [
    ...caps.flatMap((c) => pasosDe(c)),
    ...vs.flatMap((c) => pasosVista(c)),
  ].flatMap((p) => p.predice ?? []);
  expect(todas.length).toBeGreaterThanOrEqual(11);
  for (const p of todas)
    expect(
      p.opciones.map((o) => o.id),
      p.pregunta,
    ).toContain(p.respuesta);
});
