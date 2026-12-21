import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export type Final =
  | { canal: "valor"; v: number }
  | { canal: "error"; e: string }
  | { canal: "parada" };

export interface Receptor {
  valor(v: number): void;
  error(e: string): void;
  parada(): void;
}

export interface Op {
  start(): void;
}

export interface Sender {
  conectar(r: Receptor): Op;
}

export class Lanza extends Error {}

export const just = (v: number): Sender => ({
  conectar: (r) => ({ start: () => r.valor(v) }),
});
export const justError = (e: string): Sender => ({
  conectar: (r) => ({ start: () => r.error(e) }),
});
export const justStopped = (): Sender => ({
  conectar: (r) => ({ start: () => r.parada() }),
});

export const luego = (s: Sender, f: (v: number) => number): Sender => ({
  conectar: (r) =>
    s.conectar({
      valor(v) {
        let w: number;
        try {
          w = f(v);
        } catch (e) {
          if (e instanceof Lanza) return r.error(e.message);
          throw e;
        }
        r.valor(w);
      },
      error: (e) => r.error(e),
      parada: () => r.parada(),
    }),
});

export const uponError = (s: Sender, f: (e: string) => number): Sender => ({
  conectar: (r) =>
    s.conectar({
      valor: (v) => r.valor(v),
      error: (e) => r.valor(f(e)),
      parada: () => r.parada(),
    }),
});

export const uponStopped = (s: Sender, f: () => number): Sender => ({
  conectar: (r) =>
    s.conectar({
      valor: (v) => r.valor(v),
      error: (e) => r.error(e),
      parada: () => r.valor(f()),
    }),
});

export const letValue = (s: Sender, f: (v: number) => Sender): Sender => ({
  conectar: (r) =>
    s.conectar({
      valor: (v) => f(v).conectar(r).start(),
      error: (e) => r.error(e),
      parada: () => r.parada(),
    }),
});

export function syncWait(s: Sender): Final {
  let fin: Final | undefined;
  const op = s.conectar({
    valor: (v) => void (fin = { canal: "valor", v }),
    error: (e) => void (fin = { canal: "error", e }),
    parada: () => void (fin = { canal: "parada" }),
  });
  op.start();
  return fin!;
}

export function entrega(f: Final) {
  if (f.canal === "valor") return `optional con tuple(${f.v})`;
  if (f.canal === "error") return "lanza una excepción";
  return "optional vacío";
}

const AVISO =
  "**Es un modelo de P2300 y del borrador, sin compilar**: Apple clang 21 no trae `std::execution`.";

function problema(): Capitulo {
  const m = new Mesa([
    ["forma", "Las tres formas de hoy"],
    ["falla", "En qué falla"],
  ]);
  const codigo = [
    "leer(ruta, [=](Resultado r) {",
    "    if (!r.ok) { responde_error(r); return; }",
    "    consultar(r.id, [=](Respuesta s) {",
    "        if (!s.ok) { responde_error(s); return; }",
    "        responde(juntar(r, s));",
    "    });",
    "});",
  ];
  const fila = (id: string, a: string, b: string) => {
    m.poner("forma", { id: `f-${id}`, titulo: a });
    m.poner("falla", { id: `p-${id}`, titulo: b, estado: "error" });
  };
  m.g.paso(
    [],
    () => fila("h", "Hilos y cerrojos", "juntar pide cerrojos"),
    "Un servidor lee de disco, consulta otro servicio, junta y contesta. Mientras espera no usa el procesador, pero si cada petición ocupa un hilo dormido, mil peticiones son mil pilas sin hacer nada. Una cola y unos trabajadores parten tu lógica en tareas sueltas.",
  );
  m.g.paso(
    [],
    () => fila("a", "std::async y future", "get() duerme un hilo"),
    "Con `std::future`, la biblioteca no permite decir «cuando este termine, haz aquello».",
  );
  m.g.paso(
    [0, 1, 2, 3, 4, 5, 6],
    () => fila("c", "Funciones de retorno", "cada paso trata su error"),
    "Cada operación recibe qué hacer al terminar. No duerme ningún hilo, y por eso se usa tanto. Pero no hay forma estándar de cancelar.",
  );
  m.g.pregunta(0, {
    pregunta: "`leer(ruta, siguiente)`. ¿Cuándo empieza el trabajo?",
    opciones: opciones([
      ["ya", "En cuanto llamas a `leer`"],
      ["luego", "Cuando decidas"],
    ]),
    respuesta: () => "ya",
    pista: "No hay un paso aparte para arrancar.",
    acierto:
      "No puedes describir un plan, y decidir después dónde y cuándo correrlo.",
  });
  m.g.paso(
    [],
    () => {},
    "En **rangos** viste la solución a algo parecido: construir una descripción, y hacerla después. **`std::execution`**, de la propuesta P2300, lleva esa idea al trabajo asíncrono. Se conoce como **senders**.",
  );
  return m.capitulo(codigo);
}

function piezas(): Capitulo {
  const m = new Mesa([
    ["desc", "Antes"],
    ["op", "connect"],
    ["corre", "start"],
  ]);
  const codigo = [
    "auto op = ex::connect(sender, receiver);   // no ejecuta nada",
    "ex::start(op);                             // arranca",
  ];
  m.g.paso(
    [],
    () => {
      m.poner("desc", {
        id: "s",
        titulo: "sender",
        lineas: ["describe el trabajo", "una fábrica de operaciones"],
        estado: "nueva",
      });
    },
    `Un **sender** describe trabajo asíncrono. No es el trabajo, ni un resultado futuro: es la descripción. ${AVISO}`,
  );
  m.g.paso(
    [],
    () => {
      m.poner("desc", {
        id: "r",
        titulo: "receiver",
        lineas: ["recibe el resultado", "tres métodos"],
        estado: "nueva",
      });
    },
    "Un **receiver** recibe el resultado. Tiene un método por cada forma de terminar. Hay una tercera pieza, el **scheduler**, un lugar donde corre el trabajo: un grupo de hilos, un bucle, una cola de la GPU.",
  );
  m.g.pregunta(0, {
    pregunta: "`connect(sender, receiver)`. ¿Ejecuta el trabajo?",
    opciones: opciones([
      ["no", "No: produce un objeto"],
      ["si", "Sí"],
    ]),
    respuesta: () => "no",
    pista: "Se llama conectar.",
    acierto: "Ese objeto es el **estado de operación**.",
  });
  m.g.paso(
    0,
    () => {
      m.mover("s", "op", { estado: "apagada" });
      m.mover("r", "op", { estado: "apagada" });
      m.poner("op", {
        id: "e",
        titulo: "estado de operación",
        lineas: ["guarda lo que hace falta"],
        estado: "nueva",
      });
    },
    "Como se construye antes de empezar, muchas cadenas no necesitan ninguna reserva de memoria: todo cabe en un objeto cuyo tamaño se conoce al compilar.",
  );
  m.g.paso(
    1,
    () => {
      m.mover("e", "corre", { estado: "gana", etiqueta: "corre" });
    },
    "`start(op)` arranca el trabajo. Esa separación es la clave del diseño.",
  );
  return m.capitulo(codigo);
}

function programaOrden() {
  const salida: string[] = [];
  const dobla = (x: number) => (salida.push(`dobla ${x}`), x * 2);
  const suma1 = (x: number) => (salida.push(`suma1 ${x}`), x + 1);
  return { salida, dobla, suma1 };
}

export function correrOrden() {
  const { salida, dobla, suma1 } = programaOrden();
  const s = luego(luego(just(5), dobla), suma1);
  salida.push("descrito");
  const f = syncWait(s);
  salida.push(`r = ${f.canal === "valor" ? f.v : "?"}`);
  return salida;
}

export function correrMomentos() {
  const salida: string[] = [];
  const f = (x: number) => (salida.push("f"), x);
  const g = (x: number) => (salida.push("g"), x);
  const s = luego(luego(just(1), f), g);
  salida.push("a");
  const op = s.conectar({
    valor: (v) => void salida.push(`set_value ${v}`),
    error: (e) => void salida.push(`set_error ${e}`),
    parada: () => void salida.push("set_stopped"),
  });
  salida.push("b");
  op.start();
  salida.push("c");
  return salida;
}

export function correrLet() {
  const salida: string[] = [];
  const dobla = (x: number) => (salida.push(`dobla ${x}`), x * 2);
  const s = letValue(just(20), (id) => {
    salida.push(`consulta ${id}`);
    return luego(just(id + 1), dobla);
  });
  salida.push("descrito");
  const f = syncWait(s);
  salida.push(`r = ${f.canal === "valor" ? f.v : "?"}`);
  return salida;
}

export function correrDosVeces() {
  const salida: string[] = [];
  const s = luego(just(3), (x) => (salida.push(`dobla ${x}`), x * 2));
  const a = syncWait(s);
  const b = syncWait(s);
  if (a.canal === "valor" && b.canal === "valor") salida.push(`${a.v} ${b.v}`);
  return salida;
}

const ORDEN = [
  'auto dobla = [](int x) { std::println("dobla {}", x); return x * 2; };',
  'auto suma1 = [](int x) { std::println("suma1 {}", x); return x + 1; };',
  "",
  "ex::sender auto s = ex::just(5) | ex::then(dobla) | ex::then(suma1);",
  'std::println("descrito");',
  "auto [r] = std::this_thread::sync_wait(std::move(s)).value();",
  'std::println("r = {}", r);',
];

function orden(): Capitulo {
  const m = new Mesa([
    ["cadena", "Lo descrito"],
    ["corre", "Lo que corre"],
  ]);
  const real = correrOrden();
  m.g.paso(
    3,
    () => {
      m.poner("cadena", {
        id: "j",
        titulo: "ex::just(5)",
        lineas: ["5, al arrancar"],
      });
      m.poner("cadena", { id: "d", titulo: "then(dobla)" });
      m.poner("cadena", { id: "u", titulo: "then(suma1)" });
    },
    `\`ex::just(5)\` es un valor envuelto como trabajo. \`ex::then\` recibe un sender y una función, y da otro sender. La barra \`|\` encadena, igual que en rangos. Antes, un alias: \`namespace ex = std::execution\`. ${AVISO}`,
  );
  m.g.pregunta(4, {
    pregunta: "¿Qué se imprime primero?",
    opciones: opciones([
      ["descrito", "`descrito`"],
      ["dobla 5", "`dobla 5`"],
    ]),
    respuesta: () => real[0]!,
    pista: "Construir la cadena no llama a nada.",
    acierto: "Lo mismo que en una vista de **rangos**.",
  });
  m.g.paso(
    4,
    () => {
      m.salida = real.slice(0, 1);
    },
    "Este orden es real: salió del núcleo a mano en C++23, `nucleo.cpp`, que no es `std::execution`.",
  );
  m.g.paso(
    5,
    () => {
      m.poner("corre", {
        id: "w",
        titulo: "sync_wait",
        lineas: ["connect y start,", "y bloquea este hilo"],
        estado: "nueva",
      });
    },
    "Quien arranca es `std::this_thread::sync_wait`: hace `connect` con un receiver propio, llama a `start`, y bloquea este hilo hasta que termine.",
  );
  m.g.pregunta(5, {
    pregunta: "Una vez arrancado, ¿de dónde va el dato?",
    opciones: opciones([
      ["adelante", "Del primer sender hacia afuera: `dobla`, y luego `suma1`"],
      ["atras", "El último pide al anterior: `suma1`, y luego `dobla`"],
    ]),
    respuesta: () => (real[1]!.startsWith("dobla") ? "adelante" : "atras"),
    pista: "`just` entrega 5 a su receptor.",
    acierto: "Cada adaptador se envuelve alrededor del anterior.",
  });
  m.g.paso(
    5,
    () => {
      m.marcar("d", { lineas: ["5 → 10"], estado: "gana" });
      m.salida = real.slice(0, 2);
    },
    "`just` entrega 5. Su receptor es parte de `then(dobla)`, que llama a `dobla`.",
  );
  m.g.paso(
    5,
    () => {
      m.marcar("u", { lineas: ["10 → 11"], estado: "gana" });
      m.salida = real.slice(0, 3);
    },
    "Y entrega 10 al siguiente.",
  );
  m.g.paso(
    6,
    () => {
      m.salida = real;
    },
    "`sync_wait` es el puente con el mundo normal. Debería aparecer en `main` y en las pruebas: si lo llamas en cada función, vuelves a dormir un hilo por operación.",
  );
  m.g.paso(
    5,
    () => {
      m.poner("corre", {
        id: "e",
        titulo: "Empuja, no tira",
        lineas: ["rangos: el for pide", "aquí: cada uno avisa"],
        estado: "nueva",
      });
    },
    "En una tubería de rangos, el `for` tira desde arriba y pide cada valor. Aquí, el resultado **empuja** hacia adelante. Por eso funciona con trabajo que termina en otro hilo, o cuando llega un paquete de red.",
  );
  return m.capitulo(ORDEN);
}

function otroTrabajo(): Capitulo {
  const m = new Mesa([
    ["then", "Con then"],
    ["let", "Con let_value"],
  ]);
  const real = correrLet();
  const codigo = [
    "ex::sender auto s =",
    "      ex::just(id)",
    "    | ex::let_value([](int id) {",
    "          return leer_async(id);     // devuelve un sender",
    "      });",
  ];
  m.g.paso(
    3,
    () => {
      m.poner("then", {
        id: "t",
        titulo: "then(consultar)",
        lineas: ["consultar devuelve un sender"],
      });
    },
    `\`then\` sirve cuando tu función devuelve un valor. Pero \`consultar\` es asíncrona: devuelve un sender. ${AVISO}`,
  );
  m.g.pregunta(3, {
    pregunta: "Con `then`, ¿qué obtienes?",
    opciones: opciones([
      ["sin", "Un sender cuyo valor es otro sender, sin arrancar"],
      ["ok", "La consulta hecha"],
    ]),
    respuesta: () => "sin",
    pista: "`then` entrega lo que tu función devolvió.",
    acierto: "Es el mismo problema que `transform` y `and_then` en `expected`.",
  });
  m.g.paso(
    2,
    () => {
      m.marcar("t", { estado: "error", etiqueta: "nadie lo arranca" });
      m.poner("let", {
        id: "l",
        titulo: "let_value",
        lineas: ["lo conecta y lo arranca"],
        estado: "gana",
      });
      m.salida = real;
    },
    "`let_value` recibe los valores y devuelve un sender, y lo conecta y lo arranca. Orden real, con el núcleo a mano. `sync_wait` dentro de la lambda dormiría un hilo: no es la salida. Existen `let_error` y `let_stopped`, para los otros dos canales.",
  );
  m.g.pregunta(2, {
    pregunta:
      "Pasas una referencia a `id` a la operación siguiente. ¿Sigue vivo?",
    opciones: opciones([
      ["si", "Sí: se guarda en el estado de operación"],
      ["no", "No: la lambda ya terminó"],
    ]),
    respuesta: () => "si",
    pista:
      "El estado de operación vive mientras corre el sender que devolviste.",
    acierto:
      "Con funciones de retorno ese era un error clásico: capturar por referencia una variable muerta.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("let", {
        id: "v",
        titulo: "id",
        lineas: ["dentro del estado de operación"],
        estado: "nueva",
      });
    },
    "Es una propiedad muy útil para el **tiempo de vida**.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_SENDERS = {
  problema,
  piezas,
  orden,
  otro: otroTrabajo,
} as const;
export type CapituloSenders = keyof typeof CAPITULOS_SENDERS;

export class Mando {
  descrito = false;
  conectado = false;
  arranques = 0;
  salida: string[] = [];

  describir() {
    this.descrito = true;
    return "`s` existe, y no corrió nada.";
  }

  conectar() {
    if (!this.descrito) return "Primero hay que describir.";
    this.conectado = true;
    return "Hay un estado de operación, y no corrió nada.";
  }

  arrancar() {
    if (!this.conectado) return "Sin `connect`, no hay nada que arrancar.";
    this.conectado = false;
    this.arranques += 1;
    syncWait(luego(just(2), (x) => (this.salida.push(`dobla ${x}`), x * 2)));
    return "Corrió el trabajo entero. Para repetirlo, conecta otra vez.";
  }
}

export function jugarMando(c: Mando, a: "describir" | "conectar" | "arrancar") {
  const m = new Mesa([
    ["desc", "El sender"],
    ["op", "Estado de operación"],
  ]);
  const logros = new Set<string>();
  const antes = c.arranques;
  const dice = c[a]();
  if (a === "conectar" && c.conectado && antes === 0) logros.add("nada");
  if (c.arranques > antes) logros.add(c.arranques === 1 ? "corrio" : "dos");
  m.g.paso(
    0,
    () => {
      if (c.descrito)
        m.poner("desc", {
          id: "s",
          titulo: "just(2) | then(dobla)",
          lineas: ["sigue siendo una descripción"],
        });
      if (c.conectado)
        m.poner("op", {
          id: "o",
          titulo: "op",
          lineas: ["sin arrancar"],
          estado: "nueva",
        });
      m.salida = c.salida.length ? [...c.salida] : ["(aún no corrió nada)"];
    },
    dice,
  );
  return {
    ...m.capitulo([
      "auto s = ex::just(2) | ex::then(dobla);",
      "auto op = ex::connect(s, receiver);",
      "ex::start(op);",
    ]),
    logros,
  };
}
