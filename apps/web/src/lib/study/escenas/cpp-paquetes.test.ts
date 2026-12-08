import { expect, test } from "bun:test";
import {
  EXPRESIONES,
  PAQUETES,
  SIN_RESPALDO,
  correrExpresion,
  correrImprime,
  expandir,
  instancia,
  pasosDe,
  plegar,
  type Capitulo,
} from "./cpp-paquetes";
import { distribuirFichas } from "./cpp-fichas";

const xs = { xs: ["10", "20"] };

function imprimeComo(codigo: string) {
  const sumas = (s: string) =>
    s.replace(/(\d+) \+ (\d+)/g, (_, a, b) => String(Number(a) + Number(b)));
  const nombre = codigo[0];
  const dentro = sumas(codigo.slice(2, -1));
  if (nombre === "f") return `f: ${dentro.split(", ").join(" ")}`;
  return `g: ${dentro.includes("), ") ? dentro.split(", ").join(" ") : dentro}`;
}

test("each expansion runs what the compiled program ran", () => {
  const CLANG: [string, string][] = [
    ["f(xs...)", "f: 10 20"],
    ["f(xs + 1 ...)", "f: 11 21"],
    ["g(h(xs)...)", "g: h(10) h(20)"],
    ["g(h(xs...))", "g: h(10, 20)"],
  ];
  for (const [patron, linea] of CLANG)
    expect(imprimeComo(expandir(patron, xs)), patron).toBe(linea);
  expect(expandir("sizeof...(xs)", xs)).toBe("2");
});

test("the two packs of a line are paired", () => {
  expect(
    expandir("std::forward<Args>(args)...", {
      Args: ["A", "B"],
      args: ["a", "b"],
    }),
  ).toBe("std::forward<A>(a), std::forward<B>(b)");
  expect(expandir("std::tuple<xs...>", { xs: ["int", "char"] })).toBe(
    "std::tuple<int, char>",
  );
});

test("folds give what the compiled program gives", () => {
  const v = [10, 3, 2];
  expect(plegar({ forma: "izq", op: "-" }, v).valor).toBe("5");
  expect(plegar({ forma: "der", op: "-" }, v).valor).toBe("9");
  expect(plegar({ forma: "izq-i", op: "-", inicial: 100 }, v).valor).toBe("85");
  expect(plegar({ forma: "der-i", op: "-", inicial: 100 }, v).valor).toBe(
    "-91",
  );
  expect(plegar({ forma: "der", op: "-" }, [20, 5, 2]).valor).toBe("17");
  expect(plegar({ forma: "izq-i", op: "+", inicial: 0 }, []).valor).toBe("0");
  expect(plegar({ forma: "der", op: "&&" }, []).valor).toBe("true");
  expect(plegar({ forma: "der", op: "||" }, []).valor).toBe("false");
});

test("the nesting is written as the class writes it", () => {
  expect(plegar({ forma: "izq", op: "-" }, [10, 3, 2]).etapas[0]).toBe(
    "(10 - 3) - 2",
  );
  expect(plegar({ forma: "der", op: "-" }, [10, 3, 2]).etapas[0]).toBe(
    "10 - (3 - 2)",
  );
});

test("an empty fold of + does not compile, in clang's words", () => {
  expect(plegar({ forma: "der", op: "+" }, []).error).toBe(SIN_RESPALDO("+"));
  expect(SIN_RESPALDO("+")).toBe(
    "unary fold expression has empty expansion for operator '+' with no fallback value",
  );
});

test("imprime prints what the program prints", () => {
  expect(correrImprime(["1", "dos", "3.5"])).toBe("1, dos, 3.5");
  expect(correrImprime(["1"])).toBe("1");
});

test("every chapter asks, and its answers come from running it", () => {
  const capitulos: Capitulo[] = ["expandir", "plegar", "vacio", "imprime"];
  for (const c of capitulos) {
    const { pasos, codigo } = pasosDe(c);
    const preguntas = pasos.flatMap((p) => p.predice ?? []);
    expect(preguntas.length, c).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(
        p.opciones.map((o) => o.id),
        c,
      ).toContain(p.respuesta);
    for (const p of pasos)
      for (const l of p.lineas)
        expect((p.codigo ?? codigo)[l], `${c} ${l}`).toBeDefined();
  }
});

test("the free chapter runs every expression with every pack", () => {
  for (const e of EXPRESIONES)
    for (const v of PAQUETES) {
      const pasos = correrExpresion(e, v);
      expect(pasos.length, e.id).toBeGreaterThan(0);
      for (const p of pasos) distribuirFichas(p.foto, true);
    }
});

test("two packs expand in step", () => {
  expect(
    expandir("std::forward<Args>(args)...", {
      Args: ["int", "char"],
      args: ["a0", "a1"],
    }),
  ).toBe("std::forward<int>(a0), std::forward<char>(a1)");
  expect(pasosDe("reenviar").pasos.at(-1)!.foto.salida).toEqual(["xxxxx"]);
});

test("each combination of types is one function", () => {
  expect(instancia(["1", "2"])).toBe("suma<int, int>(int, int)");
  expect(instancia(["1", "2.5", "3"])).toBe(
    "suma<int, double, int>(int, double, int)",
  );
  expect(pasosDe("deducir").pasos.at(-1)!.foto.salida).toEqual(["3", "6.5"]);
});
