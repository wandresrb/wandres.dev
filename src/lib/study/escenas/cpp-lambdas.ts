import { MemoriaRecursos } from "./cpp-recursos";
import { Grabador, type FotoMemoria, type PasoTraza } from "./cpp-traza";

export type PasoMemoria = PasoTraza<FotoMemoria>;

export const TAMANOS = { valor: 4, referencia: 8, vacia: 1 };

class Maquina extends MemoriaRecursos {
  copia(nombre: string, campos: string) {
    this.local(nombre, "lambda", campos);
    return `La clausura \`${nombre}\` guarda su propia copia.`;
  }
  ata(nombre: string, a: string, enLlamador = false) {
    this.referencia(nombre, "lambda", a, enLlamador);
    this.poner(nombre, `&${a}`);
    return `La clausura \`${nombre}\` guarda solo a dónde mirar.`;
  }
  fija(nombre: string, valor: string) {
    this.empezar();
    this.nacerCosa(
      this.crear({ nombre, tipo: "int", valor, sitio: "estatica" }),
    );
  }
  valorDe(nombre: string) {
    return this.cosa(nombre).valor!;
  }
}

const opciones = (l: readonly (readonly [string, string])[]) =>
  l.map(([id, texto]) => ({ id, texto }));

function escenario() {
  const m = new Maquina();
  const g = new Grabador<FotoMemoria>(() => m.foto());
  return { m, g };
}

const programa = (
  pasos: PasoMemoria[],
  lineas: readonly string[],
  desde = 0,
) => {
  for (const p of pasos.slice(desde)) p.codigo ??= lineas;
};

function pasosClase() {
  const { m, g } = escenario();
  const campo = 60;
  g.paso(0, () => m.local("umbral", "int", String(campo)));
  g.paso(
    1,
    () => m.copia("f", `umbral = ${campo}`),
    "La lambda crea un objeto, la **clausura**, con un campo por cada captura.",
  );
  programa(g.pasos, [
    "int umbral = 60;",
    "auto f = [umbral](int x) { return x > umbral; };",
    "f(70);",
  ]);
  const desde = g.pasos.length;
  g.paso(
    [1, 2, 4],
    () => {},
    "El compilador traduce la lambda a esta clase, sin nombre: un campo y un `operator()`.",
  );
  g.pregunta(4, {
    pregunta: "`f(70)` llama a ese `operator()`. ¿Qué imprime?",
    opciones: opciones([
      ["true", "`true`"],
      ["false", "`false`"],
    ]),
    pista: "Compara 70 con el campo `umbral`, que vale 60.",
    acierto: "Llamar al objeto es llamar a su `operator()`.",
    respuesta: () => String(70 > campo),
  });
  g.paso(
    4,
    () => m.imprimir(String(70 > campo)),
    "Llamar al objeto es llamar a su `operator()`. No hay nada mágico: por eso se puede incrustar.",
  );
  programa(
    g.pasos,
    [
      "class <sin nombre> {",
      "    int umbral;                  // la captura",
      "public:",
      "    bool operator()(int x) const {",
      "        return x > umbral;",
      "    }",
      "};",
    ],
    desde,
  );
  return g.pasos;
}

function pasosTamano() {
  const { m, g } = escenario();
  g.paso(0, () => m.local("x", "int", "1"));
  g.paso(
    1,
    () => m.copia("a", `${TAMANOS.valor} bytes`),
    "Un `int` copiado: los 4 bytes del `int`.",
  );
  g.pregunta(2, {
    pregunta: "`[&x]` guarda a dónde mirar. ¿Cuánto mide?",
    opciones: opciones([
      ["4", "4 bytes"],
      ["8", "8 bytes"],
    ]),
    pista: "Guarda una dirección: lo que mide un puntero.",
    acierto: "Ocho, lo que mide un puntero.",
    respuesta: () => String(TAMANOS.referencia),
  });
  g.paso(
    2,
    () => {
      m.ata("r", "x");
      m.poner("r", `${TAMANOS.referencia} bytes`);
    },
    "Ocho, lo que mide un puntero.",
  );
  g.paso(
    3,
    () => m.copia("s", `${TAMANOS.vacia} byte`),
    "Sin capturas no hay campos, y mide 1 byte, el mínimo de cualquier objeto.",
  );
  programa(g.pasos, [
    "int x = 1;",
    "auto a = [x]  { return x; };   // sizeof(a)",
    "auto r = [&x] { return x; };   // sizeof(r)",
    "auto s = []   { return 0; };   // sizeof(s)",
  ]);
  return g.pasos;
}

function pasosCaptura() {
  const { m, g } = escenario();
  g.paso(0, () => m.local("x", "int", "1"));
  g.paso(1, () => m.copia("a", "x = 1"));
  g.paso(2, () => m.ata("b", "x"));
  g.paso(3, () => m.usar("x", { escribe: "2" }), "`x` cambia a 2.");
  g.pregunta(4, {
    pregunta: "¿Qué imprime?",
    opciones: opciones([
      ["1 2", "`1 2`"],
      ["2 2", "`2 2`"],
      ["1 1", "`1 1`"],
    ]),
    pista: "`a` copió al crearse. `b` lee la variable al llamarla.",
    acierto:
      "`a` se quedó con lo que había al crearla. `b` ve la variable viva.",
    respuesta: () => m.foto().salida.at(-1)!,
  });
  g.paso(
    4,
    () => m.imprimir(`1 ${m.valorDe("x")}`),
    "`a` se quedó con lo que había al crearla. `b` ve la variable viva.",
  );
  programa(g.pasos, [
    "int x = 1;",
    "auto a = [x]  { return x; };",
    "auto b = [&x] { return x; };",
    "x = 2;",
    'std::println("{} {}", a(), b());',
  ]);
  return g.pasos;
}

const PARES = [2, 4, 6];

function pasosMutable() {
  const correr = (
    m: Maquina,
    g: Grabador<FotoMemoria>,
    porReferencia: boolean,
  ) => {
    let n = 0;
    g.paso(1, () => m.local("n", "int", "0"));
    g.paso(
      2,
      () => {
        m.entrar("for_each");
        return porReferencia ? m.ata("f", "n") : m.copia("f", "n = 0");
      },
      "`for_each` recibe la clausura.",
    );
    for (const x of PARES)
      g.paso(
        3,
        () => {
          n += 1;
          if (porReferencia) m.usar("f", { escribe: String(n) });
          else m.poner("f", `n = ${n}`);
        },
        porReferencia
          ? `${x} es par: se escribe en la \`n\` de fuera.`
          : `${x} es par: sube la copia que vive en la clausura.`,
      );
    g.paso(
      4,
      () => m.salir(),
      "`for_each` termina y la clausura se destruye con todo lo que guardaba.",
    );
  };
  const { m, g } = escenario();
  g.paso(0, () => {}, "`mutable` permite cambiar los campos de la clausura.");
  correr(m, g, false);
  g.pregunta(5, {
    pregunta: "¿Qué imprime?",
    opciones: opciones([
      ["3", "3"],
      ["0", "0"],
    ]),
    pista: "¿Qué `n` subió: la de fuera o la copia?",
    acierto: "La `n` de fuera nunca cambió.",
    respuesta: () => m.foto().salida.at(-1)!,
  });
  g.paso(
    5,
    () => m.imprimir(m.valorDe("n")),
    "La `n` de fuera nunca cambió. `mutable` solo deja cambiar la copia.",
  );
  programa(g.pasos, [
    "std::vector<int> v{1, 2, 3, 4, 5, 6};",
    "int n = 0;",
    "std::for_each(v.begin(), v.end(), [n](int x) mutable {",
    "    if (x % 2 == 0) ++n;",
    "});",
    'std::println("{}", n);',
  ]);
  const r = new Maquina();
  const h = new Grabador<FotoMemoria>(() => r.foto());
  h.paso(0, () => {}, "Para cambiar la de fuera, se captura por referencia.");
  correr(r, h, true);
  h.paso(5, () => r.imprimir(r.valorDe("n")), "Ahora sí: 3.");
  programa(h.pasos, [
    "std::vector<int> v{1, 2, 3, 4, 5, 6};",
    "int n = 0;",
    "std::for_each(v.begin(), v.end(), [&n](int x) {",
    "    if (x % 2 == 0) ++n;",
    "});",
    'std::println("{}", n);',
  ]);
  return [...g.pasos, ...h.pasos];
}

class Contador {
  constructor(
    public valor: number,
    private paso: number,
  ) {}
  llamar() {
    const v = this.valor;
    this.valor += this.paso;
    return v;
  }
  copia() {
    return new Contador(this.valor, this.paso);
  }
}

function pasosContador() {
  const { m, g } = escenario();
  const c = new Contador(10, 2);
  const d = c.copia();
  const campos = (x: Contador) => `valor = ${x.valor}`;
  g.paso(7, () => {
    m.entrar("hace_contador");
    m.local("inicio", "int", "10");
    m.local("paso", "int", "2");
    return "Los dos parámetros viven en la llamada.";
  });
  g.paso(
    [1, 7],
    () => {
      m.salir();
      return m.copia("c", campos(c));
    },
    "Los parámetros mueren al retornar. La clausura guarda sus propias copias: no depende de ellos.",
  );
  g.paso(
    8,
    () => m.copia("d", campos(d)),
    "Copiar la clausura copia su estado.",
  );
  let ultimo = 0;
  for (let k = 0; k < 2; k++)
    g.paso(
      9,
      () => {
        ultimo = c.llamar();
        m.poner("c", campos(c));
      },
      "Cada llamada a `c` mueve el campo de `c`. El de `d` no se entera.",
    );
  g.pregunta(10, {
    pregunta: "`c()` por tercera vez, y `d()` por primera. ¿Qué imprime?",
    opciones: opciones([
      ["14 10", "`14 10`"],
      ["14 16", "`14 16`"],
      ["10 10", "`10 10`"],
    ]),
    pista: "`d` se copió cuando valía 10, y nadie la ha llamado.",
    acierto: "Son dos objetos, cada uno con su cuenta.",
    respuesta: () => m.foto().salida.at(-1)!,
  });
  g.paso(
    10,
    () => {
      ultimo = c.llamar();
      const otro = d.llamar();
      m.poner("c", campos(c));
      m.poner("d", campos(d));
      m.imprimir(`${ultimo} ${otro}`);
    },
    "Son dos objetos, cada uno con su cuenta. Una variable `static` dentro de la lambda sería una sola para todas: el estado va en las capturas.",
  );
  programa(g.pasos, [
    "auto hace_contador(int inicio, int paso) {",
    "    return [valor = inicio, paso]() mutable {",
    "        int v = valor;",
    "        valor += paso;",
    "        return v;",
    "    };",
    "}",
    "auto c = hace_contador(10, 2);",
    "auto d = c;",
    "c(); c();",
    'std::println("{} {}", c(), d());',
  ]);
  return g.pasos;
}

function pasosMover() {
  const { m, g } = escenario();
  g.paso(
    0,
    () => {
      m.reservar("u", "int", 4);
      m.construir("u", "7");
    },
    "`u` es el único dueño del `int`: un `unique_ptr` no se puede copiar.",
  );
  g.paso(
    1,
    () => {
      m.puntero("l", "lambda", "=u");
      m.poner("l", "p, dueña");
    },
    "`[p = std::move(u)]` crea un campo nuevo, `p`, y lo construye moviendo `u`.",
  );
  g.pregunta(2, {
    pregunta: "¿Qué vale ahora `u == nullptr`?",
    opciones: opciones([
      ["true", "`true`"],
      ["false", "`false`"],
    ]),
    pista: "Solo puede haber un dueño.",
    acierto: "`u` quedó vacío, y la clausura es la dueña.",
    respuesta: () => String(m.cosa("u").hacia === undefined),
  });
  g.paso(
    2,
    () => {
      m.apuntar("u", undefined);
      m.poner("u", "nullptr");
      m.imprimir(`${m.valorDe("*u")} ${m.cosa("u").hacia === undefined}`);
    },
    "`u` quedó vacío, y la clausura es la dueña.",
  );
  programa(g.pasos, [
    "auto u = std::make_unique<int>(7);",
    "auto l = [p = std::move(u)] { return *p; };",
    'std::println("{} {}", l(), u == nullptr);',
  ]);
  return g.pasos;
}

const CODIGO_COLGANTE = [
  "auto hace_filtro(int umbral) {",
  "    return [&umbral](int x) { return x > umbral; };   // mal",
  "}",
  "auto f = hace_filtro(60);",
  "f(70);",
];

function pasosColgante() {
  const { m, g } = escenario();
  g.paso(
    3,
    () => {
      m.entrar("hace_filtro");
      m.local("umbral", "int", "60");
    },
    "`umbral` es un parámetro: vive hasta que `hace_filtro` retorna.",
  );
  g.paso(
    1,
    () => m.ata("f", "umbral", true),
    "La clausura sale de la función con una referencia a `umbral`.",
  );
  g.paso(
    2,
    () => m.salir(),
    "`hace_filtro` termina. La clausura sigue viva; `umbral`, no.",
  );
  g.pregunta(4, {
    pregunta: "`f(70)`. ¿Qué pasa?",
    opciones: opciones([
      ["vivo", "Lee 60: la clausura lo mantiene vivo"],
      ["local-muerto", "Lee un local que ya no existe"],
    ]),
    pista: "Una referencia capturada no alarga la vida de nada.",
    acierto:
      "Es comportamiento indefinido. ASan lo llama `stack-use-after-return`.",
    respuesta: () => m.fallos.at(-1) ?? "vivo",
  });
  g.paso(
    4,
    () => m.usar("f"),
    "Es comportamiento indefinido, y de los que pasan las pruebas: esa zona de la pila a menudo sigue intacta un rato. ASan lo llama `stack-use-after-return`.",
  );
  programa(g.pasos, CODIGO_COLGANTE);
  const r = new Maquina();
  const h = new Grabador<FotoMemoria>(() => r.foto());
  h.paso(
    3,
    () => {
      r.entrar("hace_filtro");
      r.local("umbral", "int", "60");
    },
    "La misma función, con `[umbral]`.",
  );
  h.paso(
    2,
    () => {
      r.salir();
      return r.copia("f", "umbral = 60");
    },
    "La clausura se lleva su copia.",
  );
  h.paso(
    4,
    () => r.imprimir("true"),
    "Si la lambda va a sobrevivir al bloque que la crea, captura por valor.",
  );
  programa(h.pasos, [
    "auto hace_filtro(int umbral) {",
    "    return [umbral](int x) { return x > umbral; };",
    "}",
    "auto f = hace_filtro(60);",
    "f(70);",
  ]);
  return [...g.pasos, ...h.pasos];
}

function pasosThis() {
  const { m, g } = escenario();
  g.paso(
    3,
    () => {
      m.reservar("b", "Boton", 4, "un Boton");
      m.construir("b", "clics_ = 0");
    },
    "Un `Boton` en el montón.",
  );
  g.pregunta(4, {
    pregunta: "Dentro del método, `[=]` usa `clics_`. ¿Qué captura?",
    opciones: opciones([
      ["copia", "Una copia de `clics_`"],
      ["this", "El puntero `this`"],
    ]),
    pista: "`clics_` no es una variable local: es `this->clics_`.",
    acierto: "Un campo se alcanza por `this`, y `[=]` copia ese puntero.",
    respuesta: () => (m.cosa("f").hacia === undefined ? "copia" : "this"),
  });
  g.paso(
    4,
    () => {
      m.puntero("f", "lambda", "*b");
      m.poner("f", "this");
    },
    "Un campo se alcanza por `this`, y `[=]` copia ese puntero. Parece una copia, y no lo es.",
  );
  g.paso(
    5,
    () => {
      m.destruir("b");
      m.liberar("b");
    },
    "El `Boton` muere antes que la lambda.",
  );
  g.paso(
    6,
    () => m.usar("f"),
    "`++clics_` escribe en memoria devuelta. ASan: `heap-use-after-free`. C++20 declara obsoleta esta captura, y clang avisa sin que se lo pidas, con `-Wdeprecated-this-capture`. `[*this]` copia el objeto entero.",
  );
  programa(g.pasos, [
    "class Boton {",
    "    int clics_ = 0;",
    "};",
    "auto b = std::make_unique<Boton>();",
    "auto f = /* dentro de un método */ [=] { ++clics_; };",
    "b.reset();",
    "f();",
  ]);
  return g.pasos;
}

function pasosQueCaptura() {
  const { m, g } = escenario();
  g.paso(
    0,
    () => {
      m.fija("global", "5");
      m.fija("fija", "1");
      m.local("n", "int", "60");
    },
    "Una global, una `static` y una local.",
  );
  g.paso(
    4,
    () => m.copia("g", "n = 60"),
    "`[=]` solo copia `n`: la clausura tiene un campo. Las otras dos no se copian nunca, aunque escribas `[=]`.",
  );
  g.paso(
    [5, 6, 7],
    () => {
      m.poner("n", "0");
      m.poner("fija", "2");
      m.poner("global", "6");
    },
    "Cambian las tres.",
  );
  const leer = () =>
    Number(m.valorDe("g").replace("n = ", "")) +
    Number(m.valorDe("fija")) +
    Number(m.valorDe("global"));
  g.pregunta(8, {
    pregunta: "`g()` suma `n + fija + global`. ¿Qué imprime?",
    opciones: opciones([
      ["68", "68: 60 + 2 + 6"],
      ["66", "66: 60 + 1 + 5"],
      ["8", "8: 0 + 2 + 6"],
    ]),
    pista: "Mira qué guarda la clausura y qué no.",
    acierto: "68. Solo `n` se quedó con el valor de cuando se creó.",
    respuesta: () => m.foto().salida.at(-1)!,
  });
  g.paso(8, () => m.imprimir(String(leer())));
  programa(g.pasos, [
    "int global = 5;",
    "",
    "static int fija = 1;",
    "int n = 60;",
    "auto g = [=] { return n + fija + global; };",
    "n = 0;",
    "fija = 2;",
    "global = 6;",
    'std::println("{}", g());',
  ]);
  return g.pasos;
}

export const CAPITULOS = {
  "que-captura": pasosQueCaptura,
  clase: pasosClase,
  tamano: pasosTamano,
  captura: pasosCaptura,
  mutable: pasosMutable,
  contador: pasosContador,
  mover: pasosMover,
  colgante: pasosColgante,
  this: pasosThis,
};
export type CapituloGuiado = keyof typeof CAPITULOS;

export type Captura = "valor" | "referencia";
export type Destino = "aqui" | "devolver";

export const CAPTURAS: readonly { id: Captura; texto: string }[] = [
  { id: "valor", texto: "[n]" },
  { id: "referencia", texto: "[&n]" },
];
export const DESTINOS: readonly { id: Destino; texto: string }[] = [
  { id: "aqui", texto: "se usa aquí mismo" },
  { id: "devolver", texto: "se devuelve" },
];

export const inicioLibre = () => new Maquina().foto();

export function probar(captura: Captura, destino: Destino) {
  const { m, g } = escenario();
  const logros: string[] = [];
  const texto = captura === "valor" ? "[n]" : "[&n]";
  const lambda = `${texto}(int x) { return x > n; }`;
  const fuera = destino === "devolver";
  g.paso(
    0,
    () => {
      m.entrar("hace");
      m.local("n", "int", "60");
    },
    "`n` es un parámetro de `hace`.",
  );
  if (fuera) {
    g.paso(
      1,
      () =>
        captura === "valor" ? m.copia("f", "n = 60") : m.ata("f", "n", true),
      "La clausura sale de la función.",
    );
    g.paso(2, () => m.salir(), "`hace` termina, y `n` con ella.");
    g.paso(4, () => {
      if (captura === "referencia") return m.usar("f");
      m.imprimir("true");
      return "La clausura usa su copia.";
    });
  } else {
    g.paso(
      1,
      () => (captura === "valor" ? m.copia("f", "n = 60") : m.ata("f", "n")),
      "La clausura se crea y se usa dentro de `hace`.",
    );
    g.paso(1, () => {
      m.usar("f");
      m.imprimir("true");
      return "La lambda muere antes de que `n` termine.";
    });
    g.paso(2, () => m.salir(), "`hace` termina: no queda nada colgando.");
  }
  if (m.fallos.includes("local-muerto")) logros.push("cuelga");
  else if (fuera) logros.push("devuelta");
  else if (captura === "referencia") logros.push("aqui");
  programa(
    g.pasos,
    fuera
      ? [
          "auto hace(int n) {",
          `    return ${lambda};`,
          "}",
          "auto f = hace(60);",
          "f(70);",
        ]
      : [
          "int hace(const std::vector<int>& v, int n) {",
          `    return std::count_if(v.begin(), v.end(), ${lambda});`,
          "}",
        ],
  );
  return { pasos: g.pasos, logros };
}
