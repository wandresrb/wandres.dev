import { describe, expect, test } from "bun:test";
import {
  CAPITULOS_TORNASOL,
  CERROJO,
  DOS_ATOMICOS,
  bufer,
  celdaSpsc,
  ejecuciones,
  firma,
  mensaje,
  pasosElegir,
  permitidas,
  probar,
  type CapituloTornasol,
} from "./cpp-tornasol";

describe("el modelo, contra [atomics.order] y [intro.races]", () => {
  test("store buffering", () => {
    expect(permitidas(bufer("relaxed")).size).toBe(4);
    expect(permitidas(bufer("release-acquire")).size).toBe(4);
    expect(permitidas(bufer("seq_cst"))).toEqual(
      new Set(["r1=0, r2=1", "r1=1, r2=0", "r1=1, r2=1"]),
    );
  });

  test("message passing", () => {
    expect(permitidas(mensaje("relaxed"))).toEqual(new Set(["rd=0", "rd=1"]));
    expect(permitidas(mensaje("release-acquire"))).toEqual(new Set(["rd=1"]));
  });

  test("a normal variable races unless the arrow exists", () => {
    const hay = (p: Parameters<typeof ejecuciones>[0]) =>
      ejecuciones(p).some((e) => e.permitida && e.carrera.includes("dato"));
    expect(hay(mensaje("relaxed", true))).toBe(true);
    expect(hay(mensaje("release-acquire", true))).toBe(false);
    expect(hay(DOS_ATOMICOS)).toBe(true);
    expect(hay(CERROJO)).toBe(false);
  });

  test("the SPSC cell needs both arrows", () => {
    const carrera = (o: Parameters<typeof celdaSpsc>[0]) =>
      ejecuciones(celdaSpsc(o)).some(
        (e) => e.permitida && e.carrera.includes("celda"),
      );
    expect(carrera({ tail: "release", head: "release" })).toBe(false);
    expect(carrera({ tail: "relaxed", head: "release" })).toBe(true);
    expect(carrera({ tail: "release", head: "relaxed" })).toBe(true);
    expect(permitidas(celdaSpsc({ tail: "release", head: "release" }))).toEqual(
      new Set(["x=7"]),
    );
  });
});

test("every question has an answer among its options", () => {
  const todos = [
    ...(Object.keys(CAPITULOS_TORNASOL) as CapituloTornasol[]).map((c) =>
      CAPITULOS_TORNASOL[c](),
    ),
    pasosElegir(),
  ];
  for (const pasos of todos)
    for (const p of pasos.flatMap((x) => x.predice ?? []))
      expect(
        p.opciones.map((o) => o.id),
        p.pregunta,
      ).toContain(p.respuesta);
});

test("each question is answered by the execution it decides", () => {
  const respuesta = (c: CapituloTornasol) =>
    CAPITULOS_TORNASOL[c]().find((p) => p.predice)!.predice!.respuesta;
  expect(respuesta("sb-relaxed")).toBe("si");
  expect(respuesta("sb-seq-cst")).toBe("no");
  expect(respuesta("sb-acq-rel")).toBe("si");
  expect(respuesta("mp-relaxed")).toBe("si");
  expect(respuesta("mp-release")).toBe("no");
  expect(respuesta("dos-atomicos")).toBe("no");
  expect(respuesta("flecha-tail")).toBe("si");
  expect(respuesta("flecha-head")).toBe("si");
  expect(respuesta("flecha")).toBe("no");
});

test("the bench marks what the test gave", () => {
  expect(probar("bufer", "relaxed").logros).toEqual(["los-dos-viejos"]);
  expect(probar("bufer", "seq_cst").logros).toEqual(["orden-total"]);
  expect(probar("mensaje", "release-acquire").logros).toEqual(["publica"]);
  expect(probar("mensaje-normal", "relaxed").logros).toEqual(["carrera"]);
});

test("a signature reads like the result", () => {
  expect(firma(ejecuciones(bufer("relaxed"))[0]!)).toBe("r1=0, r2=0");
});
