import { expect, test } from "bun:test";
import {
  DECLARADOS,
  ETAPAS,
  MAPAS,
  OPCIONES,
  TEMAS,
  buscaDatos,
  copiados,
  dist,
  generarPc,
  guionDatos,
  guionDist,
  guionFunciones,
  guionPartes,
  guionPc,
  guionPlan,
  instalarData,
  instalarSubdir,
  arranca,
  destino,
  guionDestdir,
  guionDonde,
  guionQue,
  guionRpath,
  instalados,
  partes,
  quedan,
  rutaCompilada,
  type Opciones,
} from "./meson-instalacion";

const con = (o: Partial<Opciones> = {}): Opciones => ({ ...OPCIONES, ...o });
const de = (id: string) => DECLARADOS.find((d) => d.id === id)!;

test("nothing is installed unless it is asked for", () => {
  expect(destino(de("prueba"), con())).toBeUndefined();
  expect(quedan().map((d) => d.id)).toContain("prueba");
  expect(quedan().map((d) => d.id)).toContain("build.ninja");
  expect(instalados().map((d) => d.id)).not.toContain("prueba");
});

test("each file lands where the topic says", () => {
  const o = con({ prefix: "/usr/local" });
  expect(destino(de("saluda"), o)).toBe("/usr/local/bin/saluda");
  expect(destino(de("libsaludo.a"), o)).toBe("/usr/local/lib/libsaludo.a");
  expect(destino(de("saludo.hpp"), o)).toBe(
    "/usr/local/include/saludo/saludo.hpp",
  );
  expect(destino(de("saludos.txt"), o)).toBe(
    "/usr/local/share/saludo/saludos.txt",
  );
  expect(destino(de("saludo.pc"), o)).toBe(
    "/usr/local/lib/pkgconfig/saludo.pc",
  );
  expect(destino(de("saluda.1"), o)).toBe("/usr/local/share/man/man1/saluda.1");
});

test("the prefix moves everything, and libdir follows the platform", () => {
  expect(destino(de("saluda"), con({ prefix: "/opt/saludo" }))).toBe(
    "/opt/saludo/bin/saluda",
  );
  expect(destino(de("libsaludo.a"), con({ libdir: "lib64" }))).toBe(
    "/usr/local/lib64/libsaludo.a",
  );
});

test("an absolute install_dir ignores the prefix, but not DESTDIR", () => {
  const conf = de("saludo.conf");
  expect(destino(conf, con({ prefix: "/opt/saludo" }))).toBe(
    "/etc/saludo.conf",
  );
  expect(destino(conf, con({ destdir: "/tmp/paquete" }))).toBe(
    "/tmp/paquete/etc/saludo.conf",
  );
});

test("DESTDIR goes in front of the whole path and is compiled into nothing", () => {
  const o = con({ prefix: "/usr", destdir: "/tmp/paquete" });
  expect(destino(de("saluda"), o)).toBe("/tmp/paquete/usr/bin/saluda");
  expect(rutaCompilada(o)).toBe("/usr/share/saludo");
  expect(rutaCompilada(con({ prefix: "/opt/saludo" }))).toBe(
    "/opt/saludo/share/saludo",
  );
});

test("a path reads by parts, and the parts add up to it", () => {
  const o = con({ prefix: "/usr", destdir: "/tmp/paquete" });
  for (const d of instalados()) {
    const ps = partes(d, o)!;
    expect(ps.map((p) => p.texto).join(""), d.id).toBe(destino(d, o)!);
  }
  expect(partes(de("saluda"), o)!.map((p) => p.clase)).toEqual([
    "destdir",
    "prefix",
    "carpeta",
    "archivo",
  ]);
});

test("a static library is inside the program; a shared one is searched", () => {
  const base = { compartida: true, installRpath: false };
  expect(
    arranca({
      ...base,
      compartida: false,
      momento: "instalado",
      prefix: "/opt/saludo",
    }).arranca,
  ).toBe(true);
  expect(
    arranca({ ...base, momento: "build", prefix: "/opt/saludo" }).arranca,
  ).toBe(true);
  expect(
    arranca({ ...base, momento: "instalado", prefix: "/opt/saludo" }).arranca,
  ).toBe(false);
  expect(
    arranca({
      ...base,
      installRpath: true,
      momento: "instalado",
      prefix: "/opt/saludo",
    }).arranca,
  ).toBe(true);
  expect(
    arranca({ ...base, momento: "instalado", prefix: "/usr" }).arranca,
  ).toBe(true);
});

test("the build rpath is removed on install", () => {
  const b = arranca({
    compartida: true,
    installRpath: false,
    momento: "build",
    prefix: "/usr",
  });
  expect(b.rutas[0]).toBe("build/");
  const i = arranca({
    compartida: true,
    installRpath: false,
    momento: "instalado",
    prefix: "/usr",
  });
  expect(i.rutas).not.toContain("build/");
});

test("every prediction is the model's answer", () => {
  for (const pasos of [guionDonde(), guionDestdir(), guionRpath()]) {
    const preguntas = pasos.filter((p) => p.predice);
    expect(preguntas.length).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(p.predice!.opciones).toContain(p.predice!.respuesta);
  }
});

test("the chapter on what is installed asks by touching files", () => {
  const pregunta = guionQue().find((p) => p.toca)!;
  expect([...pregunta.toca!.respuesta].sort()).toEqual(
    instalados()
      .filter((d) => d.enBuild)
      .map((d) => d.id)
      .sort(),
  );
  expect(pregunta.viajan).toEqual([]);
  expect(guionQue().at(-1)!.viajan.length).toBe(instalados().length);
});

test("the DESTDIR chapter ends with the wrong prefix caught", () => {
  const pasos = guionDestdir();
  const malo = pasos.find((p) => p.opciones.prefix === "/tmp/paquete")!;
  expect(rutaCompilada(malo.opciones)).toContain("/tmp/paquete");
  expect(pasos.some((p) => p.opciones.destdir === "/tmp/paquete")).toBe(true);
});

test("install_subdir keeps the folder's name unless strip_directory", () => {
  const dir = "share/saludo";
  expect(
    instalarSubdir(TEMAS, "datos/temas", dir).map((a) => a.destino),
  ).toEqual([
    "share/saludo/temas/claro.css",
    "share/saludo/temas/oscuro/fondo.css",
  ]);
  expect(
    instalarSubdir(TEMAS, "datos/temas", dir, true).map((a) => a.destino),
  ).toEqual(["share/saludo/claro.css", "share/saludo/oscuro/fondo.css"]);
  expect(instalarData("datos/saludos.txt", dir, "hola.txt")).toBe(
    "share/saludo/hola.txt",
  );
});

test("a dry run copies nothing, and tags filter as Meson 1.12 tags them", () => {
  expect(copiados({ dryRun: true })).toEqual([]);
  expect(copiados()).toEqual(instalados().map((d) => d.id));
  expect(copiados({ tags: ["runtime"] })).toEqual(["saluda"]);
  expect(copiados({ tags: ["devel"] }).sort()).toEqual(
    ["libsaludo.a", "saludo.hpp", "saludo.pc"].sort(),
  );
  expect(copiados({ tags: ["runtime", "devel", "man"] })).not.toContain(
    "saludos.txt",
  );
});

test("the .pc is the one pkg.generate writes, and only prefix moves", () => {
  const pc = {
    nombre: "saludo",
    descripcion: "Saludos",
    version: "1.3.0",
    subdirs: "saludo",
  };
  const opt = generarPc(con({ prefix: "/opt/saludo" }), pc);
  expect(opt).toEqual([
    "prefix=/opt/saludo",
    "includedir=${prefix}/include",
    "libdir=${prefix}/lib",
    "",
    "Name: saludo",
    "Description: Saludos",
    "Version: 1.3.0",
    "Libs: -L${libdir} -lsaludo",
    "Cflags: -I${includedir}/saludo",
  ]);
  const usr = generarPc(con({ prefix: "/usr" }), pc);
  expect(usr.filter((l, k) => l !== opt[k])).toEqual(["prefix=/usr"]);
});

test("the program finds its data only where the compiled path exists", () => {
  expect(buscaDatos("build", OPCIONES).encuentra).toBe(false);
  expect(buscaDatos("instalado", OPCIONES).encuentra).toBe(true);
  const paquete = con({ prefix: "/usr", destdir: "/tmp/paquete" });
  expect(buscaDatos("paquete", paquete).encuentra).toBe(false);
  expect(buscaDatos("build", OPCIONES, "datos").encuentra).toBe(true);
});

test("meson dist stops where Meson 1.12 stops", () => {
  expect(dist({}).etapas.every((e) => e === "ok")).toBe(true);
  expect(dist({ cambios: true })).toMatchObject({
    falla: ETAPAS[0],
    tarball: false,
  });
  expect(dist({ cambios: true, allowDirty: true }).falla).toBeUndefined();
  expect(dist({ sinGit: true })).toMatchObject({
    falla: ETAPAS[2],
    tarball: true,
  });
  expect(dist({ fallaPrueba: true }).falla).toBe(ETAPAS[4]);
  expect(dist({ fallaPrueba: true }).etapas.at(-1)).toBe("pendiente");
  const sin = dist({ noTests: true, sinGit: true }).etapas;
  expect(sin.slice(2, 6)).toEqual(["salta", "salta", "salta", "salta"]);
  expect(sin.at(-1)).toBe("ok");
});

test("every map chapter's prediction is the model's answer", () => {
  for (const [nombre, guion] of Object.entries(MAPAS)) {
    const pasos = guion();
    expect(pasos.length, nombre).toBeGreaterThan(2);
    for (const p of pasos.filter((x) => x.predice)) {
      expect(p.predice!.opciones, nombre).toContain(p.predice!.respuesta);
      expect(new Set(p.predice!.opciones).size, nombre).toBe(
        p.predice!.opciones.length,
      );
    }
  }
  const respuestas = (g: () => { predice?: { respuesta: string } }[]) =>
    g()
      .filter((p) => p.predice)
      .map((p) => p.predice!.respuesta);
  expect(respuestas(guionPartes)).toEqual([
    "Solo saluda",
    "libsaludo.a, saludo.hpp y saludo.pc",
  ]);
  expect(respuestas(guionPlan)).toEqual(["Nada: solo lo anuncia"]);
  expect(respuestas(guionPc)).toEqual([
    "-I${includedir}/saludo",
    "Solo la primera",
  ]);
  expect(respuestas(guionDatos)).toEqual([
    "No los encuentra",
    "No los encuentra",
  ]);
  expect(respuestas(guionDist)).toEqual([ETAPAS[2], ETAPAS[4], ETAPAS[0]]);
  expect(respuestas(guionFunciones)).toEqual([
    "/usr/local/share/saludo/temas/claro.css",
    "/usr/local/share/saludo/oscuro/fondo.css",
  ]);
});
