import {
  GrafoBuild,
  type Archivo,
  type Regla,
  type Tarea,
} from "./meson-grafo";
import type { Estado, Flecha } from "./meson-ninja";

export type EstadoGen = Estado | "roto" | "igual";
export type FlechaGen = Flecha & { clase?: "implicita" | "orden" };

export type Primero = "generar" | "compilar";

const ARCHIVOS_SERVIDOR: readonly Archivo[] = [
  { id: "gen.cpp", clase: "fuente" },
  { id: "errores.txt", clase: "fuente" },
  { id: "main.cpp", clase: "fuente" },
  { id: "gen", clase: "herramienta" },
  { id: "errores.hpp", clase: "generado" },
  { id: "main.o", clase: "objeto" },
  { id: "servidor", clase: "programa" },
];

export function proyectoServidor(opciones: {
  declarada: boolean;
  primero?: Primero;
}) {
  const herramienta: Regla = {
    salida: "gen",
    regla: "cxx",
    comando: "c++ -std=c++23",
    entradas: ["gen.cpp"],
  };
  const generar: Regla = {
    salida: "errores.hpp",
    regla: "gen",
    comando: "gen errores.txt errores.hpp",
    entradas: ["errores.txt", "gen"],
    restat: true,
  };
  const compilar: Regla = {
    salida: "main.o",
    regla: "cxx",
    comando: "c++ -std=c++23",
    entradas: ["main.cpp"],
    lee: ["errores.hpp"],
    ...(opciones.declarada ? { orden: ["errores.hpp"] } : {}),
  };
  const enlazar: Regla = {
    salida: "servidor",
    regla: "link",
    comando: "c++",
    entradas: ["main.o"],
  };
  return new GrafoBuild(
    ARCHIVOS_SERVIDOR,
    (opciones.primero ?? "generar") === "generar"
      ? [herramienta, generar, compilar, enlazar]
      : [compilar, herramienta, generar, enlazar],
  );
}

export const ARCHIVOS_ORDEN: readonly Archivo[] = [
  { id: "datos.txt", clase: "fuente" },
  { id: "herramienta", clase: "herramienta" },
  { id: "salida.cpp", clase: "fuente" },
  { id: "otra.cpp", clase: "fuente" },
  { id: "generado.hpp", clase: "generado" },
  { id: "salida.o", clase: "objeto" },
  { id: "otra.o", clase: "objeto" },
  { id: "app", clase: "programa" },
];

export const BUILD_ORDEN = [
  "rule gen",
  "  command = ./gen $in $out",
  "  restat = 1",
  "build generado.hpp: gen datos.txt",
  "build salida.o: cxx salida.cpp | herramienta || generado.hpp",
  "build otra.o: cxx otra.cpp || generado.hpp",
  "build app: link salida.o otra.o",
];

export function proyectoOrden() {
  return new GrafoBuild(ARCHIVOS_ORDEN, [
    {
      salida: "generado.hpp",
      regla: "gen",
      comando: "./gen",
      entradas: ["datos.txt"],
      restat: true,
    },
    {
      salida: "salida.o",
      regla: "cxx",
      comando: "c++",
      entradas: ["salida.cpp"],
      implicitas: ["herramienta"],
      orden: ["generado.hpp"],
      lee: ["generado.hpp"],
    },
    {
      salida: "otra.o",
      regla: "cxx",
      comando: "c++",
      entradas: ["otra.cpp"],
      orden: ["generado.hpp"],
    },
    {
      salida: "app",
      regla: "link",
      comando: "c++",
      entradas: ["salida.o", "otra.o"],
    },
  ]);
}

export function flechasDe(g: GrafoBuild): FlechaGen[] {
  return g.reglas.flatMap((r) => {
    const leidas = g.descubiertas(r.salida);
    return [
      ...r.entradas.map((de) => ({ de, a: r.salida })),
      ...(r.implicitas ?? []).map((de) => ({
        de,
        a: r.salida,
        clase: "implicita" as const,
      })),
      ...(r.orden ?? [])
        .filter((de) => !leidas.includes(de))
        .map((de) => ({ de, a: r.salida, clase: "orden" as const })),
      ...leidas.map((de) => ({ de, a: r.salida, descubierta: true })),
    ];
  });
}

export function estadosDe(
  g: GrafoBuild,
  marcas: Readonly<Record<string, EstadoGen>> = {},
): Record<string, EstadoGen> {
  const estados: Record<string, EstadoGen> = {};
  for (const a of g.archivos)
    estados[a.id] = marcas[a.id] ?? (g.existe(a.id) ? "listo" : "ausente");
  return estados;
}

export function marcasDe(tareas: readonly Tarea[]) {
  return Object.fromEntries(
    tareas.map((t) => [
      t.salida,
      (t.fallo ? "roto" : t.igual ? "igual" : "hecho") as EstadoGen,
    ]),
  );
}

export type Prediccion =
  | { tipo: "marcar"; respuesta: readonly string[]; pista: string }
  | {
      tipo: "elegir";
      opciones: readonly string[];
      respuesta: string;
      pista: string;
    };

export interface PasoGen {
  texto: string;
  estados: Readonly<Record<string, EstadoGen>>;
  flechas: readonly FlechaGen[];
  ocultos: readonly string[];
  lineas: readonly number[];
  predice?: Prediccion;
  tareas?: readonly Tarea[];
  j?: number;
  abierto?: boolean;
  declarada: boolean;
}

export const codigoMeson = (declarada: boolean) => [
  "gen = executable('gen', 'gen.cpp',",
  "  native: true)",
  "",
  "errores_hpp = custom_target('errores',",
  "  input: 'errores.txt',",
  "  output: 'errores.hpp',",
  "  command: [gen, '@INPUT@', '@OUTPUT@'])",
  "",
  declarada
    ? "executable('servidor', 'main.cpp', errores_hpp)"
    : "executable('servidor', 'main.cpp')",
];

export const salidas = (tareas: readonly Tarea[]) =>
  tareas.map((t) => t.salida);

const lista = (ids: readonly string[]) =>
  ids.length > 1
    ? `${ids.slice(0, -1).join(", ")} y ${ids.at(-1)}`
    : (ids[0] ?? "nada");

export function guionPaso(): PasoGen[] {
  const g = proyectoServidor({ declarada: true });
  const todos = g.archivos.map((a) => a.id);
  const paso = (
    texto: string,
    marcas: Readonly<Record<string, EstadoGen>>,
    lineas: readonly number[],
    resto: Partial<PasoGen> = {},
  ): PasoGen => ({
    texto,
    estados: estadosDe(g, marcas),
    flechas: flechasDe(g),
    ocultos: [],
    lineas,
    declarada: true,
    ...resto,
  });
  const parcial = (visibles: readonly string[]) => ({
    ocultos: todos.filter((id) => !visibles.includes(id)),
    flechas: flechasDe(g).filter(
      (f) => visibles.includes(f.de) && visibles.includes(f.a),
    ),
  });
  const pasos: PasoGen[] = [
    paso(
      "errores.txt es texto. Un programa, gen, lo lee y escribe errores.hpp. Con custom_target le dices a Meson qué entra, qué sale y qué orden correr. Meson no sabe qué hace el comando: solo lo conecta al grafo.",
      {},
      [3, 4, 5, 6],
      parcial(["errores.txt", "gen", "errores.hpp"]),
    ),
    paso(
      "gen se compila en este mismo build. Meson lo deduce porque aparece en command. native: true dice que corre en la máquina que compila.",
      {},
      [0, 1, 6],
      parcial(["gen.cpp", "errores.txt", "gen", "errores.hpp"]),
    ),
    paso(
      "errores_hpp está entre las fuentes del servidor. Por eso main.o espera al encabezado.",
      {},
      [8],
    ),
  ];
  const primera = g.construir();
  pasos.push(
    paso(
      `Primer build: ${lista(salidas(primera))}, en ese orden. Son ${primera.length} comandos, y el generador es uno más.`,
      marcasDe(primera),
      [],
      { tareas: primera, j: 2 },
    ),
  );
  const pregunta = (id: string, pista: string) => {
    g.tocar(id);
    const fuera = [...g.desactualizados().keys()];
    pasos.push(
      paso(
        `Editas ${id}. Toca lo que se va a rehacer.`,
        { [id]: "editado" },
        [],
        {
          predice: { tipo: "marcar", respuesta: fuera, pista },
        },
      ),
    );
    const hechas = g.construir();
    return { id, hechas };
  };
  const datos = pregunta("errores.txt", "Sigue las flechas desde errores.txt.");
  pasos.push(
    paso(
      `Corre el generador y lo que siga: ${lista(salidas(datos.hechas))}.`,
      marcasDe(datos.hechas),
      [4],
    ),
  );
  const fuente = pregunta(
    "main.cpp",
    "gen está río arriba de main.o. Las flechas solo van hacia abajo.",
  );
  pasos.push(
    paso(
      `Solo ${lista(salidas(fuente.hechas))}. El generador no corre: es la razón de haberlo metido en el grafo.`,
      marcasDe(fuente.hechas),
      [],
    ),
  );
  const herramienta = pregunta(
    "gen.cpp",
    "Si cambia el generador, cambia lo que escribe. Todo lo de abajo cae.",
  );
  pasos.push(
    paso(
      `Cae todo lo generado: ${lista(salidas(herramienta.hechas))}.`,
      marcasDe(herramienta.hechas),
      [0],
    ),
    paso(
      `Sin cambios, ninja corre ${g.construir().length} comandos. Un custom_target es un nodo como cualquier otro.`,
      {},
      [],
    ),
  );
  return pasos;
}

export function correrCarrera(
  declarada: boolean,
  j: number,
  primero: Primero,
): PasoGen {
  const g = proyectoServidor({ declarada, primero });
  const tareas = g.construir(j);
  const fallo = tareas.find((t) => t.fallo);
  const fin = Math.max(...tareas.map((t) => t.fin));
  return {
    texto: fallo
      ? `main.o arrancó sin ${fallo.fallo}: error del compilador. servidor no se enlaza.`
      : `${tareas.length} comandos en ${fin} turnos del modelo, sin errores.`,
    estados: estadosDe(g, marcasDe(tareas)),
    flechas: flechasDe(g),
    ocultos: [],
    lineas: [8],
    tareas,
    j,
    declarada,
  };
}

export const RESPUESTAS_CARRERA = ["Compila", "Falla main.o"] as const;

const desenlace = (p: PasoGen) =>
  p.tareas?.some((t) => t.fallo) ? "Falla main.o" : "Compila";

export function guionCarrera(): PasoGen[] {
  const antes = (j: number, primero: Primero) =>
    correrCarrera(false, j, primero);
  const unoBien = antes(1, "generar");
  const cuatro = antes(4, "generar");
  const unoMal = antes(1, "compilar");
  const limpio = proyectoServidor({ declarada: false });
  const pendiente = (p: PasoGen, texto: string, pista: string): PasoGen => ({
    ...p,
    texto,
    estados: estadosDe(limpio),
    tareas: [],
    predice: {
      tipo: "elegir",
      opciones: RESPUESTAS_CARRERA,
      respuesta: desenlace(p),
      pista,
    },
  });
  const otraVez = proyectoServidor({ declarada: false });
  otraVez.construir(4);
  const segunda = otraVez.construir(4);
  const declarada = correrCarrera(true, 4, "generar");
  return [
    {
      ...unoBien,
      texto:
        'Olvidas errores_hpp en las fuentes, pero main.cpp sigue haciendo #include "errores.hpp". Mira el grafo: ninguna flecha llega de errores.hpp a main.o. Meson no puede saber que ese archivo lo incluye.',
      estados: estadosDe(limpio),
      tareas: [],
    },
    {
      ...unoBien,
      texto:
        "Con un núcleo, y si Ninja toma primero el generador, todo sale bien. Por suerte: nada obliga a ese orden.",
    },
    pendiente(
      cuatro,
      "El mismo proyecto, en una máquina con cuatro núcleos. ¿Qué pasa?",
      "Con varios núcleos, Ninja arranca a la vez todo lo que tiene sus entradas listas. ¿Qué entradas declaró main.o?",
    ),
    {
      ...cuatro,
      texto:
        "main.o arrancó en el primer turno, cuando errores.hpp aún no existía. El depfile no salva esto: en un build limpio todavía no hay ninguno.",
    },
    pendiente(
      unoMal,
      "Ahora un núcleo, pero Ninja toma primero main.o. ¿Qué pasa?",
      "Un núcleo no ordena nada: main.o corre antes que gen.",
    ),
    {
      ...unoMal,
      texto:
        "También falla. El resultado depende del orden, no de los núcleos. Un build que a veces funciona es peor que uno que nunca funciona.",
    },
    {
      ...cuatro,
      texto: `Corres ninja otra vez. errores.hpp ya está, y ${lista(salidas(segunda))} terminan bien. Un fallo que desaparece al recompilar es la marca de una flecha que falta.`,
      estados: estadosDe(otraVez, marcasDe(segunda)),
      tareas: segunda,
    },
    {
      ...declarada,
      texto:
        "Añades errores_hpp a las fuentes. Aparece la flecha: errores.hpp debe estar antes de compilar. Con cuatro núcleos, main.o espera su turno.",
    },
    {
      ...declarada,
      texto:
        "Cambia los núcleos, quién va primero y la flecha. Con ella, ninguna combinación falla.",
      abierto: true,
    },
  ];
}

export function guionRestat(): PasoGen[] {
  const armar = () => {
    const g = proyectoServidor({ declarada: true });
    g.construir();
    g.tocar("errores.txt");
    return g;
  };
  const siempre = armar();
  const cuidadoso = armar();
  const paso = (
    g: GrafoBuild,
    texto: string,
    marcas: Readonly<Record<string, EstadoGen>>,
    resto: Partial<PasoGen> = {},
  ): PasoGen => ({
    texto,
    estados: estadosDe(g, marcas),
    flechas: flechasDe(g),
    ocultos: [],
    lineas: [],
    declarada: true,
    ...resto,
  });
  const editado = { "errores.txt": "editado" as const };
  const pasos = [
    paso(
      siempre,
      "Editas un comentario de errores.txt. El encabezado que debe salir es idéntico, letra por letra.",
      editado,
    ),
  ];
  const fuera = [...siempre.desactualizados().keys()];
  const reescribe = siempre.construir();
  pasos.push(
    paso(
      cuidadoso,
      "Primer generador: siempre reescribe el archivo. Toca lo que se rehace.",
      editado,
      {
        predice: {
          tipo: "marcar",
          respuesta: fuera,
          pista:
            "Ninja mira fechas. Un archivo reescrito tiene fecha nueva, aunque diga lo mismo.",
        },
      },
    ),
    paso(
      siempre,
      `${reescribe.length} comandos para producir lo mismo. El contenido no cambió, pero la fecha sí.`,
      marcasDe(reescribe),
    ),
  );
  const corte = cuidadoso.construir(Infinity, { igual: ["errores.hpp"] });
  pasos.push(
    paso(
      cuidadoso,
      "Segundo generador: compara antes de escribir, y si es igual no toca el archivo. Toca lo que se rehace.",
      editado,
      {
        predice: {
          tipo: "marcar",
          respuesta: salidas(corte),
          pista:
            "El generador tiene que correr para saberlo. Lo que sigue depende de la fecha de errores.hpp, ¿cambió?",
        },
      },
    ),
    paso(
      cuidadoso,
      `Solo ${lista(salidas(corte))}. Corrió, dejó la salida como estaba, y Ninja cortó el contagio ahí.`,
      marcasDe(corte),
    ),
    paso(
      cuidadoso,
      "Eso se llama restat: tras correr el comando, Ninja vuelve a mirar la salida. Meson lo pone en la regla de sus custom_target, así que comparar antes de escribir ya te sirve.",
      marcasDe(corte),
    ),
  );
  return pasos;
}

export function guionOrden(): PasoGen[] {
  const g = proyectoOrden();
  const paso = (
    texto: string,
    marcas: Readonly<Record<string, EstadoGen>>,
    lineas: readonly number[],
    resto: Partial<PasoGen> = {},
  ): PasoGen => ({
    texto,
    estados: estadosDe(g, marcas),
    flechas: flechasDe(g),
    ocultos: [],
    lineas,
    declarada: true,
    ...resto,
  });
  const clase = (c?: FlechaGen["clase"]) =>
    flechasDe(g).filter((f) => f.clase === c);
  const pasos = [
    paso(
      "Tres clases de flecha. Antes de la barra van las entradas de siempre: las recibe el comando en $in y, si cambian, la salida se rehace.",
      {},
      [4],
      { flechas: [...clase(undefined)] },
    ),
    paso(
      "Tras | va una dependencia implícita: herramienta. Si cambia, la salida se rehace, pero no aparece en $in. Sirve para un programa que el comando usa.",
      {},
      [4],
      { flechas: [...clase(undefined), ...clase("implicita")] },
    ),
    paso(
      "Tras || va una dependencia de orden: generado.hpp debe existir antes, pero por sí sola no rehace nada. Son las flechas de puntos finos.",
      {},
      [4, 5],
    ),
  ];
  const primera = g.construir();
  pasos.push(
    paso(
      `Primer build: ${primera[0]!.salida} corre primero, porque los dos objetos lo esperan. Es lo que necesita una cabecera generada: la primera vez debe existir.`,
      marcasDe(primera),
      [3, 4, 5],
      { tareas: primera, j: 2 },
    ),
    paso(
      "Después, el depfile dice quién la abrió: salida.cpp sí, otra.cpp no. La flecha de salida.o pasa a ser de las que rehacen. La de otra.o sigue siendo solo de orden.",
      {},
      [4, 5],
    ),
  );
  const pregunta = (id: string, pista: string) => {
    g.tocar(id);
    pasos.push(
      paso(
        `Editas ${id}. Toca lo que se va a rehacer.`,
        { [id]: "editado" },
        [],
        {
          predice: {
            tipo: "marcar",
            respuesta: [...g.desactualizados().keys()],
            pista,
          },
        },
      ),
    );
  };
  pregunta(
    "herramienta",
    "Una implícita rehace igual que una entrada. Sigue su flecha.",
  );
  const tras = g.construir();
  pasos.push(
    paso(
      `Se rehacen ${lista(salidas(tras))}. La herramienta no iba en $in, y aun así cuenta.`,
      marcasDe(tras),
      [4],
    ),
  );
  pregunta(
    "datos.txt",
    "otra.o solo pide que generado.hpp exista. Eso ya se cumple.",
  );
  const contagio = [...g.desactualizados().keys()];
  const hechas = g.construir();
  pasos.push(
    paso(
      `Caen ${lista(contagio)}. otra.o se queda: su flecha es solo de orden.`,
      marcasDe(hechas),
      [3, 4],
    ),
  );
  g.tocar("datos.txt");
  const vistas = [...g.desactualizados().keys()];
  const corte = g.construir(Infinity, { igual: ["generado.hpp"] });
  pasos.push(
    paso(
      `Última: restat = 1. Ninja cuenta con rehacer ${lista(vistas)}, pero tras correr vuelve a mirar la salida.`,
      { "datos.txt": "editado" },
      [2],
    ),
    paso(
      `Si generado.hpp quedó igual, corta ahí: solo corrió ${lista(salidas(corte))}.`,
      marcasDe(corte),
      [2],
    ),
  );
  return pasos;
}

export type Mecanismo =
  "configure_file" | "run_command" | "custom_target" | "generator";

export const FASES: Readonly<Record<Mecanismo, "configurar" | "compilar">> = {
  configure_file: "configurar",
  run_command: "configurar",
  custom_target: "compilar",
  generator: "compilar",
};

export const SALIDAS: Readonly<Record<Mecanismo, string>> = {
  configure_file: "config.h",
  run_command: "una cadena",
  custom_target: "errores.hpp",
  generator: "uno.pb.cc",
};

export type Evento =
  "setup" | "compilar" | "editar-datos" | "editar-esquema" | "cambiar-opcion";

const OBJETIVOS_DEL_GENERADOR = 2;

export function corren(evento: Evento): Readonly<Record<Mecanismo, number>> {
  const nada = {
    configure_file: 0,
    run_command: 0,
    custom_target: 0,
    generator: 0,
  };
  switch (evento) {
    case "setup":
    case "cambiar-opcion":
      return { ...nada, configure_file: 1, run_command: 1 };
    case "compilar":
      return {
        ...nada,
        custom_target: 1,
        generator: OBJETIVOS_DEL_GENERADOR,
      };
    case "editar-datos":
      return { ...nada, custom_target: 1 };
    case "editar-esquema":
      return { ...nada, generator: OBJETIVOS_DEL_GENERADOR };
  }
}

export interface PasoFase {
  texto: string;
  corren: Readonly<Record<Mecanismo, number>>;
  comando: string;
  viejo?: boolean;
  predice?: {
    opciones: readonly string[];
    respuesta: string;
    pista: string;
  };
}

export const CODIGO_FASES = [
  "conf = configuration_data()",
  "configure_file(output: 'config.h',",
  "  configuration: conf)",
  "",
  "fecha = run_command('leer', 'datos.txt')",
  "",
  "custom_target(input: 'datos.txt',",
  "  output: 'errores.hpp', …)",
  "",
  "gen = generator(protoc, …)",
  "app = executable('app', gen.process('uno.proto'))",
  "test = executable('test', gen.process('uno.proto'))",
];

const unico = (c: Readonly<Record<Mecanismo, number>>) =>
  (Object.keys(c) as Mecanismo[]).find((m) => c[m] > 0)!;

export function guionFases(): PasoFase[] {
  const mecanismos = Object.keys(FASES) as Mecanismo[];
  const datos = corren("editar-datos");
  const paso = (
    texto: string,
    evento: Evento,
    comando: string,
    resto: Partial<PasoFase> = {},
  ): PasoFase => ({ texto, corren: corren(evento), comando, ...resto });
  const sinCorrer = {
    configure_file: 0,
    run_command: 0,
    custom_target: 0,
    generator: 0,
  };
  return [
    paso(
      "Cuatro formas de producir algo. Lo que las separa es cuándo corren: arriba, al configurar; abajo, en el build. configure_file y run_command corren en meson setup.",
      "setup",
      "meson setup build",
    ),
    paso(
      "custom_target y generator solo dejaron una línea en build.ninja. Corren ahora. Sus programas ya pueden estar compilados: por eso un executable tuyo puede ser su comando, y el de configure_file no. Al configurar no se ha compilado nada.",
      "compilar",
      "ninja",
    ),
    paso(
      "generator corrió dos veces con el mismo uno.proto: sus salidas son privadas de cada objetivo. Si dos objetivos deben compartir un encabezado, o la salida se instala, usa custom_target.",
      "compilar",
      "ninja",
    ),
    {
      texto:
        "Editas datos.txt, que leen custom_target y run_command, y corres ninja. ¿Quién vuelve a correr?",
      corren: sinCorrer,
      comando: "ninja",
      predice: {
        opciones: mecanismos,
        respuesta: unico(datos),
        pista: "Solo lo que está en el grafo de Ninja se entera de un cambio.",
      },
    },
    paso(
      "custom_target, y solo él. run_command corrió al configurar y no creó ningún paso en el grafo, así que su resultado se queda viejo. Es el problema del inicio.",
      "editar-datos",
      "ninja",
      { viejo: true },
    ),
    {
      texto: "Ahora cambias una opción con meson configure. ¿Qué mitad corre?",
      corren: sinCorrer,
      comando: "meson configure build -Dmaximo=50",
      predice: {
        opciones: ["La de configurar", "La de compilar"],
        respuesta:
          FASES[unico(corren("cambiar-opcion"))] === "configurar"
            ? "La de configurar"
            : "La de compilar",
        pista: "Una opción solo se lee al configurar.",
      },
    },
    paso(
      "Si un archivo depende de otro archivo, va en el build. Si depende de cómo se configuró, va al configurar.",
      "cambiar-opcion",
      "meson configure build -Dmaximo=50",
    ),
  ];
}
