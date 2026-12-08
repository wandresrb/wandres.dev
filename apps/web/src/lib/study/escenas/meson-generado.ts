import type { Prediccion } from "./meson-bibliotecas";

interface PasoComun {
  texto: string;
  lineas?: readonly number[];
  predice?: Prediccion;
}

export interface Entrada {
  nombre: string;
  numero: number;
}

export const CANDIDATAS: readonly Entrada[] = [
  { nombre: "NO_ENCONTRADO", numero: 404 },
  { nombre: "PROHIBIDO", numero: 403 },
  { nombre: "OCUPADO", numero: 503 },
  { nombre: "TIMEOUT", numero: 504 },
  { nombre: "GONE", numero: 410 },
];

export const textoDe = (es: readonly Entrada[]) =>
  es.map((e) => `${e.nombre} ${e.numero}`);

export function generarEncabezado(es: readonly Entrada[]): string[] {
  return [
    "#pragma once",
    "enum class Error {",
    ...es.map((e) => `    ${e.nombre},`),
    "};",
    "inline int numero(Error e) {",
    "    switch (e) {",
    ...es.map((e) => `        case Error::${e.nombre}: return ${e.numero};`),
    "    }",
    "    return 0;",
    "}",
  ];
}

export interface PasoProblema extends PasoComun {
  enTexto: readonly Entrada[];
  aMano: readonly Entrada[];
  abierto?: boolean;
}

export const CODIGO_PROBLEMA = [
  "gen = executable('gen_errores', 'gen_errores.cpp')",
  "custom_target('errores',",
  "  input: 'errores.txt',",
  "  output: 'errores.hpp',",
  "  command: [gen, '@INPUT@', '@OUTPUT@'])",
];

export function guionProblema(): PasoProblema[] {
  const tres = CANDIDATAS.slice(0, 3);
  const cuatro = CANDIDATAS.slice(0, 4);
  return [
    {
      texto:
        "errores.txt es el único lugar donde se escribe un código. Un programa pequeño lee el texto y escribe errores.hpp: el enum, y la función que convierte cada valor a su número.",
      enTexto: tres,
      aMano: tres,
      lineas: [0],
    },
    {
      texto:
        "Alguien añade TIMEOUT 504 al texto y olvida copiar el encabezado a mano. ¿Cuántos códigos conoce el C++ copiado a mano?",
      enTexto: cuatro,
      aMano: tres,
      predice: {
        opciones: ["3", "4"],
        respuesta: String(tres.length),
        pista: "El encabezado copiado no se enteró del cambio.",
      },
    },
    {
      texto:
        "Tres. Dos fuentes de verdad, y un día dejan de coincidir sin que nada avise. Si el programa corre en el build, el encabezado se escribe de nuevo desde el texto.",
      enTexto: cuatro,
      aMano: tres,
      lineas: [0, 1, 2, 3, 4],
    },
    {
      texto:
        "Ahora tú. Marca los códigos de errores.txt y mira cómo cambia el encabezado generado. El copiado a mano se queda como estaba.",
      enTexto: tres,
      aMano: tres,
      abierto: true,
    },
  ];
}

export interface Llamada {
  entradas: readonly string[];
  salidas: readonly string[];
  elementos: readonly string[];
}

export type Expansion =
  | {
      ok: true;
      comando: readonly string[];
      sinPasar: readonly string[];
    }
  | { ok: false; error: string };

export const TOKENS: readonly { id: string; que: string }[] = [
  { id: "@INPUT@", que: "todas las entradas" },
  { id: "@INPUT0@", que: "la primera entrada" },
  { id: "@OUTPUT@", que: "todas las salidas" },
  { id: "@OUTPUT0@", que: "la primera salida" },
  { id: "@OUTPUT1@", que: "la segunda salida" },
  { id: "@OUTDIR@", que: "la carpeta de las salidas" },
  { id: "@BASENAME@", que: "la entrada, sin carpeta ni extensión" },
  { id: "@PLAINNAME@", que: "la entrada, sin carpeta" },
  { id: "@CURRENT_SOURCE_DIR@", que: "la carpeta del meson.build" },
];

const base = (f: string) => {
  const k = f.lastIndexOf(".");
  return k > 0 ? f.slice(0, k) : f;
};

export function expandir(ll: Llamada): Expansion {
  const ins = ll.entradas.map((e) => `../${e}`);
  const outs = [...ll.salidas];
  const fallo = (e: string): Expansion => ({ ok: false, error: `ERROR: ${e}` });
  const comando: string[] = [];
  const usadas = new Set<number>();
  for (const el of ll.elementos) {
    if (el === "@INPUT@") {
      comando.push(...ins);
      ins.forEach((_, k) => usadas.add(k));
      continue;
    }
    if (el === "@OUTPUT@") {
      comando.push(...outs);
      continue;
    }
    if (el.includes("@INPUT@") && ins.length > 1)
      return fallo(
        "Command has '@INPUT@' as part of a string and more than one input file",
      );
    if (el.includes("@OUTPUT@") && outs.length > 1)
      return fallo(
        "Command has '@OUTPUT@' as part of a string and more than one output file",
      );
    let texto = el;
    const entrada = /@INPUT(\d+)@/.exec(texto);
    if (entrada) {
      const k = Number(entrada[1]);
      if (k >= ins.length)
        return fallo(
          `Command cannot have '@INPUT${k}@' since there are only ${ins.length} inputs`,
        );
      usadas.add(k);
      texto = texto.replaceAll(`@INPUT${k}@`, ins[k]!);
    }
    const salida = /@OUTPUT(\d+)@/.exec(texto);
    if (salida) {
      const k = Number(salida[1]);
      if (k >= outs.length)
        return fallo(
          `Command cannot have '@OUTPUT${k}@' since there are only ${outs.length} outputs`,
        );
      texto = texto.replaceAll(`@OUTPUT${k}@`, outs[k]!);
    }
    for (const nombre of ["@BASENAME@", "@PLAINNAME@"]) {
      if (!texto.includes(nombre)) continue;
      if (ll.entradas.length > 1)
        return fallo(
          `Command cannot have '${nombre}' when there is more than one input file`,
        );
      const archivo = ll.entradas[0]!.split("/").at(-1)!;
      texto = texto.replaceAll(
        nombre,
        nombre === "@BASENAME@" ? base(archivo) : archivo,
      );
      usadas.add(0);
    }
    if (texto.includes("@INPUT@")) usadas.add(0);
    texto = texto
      .replaceAll("@INPUT@", ins[0] ?? "")
      .replaceAll("@OUTPUT@", outs[0] ?? "")
      .replaceAll("@OUTDIR@", ".")
      .replaceAll("@CURRENT_SOURCE_DIR@", "../");
    comando.push(texto);
  }
  return {
    ok: true,
    comando,
    sinPasar: ll.entradas.filter((_, k) => !usadas.has(k)),
  };
}

export function salidaValida(nombre: string): string | undefined {
  return nombre.includes("/")
    ? `ERROR: custom_target keyword argument "output" Output '${nombre}' must not contain a path segment.`
    : undefined;
}

export interface PasoArrobas extends PasoComun {
  llamada: Llamada;
  abierto?: boolean;
}

export const CODIGO_ARROBAS = (ll: Llamada) => [
  "custom_target('errores',",
  `  input: [${ll.entradas.map((e) => `'${e}'`).join(", ")}],`,
  `  output: [${ll.salidas.map((e) => `'${e}'`).join(", ")}],`,
  `  command: [gen, ${ll.elementos.map((e) => `'${e}'`).join(", ")}])`,
];

export const SOLA: Llamada = {
  entradas: ["errores.txt"],
  salidas: ["errores.hpp"],
  elementos: ["@INPUT@", "@OUTPUT@"],
};

export function guionArrobas(): PasoArrobas[] {
  const dos = { ...SOLA, entradas: ["errores.txt", "extra.txt"] };
  const sinPasar = expandir({ ...dos, elementos: ["@INPUT0@", "@OUTPUT@"] });
  const enCadena = expandir({ ...dos, elementos: ["--archivo=@INPUT@"] });
  return [
    {
      texto:
        "custom_target describe un paso: sus entradas, las salidas que el comando debe dejar y el comando, como una lista. Cada elemento es un argumento: no hay un intérprete en medio. Las cadenas con arrobas son sustituciones: Meson las cambia por rutas al escribir build.ninja.",
      llamada: SOLA,
      lineas: [1, 2, 3],
    },
    {
      texto:
        "Con dos entradas, '@INPUT@' se convierte en dos argumentos. Pero '--archivo=@INPUT@' no admite dos. ¿Qué pasa?",
      llamada: { ...dos, elementos: ["--archivo=@INPUT@", "@OUTPUT@"] },
      lineas: [3],
      predice: {
        opciones: ["Meson se queja", "Pasa los dos", "Pasa el primero"],
        respuesta: enCadena.ok ? "Pasa el primero" : "Meson se queja",
        pista: "¿Cómo se pegarían dos rutas dentro de una sola cadena?",
      },
    },
    {
      texto:
        "Meson se queja al configurar. Con una sola entrada, '--archivo=@INPUT@' sí funciona.",
      llamada: { ...dos, elementos: ["--archivo=@INPUT@", "@OUTPUT@"] },
      lineas: [3],
    },
    {
      texto:
        "Con '@INPUT0@' y dos entradas declaradas, ¿qué pasa con la segunda?",
      llamada: { ...dos, elementos: ["@INPUT0@", "@OUTPUT@"] },
      lineas: [3],
      predice: {
        opciones: [
          "Meson se queja",
          "Sigue siendo una dependencia, y el programa no la recibe",
        ],
        respuesta:
          sinPasar.ok && sinPasar.sinPasar.length
            ? "Sigue siendo una dependencia, y el programa no la recibe"
            : "Meson se queja",
        pista: "Mira las dos listas: lo declarado y lo que se pasa.",
      },
    },
    {
      texto:
        "No hay error. Si extra.txt cambia, el paso se repite, pero el programa nunca la recibe: el build corre sin error y falta la mitad de los datos. Es el fallo más callado de esta lista.",
      llamada: { ...dos, elementos: ["@INPUT0@", "@OUTPUT@"] },
      lineas: [3],
    },
    {
      texto:
        "Ahora tú. Elige cuántas entradas y salidas hay, y qué elementos lleva el comando. Los nombres de salida no admiten carpetas.",
      llamada: SOLA,
      abierto: true,
    },
  ];
}

export type Recibe = "par" | "par[1]";

export interface Orden {
  que: string;
  donde: "generador" | "biblioteca" | "app";
}

export function ordenes(r: Recibe): Orden[] {
  return [
    { que: "generar foo.cpp y foo.hpp", donde: "generador" },
    { que: "compilar foo.cpp", donde: "biblioteca" },
    { que: "armar libfoo.a", donde: "biblioteca" },
    ...(r === "par"
      ? [{ que: "compilar foo.cpp", donde: "app" } as const]
      : []),
    { que: "compilar main.cpp", donde: "app" },
    { que: "enlazar app", donde: "app" },
  ];
}

export const vecesFooCpp = (r: Recibe) =>
  ordenes(r).filter((o) => o.que === "compilar foo.cpp").length;

export interface PasoSalidas extends PasoComun {
  recibe: Recibe;
  resultado: boolean;
  abierto?: boolean;
}

export const CODIGO_SALIDAS = (r: Recibe) => [
  "par = custom_target(",
  "  output: ['foo.cpp', 'foo.hpp'],",
  "  input: 'foo.esquema',",
  "  command: [gen, '@INPUT@', '@OUTPUT0@', '@OUTPUT1@'])",
  "biblioteca = static_library('foo', par)",
  `executable('app', 'main.cpp', ${r}, link_with: biblioteca)`,
];

export function guionSalidas(): PasoSalidas[] {
  return [
    {
      texto:
        "Un custom_target puede dejar varias salidas. El objeto se usa como una lista, en el orden de output: par[0] es foo.cpp y par[1] es foo.hpp. La biblioteca recibe par entero, y compila el .cpp.",
      recibe: "par[1]",
      resultado: false,
      lineas: [1, 4],
    },
    {
      texto:
        "app necesita el encabezado. Le pasas par entero, y además link_with: biblioteca. ¿Cuántas veces se compila foo.cpp?",
      recibe: "par",
      resultado: false,
      lineas: [5],
      predice: {
        opciones: ["1", "2"],
        respuesta: String(vecesFooCpp("par")),
        pista: "Pasar un objeto a un ejecutable lo mete en su compilación.",
      },
    },
    {
      texto: `${vecesFooCpp("par")} veces: una para la biblioteca y otra para app. Pasar par entero mete el .cpp en la compilación de app. Nada falla, y se hace el trabajo dos veces.`,
      recibe: "par",
      resultado: true,
      lineas: [5],
    },
    {
      texto: `par[1] solo crea el orden y la búsqueda de encabezados. Ahora foo.cpp se compila ${vecesFooCpp("par[1]")} vez.`,
      recibe: "par[1]",
      resultado: true,
      lineas: [5],
    },
    {
      texto:
        "Si varios objetivos necesitan lo mismo, se junta en una dependencia: declare_dependency(sources: par[1], link_with: biblioteca). sources aquí es para encabezados: la documentación advierte que no se pongan fuentes compilables, porque se compilarían en cada objetivo que la use, y en C++ eso puede romper la regla de una sola definición.",
      recibe: "par[1]",
      resultado: true,
      lineas: [5],
    },
    {
      texto: "Ahora tú. Cambia lo que recibe app.",
      recibe: "par",
      resultado: true,
      abierto: true,
    },
  ];
}

export type Plantilla = "base" | "fijo";

export const SALIDAS_REGLA: Readonly<Record<Plantilla, readonly string[]>> = {
  base: ["@BASENAME@.pb.cc", "@BASENAME@.pb.h"],
  fijo: ["generado.cc"],
};

export const ENTRADAS_GENERATOR = ["uno.proto", "dos.proto", "tres.proto"];

export type ResultadoGenerator =
  { ok: true; archivos: readonly string[] } | { ok: false; error: string };

export function procesar(
  salidas: readonly string[],
  entradas: readonly string[],
  objetivo = "app",
): ResultadoGenerator {
  if (
    !salidas.every((s) => s.includes("@BASENAME@") || s.includes("@PLAINNAME@"))
  )
    return {
      ok: false,
      error:
        'ERROR: Every element of "output" must contain @BASENAME@ or @PLAINNAME@.',
    };
  return {
    ok: true,
    archivos: entradas.flatMap((e) => {
      const archivo = e.split("/").at(-1)!;
      return salidas.map(
        (s) =>
          `${objetivo}.p/${s.replaceAll("@BASENAME@", base(archivo)).replaceAll("@PLAINNAME@", archivo)}`,
      );
    }),
  };
}

export interface PasoGenerator extends PasoComun {
  plantilla: Plantilla;
  cuantas: number;
  abierto?: boolean;
}

export const CODIGO_GENERATOR = (p: Plantilla, n: number) => [
  "gen = generator(protoc,",
  `  output: [${SALIDAS_REGLA[p].map((s) => `'${s}'`).join(", ")}],`,
  "  arguments: ['@INPUT@', '@OUTPUT@'])",
  `generados = gen.process(${ENTRADAS_GENERATOR.slice(0, n)
    .map((e) => `'${e}'`)
    .join(", ")})`,
  "executable('app', 'main.cpp', generados)",
];

export function guionGenerator(): PasoGenerator[] {
  const seis = procesar(SALIDAS_REGLA.base, ENTRADAS_GENERATOR);
  const cuantos = seis.ok ? seis.archivos.length : 0;
  return [
    {
      texto:
        "Con treinta esquemas, escribir treinta objetivos es absurdo. generator define una regla sin aplicarla todavía, y process la aplica a cada entrada. output es una plantilla: usa @BASENAME@ para que cada entrada dé un nombre distinto.",
      plantilla: "base",
      cuantas: 2,
      lineas: [1, 3],
    },
    {
      texto:
        "La regla da dos salidas por entrada. Añades tres.proto, así que hay tres entradas. ¿Cuántos archivos genera?",
      plantilla: "base",
      cuantas: 3,
      lineas: [3],
      predice: {
        opciones: ["2", "3", "6"],
        respuesta: String(cuantos),
        pista: "Cada entrada da todas las salidas de la plantilla.",
      },
    },
    {
      texto: `${cuantos}: dos por cada entrada. Caen en una carpeta privada del objetivo que las usa, app.p/: solo sirven de entrada de ese objetivo, y no se instalan.`,
      plantilla: "base",
      cuantas: 3,
      lineas: [3, 4],
    },
    {
      texto:
        "Ahora tú. Cambia la plantilla de output y el número de entradas. Con un nombre fijo, todas las entradas escribirían el mismo archivo.",
      plantilla: "base",
      cuantas: 2,
      abierto: true,
    },
  ];
}
