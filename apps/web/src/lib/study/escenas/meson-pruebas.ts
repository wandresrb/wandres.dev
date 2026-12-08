export const SEGUNDOS_POR_TURNO = 15;
export const TIMEOUT_DEFECTO = 30;
export const CODIGO = { bien: 0, saltada: 77, error: 99 } as const;

export const RESULTADOS = [
  "OK",
  "FAIL",
  "SKIP",
  "ERROR",
  "TIMEOUT",
  "EXPECTEDFAIL",
  "UNEXPECTEDPASS",
] as const;
export type Resultado = (typeof RESULTADOS)[number];
export type Motivo = "choque";

export const esMalo = (r: Resultado) =>
  ["FAIL", "ERROR", "TIMEOUT", "UNEXPECTEDPASS"].includes(r);

export interface Prueba {
  nombre: string;
  programa: string;
  args?: readonly string[];
  turnos: number;
  codigo: number;
  timeout?: number;
  isParallel?: boolean;
  shouldFail?: boolean;
  suites?: readonly string[];
  priority?: number;
  protocolo?: "exitcode" | "tap";
  tap?: readonly ("ok" | "not ok")[];
  recurso?: string;
}

export interface Informe {
  resultado: Resultado;
  motivo?: Motivo;
  dura: number;
}

export function informar(p: Prueba, multiplicador = 1): Informe {
  const timeout = (p.timeout ?? TIMEOUT_DEFECTO) * multiplicador;
  const limite = timeout > 0 ? timeout / SEGUNDOS_POR_TURNO : Infinity;
  if (p.turnos > limite)
    return { resultado: "TIMEOUT", dura: Math.ceil(limite) };
  const dura = p.turnos;
  const propio = (): Resultado => {
    if (p.protocolo === "tap" && p.tap)
      return leerTap(lineasTap(p.tap), p.codigo).resultado;
    if (p.codigo === CODIGO.bien) return "OK";
    if (p.codigo === CODIGO.saltada) return "SKIP";
    if (p.codigo === CODIGO.error) return "ERROR";
    return "FAIL";
  };
  const r = propio();
  if (p.shouldFail && r === "OK") return { resultado: "UNEXPECTEDPASS", dura };
  if (p.shouldFail && r === "FAIL") return { resultado: "EXPECTEDFAIL", dura };
  return { resultado: r, dura };
}

export interface TareaPrueba {
  nombre: string;
  nucleo: number;
  inicio: number;
  fin: number;
  sola: boolean;
  resultado?: Resultado;
  motivo?: Motivo;
}

export interface Corrida {
  tareas: readonly TareaPrueba[];
  turnos: number;
  j: number;
}

export interface OpcionesCorrida {
  j: number;
  compilar?: boolean;
  multiplicador?: number;
  lentitud?: number;
}

export function correr(
  pruebas: readonly Prueba[],
  { j, compilar = false, multiplicador = 1, lentitud = 1 }: OpcionesCorrida,
): Corrida {
  const orden = pruebas
    .map((p) => ({ ...p, turnos: p.turnos * lentitud }))
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  const libres: number[] = Array.from({ length: j }, () => (compilar ? 1 : 0));
  const tareas: TareaPrueba[] = compilar
    ? [{ nombre: "compilar", nucleo: 0, inicio: 0, fin: 1, sola: true }]
    : [];
  const recursos = new Map<string, string>();
  for (const p of orden) {
    const informe = informar(p, multiplicador);
    if (p.recurso) recursos.set(p.nombre, p.recurso);
    const base = { nombre: p.nombre, ...informe };
    const { dura, ...sinDura } = base;
    if (p.isParallel === false) {
      const inicio = Math.max(...libres);
      libres.fill(inicio + dura);
      tareas.push({
        ...sinDura,
        nucleo: 0,
        inicio,
        fin: inicio + dura,
        sola: true,
      });
      continue;
    }
    const inicio = Math.min(...libres);
    const nucleo = libres.indexOf(inicio);
    libres[nucleo] = inicio + dura;
    tareas.push({
      ...sinDura,
      nucleo,
      inicio,
      fin: inicio + dura,
      sola: false,
    });
  }
  const choca = (a: TareaPrueba, b: TareaPrueba) =>
    a !== b &&
    recursos.get(a.nombre) !== undefined &&
    recursos.get(a.nombre) === recursos.get(b.nombre) &&
    a.inicio < b.fin &&
    b.inicio < a.fin;
  const finales = tareas.map((t) =>
    tareas.some((o) => choca(t, o))
      ? { ...t, resultado: "FAIL" as const, motivo: "choque" as const }
      : t,
  );
  return { tareas: finales, turnos: Math.max(0, ...libres), j };
}

export const cuentaVacia = () =>
  Object.fromEntries(RESULTADOS.map((r) => [r, 0])) as Record<
    Resultado,
    number
  >;

export function marcador(c: Corrida, ahora: number) {
  const cuenta = cuentaVacia();
  for (const t of c.tareas)
    if (t.resultado && t.fin <= ahora) cuenta[t.resultado] += 1;
  return cuenta;
}

export const PROYECTO = "texto";

export interface Filtro {
  suite?: string;
  noSuite?: string;
  nombres?: readonly string[];
}

export function elegir(pruebas: readonly Prueba[], f: Filtro) {
  const tiene = (p: Prueba, s: string) => {
    if (s === PROYECTO) return true;
    const corta = s.startsWith(`${PROYECTO}:`)
      ? s.slice(PROYECTO.length + 1)
      : s;
    return p.suites?.includes(corta) ?? false;
  };
  return pruebas.filter(
    (p) =>
      (!f.nombres || f.nombres.includes(p.nombre)) &&
      (!f.suite || tiene(p, f.suite)) &&
      (!f.noSuite || !tiene(p, f.noSuite)),
  );
}

export const distintas = (pruebas: readonly Prueba[]) =>
  new Set(pruebas.map((p) => [p.programa, ...(p.args ?? [])].join(" "))).size;

const rapida = (nombre: string): Prueba => ({
  nombre,
  programa: "rapidas",
  args: [nombre],
  turnos: 1,
  codigo: 0,
  suites: ["rapida"],
});

export const PRUEBAS: readonly Prueba[] = [
  rapida("partir"),
  rapida("unir"),
  rapida("recortar"),
  {
    nombre: "red",
    programa: "red",
    turnos: 4,
    codigo: 0,
    suites: ["lenta"],
    timeout: 120,
    isParallel: false,
    recurso: "8080",
  },
  {
    nombre: "api",
    programa: "red",
    args: ["api"],
    turnos: 1,
    codigo: 0,
    suites: ["lenta"],
    recurso: "8080",
  },
  {
    nombre: "unicode",
    programa: "unicode",
    turnos: 1,
    codigo: 0,
    suites: ["rapida"],
    protocolo: "tap",
    tap: ["ok", "ok", "ok"],
  },
];

export const MESON_BUILD = [
  "rapidas = executable('rapidas', 'pruebas/rapidas.cpp')",
  "foreach caso : ['partir', 'unir', 'recortar']",
  "  test(caso, rapidas, args: [caso], suite: 'rapida')",
  "endforeach",
  "test('red', red, suite: 'lenta', timeout: 120,",
  "  is_parallel: false)",
  "test('api', red, args: ['api'], suite: 'lenta')",
  "test('unicode', unicode, protocol: 'tap', suite: 'rapida')",
];

export interface Fila {
  programa: string;
  declaracion: string;
  codigo: string;
  resultado?: Resultado;
  motivo?: string;
}

export interface PasoPruebas {
  texto: string;
  lista?: readonly Prueba[];
  elegidas?: readonly string[];
  corrida?: Corrida;
  ahora: number;
  filas?: readonly Fila[];
  lineas: readonly number[];
  comando?: string;
  predice?: { opciones: readonly string[]; respuesta: string; pista: string };
  codigo?: readonly string[];
  consola?: { titulo: string; lineas: readonly LineaConsola[] };
  repeticiones?: { total: number; resultados: readonly Resultado[] };
  cobertura?: Cobertura;
}

export interface LineaConsola {
  texto: string;
  tono?: "bien" | "mal" | "tenue";
  activa?: boolean;
}

const CUANTAS = ["Una", "Dos"] as const;

export function guionDeclarar(): PasoPruebas[] {
  const paso = (
    texto: string,
    lista: readonly Prueba[],
    lineas: readonly number[],
    resto: Partial<PasoPruebas> = {},
  ): PasoPruebas => ({ texto, lista, ahora: 0, lineas, ...resto });
  const [partir, unir] = PRUEBAS as [Prueba, Prueba];
  const sinArgs = [
    { ...partir, args: [] },
    { ...unir, args: [] },
  ];
  const corrida = correr(PRUEBAS, { j: 2, compilar: true });
  const pasos = [
    paso(
      "Una prueba de Meson es un programa con un nombre. Pasa si termina con 0. test('partir', rapidas) la pone en la lista.",
      sinArgs.slice(0, 1),
      [0],
    ),
    paso(
      "Declaras test('unir', rapidas) con el mismo programa y olvidas args. ¿Cuántas cosas distintas comprueban estas dos pruebas?",
      sinArgs,
      [],
      {
        predice: {
          opciones: CUANTAS,
          respuesta: CUANTAS[distintas(sinArgs) - 1]!,
          pista: "El nombre es para el informe. Mira qué recibe el programa.",
        },
      },
    ),
    paso(
      "Una. Las dos corren lo mismo, las dos pasan, y una no prueba nada. El nombre no llega al programa: lo que recibe es args.",
      sinArgs,
      [],
    ),
    paso(
      "Con args, cada prueba es distinta. Un foreach evita repetir la línea.",
      PRUEBAS.slice(0, 3),
      [1, 2, 3],
    ),
    paso(
      "La lista completa: rápidas, lentas y una que escribe TAP. Cada declaración dice lo que Meson debe saber de ella.",
      PRUEBAS,
      [4, 5, 6, 7],
    ),
    paso(
      "Corres meson test -C build. Antes de nada, compila lo que haga falta: la prueba es un objeto del grafo. Es imposible probar el binario de ayer.",
      PRUEBAS,
      [],
      { corrida, ahora: 0, comando: "meson test -C build" },
    ),
    paso(
      `Luego corre las pruebas. Una corrida de ${corrida.turnos} turnos del modelo con 2 núcleos, y cada resultado cae en el marcador.`,
      PRUEBAS,
      [],
      { corrida, ahora: corrida.turnos, comando: "meson test -C build" },
    ),
  ];
  return pasos;
}

interface CasoResultado {
  programa: string;
  declaracion: string;
  prueba: Partial<Prueba>;
  pregunta?: string;
  explica: string;
  pista?: string;
}

const CASOS: readonly CasoResultado[] = [
  {
    programa: "p1",
    declaracion: "test('p1', p1)",
    prueba: { codigo: 0 },
    explica: "Código 0: OK. La prueba pasó.",
  },
  {
    programa: "p2",
    declaracion: "test('p2', p2)",
    prueba: { codigo: 1 },
    explica: "Cualquier otro código es FAIL. Dice que el código está mal.",
  },
  {
    programa: "p3",
    declaracion: "test('p3', p3)",
    prueba: { codigo: 77 },
    pregunta:
      "p3 es una prueba de GPU y esta máquina no tiene GPU. Termina con 77. ¿Qué informa Meson?",
    pista: "Tres códigos tienen un significado especial: 0, 77 y 99.",
    explica:
      "77 es SKIP: la prueba no aplica aquí. No cuenta como fallo. Estos números vienen de Automake.",
  },
  {
    programa: "p4",
    declaracion: "test('p4', p4)",
    prueba: { codigo: 99 },
    pregunta:
      "p4 no encontró su archivo de datos. Termina con 99. ¿Qué informa Meson?",
    pista: "La prueba no dice que el código esté mal: no pudo comprobar nada.",
    explica:
      "99 es ERROR: la propia prueba no pudo correr. Un 1 dice «el código está mal». Un 99 dice «no pude comprobar nada».",
  },
  {
    programa: "parser",
    declaracion: "test('rechaza', parser, should_fail: true)",
    prueba: { codigo: 1, shouldFail: true },
    pregunta:
      "Tu parser debe rechazar una entrada mala. Con should_fail: true, termina con 1. ¿Qué informa Meson?",
    pista: "should_fail dice que lo correcto aquí es que el programa falle.",
    explica:
      "EXPECTEDFAIL: falló como se esperaba, y cuenta como acierto. Acepta cualquier fallo: un programa que se rompe por otra razón también cuenta. Úsala con cuidado.",
  },
  {
    programa: "parser",
    declaracion: "test('rechaza', parser, should_fail: true)",
    prueba: { codigo: 0, shouldFail: true },
    pregunta:
      "Alguien rompe el parser: ahora acepta la entrada mala y termina con 0. ¿Qué informa Meson?",
    pista: "Debía fallar, y no falló.",
    explica:
      "UNEXPECTEDPASS: pasó cuando debía fallar, y cuenta como fallo de la corrida. Un 0 aquí es una mala noticia.",
  },
  {
    programa: "parser",
    declaracion: "test('rechaza', parser, should_fail: true)",
    prueba: { codigo: 99, shouldFail: true },
    pregunta:
      "El mismo parser, con should_fail: true, no encuentra su archivo y termina con 99. ¿Qué informa Meson?",
    pista: "Hay una excepción a should_fail.",
    explica:
      "ERROR. Un 99 se informa igual: should_fail no oculta que la prueba no pudo correr.",
  },
];

const DE_CODIGO = RESULTADOS.slice(0, 4);
const CON_SHOULD_FAIL = ["EXPECTEDFAIL", "UNEXPECTEDPASS", "FAIL", "ERROR"];

export function guionResultados(): PasoPruebas[] {
  const filas: Fila[] = [];
  return CASOS.flatMap((c): PasoPruebas[] => {
    const { resultado } = informar({
      nombre: c.programa,
      programa: c.programa,
      turnos: 1,
      codigo: 0,
      ...c.prueba,
    });
    const fila: Fila = {
      programa: c.programa,
      declaracion: c.declaracion,
      codigo: String(c.prueba.codigo),
    };
    const antes = [...filas, fila];
    filas.push({ ...fila, resultado });
    const despues = [...filas];
    const final: PasoPruebas = {
      texto: c.explica,
      filas: despues,
      ahora: 0,
      lineas: [],
    };
    if (!c.pregunta) return [final];
    return [
      {
        texto: c.pregunta,
        filas: antes,
        ahora: 0,
        lineas: [],
        predice: {
          opciones: c.prueba.shouldFail ? CON_SHOULD_FAIL : DE_CODIGO,
          respuesta: resultado,
          pista: c.pista ?? "",
        },
      },
      final,
    ];
  });
}

const nombres = (ps: readonly Prueba[]) => ps.map((p) => p.nombre).join(", ");

export function guionSuites(): PasoPruebas[] {
  const rapidas = elegir(PRUEBAS, { suite: "rapida" });
  const lentas = elegir(PRUEBAS, { suite: "lenta" });
  const opciones = [nombres(rapidas), nombres(lentas), nombres(PRUEBAS)];
  const paso = (
    texto: string,
    comando: string,
    elegidas: readonly Prueba[],
    resto: Partial<PasoPruebas> = {},
  ): PasoPruebas => {
    const corrida = correr(elegidas, { j: 2 });
    return {
      texto,
      comando,
      lista: PRUEBAS,
      elegidas: elegidas.map((p) => p.nombre),
      corrida,
      ahora: corrida.turnos,
      lineas: [],
      ...resto,
    };
  };
  const pregunta = (
    texto: string,
    comando: string,
    respuesta: readonly Prueba[],
    pista: string,
  ): PasoPruebas => ({
    texto,
    comando,
    lista: PRUEBAS,
    ahora: 0,
    lineas: [],
    predice: { opciones, respuesta: nombres(respuesta), pista },
  });
  return [
    {
      texto:
        "Una suite es una etiqueta para un grupo de pruebas. Una prueba puede tener varias: suite: ['rapida', 'red']. Mira las etiquetas de cada una.",
      lista: PRUEBAS,
      ahora: 0,
      lineas: [2, 4, 6, 7],
      comando: "meson test -C build --list",
    },
    pregunta(
      "Antes de subir un cambio quieres solo las rápidas. ¿Qué corre esta orden?",
      "meson test -C build --suite rapida",
      elegir(PRUEBAS, { suite: "rapida" }),
      "Busca la etiqueta rapida en cada prueba.",
    ),
    paso(
      "Corren esas y nada más.",
      "meson test -C build --suite rapida",
      rapidas,
    ),
    pregunta(
      "--no-suite dice lo contrario: todas menos esas. ¿Qué corre esta orden?",
      "meson test -C build --no-suite lenta",
      elegir(PRUEBAS, { noSuite: "lenta" }),
      "Quita las que llevan la etiqueta lenta.",
    ),
    paso(
      "Lo mismo por el otro lado. Y sin filtros, en CI, corre todo.",
      "meson test -C build --no-suite lenta",
      elegir(PRUEBAS, { noSuite: "lenta" }),
    ),
    paso(
      "También se eligen por nombre, sin suite.",
      "meson test -C build partir unir",
      elegir(PRUEBAS, { nombres: ["partir", "unir"] }),
    ),
    paso(
      `Meson antepone el proyecto: en ${PROYECTO}, rapida se llama ${PROYECTO}:rapida, y --suite ${PROYECTO} elige todas. Con subproyectos evita choques: sus pruebas entran en tu meson test, con su nombre delante.`,
      `meson test -C build --suite ${PROYECTO}`,
      elegir(PRUEBAS, { suite: PROYECTO }),
    ),
  ];
}

export function guionTiempos(j: number): PasoPruebas[] {
  const red = PRUEBAS.find((p) => p.nombre === "red")!;
  const sinTimeout = { ...red, timeout: TIMEOUT_DEFECTO };
  const FINALES = ["OK", "TIMEOUT"] as const;
  const conLimite = informar(sinTimeout);
  const sola = (p: Prueba, texto: string, resto = {}): PasoPruebas => {
    const corrida = correr([p], { j });
    return { texto, corrida, ahora: corrida.turnos, lineas: [], ...resto };
  };
  const pasos: PasoPruebas[] = [
    {
      texto: `Cada prueba tiene ${TIMEOUT_DEFECTO} segundos por defecto. Cada turno del modelo vale ${SEGUNDOS_POR_TURNO}, así que son ${TIMEOUT_DEFECTO / SEGUNDOS_POR_TURNO} turnos, y red dura ${red.turnos}. ¿Qué informa Meson si no declaras timeout?`,
      lista: [sinTimeout],
      ahora: 0,
      lineas: [],
      predice: {
        opciones: FINALES,
        respuesta: conLimite.resultado === "TIMEOUT" ? FINALES[1] : FINALES[0],
        pista: "Compara lo que dura la prueba con su límite.",
      },
    },
    sola(
      sinTimeout,
      "TIMEOUT: se pasó de su límite y Meson la mató. Cuenta como fallo. Es la respuesta a una prueba colgada, y una trampa: esta no hizo nada mal.",
    ),
    sola(
      red,
      `Con timeout: 120 tiene ${120 / SEGUNDOS_POR_TURNO} turnos, y termina en ${red.turnos}. timeout: 0, o negativo, quita el límite. En CI lo pagarás cuando algo se cuelgue.`,
      { lineas: [4] },
    ),
  ];
  const multiplicada = correr([sinTimeout], { j, multiplicador: 3 });
  pasos.push({
    texto:
      "Para una máquina lenta no hace falta editar meson.build: meson test -t 3 multiplica todos los límites por tres.",
    corrida: multiplicada,
    ahora: multiplicada.turnos,
    lineas: [],
    comando: "meson test -t 3",
  });
  const juntas = PRUEBAS.map((p) =>
    p.nombre === "red" ? { ...p, isParallel: true } : p,
  );
  const choque = correr(juntas, { j });
  pasos.push({
    texto:
      j === 1
        ? "Con un núcleo nada coincide. Sube a 2 con los botones: red y api usan el puerto 8080."
        : "Sin is_parallel: false. red y api abren el puerto 8080 a la vez: las dos fallan. Cada prueba es un proceso aparte, así que en memoria no se pisan. Lo de fuera sí: archivos, puertos, bases de datos. En una corrida real esto falla solo a veces, y por eso cuesta tanto encontrarlo.",
    corrida: choque,
    ahora: choque.turnos,
    lineas: [],
  });
  const corrida = correr(PRUEBAS, { j });
  const otra = correr(juntas, { j }).turnos;
  const valores = [
    ...new Set([otra, corrida.turnos, corrida.turnos + 2].map(Number)),
  ].sort((a, b) => a - b);
  pasos.push({
    texto:
      "Declaras is_parallel: false en red. Significa que ninguna otra prueba corre a la vez, no que use un hilo. ¿Cuántos turnos dura ahora la corrida?",
    lista: PRUEBAS,
    ahora: 0,
    lineas: [5],
    predice: {
      opciones: valores.map((v) => `${v} turnos`),
      respuesta: `${corrida.turnos} turnos`,
      pista:
        "red espera a que todo termine, corre sola, y lo que sigue la espera.",
    },
  });
  const tarea = corrida.tareas.find((t) => t.nombre === "red")!;
  const relato = (ahora: number) => {
    if (ahora === corrida.turnos)
      return `${corrida.turnos} turnos. Es la solución honesta para el fallo que aparece una de cada veinte veces. La mejor es no compartir: un nombre temporal único.`;
    if (ahora === tarea.inicio - 1)
      return "red es la siguiente, pero no entra: algo sigue corriendo, y da igual que haya un núcleo libre.";
    if (ahora < tarea.inicio)
      return "Las rápidas arrancan, una por núcleo libre.";
    if (ahora === tarea.inicio)
      return "Todo acabó. red arranca, y los demás carriles quedan reservados.";
    if (ahora < tarea.fin)
      return "red corre sola. Nadie más entra, por muchos núcleos que tengas.";
    return "Sale red, y sigue la cola.";
  };
  for (let ahora = 0; ahora <= corrida.turnos; ahora += 1) {
    const texto = relato(ahora);
    pasos.push({ texto, corrida, ahora, lineas: [5] });
  }
  return pasos;
}

const ligera = (nombre: string, codigo = 0): Prueba => ({
  nombre,
  programa: nombre,
  turnos: 1,
  codigo,
});

export const PRIORIDAD: readonly Prueba[] = [
  ligera("partir"),
  ligera("unir"),
  ligera("recortar"),
  ligera("sensible", 1),
];

export const turnoDelFallo = (c: Corrida) =>
  c.tareas.find((t) => t.resultado === "FAIL")!.fin;

export function guionPrioridad(): PasoPruebas[] {
  const codigo = (prioridad: boolean) => [
    "test('partir', partir)",
    "test('unir', unir)",
    "test('recortar', recortar)",
    prioridad
      ? "test('sensible', sensible, priority: 10)"
      : "test('sensible', sensible)",
  ];
  const conPrioridad = PRIORIDAD.map((p) =>
    p.nombre === "sensible" ? { ...p, priority: 10 } : p,
  );
  const sin = correr(PRIORIDAD, { j: 1 });
  const con = correr(conPrioridad, { j: 1 });
  const dos = correr(conPrioridad, { j: 2 });
  const opciones = [...new Set([1, 2, turnoDelFallo(sin)])].map(
    (t) => `En el turno ${t}`,
  );
  return [
    {
      texto: `Con un núcleo, Meson arranca las pruebas en el orden en que las declaraste. sensible es la que suele fallar, y va al final: el FAIL llega en el turno ${turnoDelFallo(sin)}.`,
      corrida: sin,
      ahora: sin.turnos,
      lineas: [3],
      codigo: codigo(false),
      comando: "meson test -j 1",
    },
    {
      texto:
        "Le das priority: 10. Un número mayor arranca antes, y por defecto vale 0. ¿Cuándo ves ahora el FAIL?",
      lista: conPrioridad,
      ahora: 0,
      lineas: [3],
      codigo: codigo(true),
      comando: "meson test -j 1",
      predice: {
        opciones,
        respuesta: `En el turno ${turnoDelFallo(con)}`,
        pista: "La de mayor prioridad sale primero de la cola.",
      },
    },
    {
      texto: `En el turno ${turnoDelFallo(con)}. Poner primero lo que suele fallar acorta la espera de la mala noticia.`,
      corrida: con,
      ahora: con.turnos,
      lineas: [3],
      codigo: codigo(true),
      comando: "meson test -j 1",
    },
    {
      texto:
        "Con dos núcleos, sensible y partir arrancan juntas. priority ordena la cola, no hace que una prueba espere a otra: cada prueba debe valer por sí sola.",
      corrida: dos,
      ahora: dos.turnos,
      lineas: [3],
      codigo: codigo(true),
      comando: "meson test -j 2",
    },
  ];
}

export interface Subprueba {
  numero: number;
  nombre: string;
  resultado: Resultado;
}

export interface LecturaTap {
  resultado: Resultado;
  subpruebas: readonly Subprueba[];
  resumen: string;
}

export const lineasTap = (r: readonly ("ok" | "not ok")[]) => [
  `1..${r.length}`,
  ...r.map((x, k) => `${x} ${k + 1}`),
];

const LINEA_TAP =
  /^(not ok|ok)\b\s*(\d+)?\s*(?:-\s*)?([^#]*?)\s*(?:#\s*(\w+).*)?$/i;

export function leerTap(lineas: readonly string[], codigo: number): LecturaTap {
  let plan: number | undefined;
  let error = false;
  const subpruebas: Subprueba[] = [];
  for (const linea of lineas) {
    const p = /^1\.\.(\d+)/.exec(linea);
    if (p) {
      plan = Number(p[1]);
      continue;
    }
    if (/^Bail out!/i.test(linea)) {
      error = true;
      break;
    }
    const m = LINEA_TAP.exec(linea);
    if (!m) continue;
    const ok = m[1]!.toLowerCase() === "ok";
    const directiva = m[4]?.toUpperCase();
    const resultado: Resultado =
      directiva === "SKIP"
        ? "SKIP"
        : directiva === "TODO"
          ? ok
            ? "UNEXPECTEDPASS"
            : "EXPECTEDFAIL"
          : ok
            ? "OK"
            : "FAIL";
    subpruebas.push({
      numero: Number(m[2] ?? subpruebas.length + 1),
      nombre: m[3] ?? "",
      resultado,
    });
  }
  if (plan !== undefined && plan !== subpruebas.length) error = true;
  const pasan = subpruebas.filter((s) => s.resultado === "OK").length;
  const mala = subpruebas.some((s) => esMalo(s.resultado));
  const lectura = (resultado: Resultado, resumen: string): LecturaTap => ({
    resultado,
    subpruebas,
    resumen,
  });
  if (error) return lectura("ERROR", `${pasan} subtests passed`);
  if (mala)
    return lectura("FAIL", `${pasan}/${subpruebas.length} subtests passed`);
  if (codigo !== 0) return lectura("ERROR", `exit status ${codigo}`);
  if (subpruebas.length && subpruebas.every((s) => s.resultado === "SKIP"))
    return lectura("SKIP", "");
  return lectura("OK", `${pasan} subtests passed`);
}

const TRES_CASOS = ["1..3", "ok 1 suma", "not ok 2 resta", "ok 3 producto"];

export function guionTap(): PasoPruebas[] {
  const decl = (tap: boolean) =>
    tap ? "test('tabla', tabla, protocol: 'tap')" : "test('tabla', tabla)";
  const resultadoDe = (
    lineas: readonly string[],
    codigo: number,
    tap: boolean,
  ): Resultado =>
    tap
      ? leerTap(lineas, codigo).resultado
      : informar({ nombre: "tabla", programa: "tabla", turnos: 1, codigo })
          .resultado;
  const fila = (
    lineas: readonly string[],
    codigo: number,
    tap: boolean,
    visto: boolean,
  ): Fila => ({
    programa: "tabla",
    declaracion: decl(tap),
    codigo: String(codigo),
    ...(visto ? { resultado: resultadoDe(lineas, codigo, tap) } : {}),
  });
  const consola = (
    lineas: readonly string[],
    hasta: number,
    tap: boolean,
  ): NonNullable<PasoPruebas["consola"]> => {
    const subs = leerTap(lineas, 0).subpruebas;
    const sonTap = lineas.map((texto) => LINEA_TAP.test(texto));
    let k = 0;
    return {
      titulo: "Lo que escribe tabla",
      lineas: lineas.map((texto, n) => {
        const es = sonTap[n] ? subs[k++] : undefined;
        const leida = tap && n <= hasta;
        return {
          texto,
          activa: tap && n === hasta,
          ...(leida && es
            ? {
                tono: esMalo(es.resultado)
                  ? ("mal" as const)
                  : ("bien" as const),
              }
            : tap
              ? {}
              : { tono: "tenue" as const }),
        };
      }),
    };
  };
  const paso = (
    texto: string,
    lineas: readonly string[],
    codigo: number,
    tap: boolean,
    hasta: number,
    visto: boolean,
    predice?: PasoPruebas["predice"],
  ): PasoPruebas => ({
    texto,
    ahora: 0,
    lineas: [],
    codigo: [decl(tap)],
    consola: consola(lineas, hasta, tap),
    filas: [fila(lineas, codigo, tap, visto)],
    ...(predice ? { predice } : {}),
  });
  const TRES = ["OK", "FAIL", "ERROR"] as const;
  const pregunta = (
    lineas: readonly string[],
    codigo: number,
    tap: boolean,
    pista: string,
  ) => ({
    opciones: TRES,
    respuesta: resultadoDe(lineas, codigo, tap),
    pista,
  });
  const corta = TRES_CASOS.filter((l) => !l.startsWith("not"));
  const todasBien = ["1..3", "ok 1 suma", "ok 2 resta", "ok 3 producto"];
  const leido = leerTap(TRES_CASOS, 0);
  return [
    paso(
      "tabla tiene tres casos dentro. Escribe esto y sale con 0, y no declara su protocolo. ¿Qué informa Meson?",
      TRES_CASOS,
      0,
      false,
      -1,
      false,
      pregunta(
        TRES_CASOS,
        0,
        false,
        "Sin protocolo, Meson solo mira el código de salida.",
      ),
    ),
    paso(
      "OK, y es un fallo caro: la prueba rota parece verde. Sin protocol: 'tap', Meson no lee ni una línea.",
      TRES_CASOS,
      0,
      false,
      -1,
      true,
    ),
    paso(
      "Con protocol: 'tap' sí las lee. La primera es el plan: 1..3 anuncia tres resultados.",
      TRES_CASOS,
      0,
      true,
      0,
      false,
    ),
    ...TRES_CASOS.slice(1).map((l, k) =>
      paso(
        `${l}: ${l.startsWith("not") ? "un caso que falló" : "un caso que pasó"}.`,
        TRES_CASOS,
        0,
        true,
        k + 1,
        false,
      ),
    ),
    paso(
      `${leido.resultado}, con «${leido.resumen}» al lado. Basta un not ok, aunque salga con 0: ya sabes cuál.`,
      TRES_CASOS,
      0,
      true,
      TRES_CASOS.length - 1,
      true,
    ),
    paso(
      "Otra versión se corta: anuncia 1..3 y escribe solo dos líneas. Sale con 0. ¿Qué informa Meson?",
      corta,
      0,
      true,
      corta.length - 1,
      false,
      pregunta(corta, 0, true, "El plan promete tres resultados."),
    ),
    paso(
      "ERROR: el plan no se cumplió, y faltar un resultado no es pasar. Igual con una línea Bail out!, que aborta.",
      corta,
      0,
      true,
      corta.length - 1,
      true,
    ),
    paso(
      "Y si escribe tres ok pero sale con 1, ¿qué informa?",
      todasBien,
      1,
      true,
      todasBien.length - 1,
      false,
      pregunta(
        todasBien,
        1,
        true,
        "Con TAP el código de salida ya no decide solo, pero cuenta.",
      ),
    ),
    paso(
      `${resultadoDe(todasBien, 1, true)}, con «${leerTap(todasBien, 1).resumen}». Algo salió mal fuera de los casos. Así lo informa Meson 1.12.1.`,
      todasBien,
      1,
      true,
      todasBien.length - 1,
      true,
    ),
  ];
}

export interface Salida {
  nombre: string;
  resultado: Resultado;
  dice: string;
  args: string;
}

export const SALIDAS: readonly Salida[] = [
  { nombre: "partir", resultado: "OK", dice: "12 casos bien", args: "partir" },
  {
    nombre: "unir",
    resultado: "FAIL",
    dice: "esperaba «a,b» y salió «ab»",
    args: "unir",
  },
  {
    nombre: "recortar",
    resultado: "OK",
    dice: "8 casos bien",
    args: "recortar",
  },
];

export type ModoConsola = "resumen" | "errores" | "todo";

export const muestra = (modo: ModoConsola, s: Salida) =>
  modo === "todo" || (modo === "errores" && esMalo(s.resultado));

export function consolaMeson(
  salidas: readonly Salida[],
  modo: ModoConsola,
): LineaConsola[] {
  const n = salidas.length;
  const ancho = Math.max(...salidas.map((s) => s.nombre.length));
  const linea = (s: Salida, k: number): LineaConsola => {
    const malo = esMalo(s.resultado);
    return {
      texto: `${k + 1}/${n} ${PROYECTO}:${s.nombre.padEnd(ancho)} ${s.resultado.padEnd(5)} 0.01s${malo ? "  exit status 1" : ""}`,
      tono: malo ? "mal" : "bien",
    };
  };
  const lineas: LineaConsola[] = [];
  salidas.forEach((s, k) => {
    lineas.push(linea(s, k));
    if (esMalo(s.resultado) || modo === "todo")
      lineas.push({
        texto: `>>> MALLOC_PERTURB_=… ./rapidas ${s.args}`,
        tono: "tenue",
      });
    if (muestra(modo, s))
      lineas.push(
        { texto: "――――― ✀ ―――――", tono: "tenue" },
        { texto: s.dice, activa: true },
        { texto: "――――――――――――", tono: "tenue" },
      );
  });
  const malas = salidas.flatMap((s, k) =>
    esMalo(s.resultado) ? [linea(s, k)] : [],
  );
  if (modo !== "resumen" && malas.length)
    lineas.push({ texto: "Summary of Failures:" }, ...malas);
  const cuenta = (r: Resultado) =>
    salidas.filter((s) => s.resultado === r).length;
  lineas.push(
    { texto: `Ok:   ${cuenta("OK")}` },
    { texto: `Fail: ${cuenta("FAIL")}` },
    {
      texto: "Full log written to build/meson-logs/testlog.txt",
      tono: "tenue",
    },
  );
  return lineas;
}

export function guionLogs(): PasoPruebas[] {
  const unir = SALIDAS.find((s) => s.nombre === "unir")!;
  const SI_NO = ["Sí, se ve", "No, solo su comando"] as const;
  const QUIENES = ["Ninguna", "Solo la de unir", "Las tres"] as const;
  const quienes = (modo: ModoConsola) => {
    const n = SALIDAS.filter((s) => muestra(modo, s)).length;
    return n === 0 ? QUIENES[0] : n === 1 ? QUIENES[1] : QUIENES[2];
  };
  const paso = (
    texto: string,
    modo: ModoConsola,
    comando: string,
    predice?: PasoPruebas["predice"],
  ): PasoPruebas => ({
    texto,
    ahora: 0,
    lineas: [],
    codigo: [],
    comando,
    consola: {
      titulo: predice ? "La terminal, antes de correr" : "La terminal",
      lineas: predice ? [] : consolaMeson(SALIDAS, modo),
    },
    ...(predice ? { predice } : {}),
  });
  return [
    paso(
      `unir falla, y su programa escribe por qué: ${unir.dice}. Corres meson test, sin banderas. ¿Ves ese mensaje en la terminal?`,
      "resumen",
      "meson test -C build",
      {
        opciones: SI_NO,
        respuesta: muestra("resumen", unir) ? SI_NO[0] : SI_NO[1],
        pista: "Por defecto, meson test da un resumen.",
      },
    ),
    paso(
      "No. Una línea por prueba, y para la que falló, la orden exacta que la corrió, tras >>>. El mensaje no está aquí. El formato es el de Meson 1.12.1; los tiempos son ilustrativos.",
      "resumen",
      "meson test -C build",
    ),
    paso(
      "Ahora con --print-errorlogs. ¿De qué pruebas ves lo que escribieron?",
      "errores",
      "meson test -C build --print-errorlogs",
      {
        opciones: QUIENES,
        respuesta: quienes("errores"),
        pista: "El nombre lo dice: errorlogs.",
      },
    ),
    paso(
      "Solo la de unir, entre tijeras, y al final un resumen de los fallos. Es lo que quieres en CI: el registro del trabajo ya trae la causa.",
      "errores",
      "meson test -C build --print-errorlogs",
    ),
    paso(
      "-v muestra lo que escribe cada prueba, también las que pasan. Útil en tu máquina, ruidoso en CI.",
      "todo",
      "meson test -C build -v",
    ),
    {
      texto:
        "Diga lo que diga la terminal, todo queda escrito. testlog.txt se lee, testlog.json lleva un objeto por prueba y testlog.junit.xml lo muestra casi cualquier CI.",
      ahora: 0,
      lineas: [],
      codigo: [],
      comando: "ls build/meson-logs",
      consola: {
        titulo: "build/meson-logs/",
        lineas: [
          { texto: "meson-log.txt", tono: "tenue" },
          { texto: "testlog.txt", activa: true },
          { texto: "testlog.json", activa: true },
          { texto: "testlog.junit.xml", activa: true },
        ],
      },
    },
  ];
}

export function repetir(fallaEn: readonly number[], n: number): Resultado[] {
  const r: Resultado[] = [];
  for (let k = 1; k <= n; k += 1) {
    const fallo = fallaEn.includes(k);
    r.push(fallo ? "FAIL" : "OK");
    if (fallo) break;
  }
  return r;
}

export const CACHE_FALLA_EN = [6, 17] as const;

export function guionRepetir(): PasoPruebas[] {
  const total = 20;
  const veinte = repetir(CACHE_FALLA_EN, total);
  const opciones = [...new Set([1, veinte.length, total])]
    .sort((a, b) => a - b)
    .map((v) => `${v} ${v === 1 ? "vez" : "veces"}`);
  const codigo = [
    "meson test -C build cache",
    `meson test -C build --repeat=${total} cache`,
    "meson test -C build --gdb cache",
    "meson test -C build --wrapper=valgrind",
  ];
  const paso = (
    texto: string,
    resultados: readonly Resultado[],
    linea: number,
    predice?: PasoPruebas["predice"],
  ): PasoPruebas => ({
    texto,
    ahora: 0,
    lineas: [linea],
    codigo,
    repeticiones: { total: linea === 0 ? 1 : total, resultados },
    ...(predice ? { predice } : {}),
  });
  return [
    paso(
      "cache falla a veces: casi siempre pasa. La corres y pasa. ¿Está bien? No lo sabes.",
      repetir(CACHE_FALLA_EN, 1),
      0,
    ),
    paso(
      `--repeat=${total} la corre hasta ${total} veces. En este modelo falla en la corrida ${CACHE_FALLA_EN[0]} y en la ${CACHE_FALLA_EN[1]}. ¿Cuántas veces corre?`,
      [],
      1,
      {
        opciones,
        respuesta: `${veinte.length} veces`,
        pista: "Meson ya tiene lo que buscabas en cuanto una falla.",
      },
    ),
    paso(
      `${veinte.length}. En cuanto una corrida falla, Meson no lanza más: ya tienes el fallo. Cada corrida recibe su número en MESON_TEST_ITERATION.`,
      veinte,
      1,
    ),
    paso(
      "Para entender por qué, --gdb corre esa prueba bajo el depurador. --wrapper pone otro programa delante de cada prueba, como Valgrind, que busca errores de memoria.",
      veinte,
      2,
    ),
  ];
}

export const SETUP_CODIGO = [
  "add_test_setup('valgrind',",
  "  exe_wrapper: ['valgrind', '--error-exitcode=1'],",
  "  timeout_multiplier: 5,",
  ")",
  "add_test_setup('rapido',",
  "  exclude_suites: ['lenta'],",
  "  is_default: true,",
  ")",
];

export const LENTITUD_VALGRIND = 3;

export const cuantas = (c: Corrida, r: Resultado) =>
  c.tareas.filter((t) => t.resultado === r).length;

export function guionSetup(): PasoPruebas[] {
  const normal = correr(PRUEBAS, { j: 2 });
  const sinMultiplicar = correr(PRUEBAS, { j: 2, lentitud: LENTITUD_VALGRIND });
  const conMultiplicar = correr(PRUEBAS, {
    j: 2,
    lentitud: LENTITUD_VALGRIND,
    multiplicador: 5,
  });
  const cortadas = cuantas(sinMultiplicar, "TIMEOUT");
  const opciones = [...new Set([0, 1, PRUEBAS.length])].map(
    (v) => `${v} TIMEOUT`,
  );
  const rapidas = elegir(PRUEBAS, { noSuite: "lenta" });
  const soloRapidas = correr(rapidas, { j: 2 });
  const corrida = (
    texto: string,
    c: Corrida,
    lineas: readonly number[],
    comando: string,
  ): PasoPruebas => ({
    texto,
    corrida: c,
    ahora: c.turnos,
    lineas,
    codigo: SETUP_CODIGO,
    comando,
  });
  return [
    corrida(
      `La corrida de siempre: ${cuantas(normal, "OK")} OK en ${normal.turnos} turnos.`,
      normal,
      [],
      "meson test -C build",
    ),
    {
      texto: `Ahora bajo Valgrind, que en este modelo hace cada programa ${LENTITUD_VALGRIND} veces más lento, sin tocar los límites. ¿Cuántas TIMEOUT?`,
      lista: PRUEBAS,
      ahora: 0,
      lineas: [0, 1],
      codigo: SETUP_CODIGO,
      comando: "meson test -C build --wrapper=valgrind",
      predice: {
        opciones,
        respuesta: `${cortadas} TIMEOUT`,
        pista: "Cada prueba tarda el triple, y su límite sigue igual.",
      },
    },
    corrida(
      `${cortadas}: ninguna hizo nada mal, solo iban más lentas. Por eso un setup guarda el programa de delante y un multiplicador juntos.`,
      sinMultiplicar,
      [0, 1],
      "meson test -C build --wrapper=valgrind",
    ),
    corrida(
      `Con --setup=valgrind, timeout_multiplier: 5 da cinco veces más tiempo a cada una: ${cuantas(conMultiplicar, "OK")} OK.`,
      conMultiplicar,
      [0, 1, 2, 3],
      "meson test -C build --setup=valgrind",
    ),
    {
      ...corrida(
        "Un setup también quita suites. Con is_default: true, rapido es el que se usa cuando corres meson test sin --setup: el comando corto es el rápido.",
        soloRapidas,
        [4, 5, 6, 7],
        "meson test -C build",
      ),
      lista: PRUEBAS,
      elegidas: rapidas.map((p) => p.nombre),
    },
  ];
}

export type Defecto = "liberada" | "sin-iniciar";

export function conDefecto(
  d: Defecto,
  { sanitizado, perturb }: { sanitizado: boolean; perturb: boolean },
): { resultado: Resultado; codigo: string } {
  if (d === "liberada")
    return sanitizado
      ? { resultado: "FAIL", codigo: "SIGABRT" }
      : { resultado: "OK", codigo: "0" };
  return perturb
    ? { resultado: "FAIL", codigo: "1" }
    : { resultado: "OK", codigo: "0" };
}

export function guionSanitizadores(): PasoPruebas[] {
  const codigo = [
    "meson setup build",
    "meson setup build-san -Db_sanitize=address,undefined",
    "meson test -C build",
    "meson test -C build-san",
    "MALLOC_PERTURB_=0 meson test -C build",
  ];
  const casos = [
    {
      declaracion: "build/ · liberada",
      d: "liberada" as const,
      o: { sanitizado: false, perturb: true },
    },
    {
      declaracion: "build-san/ · liberada",
      d: "liberada" as const,
      o: { sanitizado: true, perturb: true },
    },
    {
      declaracion: "MALLOC_PERTURB_=0 · sin-iniciar",
      d: "sin-iniciar" as const,
      o: { sanitizado: false, perturb: false },
    },
    {
      declaracion: "meson test · sin-iniciar",
      d: "sin-iniciar" as const,
      o: { sanitizado: false, perturb: true },
    },
  ];
  const fila = (k: number, visto: boolean): Fila => {
    const c = casos[k]!;
    const r = conDefecto(c.d, c.o);
    return {
      programa: c.d,
      declaracion: c.declaracion,
      codigo: visto ? r.codigo : "…",
      ...(visto ? { resultado: r.resultado } : {}),
    };
  };
  const filas = (hasta: number, ultimaVista: boolean) =>
    Array.from({ length: hasta + 1 }, (_, k) =>
      fila(k, k < hasta || ultimaVista),
    );
  const DOS = ["OK", "FAIL"] as const;
  const pregunta = (k: number, pista: string) => ({
    opciones: DOS,
    respuesta: conDefecto(casos[k]!.d, casos[k]!.o).resultado,
    pista,
  });
  const paso = (
    texto: string,
    hasta: number,
    visto: boolean,
    lineas: readonly number[],
    predice?: PasoPruebas["predice"],
  ): PasoPruebas => ({
    texto,
    ahora: 0,
    lineas,
    codigo,
    filas: filas(hasta, visto),
    ...(predice ? { predice } : {}),
  });
  return [
    paso(
      "liberada lee memoria después de liberarla. Es un error, pero el programa no lo comprueba. En la carpeta build/, ¿qué informa Meson?",
      0,
      false,
      [0, 2],
      pregunta(0, "Nada en el programa mira si la memoria sigue siendo suya."),
    ),
    paso(
      "OK. El error está, y la prueba pasa. Así salió también en una corrida real.",
      0,
      true,
      [0, 2],
    ),
    paso(
      "Configuras otra carpeta con el sanitizador de direcciones, sin tocar meson.build. ¿Y ahora?",
      1,
      false,
      [1, 3],
      pregunta(1, "El sanitizador está compilado dentro del programa."),
    ),
    paso(
      "FAIL, matada por la señal SIGABRT. meson test pone ASAN_OPTIONS=halt_on_error=1:abort_on_error=1: el error detiene el programa y la prueba falla.",
      1,
      true,
      [1, 3],
    ),
    paso(
      "sin-iniciar lee un bloque recién reservado y espera un cero. Con MALLOC_PERTURB_=0 pasa.",
      2,
      true,
      [4],
    ),
    paso(
      "meson test pone MALLOC_PERTURB_ a un valor al azar entre 1 y 255, y glibc llena con él la memoria nueva. ¿Qué informa?",
      3,
      false,
      [2],
      pregunta(3, "El bloque ya no empieza en cero."),
    ),
    paso(
      "FAIL. La prueba confiaba en un cero que nadie escribió, y ahora se nota.",
      3,
      true,
      [2],
    ),
  ];
}

export interface LineaCobertura {
  texto: string;
  ejecutable: boolean;
  cubierta: boolean;
}

export interface Cobertura {
  lineas: readonly LineaCobertura[];
  porcentaje: number;
  pruebas: readonly { nombre: string; comprueba: boolean }[];
}

export const RECORTAR = [
  "string recortar(string s) {",
  "  if (s.empty())",
  "    return s;",
  "  auto i = s.find_first_not_of(' ');",
  "  if (i == string::npos)",
  '    return "";',
  "  auto f = s.find_last_not_of(' ');",
  "  return s.substr(i, f - i + 1);",
  "}",
];

export function lineasDe(entrada: string): number[] {
  if (entrada === "") return [1, 2];
  if (entrada.trim() === "") return [1, 3, 4, 5];
  return [1, 3, 4, 6, 7];
}

export interface PruebaCobertura {
  nombre: string;
  entradas: readonly string[];
  comprueba: boolean;
}

export const PRUEBAS_COBERTURA: readonly PruebaCobertura[] = [
  { nombre: "hola", entradas: ["  hola "], comprueba: true },
  { nombre: "vacia", entradas: [""], comprueba: true },
  { nombre: "humo", entradas: ["", "   ", " x"], comprueba: false },
];

export function cobertura(pruebas: readonly PruebaCobertura[]): Cobertura {
  const cubiertas = new Set(
    pruebas.flatMap((p) => p.entradas.flatMap(lineasDe)),
  );
  const lineas = RECORTAR.map((texto, k) => ({
    texto,
    ejecutable: k > 0 && k < RECORTAR.length - 1,
    cubierta: cubiertas.has(k),
  }));
  const ejecutables = lineas.filter((l) => l.ejecutable).length;
  return {
    lineas,
    porcentaje: Math.round((100 * cubiertas.size) / ejecutables),
    pruebas: pruebas.map(({ nombre, comprueba }) => ({ nombre, comprueba })),
  };
}

export function guionCobertura(): PasoPruebas[] {
  const [hola, vacia, humo] = PRUEBAS_COBERTURA as [
    PruebaCobertura,
    PruebaCobertura,
    PruebaCobertura,
  ];
  const opciones = (...ps: PruebaCobertura[][]) =>
    [...new Set(ps.map((p) => cobertura(p).porcentaje))]
      .sort((a, b) => a - b)
      .map((v) => `${v} %`);
  const codigo = [
    "meson setup build-cob -Db_coverage=true",
    "meson test -C build-cob",
    "ninja -C build-cob coverage-html",
  ];
  const paso = (
    texto: string,
    ps: PruebaCobertura[],
    predice?: PasoPruebas["predice"],
  ): PasoPruebas => {
    const c = cobertura(ps);
    return {
      texto,
      ahora: 0,
      lineas: [0, 1, 2],
      codigo,
      cobertura: predice
        ? { ...c, lineas: c.lineas.map((l) => ({ ...l, cubierta: false })) }
        : c,
      ...(predice ? { predice } : {}),
    };
  };
  return [
    paso(
      `La prueba hola llama a recortar con «  hola ». Las líneas que corrió se encienden: ${cobertura([hola]).porcentaje} % de las que tienen código. El modelo cuenta así; gcov puede contar alguna línea distinto.`,
      [hola],
    ),
    paso(
      "Añades vacia, que llama a recortar con un texto vacío. ¿Qué cobertura sale?",
      [hola, vacia],
      {
        opciones: opciones([hola], [hola, vacia], [hola, vacia, humo]),
        respuesta: `${cobertura([hola, vacia]).porcentaje} %`,
        pista: "Mira qué rama toma un texto vacío.",
      },
    ),
    paso(
      `${cobertura([hola, vacia]).porcentaje} %. Falta la rama de un texto con solo espacios.`,
      [hola, vacia],
    ),
    paso(
      "Ahora solo humo: llama a recortar con tres textos y no mira lo que devuelve. ¿Qué cobertura sale?",
      [humo],
      {
        opciones: opciones([hola], [hola, vacia], [humo]),
        respuesta: `${cobertura([humo]).porcentaje} %`,
        pista: "La cobertura cuenta líneas ejecutadas, no comprobadas.",
      },
    ),
    paso(
      `${cobertura([humo]).porcentaje} %, y no comprueba nada. La cobertura dice qué se ejecutó, no qué se comprobó.`,
      [humo],
    ),
  ];
}

export const MEDICIONES: readonly Prueba[] = [
  { nombre: "recorrido", programa: "bench", turnos: 2, codigo: 0 },
  { nombre: "insercion", programa: "bench", turnos: 2, codigo: 0 },
  { nombre: "busqueda", programa: "bench", turnos: 1, codigo: 0 },
];

export function correrBenchmark(lista: readonly Prueba[], j: number): Corrida {
  return { ...correr(lista, { j: 1 }), j };
}

export function guionBenchmark(): PasoPruebas[] {
  const j = 4;
  const comoPruebas = correr(MEDICIONES, { j });
  const medidas = correrBenchmark(MEDICIONES, j);
  const opciones = [
    ...new Set([comoPruebas.turnos, medidas.turnos, medidas.turnos + 2]),
  ]
    .sort((a, b) => a - b)
    .map((v) => `${v} turnos`);
  const codigo = [
    "benchmark('recorrido', bench, args: ['recorrido'])",
    "benchmark('insercion', bench, args: ['insercion'])",
    "benchmark('busqueda', bench, args: ['busqueda'])",
  ];
  return [
    {
      texto: `Si declararas estas mediciones con test(), con -j ${j} correrían juntas en ${comoPruebas.turnos} turnos. Cada una mediría también a las otras, que le roban procesador y memoria.`,
      corrida: comoPruebas,
      ahora: comoPruebas.turnos,
      lineas: [],
      codigo,
      comando: `meson test -C build -j ${j}`,
    },
    {
      texto: `Con benchmark() y meson test --benchmark -j ${j}, ¿cuánto dura la corrida?`,
      lista: MEDICIONES,
      ahora: 0,
      lineas: [0, 1, 2],
      codigo,
      comando: `meson test -C build --benchmark -j ${j}`,
      predice: {
        opciones,
        respuesta: `${medidas.turnos} turnos`,
        pista: "Una medición nunca corre junto a otra.",
      },
    },
    {
      texto: `${medidas.turnos} turnos, una tras otra, con tres núcleos parados. --benchmark corre un proceso a la vez, y benchmark() no tiene is_parallel. Tampoco pone MALLOC_PERTURB_, que alteraría lo que mides.`,
      corrida: medidas,
      ahora: medidas.turnos,
      lineas: [0, 1, 2],
      codigo,
      comando: `meson test -C build --benchmark -j ${j}`,
    },
  ];
}

export type Capitulo =
  | "declarar"
  | "resultados"
  | "suites"
  | "tiempos"
  | "prioridad"
  | "tap"
  | "logs"
  | "repetir"
  | "setup"
  | "sanitizadores"
  | "cobertura"
  | "benchmark";

export function guion(capitulo: Capitulo, j = 2): PasoPruebas[] {
  switch (capitulo) {
    case "declarar":
      return guionDeclarar();
    case "resultados":
      return guionResultados();
    case "suites":
      return guionSuites();
    case "tiempos":
      return guionTiempos(j);
    case "prioridad":
      return guionPrioridad();
    case "tap":
      return guionTap();
    case "logs":
      return guionLogs();
    case "repetir":
      return guionRepetir();
    case "setup":
      return guionSetup();
    case "sanitizadores":
      return guionSanitizadores();
    case "cobertura":
      return guionCobertura();
    case "benchmark":
      return guionBenchmark();
  }
}

export interface Taller {
  j: number;
  suite: "" | "rapida" | "lenta";
  aparte: boolean;
  conTimeout: boolean;
}

export function correrTaller(t: Taller): Corrida {
  const lista = PRUEBAS.map((p) =>
    p.nombre === "red"
      ? {
          ...p,
          isParallel: !t.aparte,
          timeout: t.conTimeout ? 120 : TIMEOUT_DEFECTO,
        }
      : p,
  );
  return correr(t.suite ? elegir(lista, { suite: t.suite }) : lista, {
    j: t.j,
  });
}
