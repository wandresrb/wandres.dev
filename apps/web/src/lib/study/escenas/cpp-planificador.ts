import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import type { Ficha, FotoFichas } from "./cpp-fichas";
import { Mesa, opciones } from "./cpp-mesa";
import { Grabador, type PasoTraza } from "./cpp-traza";

export interface Awaiter {
  ready: boolean;
  guarda: boolean;
}

export const CODIGO_AWAITER = (a: Awaiter) => [
  "struct Espera {",
  `    bool await_ready() { return ${a.ready}; }`,
  "    void await_suspend(std::coroutine_handle<> h) {",
  a.guarda ? "        guardado = h;" : "        // no lo guarda",
  "    }",
  "    int await_resume() { return 7; }",
  "};",
  "Tarea t() {",
  "    int v = co_await Espera{};",
  "}",
];

type EstadoT = "corre" | "detenida" | "terminó";

function fotoAwaiter(
  metodo: string | undefined,
  estado: EstadoT,
  mango: "en la corrutina" | "guardado" | "perdido" | "usado",
  salida: readonly string[],
): FotoFichas {
  const m = (id: string): Ficha => ({
    id,
    titulo: id,
    ...(metodo === id && { estado: "gana" as const }),
  });
  return {
    zonas: [
      {
        id: "t",
        titulo: "corrutina",
        fichas: [
          {
            id: "tarea",
            titulo: "t()",
            ...(estado === "detenida" && { estado: "apagada" as const }),
            etiqueta: estado,
          },
        ],
      },
      {
        id: "a",
        titulo: "awaiter",
        fichas: [m("await_ready"), m("await_suspend"), m("await_resume")],
      },
      {
        id: "q",
        titulo: "fuera",
        fichas: [{ id: "mango", titulo: "mango", etiqueta: mango }],
      },
    ],
    salida,
  };
}

export type PasoAwaiter = PasoTraza<FotoFichas>;

export function correrAwaiter(a: Awaiter): PasoAwaiter[] {
  const salida: string[] = [];
  let estado: EstadoT = "corre";
  let metodo: string | undefined;
  let mango: Parameters<typeof fotoAwaiter>[2] = "en la corrutina";
  const g = new Grabador<FotoFichas>(() =>
    fotoAwaiter(metodo, estado, mango, [...salida]),
  );
  const llama = (m: string, linea: number, texto: string) =>
    g.paso(
      linea,
      () => {
        metodo = m;
        salida.push(m);
      },
      texto,
    );
  llama(
    "await_ready",
    1,
    a.ready
      ? "`await_ready` da verdadero: ya está listo. No hay pausa."
      : "`await_ready` da falso: hay que esperar.",
  );
  if (!a.ready) {
    g.paso(
      8,
      () => {
        estado = "detenida";
        metodo = undefined;
      },
      "El compilador guarda el estado en el marco: la corrutina **ya** está detenida.",
    );
    llama(
      "await_suspend",
      2,
      a.guarda
        ? "`await_suspend` recibe el mango y lo guarda donde alguien lo encuentre."
        : "`await_suspend` recibe el mango y no lo guarda en ningún sitio.",
    );
    mango = a.guarda ? "guardado" : "perdido";
    g.paso(
      8,
      () => {
        metodo = undefined;
        salida.push("volvio a quien la retomo");
      },
      "El control vuelve a quien llamó o reanudó.",
    );
    if (!a.guarda) {
      g.paso(
        8,
        () => {},
        "Nadie tiene el mango, así que nadie puede llamar a `resume`. La corrutina sigue detenida para siempre.",
      );
      for (const p of g.pasos) p.codigo = CODIGO_AWAITER(a);
      return g.pasos;
    }
    g.paso(
      8,
      () => {
        salida.push("alguien llama a resume");
        mango = "usado";
        estado = "corre";
      },
      "Más tarde, alguien llama a `mango.resume()`.",
    );
  }
  llama(
    "await_resume",
    5,
    "`await_resume` corre siempre, haya habido pausa o no. Su resultado es el valor de `co_await`.",
  );
  g.paso(
    8,
    () => {
      metodo = undefined;
      salida.push("v = 7");
      if (a.ready) salida.push("volvio a quien la retomo");
      estado = "terminó";
    },
    "`v` vale 7.",
  );
  for (const p of g.pasos) p.codigo = CODIGO_AWAITER(a);
  return g.pasos;
}

const con = (
  a: Awaiter,
  antes: number,
  q: Omit<NonNullable<PasoAwaiter["predice"]>, "respuesta"> & {
    respuesta: string;
  },
) => {
  const pasos = correrAwaiter(a);
  const lista = [...pasos];
  lista.splice(antes, 0, {
    ...pasos[Math.max(0, antes - 1)]!,
    texto: "Corre.",
    predice: q,
  });
  return lista;
};

export const REGLAS = [
  {
    id: "vale",
    titulo: "generador",
    codigo: "Generador<int> f() { co_yield 1; }",
  },
  {
    id: "main",
    titulo: "main",
    codigo: "int main() { co_return; }",
    error: "'co_return' cannot be used in the 'main' function",
  },
  {
    id: "constructor",
    titulo: "constructor",
    codigo: "struct C { C() { co_await std::suspend_never{}; } };",
    error: "'co_await' cannot be used in a constructor",
  },
  {
    id: "constexpr",
    titulo: "constexpr",
    codigo: "constexpr Generador<int> f() { co_yield 1; }",
    error: "'co_yield' cannot be used in a constexpr function",
  },
  {
    id: "retorno",
    titulo: "con return",
    codigo: "Generador<int> f() { co_yield 1; return {}; }",
    error:
      "return statement not allowed in coroutine; did you mean 'co_return'?",
  },
  {
    id: "deducido",
    titulo: "con auto",
    codigo: "auto f() { co_yield 1; }",
    error: "'co_yield' cannot be used in a function with a deduced return type",
  },
  {
    id: "sin-tipo",
    titulo: "devuelve int",
    codigo: "int f() { co_return 1; }",
    error:
      "this function cannot be a coroutine: 'std::coroutine_traits<int>' has no member named 'promise_type'",
  },
] as const satisfies readonly {
  id: string;
  titulo: string;
  codigo: string;
  error?: string;
}[];

function pasosPalabras(): PasoAwaiter[] {
  const m = new Mesa([
    ["si", "Compila"],
    ["no", "clang la rechaza"],
  ]);
  const g = m.g;
  const compilar = (k: number) => {
    const r: (typeof REGLAS)[number] = REGLAS[k]!;
    const error = "error" in r ? r.error : undefined;
    g.paso(
      k,
      () => {
        m.poner(error ? "no" : "si", {
          id: r.id,
          titulo: r.titulo,
          estado: error ? "error" : "gana",
          etiqueta: error ? "no compila" : "compila",
        });
        m.salida = error ? [`error: ${error}`] : [];
      },
      NOTAS[r.id],
    );
  };
  const NOTAS: Record<(typeof REGLAS)[number]["id"], string> = {
    vale: "`co_yield` en el cuerpo la vuelve corrutina. La firma no lleva marca.",
    main: "`main` no puede ser corrutina.",
    constructor: "Un constructor tampoco, ni un destructor.",
    constexpr: "Una función `constexpr`, tampoco.",
    retorno: "Dentro de una corrutina no cabe un `return` normal.",
    deducido: "No puede deducir su tipo con `auto`.",
    "sin-tipo":
      "C++20 **no trae un tipo de corrutina listo**: solo la maquinaria. Hasta que el tipo de retorno diga cómo comportarse, no compila.",
  };
  compilar(0);
  for (const k of [1, 2, 3, 4, 5]) compilar(k);
  g.pregunta(6, {
    pregunta: "`int` no dice nada de corrutinas. ¿Compila?",
    opciones: opciones([
      ["no", "No: falta quien diga cómo comportarse"],
      ["si", "Sí: C++20 pone un tipo por defecto"],
    ]),
    respuesta: () => (m.zonaDe("sin-tipo") === "no" ? "no" : "si"),
    pista: "Lee el nombre que busca el error: `promise_type`.",
    acierto: "Compila.",
  });
  compilar(6);
  const codigo = REGLAS.map((r) => r.codigo);
  for (const p of g.pasos) p.codigo = codigo;
  return g.pasos;
}

const CODIGO_PROMESA = [
  "Generador<int> uno() {",
  '    std::puts("cuerpo");',
  "    co_yield 7;",
  "}",
  "int main() {",
  "    Generador<int> g = uno();",
  '    std::puts("main");',
  "    g.siguiente();",
  "    g.siguiente();",
  "}",
];

const RESPUESTAS = {
  get_return_object: [
    "¿qué recibe quien llamó?",
    "un `Generador` con el mango",
  ],
  initial_suspend: ["¿arranca ya?", "no: espera al primer `siguiente`"],
  yield_value: ["¿qué es `co_yield x`?", "guardar `x` y detenerse"],
  return_void: ["¿y al terminar sin valor?", "nada"],
  final_suspend: ["¿una última parada?", "sí: `done()` necesita el marco"],
  unhandled_exception: ["¿y si sale una excepción?", "termina el programa"],
} as const;
type Respuesta = keyof typeof RESPUESTAS;

export function correrPromesa() {
  const m = new Mesa([
    ["p", "promise_type"],
    ["f", "fuera"],
  ]);
  const salida: string[] = [];
  const g = m.g;
  for (const id of Object.keys(RESPUESTAS) as Respuesta[])
    m.poner("p", {
      id,
      titulo: id,
      lineas: [RESPUESTAS[id][0].replaceAll("`", "")],
      estado: "apagada",
    });
  m.poner("f", {
    id: "cuerpo",
    titulo: "el cuerpo",
    etiqueta: "sin arrancar",
  });
  const responde = (id: Respuesta, linea: number, imprime: string = id) =>
    g.paso(
      linea,
      () => {
        salida.push(imprime);
        m.salida = [...salida];
        m.marcar(id, { estado: "gana", etiqueta: "respondió" });
      },
      `\`${id}\`: ${RESPUESTAS[id][0]} ${RESPUESTAS[id][1][0]!.toUpperCase()}${RESPUESTAS[id][1].slice(1)}.`,
    );
  const imprime = (linea: number, l: string, nota: string) =>
    g.paso(
      linea,
      () => {
        salida.push(l);
        m.salida = [...salida];
      },
      nota,
    );
  const cuerpo = (function* (): Generator<void, void, void> {
    m.marcar("cuerpo", { etiqueta: "corre" });
    imprime(1, "cuerpo", "El primer `siguiente` retoma, y ahora sí corre.");
    responde("yield_value", 2, "yield_value 7");
    m.marcar("cuerpo", { etiqueta: "detenida en co_yield" });
    yield;
    responde("return_void", 3);
    responde("final_suspend", 3);
    m.marcar("cuerpo", { etiqueta: "terminó" });
  })();
  responde("get_return_object", 5);
  g.pregunta(5, {
    pregunta: "`uno()` ya devolvió el `Generador`. ¿Corrió el cuerpo?",
    opciones: opciones([
      ["initial_suspend", "No: antes pregunta si arranca"],
      ["cuerpo", "Sí: imprimió `cuerpo`"],
    ]),
    respuesta: () => salida[1]!,
    pista: "Falta una respuesta de la promesa antes de empezar.",
    acierto: "Sigue.",
  });
  responde("initial_suspend", 5);
  imprime(6, "main", "`main` sigue, y el cuerpo aún no empezó.");
  cuerpo.next();
  imprime(7, "recibe 7", "`actual` lee el valor guardado en la promesa.");
  cuerpo.next();
  imprime(
    8,
    "done 1",
    "Se detuvo por última vez, y el marco sigue ahí: `done()` da verdadero.",
  );
  g.paso(
    9,
    () => m.marcar("unhandled_exception", { etiqueta: "no hizo falta" }),
    `\`unhandled_exception\` solo corre si sale una excepción del cuerpo: ${RESPUESTAS.unhandled_exception[1]}, por sencillez.`,
  );
  for (const p of g.pasos) p.codigo = CODIGO_PROMESA;
  return { pasos: g.pasos, salida };
}

export const ASAN_VARIOS = [
  "ERROR: AddressSanitizer: heap-use-after-free",
  "READ of size 4 thread T0",
  "  in Esperar::await_suspend(std::__1::coroutine_handle<void>) varios.cpp:33",
  "freed by thread T1 here:",
  "  in trabajo() (.destroy) varios.cpp:38",
] as const;

const CODIGO_VARIOS = [
  "struct Esperar {",
  "    int visitas = 0;",
  "    void await_suspend(std::coroutine_handle<> h) {",
  "        publicado.store(h.address());",
  "        ++visitas;  // toca *this",
  "    }",
  "};",
  "// otro hilo:",
  "h.resume();",
  "h.destroy();",
];

function pasosVarios(): PasoAwaiter[] {
  const m = new Mesa([
    ["a", "hilo 1"],
    ["b", "hilo 2"],
    ["marco", "el marco, en el montón"],
  ]);
  const g = m.g;
  let vivo = true;
  m.poner("a", { id: "suspend", titulo: "await_suspend", etiqueta: "corre" });
  m.poner("marco", {
    id: "esperar",
    titulo: "Esperar",
    lineas: ["visitas = 0"],
    etiqueta: "dentro del marco",
  });
  g.paso(
    2,
    () => {},
    "La corrutina ya está detenida cuando `await_suspend` empieza a correr. El awaiter vive en su marco.",
  );
  g.paso(
    3,
    () => m.poner("b", { id: "mango", titulo: "mango", etiqueta: "recibido" }),
    "Publica el mango. Desde aquí, otro hilo puede retomarla.",
  );
  g.pregunta(8, {
    pregunta: "`await_suspend` aún no terminó. ¿Puede el hilo 2 retomarla?",
    opciones: opciones([
      ["si", "Sí: ya está detenida"],
      ["no", "No: espera a que termine"],
    ]),
    respuesta: () => (vivo ? "no" : "si"),
    pista: "Nada une el final de `await_suspend` con el otro hilo.",
    acierto: "El hilo 2 corre primero.",
  });
  g.paso(
    9,
    () => {
      vivo = false;
      m.marcar("mango", { etiqueta: "retomó y destruyó" });
      m.marcar("esperar", { estado: "apagada", etiqueta: "marco liberado" });
    },
    "El hilo 2 retoma la corrutina, y termina. Destruye el marco.",
  );
  g.paso(
    4,
    () => {
      m.marcar("suspend", { estado: "error", etiqueta: "toca *this" });
      m.salida = [...ASAN_VARIOS];
      m.fallo = {
        id: "liberado",
        titulo: "`*this` estaba en un marco ya liberado",
        norma: "[basic.life]",
      };
    },
    "Salida real de ASan, con el orden forzado. Después de publicar el mango, `await_suspend` no debe tocar `*this`.",
  );
  for (const p of g.pasos) p.codigo = CODIGO_VARIOS;
  return g.pasos;
}

export const CAPITULOS_AWAITER = {
  palabras: pasosPalabras,
  preguntas: () => correrPromesa().pasos,
  varios: pasosVarios,
  espera: () =>
    con({ ready: false, guarda: true }, 1, {
      pregunta: "`await_ready` dio falso. ¿Qué pasa primero?",
      opciones: [
        { id: "detiene", texto: "La corrutina se detiene" },
        { id: "suspend", texto: "Corre `await_suspend` sin detenerse" },
      ],
      respuesta:
        correrAwaiter({ ready: false, guarda: true })[1]!.foto.salida!
          .length === 1
          ? "detiene"
          : "suspend",
      pista: "`await_suspend` recibe un mango de algo que ya está detenido.",
    }),
  listo: () =>
    con({ ready: true, guarda: true }, 1, {
      pregunta: "`await_ready` dio verdadero. ¿Qué método corre ahora?",
      opciones: [
        { id: "await_resume", texto: "`await_resume`" },
        { id: "await_suspend", texto: "`await_suspend`" },
      ],
      respuesta: correrAwaiter({ ready: true, guarda: true }).at(-1)!.foto
        .salida![1]!,
      pista: "Si ya está listo, no hay nada que suspender.",
    }),
  perdido: () =>
    con({ ready: false, guarda: false }, 3, {
      pregunta: "`await_suspend` no guardó el mango. ¿Quién la retoma?",
      opciones: [
        { id: "nadie", texto: "Nadie: queda detenida para siempre" },
        { id: "sola", texto: "Se retoma sola al volver" },
      ],
      respuesta: correrAwaiter({ ready: false, guarda: false })
        .at(-1)!
        .foto.salida!.includes("await_resume")
        ? "sola"
        : "nadie",
      pista: "Una corrutina detenida no avanza si nadie llama a `resume`.",
    }),
};

export type CapituloAwaiter = keyof typeof CAPITULOS_AWAITER;

export const CODIGO_PLAN = (ready: boolean) => [
  "void corre() {",
  "    while (!cola_.empty()) {",
  "        auto h = cola_.front();  cola_.pop_front();",
  "        h.resume();",
  "        if (h.done()) h.destroy();",
  "    }",
  "}",
  `// Ceder::await_ready devuelve ${ready}`,
  "// await_suspend: plan.encola(h)",
  "Tarea trabajador(Planificador& plan, char nombre, int pasos) {",
  "    for (int i = 1; i <= pasos; ++i) {",
  '        std::printf("%c%d ", nombre, i);',
  "        co_await Ceder{plan};",
  "    }",
  "}",
];

interface Opciones {
  a: number;
  b: number;
  ready: boolean;
}

export function correrPlan(o: Opciones) {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const impreso: string[] = [];
  const cola: string[] = [];
  let marcos = o.b ? 2 : 1;
  const pintar = () => {
    c.tira("cola", "cola de mangos", cola, false);
    if (cola.length) c.marca("cola", "frente", 0);
    c.cuenta("marcos vivos", marcos);
    c.salida = [impreso.join(" ")];
  };
  const tarea = (nombre: string, pasos: number) =>
    (function* (): Generator<void, void, void> {
      for (let i = 1; i <= pasos; i++) {
        impreso.push(`${nombre}${i}`);
        pintar();
        g.paso(11, () => {}, `\`${nombre}\` imprime \`${nombre}${i}\`.`);
        if (!o.ready) {
          cola.push(nombre);
          pintar();
          g.paso(
            12,
            () => {},
            `\`${nombre}\` se detiene y se pone al final de la cola.`,
          );
          yield;
        }
      }
    })();
  const tareas = new Map([
    ["a", tarea("a", o.a)],
    ["b", tarea("b", o.b)],
  ]);
  cola.push(...(o.b ? ["a", "b"] : ["a"]));
  pintar();
  g.paso(1, () => {}, "Hay un solo hilo, y una cola con los mangos.");
  while (cola.length) {
    const h = cola.shift()!;
    pintar();
    c.cuenta("corre", h);
    g.paso(3, () => {}, `El planificador saca \`${h}\` y la retoma.`);
    if (tareas.get(h)!.next().done) {
      marcos -= 1;
      pintar();
      c.cuenta("corre", "-");
      g.paso(
        4,
        () => {},
        `\`${h}\` terminó su bucle: \`done()\` da verdadero y su marco se destruye.`,
      );
    }
  }
  for (const p of g.pasos) p.codigo = CODIGO_PLAN(o.ready);
  return { pasos: g.pasos, impreso: impreso.join(" ") };
}

function pasosDueno(): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const { pasos } = correrPlan({ a: 1, b: 0, ready: false });
  c.tira("cola", "cola de mangos", [], false);
  c.cuenta("marcos vivos", 1);
  c.cuenta("Tarea temporal", "viva");
  g.paso(
    9,
    () => {},
    "`trabajador(plan, 'a', 1)` reserva el marco y devuelve una `Tarea`, con el mango público.",
  );
  g.pregunta(9, {
    pregunta:
      "La `Tarea` temporal muere al acabar la línea. ¿Qué le pasa al marco?",
    opciones: [
      { id: "sigue", texto: "Sigue vivo: `Tarea` no es dueña" },
      { id: "muere", texto: "Se destruye con ella" },
    ],
    respuesta: () => (c.cuentas[0]!.valor === "1" ? "sigue" : "muere"),
    pista: "`Tarea` no tiene destructor.",
    acierto: "Termina la línea.",
  });
  g.paso(
    9,
    () => {
      c.cuenta("Tarea temporal", "muerta");
      c.tira("cola", "cola de mangos", ["a"], false);
    },
    "El mango ya está en la cola, y el marco sigue vivo.",
  );
  const lista = [...g.pasos, ...pasos.slice(1)];
  const final = lista.at(-1)!;
  lista[lista.length - 1] = {
    ...final,
    texto: `${final.texto} Lo destruyó el planificador, no \`Tarea\`.`,
  };
  return lista.map((p) => ({ ...p, codigo: CODIGO_PLAN(false) }));
}

export const CAPITULOS_PLAN = {
  dueno: pasosDueno,
  ceder: (): PasoCeldas[] => {
    const { pasos, impreso } = correrPlan({ a: 2, b: 3, ready: false });
    const k = 3;
    const lista = [...pasos];
    lista.splice(k, 0, {
      ...pasos[k - 1]!,
      texto: "Corre.",
      predice: {
        pregunta: "`a` se detuvo y se puso al final. ¿Qué imprime el programa?",
        opciones: [
          { id: "a1 b1 a2 b2 b3", texto: "`a1 b1 a2 b2 b3`" },
          { id: "a1 a2 b1 b2 b3", texto: "`a1 a2 b1 b2 b3`" },
        ],
        respuesta: impreso,
        pista: "Cada `Ceder` pone la tarea al final de la cola.",
      },
    });
    return lista;
  },
  listo: (): PasoCeldas[] => {
    const { pasos, impreso } = correrPlan({ a: 2, b: 3, ready: true });
    return [
      {
        ...pasos[0]!,
        texto: "Mira.",
        predice: {
          pregunta: "Si `await_ready` devuelve verdadero, ¿qué imprime?",
          opciones: [
            { id: "a1 b1 a2 b2 b3", texto: "`a1 b1 a2 b2 b3`" },
            { id: "a1 a2 b1 b2 b3", texto: "`a1 a2 b1 b2 b3`" },
          ],
          respuesta: impreso,
          pista: "Sin pausa, nadie cede el turno.",
        },
      },
      ...pasos,
    ];
  },
};

export type CapituloPlan = keyof typeof CAPITULOS_PLAN;

export function logrosPlan(o: Opciones, impreso: string) {
  const l: string[] = [];
  if (!o.ready && impreso.includes("a1 b1")) l.push("alterna");
  if (o.ready) l.push("sin-pausa");
  if (o.a !== o.b) l.push("distinta");
  return l;
}

export const ESPERA_REAL = { suspender: 101, bloquear: 219 };
const MS = 100;

export function esperar(bloquea: boolean): {
  pasos: PasoTraza<FotoFichas>[];
  total: number;
} {
  let reloj = 0;
  const estado: Record<string, string> = { a: "lista", b: "lista" };
  let hilo = "libre";
  const foto = (): FotoFichas => ({
    zonas: [
      {
        id: "h",
        titulo: "el hilo",
        fichas: [
          {
            id: "hilo",
            titulo: hilo,
            ...(hilo.includes("sleep") && { estado: "error" as const }),
            etiqueta: `reloj: ${reloj} ms`,
          },
        ],
      },
      {
        id: "t",
        titulo: "tareas",
        fichas: ["a", "b"].map((id) => ({
          id,
          titulo: `tarea ${id}`,
          etiqueta: estado[id]!,
        })),
      },
    ],
  });
  const g = new Grabador<FotoFichas>(foto);
  const codigo = bloquea
    ? [
        "Tarea t() {",
        "    std::this_thread::sleep_for(100ms);  // bloquea",
        "}",
      ]
    : ["Tarea t() {", "    co_await Dormir{100ms};  // suspende", "}"];
  if (bloquea) {
    for (const id of ["a", "b"]) {
      g.paso(
        1,
        () => {
          hilo = `sleep_for en ${id}`;
          estado[id] = "dentro de sleep_for";
        },
        `\`sleep_for\` no sabe nada de corrutinas: detiene el hilo entero.`,
      );
      g.paso(
        1,
        () => {
          reloj += MS;
          hilo = "libre";
          estado[id] = "terminó";
        },
        `Pasaron 100 ms y nadie más pudo correr. Reloj: ${reloj + MS} ms.`,
      );
    }
  } else {
    for (const id of ["a", "b"])
      g.paso(
        1,
        () => {
          hilo = `corre ${id}`;
          estado[id] = "detenida: su mango en el temporizador";
        },
        `\`${id}\` deja su mango en un temporizador y se detiene. El hilo queda libre.`,
      );
    g.paso(
      1,
      () => {
        hilo = "libre";
        reloj += MS;
        estado.a = estado.b = "retomada";
      },
      "Vence el temporizador y se retoman las dos.",
    );
    g.paso(
      2,
      () => {
        estado.a = estado.b = "terminó";
      },
      "Las dos terminaron, con una sola espera en el reloj.",
    );
  }
  for (const p of g.pasos) p.codigo = codigo;
  return { pasos: g.pasos, total: reloj };
}

export const CAPITULOS_ESPERA = {
  bloquear: (): PasoTraza<FotoFichas>[] => {
    const a = esperar(false);
    const b = esperar(true);
    return [
      ...a.pasos,
      {
        ...b.pasos[0]!,
        texto: "Ahora con `sleep_for`.",
        predice: {
          pregunta:
            "Con un solo hilo y `sleep_for`, ¿cuánto tardan las dos tareas?",
          opciones: [
            { id: "100", texto: "100 ms" },
            { id: "200", texto: "200 ms" },
          ],
          respuesta: String(b.total),
          pista:
            "Bloquear retiene el hilo, y el hilo es el que corre a las dos.",
        },
      },
      ...b.pasos,
    ];
  },
};
