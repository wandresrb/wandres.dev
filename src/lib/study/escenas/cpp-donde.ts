import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

const AVISO = "**Modelo de P2300 y del borrador, sin compilar.**";

export type Lugar = "main" | "cpu" | "red";

export function correrEn(comprime: Lugar, envia: Lugar) {
  return [
    "main: describe",
    `${comprime}: comprime`,
    `${envia}: envia`,
    "main: sigue",
  ];
}

const LUGARES = [
  ["main", "main"],
  ["cpu", "cpu"],
  ["red", "red"],
] as const;

function lugares(): Capitulo {
  const m = new Mesa(LUGARES);
  const codigo = [
    "ex::scheduler auto sch = ex::get_parallel_scheduler();",
    "",
    "ex::sender auto s =",
    "      ex::schedule(sch)",
    "    | ex::then([] { return calcula(); });",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("main", { id: "m", titulo: "sync_wait", lineas: ["este hilo"] });
    },
    `Hasta aquí todo corrió en el hilo que llamó a \`sync_wait\`. Un **scheduler** dice dónde correr. ${AVISO}`,
  );
  m.g.pregunta(3, {
    pregunta: "`ex::schedule(sch)` es un sender. ¿Qué entrega?",
    opciones: opciones([
      ["nada", "`set_value()`, sin valores, en ese lugar"],
      ["hilo", "Un hilo nuevo"],
    ]),
    respuesta: () => "nada",
    pista: "Lo que importa es dónde termina.",
    acierto: "Lo que le sigue corre allí.",
  });
  m.g.paso(
    4,
    () => {
      m.poner("cpu", { id: "c", titulo: "calcula()", estado: "gana" });
    },
    "`get_parallel_scheduler()` da acceso a un contexto de la implementación, pensado para trabajo que usa el procesador. Existe también `run_loop`, un bucle en el hilo actual, que es lo que `sync_wait` usa por dentro.",
  );
  return m.capitulo(codigo);
}

const MOVER = [
  "auto programa =",
  "      ex::starts_on(cpu, ex::just(datos) | ex::then(comprime))",
  "    | ex::continues_on(red)",
  "    | ex::then(envia);",
];

function mover(): Capitulo {
  const m = new Mesa(LUGARES);
  const real = correrEn("cpu", "red");
  m.g.paso(
    0,
    () => {
      m.poner("main", { id: "d", titulo: "describe" });
      m.salida = real.slice(0, 1);
    },
    `Para decidir sobre una cadena ya escrita hay dos adaptadores. \`ex::starts_on(sch, s)\` arranca \`s\` en \`sch\`. \`s | ex::continues_on(sch)\`: lo que siga corre en \`sch\`. ${AVISO}`,
  );
  m.g.pregunta(1, {
    pregunta: "¿Dónde corre `comprime`?",
    opciones: opciones([
      ["cpu", "En `cpu`"],
      ["red", "En `red`"],
      ["main", "En `main`"],
    ]),
    respuesta: () => real[1]!.split(":")[0]!,
    pista: "`starts_on(cpu, ...)`.",
    acierto: "`starts_on` decide dónde arranca.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("cpu", { id: "c", titulo: "comprime", estado: "gana" });
      m.salida = real.slice(0, 2);
    },
    "Este orden salió de `donde.cpp`, dos colas con un hilo cada una, a mano.",
  );
  m.g.pregunta(2, {
    pregunta: "¿Y `envia`, después de `continues_on(red)`?",
    opciones: opciones([
      ["red", "En `red`"],
      ["cpu", "En `cpu`"],
    ]),
    respuesta: () => real[2]!.split(":")[0]!,
    pista: "Lo que siga corre allí.",
    acierto: "Cambiar de hilo es una línea.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("red", { id: "r", titulo: "envia", estado: "gana" });
      m.salida = real;
    },
    "Sin colas, cerrojos ni variable de condición. La biblioteca pasa los datos de un hilo a otro, y por eso aquí no aparece ninguno de los órdenes de **modelo de memoria**: están dentro de cada scheduler.",
  );
  return m.capitulo(MOVER);
}

export const CAPITULOS_DONDE = { lugares, mover } as const;
export type CapituloDonde = keyof typeof CAPITULOS_DONDE;

export function probarLugares(comprime: "cpu" | "red", envia: "cpu" | "red") {
  const m = new Mesa(LUGARES);
  const logros = new Set<string>();
  logros.add(comprime === envia ? "uno" : "dos");
  if (comprime === "red") logros.add("otro");
  const codigo = [
    "auto programa =",
    `      ex::starts_on(${comprime}, ex::just(datos) | ex::then(comprime))`,
    ...(comprime === envia ? [] : [`    | ex::continues_on(${envia})`]),
    "    | ex::then(envia);",
  ];
  m.g.paso(
    0,
    () => {
      m.poner(comprime, { id: "c", titulo: "comprime", estado: "gana" });
      m.poner(envia, { id: "e", titulo: "envia", estado: "gana" });
      m.salida = correrEn(comprime, envia);
    },
    comprime === envia
      ? "Sin cambiar de lugar, sobra `continues_on`."
      : "Una línea más cambia de lugar. La lógica no se tocó.",
  );
  return { ...m.capitulo(codigo), logros };
}

export type Quien = "a" | "b";

export function cuandoTodos(falla: Quien | undefined, coopera: boolean) {
  if (!falla) return ["a termina", "b termina", "when_all entrega: valores"];
  const otra = falla === "a" ? "b" : "a";
  return [
    "guarda el error",
    coopera ? `${otra} para: set_stopped` : `${otra} termina`,
    `when_all entrega: ${falla} falla`,
  ];
}

const TODOS = [
  "ex::sender auto s =",
  "    ex::when_all(leer_async(id), consultar_async(id))",
  "    | ex::then([](Registro r, Respuesta c) {",
  "          return juntar(r, c);",
  "      });",
];

function todos(): Capitulo {
  const m = new Mesa([
    ["hijos", "Los dos senders"],
    ["junta", "when_all"],
  ]);
  const hijo = (id: string, t: string) =>
    m.poner("hijos", { id, titulo: t, lineas: ["corriendo"] });
  m.g.paso(
    1,
    () => {
      hijo("a", "leer_async");
      hijo("b", "consultar_async");
      m.poner("junta", { id: "j", titulo: "espera a los dos" });
    },
    `El problema del principio pedía esperar dos resultados. \`when_all\` recibe varios senders, y produce uno que espera a todos. Solo acepta senders con una forma de entregar valores. ${AVISO}`,
  );
  m.g.pregunta(2, {
    pregunta: "Si los dos terminan bien, ¿qué recibe la lambda?",
    opciones: opciones([
      ["dos", "Los dos valores, en el orden de los argumentos"],
      ["tupla", "Solo el primero"],
    ]),
    respuesta: () => "dos",
    pista: "Por eso la lambda tiene dos parámetros.",
    acierto: "Entrega sus valores concatenados.",
  });
  m.g.paso(
    3,
    () => {
      m.marcar("a", { lineas: ["registro"], estado: "gana" });
      m.marcar("b", { lineas: ["respuesta"], estado: "gana" });
      m.marcar("j", { titulo: "juntar(r, c)", estado: "gana" });
    },
    "Y si uno falla, ¿qué hace con el otro?",
  );
  const r = cuandoTodos("a", true);
  m.g.pregunta(1, {
    pregunta: "`leer_async` falla. ¿Cuándo termina `when_all`?",
    opciones: opciones([
      ["todos", "Cuando terminen los dos: pide parar y espera"],
      ["ya", "En ese instante"],
    ]),
    respuesta: () => (r.at(-1)!.includes("falla") ? "todos" : "ya"),
    pista: "Un `when_all` nunca deja trabajo suelto.",
    acierto:
      "Guarda el primer error, pide parar a los demás, y entrega el error solo al final.",
  });
  m.g.paso(
    1,
    () => {
      m.marcar("a", { lineas: ["falló"], estado: "error" });
      m.marcar("b", { lineas: ["para: set_stopped"], estado: "apagada" });
      m.marcar("j", { titulo: "entrega el error" });
      m.salida = r;
    },
    "Orden real de `todos.cpp`, a mano con `std::jthread`. Tiene nombre: **concurrencia estructurada**. Si `consultar_async` usa un búfer local de quien llamó, ese búfer sigue vivo. Elimina una clase entera de errores que dan los hilos sueltos y `detach`.",
  );
  m.g.paso(
    1,
    () => {},
    "Pedir parar usa los mismos `stop_token` de `std::jthread`, y es igual de cooperativo: una operación que no lo mire no se detendrá. Una que se detenga termina por `set_stopped`.",
  );
  return m.capitulo(TODOS);
}

function repetir(): Capitulo {
  const m = new Mesa([
    ["bulk", "bulk: una llamada por índice"],
    ["trozos", "bulk_chunked: por trozos"],
  ]);
  const codigo = [
    "ex::sender auto s =",
    "      ex::schedule(sch)",
    "    | ex::bulk(std::execution::par, n, [&](std::size_t i) {",
    "          resultado[i] = f(i);",
    "      });",
  ];
  const n = 4;
  m.g.paso(
    2,
    () => {
      for (let i = 0; i < n; i++)
        m.poner("bulk", { id: `i${i}`, titulo: `f(${i})` });
    },
    `Para repetir trabajo en paralelo sobre un índice está \`bulk\`. Recibe una política de ejecución, un tamaño y una función, y llama a \`f(i)\` para cada \`i\` de 0 a \`n\`. ${AVISO}`,
  );
  m.g.pregunta(2, {
    pregunta:
      "Con `bulk_chunked`, tu función recibe trozos `[b, e)`. ¿Por qué suele ser más barato?",
    opciones: opciones([
      ["llamada", "No hay una llamada por elemento"],
      ["hilo", "Usa un solo hilo"],
    ]),
    respuesta: () => "llamada",
    pista: "Cuenta las llamadas a tu función.",
    acierto: "Mismo trabajo, menos llamadas.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("trozos", {
        id: "t1",
        titulo: "f(0, 2)",
        lineas: ["el trozo [0, 2)"],
      });
      m.poner("trozos", {
        id: "t2",
        titulo: "f(2, 4)",
        lineas: ["el trozo [2, 4)"],
      });
    },
    "Cómo se reparten los trozos lo decide la implementación: este reparto es de ejemplo.",
  );
  m.g.paso(
    2,
    () => {
      m.poner("trozos", {
        id: "sp",
        titulo: "ex::spawn, counting_scope",
        lineas: ["trabajo que sigue solo,", "con un ámbito que espera"],
        estado: "nueva",
      });
    },
    "Cuando sí necesitas lanzar trabajo que siga por su cuenta, el borrador trae `ex::spawn` y `ex::counting_scope`: un ámbito que cuenta lo lanzado, y permite esperar a que termine antes de destruirse. Es RAII aplicado a tareas.",
  );
  return m.capitulo(codigo);
}

function corrutinas(): Capitulo {
  const m = new Mesa([
    ["task", "task: corrutina"],
    ["cadena", "Cadena de senders"],
  ]);
  const codigo = [
    "ex::task<Respuesta> atiende(int id) {",
    "    Registro r = co_await leer_async(id);",
    "    Respuesta c = co_await consultar_async(r);",
    "    co_return juntar(r, c);",
    "}",
  ];
  m.g.paso(
    1,
    () => {
      m.poner("task", {
        id: "t",
        titulo: "ex::task<T>",
        lineas: ["se lee como código secuencial", "es a la vez un sender"],
      });
    },
    `Un sender y una corrutina encajan: se puede hacer \`co_await\` de un sender. En cada \`co_await\` se suspende, como viste en **corrutinas**, sin bloquear ningún hilo. ${AVISO}`,
  );
  m.g.pregunta(1, {
    pregunta: "El sender termina con parada. ¿Qué hace la corrutina?",
    opciones: opciones([
      ["cancela", "Se cancela, sin ejecutar lo que sigue"],
      ["lanza", "Lanza una excepción"],
    ]),
    respuesta: () => "cancela",
    pista: "La excepción es para el canal de error.",
    acierto: "Si termina con error, el `co_await` lanza la excepción.",
  });
  m.g.paso(
    1,
    () => {
      m.marcar("t", { etiqueta: "su marco suele reservar memoria" });
      m.poner("cadena", {
        id: "c",
        titulo: "objeto de tamaño conocido",
        lineas: ["sin reservas", "sirve sin montón, o en una GPU"],
        estado: "gana",
      });
    },
    "¿Por qué no todo con corrutinas? P2300 lo explica: una corrutina suele reservar su marco, y el compilador no siempre lo evita. Conviven: `task` para la lógica de un servicio, y cadenas donde cada reserva importa. `task` fue de lo último en entrar, y tuvo asuntos abiertos cerca del final del borrador.",
  );
  return m.capitulo(codigo);
}

function duele(): Capitulo {
  const m = new Mesa([["duele", "A octubre de 2026"]]);
  const codigo = ["// leer_async no existe en la biblioteca"];
  m.g.paso(
    0,
    () => {
      m.poner("duele", {
        id: "a",
        titulo: "Es difícil de aprender",
        lineas: ["faltan documentación y bibliotecas"],
      });
      m.poner("duele", {
        id: "b",
        titulo: "Errores de compilación largos",
        lineas: ["plantillas apiladas"],
      });
    },
    "No todo son ventajas. El propio Herb Sutter, que elogia sus propiedades de seguridad, avisa de que es más difícil de adoptar que la mayoría de las características de C++.",
  );
  m.g.pregunta(0, {
    pregunta: "Proyecto nuevo con requisitos normales, hoy. ¿Qué es lo seguro?",
    opciones: opciones([
      ["madura", "Una biblioteca madura de red, con su propio modelo"],
      ["senders", "`std::execution`, que ya está en tu compilador"],
    ]),
    respuesta: () => "madura",
    pista: "Ninguna tabla da una versión que lo implemente.",
    acierto:
      "Senders es una dirección. Aprenderla vale por la forma de pensar.",
  });
  m.g.paso(
    0,
    () => {
      m.poner("duele", {
        id: "c",
        titulo: "Falta lo que está alrededor",
        lineas: ["el borrador no trae red ni E/S"],
      });
      m.poner("duele", {
        id: "d",
        titulo: "No hay implementación",
        lineas: ["en los compiladores"],
        estado: "error",
      });
      m.salida = [
        "error: no member named 'just' in namespace 'std::execution'",
      ];
    },
    "Error real de esta máquina. Hoy existen implementaciones separadas, como `stdexec`. Lo que queda: describir, separar los tres canales, y que nada quede suelto.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_TODOS = { todos, repetir, corrutinas, duele } as const;
export type CapituloTodos = keyof typeof CAPITULOS_TODOS;

export function probarTodos(falla: Quien | "nadie", coopera: boolean) {
  const f = falla === "nadie" ? undefined : falla;
  const l = cuandoTodos(f, coopera);
  const m = new Mesa([
    ["hijos", "Los dos senders"],
    ["junta", "when_all"],
  ]);
  const logros = new Set<string>();
  if (!f) logros.add("valores");
  else logros.add(coopera ? "para" : "espera");
  m.g.paso(
    0,
    () => {
      for (const q of ["a", "b"] as const)
        m.poner("hijos", {
          id: q,
          titulo: q,
          lineas: [
            f === q
              ? "falló"
              : f
                ? coopera
                  ? "miró stop_token, y paró"
                  : "no miró, y siguió hasta el final"
                : "terminó",
          ],
          estado: f === q ? "error" : "base",
        });
      m.poner("junta", {
        id: "j",
        titulo: f ? "entrega el error" : "entrega los valores",
        lineas: ["después de esperar a los dos"],
        estado: f ? "error" : "gana",
      });
      m.salida = l;
    },
    f && !coopera
      ? "Pedir parar es cooperativo: `when_all` esperó a que terminara."
      : "Nada quedó suelto.",
  );
  return { ...m.capitulo(TODOS), logros };
}
