import { expect, test } from "bun:test";
import {
  CONSTRUCCIONES,
  OPCIONES,
  banderasAvisos,
  cabeceraSinPlantilla,
  comandoAvisos,
  compilar,
  condiciones,
  configure,
  crear,
  editarDefecto,
  FILAS_CONF,
  guionAvisos,
  guionCambiar,
  guionConf,
  guionCuatro,
  guionDeclarar,
  guionFeature,
  guionPreguntar,
  valoresDe,
  listado,
  resolverFeature,
  setup,
  validar,
} from "./meson-declarar-opciones";

const por = (n: string) => OPCIONES.find((o) => o.nombre === n)!;

test("every prediction has its answer among its options", () => {
  for (const g of [
    guionCuatro(),
    guionDeclarar(),
    guionAvisos(),
    guionPreguntar(),
    guionFeature(),
    guionCambiar(),
    guionConf(),
  ])
    for (const p of g)
      if (p.predice) expect(p.predice.opciones).toContain(p.predice.respuesta);
});

test("each type checks its value as Meson does", () => {
  expect(validar(por("maximo"), "150")).toEqual({
    ok: false,
    error:
      'ERROR: Value 150 for option "maximo" is more than maximum value 100.',
  });
  expect(validar(por("maximo"), "0")).toMatchObject({ ok: false });
  expect(validar(por("maximo"), "100")).toEqual({ ok: true, valor: "100" });
  expect(validar(por("maximo"), "2.5")).toEqual({
    ok: false,
    error:
      'ERROR: Value string "2.5" for option "maximo" is not convertible to an integer.',
  });
  expect(validar(por("idioma"), "fr")).toEqual({
    ok: false,
    error:
      'ERROR: Value "fr" (of type "string") for option "idioma" is not one of the choices. Possible choices are (as string): "es", "en".',
  });
  expect(validar(por("metricas"), "True")).toEqual({ ok: true, valor: "true" });
  expect(validar(por("metricas"), "1")).toEqual({
    ok: false,
    error: 'ERROR: Option "metricas" value 1 is not boolean (true or false).',
  });
  expect(validar(por("juegos"), "uno,tres")).toEqual({
    ok: true,
    valor: "['uno', 'tres']",
  });
  expect(validar(por("juegos"), "")).toEqual({ ok: true, valor: "[]" });
  expect(validar(por("compresion"), "Enabled")).toMatchObject({ ok: false });
  expect(validar(por("compresion"), "enabled")).toEqual({
    ok: true,
    valor: "enabled",
  });
});

test("the prediction on 150 is answered by the same check", () => {
  const p = guionDeclarar().find((x) => x.predice)!;
  expect(p.predice!.respuesta).toBe("Lo rechaza");
});

test("the four builds get different values from one project", () => {
  expect(CONSTRUCCIONES.length).toBe(4);
  expect(new Set(CONSTRUCCIONES.map((c) => c.argumentos.join(" "))).size).toBe(
    4,
  );
});

test("warning_level gives more flags at each level", () => {
  expect(banderasAvisos("0")).toEqual([]);
  expect(banderasAvisos("1")).toEqual(["-Wall", "-Winvalid-pch"]);
  expect(banderasAvisos("2")).toEqual(["-Wall", "-Winvalid-pch", "-Wextra"]);
  expect(banderasAvisos("3")).toContain("-Wpedantic");
});

test("cpp_args from default_options replaces the environment's", () => {
  const base = { nivel: "1", werror: false, entorno: true } as const;
  expect(comandoAvisos({ ...base, origen: "ninguno" })).toContain("-DENTORNO");
  expect(comandoAvisos({ ...base, origen: "default_options" })).not.toContain(
    "-DENTORNO",
  );
  expect(comandoAvisos({ ...base, origen: "-D" })).toContain("-DPRUEBA");
  expect(comandoAvisos({ ...base, origen: "-D", werror: true })).toContain(
    "-Werror",
  );
});

test("debugoptimized has symbols but is not called debug", () => {
  expect(condiciones("debugoptimized")).toEqual({
    debug: true,
    esDebug: false,
  });
  expect(condiciones("release")).toEqual({ debug: false, esDebug: false });
  expect(condiciones("debug")).toEqual({ debug: true, esDebug: true });
});

test("a feature decides whether a dependency is looked for and required", () => {
  expect(resolverFeature("enabled", "auto", false)).toMatchObject({
    busca: true,
    falla: true,
  });
  expect(resolverFeature("enabled", "auto", true)).toMatchObject({
    usaZlib: true,
    falla: false,
  });
  expect(resolverFeature("disabled", "auto", true)).toMatchObject({
    busca: false,
    usaZlib: false,
  });
  expect(resolverFeature("auto", "auto", false)).toMatchObject({
    busca: true,
    falla: false,
  });
});

test("auto_features turns every auto into its value, but an explicit state wins", () => {
  expect(resolverFeature("auto", "enabled", false).falla).toBe(true);
  expect(resolverFeature("auto", "disabled", true).busca).toBe(false);
  expect(resolverFeature("enabled", "disabled", false).falla).toBe(true);
});

test("default_options is read once; configure and setup -D change the stored value", () => {
  const a = setup(crear(), ["-Didioma=en", "-Dmaximo=50"]);
  expect(a.guardado).toEqual({ idioma: "en", maximo: "50" });
  const b = compilar(editarDefecto(crear(), "60"));
  expect(b.guardado).toEqual({});
  const sinD = setup(crear(), []);
  expect(sinD.guardado.maximo).toBe("40");
  const c = compilar(editarDefecto(sinD, "60"));
  expect(c.guardado.maximo).toBe("40");
  expect(configure(c, ["-Dmaximo=80"]).guardado.maximo).toBe("80");
  expect(setup(c, ["-Dmaximo=90"]).guardado.maximo).toBe("90");
  expect(setup(c, ["-Dmaximo=90"]).guardado.idioma).toBe("es");
});

test("the listing shows what is stored", () => {
  const d = configure(setup(crear(), []), ["-Dmaximo=80"]);
  const l = listado(d);
  expect(l.find((x) => x.nombre === "maximo")).toEqual({
    nombre: "maximo",
    valor: "80",
    admite: "[>= 1, <= 100]",
  });
});

test("without a template the entries come sorted, one line each", () => {
  const l = cabeceraSinPlantilla(FILAS_CONF);
  expect(l.filter((x) => x.startsWith("#"))).toEqual([
    "#pragma once",
    '#define IDIOMA "es"',
    "#define MAXIMO 25",
    "#define METRICAS 0",
  ]);
  expect(l[1]).toBe(" * Autogenerated by the Meson build system.");
});

test("set with a false boolean gives #undef, set10 gives 0", () => {
  const con = (metodo: "set" | "set10") =>
    cabeceraSinPlantilla([{ nombre: "M", metodo, valor: false }]).at(-1);
  expect(con("set")).toBe("#undef M");
  expect(con("set10")).toBe("#define M 0");
});

test("an empty conf writes only the header of Meson", () => {
  const vacio = FILAS_CONF.map((f) => ({ ...f, metodo: "sin" as const }));
  expect(cabeceraSinPlantilla(vacio).some((l) => l.includes("#define"))).toBe(
    false,
  );
});

test("each build has its own values, from the same declarations", () => {
  const v = CONSTRUCCIONES.map(valoresDe);
  expect(v[0]).toEqual({
    buildtype: "debug",
    metricas: "false",
    maximo: "25",
    prefix: "el de la plataforma",
  });
  expect(v[1]!.buildtype).toBe("release");
  expect(v[2]!.maximo).toBe("100");
  expect(v[3]!.prefix).toBe("/usr");
});
