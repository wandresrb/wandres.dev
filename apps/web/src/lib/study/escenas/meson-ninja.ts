import {
  GrafoBuild,
  proyectoApp,
  type Archivo,
  type Regla,
  type Tarea,
} from "./meson-grafo";

export type Estado =
  "ausente" | "listo" | "editado" | "sucio" | "corriendo" | "hecho";

export type Capitulo =
  | "grafo"
  | "leer"
  | "contagio"
  | "cabeceras"
  | "paralelo"
  | "subgrafo"
  | "preguntar"
  | "regenera";

export interface Flecha {
  de: string;
  a: string;
  descubierta?: boolean;
}

export interface PasoNinja {
  texto: string;
  estados: Readonly<Record<string, Estado>>;
  flechas: readonly Flecha[];
  ocultos: readonly string[];
  lineas: readonly number[];
  predice?: { respuesta: readonly string[]; pista: string };
  tareas?: readonly Tarea[];
  ahora?: number;
  grafo?: DatosGrafo;
  codigo?: readonly string[];
  elegibles?: readonly string[];
  salida?: readonly string[];
  real?: boolean;
}

export interface DatosGrafo {
  archivos: readonly Archivo[];
  todas: readonly Flecha[];
}

export const BUILD_NINJA = [
  "rule cxx",
  "  command = c++ $flags -MD -MF $out.d -c $in -o $out",
  "  depfile = $out.d",
  "  deps = gcc",
  "rule link",
  "  command = c++ $in -o $out",
  "build main.o: cxx main.cpp",
  "build util.o: cxx util.cpp",
  "build otro.o: cxx otro.cpp",
  "build app: link main.o util.o otro.o",
];

export function flechasDe(g: GrafoBuild): Flecha[] {
  return [
    ...g.reglas.flatMap((r) => r.entradas.map((de) => ({ de, a: r.salida }))),
    ...g.reglas.flatMap((r) =>
      g.descubiertas(r.salida).map((de) => ({
        de,
        a: r.salida,
        descubierta: true,
      })),
    ),
  ];
}

export function estadosDe(
  g: GrafoBuild,
  marcas: Readonly<Record<string, Estado>> = {},
): Record<string, Estado> {
  const estados: Record<string, Estado> = {};
  for (const a of g.archivos)
    estados[a.id] = marcas[a.id] ?? (g.existe(a.id) ? "listo" : "ausente");
  return estados;
}

const marcar = (ids: Iterable<string>, estado: Estado) =>
  Object.fromEntries([...ids].map((id) => [id, estado]));

function guionGrafo(): PasoNinja[] {
  const g = proyectoApp();
  const todas = flechasDe(g);
  const estados = estadosDe(g);
  const paso = (
    texto: string,
    salidas: readonly string[],
    lineas: readonly number[],
  ): PasoNinja => {
    const flechas = todas.filter((f) => salidas.includes(f.a));
    const vistos = new Set(flechas.flatMap((f) => [f.de, f.a]));
    return {
      texto,
      estados,
      flechas,
      lineas,
      ocultos: g.archivos.filter((a) => !vistos.has(a.id)).map((a) => a.id),
    };
  };
  const hasta = ["main.o", "util.o", "otro.o", "app"];
  return [
    paso(
      "Este es un build.ninja entero. Todavía no hay nada que construir: una regla solo da nombre a un comando.",
      [],
      [0, 1, 4, 5],
    ),
    paso(
      "Cada línea build es una flecha. Se lee: para producir main.o, usa la regla cxx con main.cpp.",
      hasta.slice(0, 1),
      [6],
    ),
    paso("Otra sentencia, otra flecha.", hasta.slice(0, 2), [7]),
    paso("Y otra.", hasta.slice(0, 3), [8]),
    paso(
      "La última une los tres objetos en el programa. Un comando puede leer varios archivos.",
      hasta,
      [9],
    ),
    paso(
      "Eso es un grafo: archivos unidos por comandos. Las flechas van en un solo sentido y ningún archivo se necesita a sí mismo: es dirigido y acíclico.",
      hasta,
      [6, 7, 8, 9],
    ),
  ];
}

function guionContagio(): PasoNinja[] {
  const g = proyectoApp();
  g.construir();
  const paso = (
    texto: string,
    marcas: Readonly<Record<string, Estado>>,
    lineas: readonly number[] = [],
    resto: Partial<PasoNinja> = {},
  ): PasoNinja => ({
    texto,
    estados: estadosDe(g, marcas),
    flechas: flechasDe(g).filter((f) => !f.descubierta),
    ocultos: ["util.hpp"],
    lineas,
    ...resto,
  });
  const pasos = [
    paso(
      "Todo compilado. Ninja no guarda un estado aparte: mira la fecha de cada archivo.",
      {},
    ),
  ];
  g.tocar("util.cpp");
  const editado = { "util.cpp": "editado" as const };
  const fuera = [...g.desactualizados().keys()];
  pasos.push(
    paso("Editas util.cpp. Toca lo que se va a rehacer.", editado, [], {
      predice: {
        respuesta: fuera,
        pista:
          "Sigue las flechas desde util.cpp. Solo se rehace lo que queda río abajo.",
      },
    }),
  );
  pasos.push(
    paso(
      "util.cpp es más nuevo que util.o: ese objeto está desactualizado.",
      { ...editado, "util.o": "sucio" },
      [7],
    ),
    paso(
      "app depende de util.o, que se va a rehacer: también cae. Es un contagio que solo avanza en el sentido de las flechas.",
      { ...editado, "util.o": "sucio", app: "sucio" },
      [9],
    ),
    paso(
      "main.o y otro.o siguen siendo más nuevos que sus fuentes, y nada de lo que necesitan cambia. Se quedan.",
      { ...editado, "util.o": "sucio", app: "sucio" },
    ),
  );
  const [compilar, enlazar] = g.construir();
  pasos.push(
    paso(
      "Corre un comando de compilar.",
      { "util.o": "corriendo", app: "sucio" },
      [7],
    ),
    paso(
      "Y uno de enlazar. Dos comandos de cuatro: eso es lo que evita rehacer trabajo.",
      { [compilar!.salida]: "hecho", [enlazar!.salida]: "hecho" },
      [9],
    ),
  );
  g.cambiarComando("cxx", "c++ -std=c++23 -Wall -O2");
  pasos.push(
    paso(
      "La fecha no es lo único. Ninja anota en .ninja_log el comando de cada salida. Cambias -O0 por -O2 y las fechas siguen bien, pero el comando no: todo cae.",
      marcar(g.desactualizados().keys(), "sucio"),
      [1],
    ),
  );
  return pasos;
}

export function comandoDe(g: GrafoBuild, salida: string) {
  const r = g.regla(salida)!;
  if (r.regla === "cxx")
    return `${r.comando} -MD -MF ${salida}.d -c ${r.entradas[0]} -o ${salida}`;
  return `${r.comando} ${r.entradas.join(" ")} -o ${salida}`;
}

export type Consulta = "targets" | "query" | "commands" | "deps";

function necesarias(g: GrafoBuild, salida: string): Regla[] {
  const hechas = new Set<string>();
  const lista: Regla[] = [];
  const visitar = (id: string) => {
    const r = g.regla(id);
    if (!r || hechas.has(id)) return;
    hechas.add(id);
    r.entradas.forEach(visitar);
    lista.push(r);
  };
  visitar(salida);
  return lista;
}

export function consultar(
  g: GrafoBuild,
  consulta: Consulta,
  objetivo = "",
): string[] {
  switch (consulta) {
    case "targets":
      return g.reglas
        .filter((r) => !g.reglas.some((o) => o.entradas.includes(r.salida)))
        .map((r) => `${r.salida}: ${r.regla}`);
    case "query": {
      const r = g.regla(objetivo)!;
      const usan = g.reglas
        .filter((o) => o.entradas.includes(objetivo))
        .map((o) => `    ${o.salida}`);
      return [
        `${objetivo}:`,
        `  input: ${r.regla}`,
        ...r.entradas.map((e) => `    ${e}`),
        "  outputs:",
        ...usan,
      ];
    }
    case "commands":
      return necesarias(g, objetivo).map((r) => comandoDe(g, r.salida));
    case "deps":
      return g.reglas.flatMap((r) => {
        const vistas = g.descubiertas(r.salida);
        if (!vistas.length) return [];
        const todas = [...r.entradas, ...vistas];
        return [
          `${r.salida}: #deps ${todas.length}`,
          ...todas.map((d) => `    ${d}`),
        ];
      });
  }
}

const ARCHIVOS_DOS: readonly Archivo[] = [
  { id: "main.cpp", clase: "fuente" },
  { id: "util.cpp", clase: "fuente" },
  { id: "banco.cpp", clase: "fuente" },
  { id: "main.o", clase: "objeto" },
  { id: "util.o", clase: "objeto" },
  { id: "banco.o", clase: "objeto" },
  { id: "saludo", clase: "programa" },
  { id: "banco", clase: "programa" },
];

export function proyectoDos() {
  const cxx = (f: string): Regla => ({
    salida: f.replace(".cpp", ".o"),
    regla: "cxx",
    comando: "c++ -std=c++23 -Wall",
    entradas: [f],
  });
  const enlazar = (salida: string, entradas: string[]): Regla => ({
    salida,
    regla: "link",
    comando: "c++",
    entradas,
  });
  return new GrafoBuild(ARCHIVOS_DOS, [
    cxx("main.cpp"),
    cxx("util.cpp"),
    cxx("banco.cpp"),
    enlazar("saludo", ["main.o", "util.o"]),
    enlazar("banco", ["banco.o"]),
  ]);
}

export const POR_DEFECTO = ["saludo"] as const;

const ARCHIVOS_REGENERA: readonly Archivo[] = [
  { id: "meson.build", clase: "fuente" },
  { id: "main.cpp", clase: "fuente" },
  { id: "util.cpp", clase: "fuente" },
  { id: "otro.cpp", clase: "fuente" },
  { id: "util.hpp", clase: "cabecera" },
  { id: "build.ninja", clase: "generado" },
  { id: "main.o", clase: "objeto" },
  { id: "util.o", clase: "objeto" },
  { id: "otro.o", clase: "objeto" },
  { id: "app", clase: "programa" },
];

export function proyectoMeson() {
  const base = proyectoApp();
  return new GrafoBuild(ARCHIVOS_REGENERA, [
    {
      salida: "build.ninja",
      regla: "gen",
      comando: "meson --internal regenerate",
      entradas: ["meson.build"],
    },
    ...base.reglas,
  ]);
}

function guionLeer(): PasoNinja[] {
  const g = proyectoApp();
  const codigo = ["flags = -std=c++23 -Wall", ...BUILD_NINJA];
  const paso = (
    texto: string,
    lineas: readonly number[],
    marcas: Readonly<Record<string, Estado>> = {},
    resto: Partial<PasoNinja> = {},
  ): PasoNinja => ({
    texto,
    estados: estadosDe(g, marcas),
    flechas: flechasDe(g),
    ocultos: ["util.hpp"],
    codigo,
    lineas,
    ...resto,
  });
  const varios = g.reglas.filter((r) => r.entradas.length > 1);
  return [
    paso(
      "Una variable da nombre a un valor. Aquí, flags guarda las banderas, y más abajo se usa como $flags.",
      [0],
    ),
    paso(
      "Una regla da nombre a un comando. Dentro, $in son los archivos de entrada y $out el de salida.",
      [1, 2],
    ),
    paso(
      "Una sentencia build une una salida, una regla y sus entradas. Con las variables puestas, la de util.o corre este comando.",
      [8],
      { "util.o": "editado" },
      { salida: [comandoDe(g, "util.o")], real: true },
    ),
    paso(
      "Toca la salida cuyo comando lleva tres archivos de entrada.",
      [10],
      {},
      {
        predice: {
          respuesta: varios.map((r) => r.salida),
          pista: "Compilar lee un archivo. ¿Quién junta varios?",
        },
        elegibles: g.reglas.map((r) => r.salida),
      },
    ),
    paso(
      "app: un comando puede leer varios archivos. Fíjate en lo que no hay en todo el archivo: ningún if, ningún comodín. Por eso se lee rápido.",
      [10],
      { app: "editado" },
      { salida: [comandoDe(g, "app")], real: true },
    ),
  ];
}

function guionSubgrafo(): PasoNinja[] {
  const g = proyectoDos();
  const todas = g.reglas.flatMap((r) =>
    r.entradas.map((de) => ({ de, a: r.salida })),
  );
  const codigo = [
    "executable('saludo', ['main.cpp', 'util.cpp'])",
    "executable('banco', 'banco.cpp', build_by_default: false)",
    "",
    "ninja -C build          # lo que está por defecto",
    "ninja -C build banco    # un objetivo, por su nombre",
  ];
  const paso = (
    texto: string,
    lineas: readonly number[],
    marcas: Readonly<Record<string, Estado>> = {},
    resto: Partial<PasoNinja> = {},
  ): PasoNinja => ({
    texto,
    estados: estadosDe(g, marcas),
    flechas: todas,
    ocultos: [],
    codigo,
    lineas,
    grafo: { archivos: g.archivos, todas },
    elegibles: g.reglas.map((r) => r.salida),
    ...resto,
  });
  const pasos = [
    paso(
      "Dos programas. banco está marcado build_by_default: false, así que no entra en lo que Meson construye si no pides nada.",
      [0, 1],
    ),
  ];
  const queda = (o: string) => [...g.desactualizados(o).keys()];
  const porDefecto = POR_DEFECTO.flatMap(queda);
  pasos.push(
    paso(
      "Corres ninja sin nombre. Toca lo que se construye.",
      [3],
      {},
      {
        predice: {
          respuesta: porDefecto,
          pista: "banco quedó fuera de la lista por defecto.",
        },
      },
    ),
  );
  POR_DEFECTO.forEach((o) => g.construir(Infinity, { objetivo: o }));
  pasos.push(
    paso(
      "Se construye saludo y lo que necesita. banco.o y banco ni se miran: aunque tuvieran un error, este build no lo vería.",
      [3],
      Object.fromEntries(porDefecto.map((s) => [s, "hecho" as const])),
    ),
  );
  const pedido = queda("banco");
  pasos.push(
    paso(
      "Ahora pides banco por su nombre. Toca lo que se construye.",
      [4],
      {},
      {
        predice: {
          respuesta: pedido,
          pista: "Un objetivo trae consigo lo que necesita, y nada más.",
        },
      },
    ),
  );
  g.construir(Infinity, { objetivo: "banco" });
  pasos.push(
    paso(
      "banco y su objeto. saludo ya estaba al día y no se mira otra vez.",
      [4],
      Object.fromEntries(
        [...porDefecto, ...pedido].map((s) => [s, "hecho" as const]),
      ),
    ),
  );
  return pasos;
}

function guionPreguntar(): PasoNinja[] {
  const g = taller();
  const todas = flechasDe(g);
  const codigo = [
    "ninja -t targets",
    "ninja -t query util.o",
    "ninja -t commands app",
    "ninja -t deps",
    "ninja -t graph app",
  ];
  const paso = (
    texto: string,
    lineas: readonly number[],
    marcas: Readonly<Record<string, Estado>>,
    resto: Partial<PasoNinja> = {},
  ): PasoNinja => ({
    texto,
    estados: estadosDe(g, marcas),
    flechas: todas,
    ocultos: [],
    codigo,
    lineas,
    elegibles: g.archivos.map((a) => a.id),
    ...resto,
  });
  const query = consultar(g, "query", "util.o");
  const nombrados = query
    .filter((l) => l.startsWith("    "))
    .map((l) => l.trim());
  const comandos = necesarias(g, "app").map((r) => r.salida);
  return [
    paso(
      "ninja -t targets lista los objetivos finales: los que ningún otro archivo usa. Con all, los lista todos.",
      [0],
      { app: "editado" },
      { salida: consultar(g, "targets"), real: true },
    ),
    paso(
      "ninja -t query util.o dice con qué se hace util.o y quién lo usa. Toca los archivos que nombra.",
      [1],
      {},
      {
        predice: {
          respuesta: nombrados,
          pista:
            "Query cuenta las flechas del build.ninja. Las punteadas viven en otro archivo.",
        },
      },
    ),
    paso(
      "util.cpp y app. La cabecera no sale: query muestra las flechas escritas, y las punteadas están en .ninja_deps.",
      [1],
      {
        "util.o": "editado",
        ...Object.fromEntries(nombrados.map((n) => [n, "corriendo" as const])),
      },
      { salida: query, real: true },
    ),
    paso(
      "ninja -t commands app lista los comandos que reharían app, cada uno tras sus entradas. Sirve para copiar uno y correrlo a mano.",
      [2],
      Object.fromEntries(
        [...comandos, "app"].map((s) => [s, "corriendo" as const]),
      ),
      { salida: consultar(g, "commands", "app"), real: true },
    ),
    paso(
      "ninja -t deps muestra lo guardado en .ninja_deps: las cabeceras que vio el compilador. Son las flechas punteadas. En un Mac, la lista trae además archivos del SDK.",
      [3],
      { "util.hpp": "editado" },
      { salida: consultar(g, "deps") },
    ),
  ];
}

function guionRegenera(): PasoNinja[] {
  const g = proyectoMeson();
  g.construir();
  const todas = g.reglas.flatMap((r) =>
    r.entradas.map((de) => ({ de, a: r.salida })),
  );
  const codigo = [
    "build build.ninja: REGENERATE_BUILD ../meson.build meson-private/coredata.dat",
    "",
    "# meson.build",
    "add_project_arguments('-O1', language: 'cpp')",
  ];
  const paso = (
    texto: string,
    lineas: readonly number[],
    marcas: Readonly<Record<string, Estado>>,
    resto: Partial<PasoNinja> = {},
  ): PasoNinja => ({
    texto,
    estados: estadosDe(g, marcas),
    flechas: todas,
    ocultos: ["util.hpp"],
    codigo,
    lineas,
    grafo: { archivos: g.archivos, todas },
    elegibles: g.reglas.map((r) => r.salida),
    ...resto,
  });
  const pasos = [
    paso(
      "build.ninja también es una salida. En su sentencia, meson.build es una entrada y el comando es correr Meson.",
      [0],
      {},
    ),
  ];
  g.tocar("meson.build");
  const primero = [...g.desactualizados().keys()];
  pasos.push(
    paso(
      "Añades una bandera en meson.build. build.ninja ahora es más viejo que su entrada. Corres ninja: toca lo que se rehace primero.",
      [2, 3],
      { "meson.build": "editado", "build.ninja": "sucio" },
      {
        predice: {
          respuesta: primero,
          pista:
            "Nada más depende de meson.build. ¿Qué archivo es más viejo que su entrada?",
        },
      },
    ),
  );
  g.construir(1, { objetivo: "build.ninja" });
  pasos.push(
    paso(
      "Ninja rehace build.ninja y, como acaba de cambiar, lo lee otra vez antes de seguir. Aún no sabe qué más cambió.",
      [0],
      { "build.ninja": "hecho" },
      { salida: ["[0/1] Regenerating build files"], real: true },
    ),
  );
  g.cambiarComando("cxx", "c++ -std=c++23 -Wall -O1");
  const caen = [...g.desactualizados().keys()];
  pasos.push(
    paso(
      "Con el build.ninja nuevo, el comando de compilar es otro. Ninja lo compara con el que anotó en .ninja_log, y todo cae.",
      [3],
      Object.fromEntries(caen.map((s) => [s, "sucio" as const])),
    ),
  );
  const tareas = g.construir();
  pasos.push(
    paso(
      `Y compila: ${tareas.length} comandos. Sin repetir meson setup, el build se puso al día solo.`,
      [3],
      Object.fromEntries(tareas.map((t) => [t.salida, "hecho" as const])),
      {
        salida: tareas.map((t) => comandoDe(g, t.salida)),
      },
    ),
  );
  return pasos;
}

function guionCabeceras(): PasoNinja[] {
  const g = proyectoApp();
  const paso = (
    texto: string,
    marcas: Readonly<Record<string, Estado>>,
    lineas: readonly number[] = [],
    resto: Partial<PasoNinja> = {},
  ): PasoNinja => ({
    texto,
    estados: estadosDe(g, marcas),
    flechas: flechasDe(g),
    ocultos: [],
    lineas,
    ...resto,
  });
  const pasos = [
    paso(
      "main.cpp y util.cpp hacen #include de util.hpp, pero build.ninja no lo nombra: ninguna flecha llega hasta ahí. Si lo editas, según este grafo no pasó nada.",
      {},
      [6, 7, 8],
    ),
    paso(
      "¿Cómo sabe Ninja qué cabeceras usa main.o antes de compilarlo? No lo sabe, y no le hace falta: main.o no existe, así que hay que compilarlo de todas formas.",
      marcar(g.desactualizados().keys(), "sucio"),
    ),
  ];
  g.construir();
  pasos.push(
    paso(
      "Mientras compila, el compilador anota cada archivo que abrió en un depfile: main.o: main.cpp util.hpp. Solo él lo sabe, porque un #include puede depender de un #ifdef.",
      {},
      [1, 2],
    ),
    paso(
      "Ninja lee esa lista, la guarda en .ninja_deps y borra el archivo. Aparecen las flechas punteadas. otro.cpp no incluye la cabecera, así que no recibe ninguna.",
      {},
      [3],
    ),
  );
  g.tocar("util.hpp");
  const editado = { "util.hpp": "editado" as const };
  const fuera = [...g.desactualizados().keys()];
  pasos.push(
    paso("Ahora editas util.hpp. Toca lo que se va a rehacer.", editado, [], {
      predice: {
        respuesta: fuera,
        pista:
          "Las flechas punteadas también cuentan. otro.o no recibe ninguna.",
      },
    }),
    paso(
      "main.o y util.o tienen util.hpp en su lista y son más viejos. app cae detrás. otro.o se queda.",
      { ...editado, ...marcar(fuera, "sucio") },
    ),
    paso(
      "Por eso una cabecera no se lista en meson.build: la lista la mantiene el compilador. Y por eso tocar una cabecera que todos incluyen recompila todo: el grafo tiene razón.",
      { ...editado, ...marcar(fuera, "sucio") },
    ),
  );
  return pasos;
}

export function guionParalelo(j: number): PasoNinja[] {
  const g = proyectoApp();
  const flechas = flechasDe(g);
  const tareas = g
    .construir(j)
    .map((t) => ({ ...t }))
    .sort((a, b) => a.inicio - b.inicio);
  const fin = Math.max(...tareas.map((t) => t.fin));
  const objetos = tareas.filter((t) => t.salida !== "app");
  const paso = (ahora: number, texto: string): PasoNinja => {
    const estados: Record<string, Estado> = {};
    for (const a of g.archivos) estados[a.id] = "listo";
    for (const t of tareas)
      estados[t.salida] =
        t.fin <= ahora ? "hecho" : t.inicio === ahora ? "corriendo" : "ausente";
    return {
      texto,
      estados,
      flechas: flechas.filter((f) => !f.descubierta),
      ocultos: ["util.hpp"],
      lineas: [],
      tareas,
      ahora,
    };
  };
  const pasos = [
    paso(
      0,
      j === 1
        ? "Un comando a la vez. Un comando solo puede correr cuando todas sus entradas están listas."
        : `Hasta ${j} comandos a la vez. main.o, util.o y otro.o no dependen uno del otro, así que pueden correr juntos.`,
    ),
  ];
  for (let t = 1; t < fin; t += 1)
    pasos.push(
      paso(
        t,
        t >= (objetos.at(-1)?.fin ?? 0)
          ? "Los tres objetos están listos. El enlace, que esperaba a todos, ya puede correr."
          : "Sigue con lo que tiene sus entradas listas.",
      ),
    );
  pasos.push(
    paso(
      fin,
      `${tareas.length} comandos en ${fin} ${fin === 1 ? "turno" : "turnos"}. ${
        fin === 2
          ? "Más núcleos ya no ayudan: enlazar siempre espera a compilar."
          : "Prueba con más núcleos."
      }`,
    ),
  );
  return pasos;
}

export function guion(capitulo: Capitulo, j = 2): PasoNinja[] {
  switch (capitulo) {
    case "grafo":
      return guionGrafo();
    case "leer":
      return guionLeer();
    case "subgrafo":
      return guionSubgrafo();
    case "preguntar":
      return guionPreguntar();
    case "regenera":
      return guionRegenera();
    case "contagio":
      return guionContagio();
    case "cabeceras":
      return guionCabeceras();
    case "paralelo":
      return guionParalelo(j);
  }
}

export function taller() {
  const g = proyectoApp();
  g.construir();
  return g;
}
