import { expect, test } from "bun:test";
import {
  CASOS,
  FRAGMENTOS,
  ejecutar,
  guion,
  retosLogrados,
  type Capitulo,
} from "./meson-lenguaje";

test("+= gives birth to a new value and var1 stays as it was", () => {
  const t = ejecutar(FRAGMENTOS.inmutable);
  expect(t.error).toBeUndefined();
  expect(t.textos).toEqual({ var1: "[1, 2, 3]", var2: "[1, 2, 3, 4]" });
  const [uno, dos, tres] = t.eventos;
  const de = (e: typeof uno, n: string) =>
    e!.variables.find((v) => v.nombre === n)!.valor;
  expect(de(dos, "var2")).toBe(de(uno, "var1"));
  expect(de(tres, "var2")).not.toBe(de(tres, "var1"));
  expect(tres!.nuevos).toEqual([de(tres, "var2")]);
});

test("strings: format, f-strings, paths and the literal arroba", () => {
  const t = ejecutar(FRAGMENTOS.cadenas);
  expect(t.datos["a"]).toBe("hay 3 archivos");
  expect(t.datos["b"]).toBe("hay 3 archivos");
  expect(t.datos["c"]).toBe("hay @n@ archivos");
  expect(t.datos["ruta"]).toBe("include/motor");
});

test("the loop of the article ends as the article says", () => {
  const t = ejecutar(FRAGMENTOS.bucle);
  expect(t.textos["fuentes"]).toBe("['main.cpp', 'gzip.cpp', 'lz4.cpp']");
  expect(t.textos["banderas"]).toBe("['-DCON_gzip', '-DCON_lz4']");
});

test("an = inside the loop keeps only the last one, without a word", () => {
  const t = ejecutar(FRAGMENTOS.pisar);
  expect(t.error).toBeUndefined();
  expect(t.textos["banderas"]).toBe("['-DCON_lz4']");
});

test("files() remembers its folder, and subdir enters and comes back", () => {
  const t = ejecutar(FRAGMENTOS.carpetas);
  expect(t.objetivos[0]!.fuentes).toEqual([
    "main.cpp",
    "src/motor.cpp",
    "src/tabla.cpp",
  ]);
  expect(t.eventos.at(-1)!.recorrido).toEqual([
    "meson.build",
    "src/meson.build",
    "meson.build",
  ]);
});

test("a plain string looks in the folder that uses it, and fails", () => {
  const t = ejecutar(FRAGMENTOS.cadenaSuelta);
  expect(t.error?.mensaje).toContain("motor.cpp");
  expect(t.error?.archivo).toBe("meson.build");
});

test("using a variable before its subdir is an error: order matters", () => {
  const t = ejecutar(FRAGMENTOS.desordenado);
  expect(t.error?.mensaje).toContain("fuentes");
  expect(t.error?.linea).toBe(0);
});

test("the folders can only go down, and each one runs once", () => {
  const arriba = ejecutar({ "meson.build": "subdir('..')" });
  expect(arriba.error?.mensaje).toContain("..");
  const dos = ejecutar({
    "meson.build": "subdir('a')\nsubdir('a')",
    "a/meson.build": "x = 1",
  });
  expect(dos.error?.linea).toBe(1);
});

test("what is forbidden stops the model, each with its own message", () => {
  for (const c of CASOS)
    expect(ejecutar(c.fuente).error === undefined, c.id).toBe(c.pasa === true);
  const sintaxis = ejecutar("x = 1\ndef f():");
  expect(sintaxis.eventos.length).toBe(1);
  expect(sintaxis.eventos[0]!.variables).toEqual([]);
  const append = ejecutar("a = [1]\na.append(2)");
  expect(append.eventos.length).toBe(2);
  expect(append.error?.linea).toBe(1);
});

test("conditions only take booleans", () => {
  expect(ejecutar("s = 'a'\nif s\nendif").error).toBeDefined();
  expect(
    ejecutar(
      "s = 'a'\nif s != ''\n  t = 1\nelif s == 'b'\n  t = 2\nelse\n  t = 3\nendif",
    ).datos["t"],
  ).toBe(1);
});

test("the rest of the subset: dicts, index, in, ternary, message", () => {
  const t = ejecutar(
    [
      "d = {'c': 1, 'cpp': 2}",
      "a = ['x', 'y']",
      "b = a[1]",
      "c = d['cpp']",
      "e = 'x' in a and 'c' in d",
      "f = e ? 'si' : 'no'",
      "g = 'a b c'.split()",
      "h = ', '.join(['x', 'y'])",
      "i = []",
      "foreach k, v : d",
      "  if k == 'c'",
      "    continue",
      "  endif",
      "  i += k",
      "endforeach",
      "message('i:', i)",
    ].join("\n"),
  );
  expect(t.error).toBeUndefined();
  expect(t.datos["b"]).toBe("y");
  expect(t.datos["c"]).toBe(2);
  expect(t.datos["f"]).toBe("si");
  expect(t.textos["g"]).toBe("['a', 'b', 'c']");
  expect(t.datos["h"]).toBe("x, y");
  expect(t.textos["i"]).toBe("['cpp']");
  expect(t.eventos.at(-1)!.salida).toEqual(["Message: i: ['cpp']"]);
});

test("break outside a loop is an error, not a crash", () => {
  expect(ejecutar("break").error?.mensaje).toContain("foreach");
});

test("the model stops a loop too long to show", () => {
  const t = ejecutar(
    "foreach a : range(100)\nforeach b : range(100)\nx = 1\nendforeach\nendforeach",
  );
  expect(t.error?.mensaje).toContain("modelo");
});

test("every prediction's answer is what the interpreter computes", () => {
  const capitulos: Capitulo[] = [
    "valores",
    "cadenas",
    "bucle",
    "pisar",
    "carpetas",
    "prohibido",
  ];
  for (const c of capitulos) {
    const preguntas = guion(c).filter((p) => p.predice);
    expect(preguntas.length, c).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(p.predice!.opciones, c).toContain(p.predice!.respuesta);
  }
  const var1 = guion("valores").find((p) => p.predice)!.predice!;
  expect(var1.respuesta).toBe(ejecutar(FRAGMENTOS.inmutable).textos["var1"]!);
});

test("a prediction does not show its answer on stage", () => {
  const paso = guion("valores").find((p) => p.predice)!;
  expect(paso.evento?.variables.map((v) => v.nombre)).toEqual(["var1", "var2"]);
  expect(paso.evento?.valores.length).toBe(1);
});

test("every scripted line exists", () => {
  for (const c of [
    "valores",
    "cadenas",
    "bucle",
    "pisar",
    "carpetas",
    "prohibido",
  ] as const)
    for (const p of guion(c))
      if (p.linea !== undefined) expect(p.codigo[p.linea]).toBeDefined();
});

test("the free stage's challenges read the run", () => {
  const f = "a = ['x']\na += 'y'\na += 'z'\nmessage(a)";
  expect(retosLogrados(f, ejecutar(f)).sort()).toEqual(["mensaje", "tres"]);
  const b = "b = []\nforeach n : ['x', 'y']\n  b += f'-D@n@'\nendforeach";
  expect(retosLogrados(b, ejecutar(b))).toContain("bucle");
  expect(retosLogrados('x = "a"', ejecutar('x = "a"'))).toEqual(["error"]);
});

test("foreach walks a dictionary in the order it was written, keys() sorted", () => {
  const t = ejecutar(
    [
      "d = {'rapido': 1, 'lento': 2, 'a': 3}",
      "foreach k, v : d",
      "  message(k)",
      "endforeach",
      "message(d.keys())",
    ].join("\n"),
  );
  expect(t.eventos.at(-1)!.salida).toEqual([
    "Message: rapido",
    "Message: lento",
    "Message: a",
    "Message: ['a', 'lento', 'rapido']",
  ]);
});

test("message, warning, assert and error print what Meson printed", () => {
  const ok = ejecutar(
    "b = ['-DA']\nmessage('banderas:', b)\nmessage({'a': 1, 'b': true})\nwarning('aviso')",
  );
  expect(ok.eventos.at(-1)!.salida).toEqual([
    "Message: banderas: ['-DA']",
    "Message: {'a' : 1, 'b' : true}",
    "meson.build:4: WARNING: aviso",
  ]);
  const a = ejecutar("b = [1]\nassert(b.length() == 3, 'tres')");
  expect(a.error!.mensaje).toBe("meson.build:2:0: ERROR: Assert failed: tres");
  expect(ejecutar("error('falta algo')").error!.mensaje).toBe(
    "meson.build:1:0: ERROR: Problem encountered: falta algo",
  );
  expect(a.eventos.at(-1)!.errorReal).toBe(true);
});

test("subdir twice or upwards says what Meson said", () => {
  const arbol = (raiz: string) => ({
    "meson.build": raiz,
    "src/meson.build": "x = 1",
  });
  expect(ejecutar(arbol("subdir('src')\nsubdir('src')")).error!.mensaje).toBe(
    'meson.build:2:0: ERROR: Tried to enter directory "src", which has already been visited.',
  );
  expect(ejecutar(arbol("subdir('..')")).error!.mensaje).toBe(
    "meson.build:1:0: ERROR: Subdir contains ..",
  );
});

test("arrays are flattened and kwargs reach the target, as in Meson", () => {
  const t = ejecutar(
    [
      "extra = ['c.cpp']",
      "executable('app', 'main.cpp', ['a.cpp', extra], cpp_args: ['-DK'])",
      "comunes = {'install': true, 'cpp_args': ['-DM']}",
      "executable('leer', 'leer.cpp', kwargs: comunes)",
    ].join("\n"),
  );
  expect(t.objetivos[0]!.fuentes).toEqual(["main.cpp", "a.cpp", "c.cpp"]);
  expect(t.objetivos[1]!.argumentos).toEqual({
    install: "true",
    cpp_args: "['-DM']",
  });
});

test("host_machine, meson and the compiler answer for the machine", () => {
  const f = "host_machine.system() == 'linux' ? 'a' : 'b'";
  expect(ejecutar(`x = ${f}`).textos["x"]).toBe("'b'");
  expect(
    ejecutar(`x = ${f}`, { sistema: "linux", cpu: "x86_64", compilador: "gcc" })
      .textos["x"],
  ).toBe("'a'");
  const t = ejecutar(
    "project('x', 'cpp', version: '1.0.0')\nv = meson.project_version()\nc = meson.get_compiler('cpp').get_id()",
  );
  expect(t.textos["v"]).toBe("'1.0.0'");
  expect(t.textos["c"]).toBe("'clang'");
});

test("the new chapters ask what the interpreter decided", () => {
  const preguntas = (c: Capitulo) =>
    guion(c)
      .filter((p) => p.predice)
      .map((p) => p.predice!.respuesta);
  for (const c of [
    "doce",
    "tipos",
    "metodos",
    "objetos",
    "condiciones",
    "foreach",
    "llamar",
    "mensajes",
    "compresor",
  ] as const)
    for (const p of guion(c)) {
      if (!p.predice) continue;
      expect(p.predice.opciones).toContain(p.predice.respuesta);
    }
  expect(preguntas("doce")).toEqual(["11"]);
  expect(preguntas("tipos")).toEqual(["diccionario"]);
  expect(preguntas("metodos")).toEqual(["true", "'b.cpp'"]);
  expect(preguntas("objetos")).toEqual(["clang"]);
  expect(preguntas("condiciones")).toEqual([
    "mac.cpp",
    "linux.cpp",
    "error al configurar",
  ]);
  expect(preguntas("foreach")).toEqual(["0, 2"]);
  expect(preguntas("llamar")).toEqual(["3"]);
  expect(preguntas("mensajes")).toEqual(["Se detiene con un error"]);
  expect(preguntas("compresor")).toEqual(["['-DCON_gzip', '-DCON_lz4']"]);
});
