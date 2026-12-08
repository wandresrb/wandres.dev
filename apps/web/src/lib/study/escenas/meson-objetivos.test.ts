import { expect, test } from "bun:test";
import {
  APP,
  MOTOR,
  conPaquete,
  construir,
  guion,
  probar,
  proyecto,
  recibe,
  sinPaquete,
  taller,
  HILOS,
} from "./meson-objetivos";

const salidas = (t: readonly { salida: string }[]) =>
  t.map((x) => x.salida).sort();

test("two programs listing the same sources compile them twice", () => {
  const t = construir(proyecto("repetido"));
  expect(t.compilar).toBe(6);
  expect(t.enlazar).toBe(2);
  expect(t.tareas.filter((x) => x.salida.endsWith("motor.o")).length).toBe(2);
});

test("a library compiles them once", () => {
  const t = construir(proyecto("estatica"));
  expect(t.compilar).toBe(4);
  expect(t.enlazar).toBe(3);
  expect(t.tareas.filter((x) => x.salida.endsWith("motor.o")).length).toBe(1);
});

test("editing a static library relinks every program", () => {
  const g = proyecto("estatica");
  g.construir();
  g.tocar("motor.cpp");
  expect(salidas(g.construir())).toEqual([
    "app",
    "libmotor.a",
    "motor.o",
    "test",
  ]);
});

test("a shared library with the same symbols relinks nobody", () => {
  const g = proyecto("compartida");
  g.construir();
  g.tocar("motor.cpp");
  const t = g.construir(Infinity, { igual: ["símbolos"] });
  expect(salidas(t)).toEqual(["libmotor.so", "motor.o", "símbolos"]);
});

test("a shared library whose symbols changed relinks both", () => {
  const g = proyecto("compartida");
  g.construir();
  g.tocar("motor.cpp");
  const t = g.construir();
  expect(salidas(t)).toContain("app");
  expect(salidas(t)).toContain("test");
});

test("without the package each program writes everything by hand", () => {
  const r = recibe(sinPaquete("app"));
  expect(r.rutas.get("include")).toBe("app");
  expect(r.banderas.get("-DMOTOR_API=2")).toBe("app");
  expect(r.enlaza.get("libmotor")).toBe("app");
  expect(probar(sinPaquete("app")).fase).toBe("listo");
});

test("a new need of the library breaks every program at link time", () => {
  const f = probar(sinPaquete("app"), true);
  expect(f.fase).toBe("enlazar");
  expect(f.mensaje).toContain("ilustrativo");
});

test("the package hands over everything, dependencies of dependencies too", () => {
  const app = conPaquete("app", [HILOS]);
  const r = recibe(app);
  expect(r.rutas.get("include")).toBe("motor_dep");
  expect(r.banderas.get("-DMOTOR_API=2")).toBe("motor_dep");
  expect(r.enlaza.get("libmotor")).toBe("motor_dep");
  expect(r.enlaza.get("-pthread")).toBe("threads");
  expect(probar(app, true).fase).toBe("listo");
});

test("compile_args reach who uses the package, never the library", () => {
  expect(recibe(MOTOR).banderas.size).toBe(0);
  expect(recibe(MOTOR).rutas.get("include")).toBe("motor");
  expect(recibe(APP).banderas.has("-DMOTOR_API=2")).toBe(true);
});

test("each missing piece fails in its own phase", () => {
  const con = (paquete: Parameters<typeof taller>[0]) =>
    probar(taller(paquete)).fase;
  expect(con({ ruta: false, bandera: true, enlace: true, hilos: true })).toBe(
    "compilar",
  );
  expect(con({ ruta: true, bandera: false, enlace: true, hilos: true })).toBe(
    "compilar",
  );
  expect(con({ ruta: true, bandera: true, enlace: false, hilos: true })).toBe(
    "enlazar",
  );
  expect(con({ ruta: true, bandera: true, enlace: true, hilos: true })).toBe(
    "listo",
  );
});

test("the scripts ask first, and their answers come from the model", () => {
  const repetido = guion("repetido");
  const dos = repetido.find((p) => p.predice?.opciones?.includes("2 veces"))!;
  expect(dos.predice!.respuesta).toBe("2 veces");
  const marcar = guion("objetivos").find((p) => p.predice?.marcar)!;
  expect([...marcar.predice!.marcar!].sort()).toEqual([
    "app",
    "libmotor.a",
    "motor.o",
    "test",
  ]);
  const declarar = guion("declarar").filter((p) => p.predice);
  expect(declarar.map((p) => p.predice!.respuesta)).toEqual([
    "Los dos",
    "Solo app.cpp y test.cpp",
  ]);
});

test("the count of pieces by hand drops to zero with the package", () => {
  const pasos = guion("declarar");
  expect(pasos[0]!.filas![0]!.celdas.filter((c) => c === "app").length).toBe(3);
  const ultimo = pasos.at(-1)!;
  expect(
    ultimo.filas!.flatMap((f) => f.celdas).filter((c) => c === "app"),
  ).toEqual([]);
});

test("every scripted line exists", () => {
  for (const c of ["repetido", "objetivos", "declarar"] as const)
    for (const p of guion(c))
      for (const l of p.lineas) expect(p.codigo[l]).toBeDefined();
});

test("the two chapters of the targets script keep every step", () => {
  expect(guion("repetido").length + guion("objetivos").length).toBe(9);
  expect(guion("repetido").every((p) => p.proyecto === "repetido")).toBe(true);
});
