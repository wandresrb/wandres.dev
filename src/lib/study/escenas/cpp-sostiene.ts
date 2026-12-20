import { MemoriaRecursos } from "./cpp-recursos";
import { Grabador, type FotoMemoria, type PasoTraza } from "./cpp-traza";

export type PasoMemoria = PasoTraza<FotoMemoria>;

class Maquina extends MemoriaRecursos {
  soltarVector(nombre: string) {
    const b = this.bloque(this.cosa(nombre).hacia);
    if (b) this.soltar(b);
  }
  vectorEnLlamador(nombre: string, valores: readonly number[]) {
    const texto = this.vector(nombre, valores);
    this.de(nombre).sitio = this.marcos.filter((x) => !x.terminado).at(-2)!.id;
    return texto;
  }
  rechazar(titulo: string, norma: string) {
    this.falloActual = { id: "no-compila", titulo, norma };
  }
  celdas(nombre: string) {
    const b = this.bloque(this.cosa(nombre).hacia)!;
    return b.ranuras.map((r) => this.cosas.get(r)!.valor!);
  }
}

const opciones = (l: readonly (readonly [string, string])[]) =>
  l.map(([id, texto]) => ({ id, texto }));

function escenario() {
  const m = new Maquina();
  const g = new Grabador<FotoMemoria>(() => m.foto());
  return { m, g };
}

const con = (pasos: PasoMemoria[], codigo: readonly string[]) =>
  pasos.map((p) => ({ ...p, codigo }));

export type Fuente = "nombre" | "temporal" | "vista" | "texto-muere";

export const CODIGOS: Record<Fuente, readonly string[]> = {
  nombre: [
    "auto dobles() {",
    "    std::vector<int> v{1, 2, 3};",
    "    return v | std::views::transform(doble);",
    "}",
    'for (int x : dobles()) std::println("{}", x);',
  ],
  temporal: [
    "auto dobles() {",
    "    return std::vector<int>{1, 2, 3}",
    "         | std::views::transform(doble);",
    "}",
    'for (int x : dobles()) std::println("{}", x);',
  ],
  vista: [
    "auto primeros(std::string_view s) {",
    "    return s | std::views::take(3);",
    "}",
    'std::string texto = "hola mundo";',
    "auto r = primeros(texto);",
    "for (char c : r) usar(c);",
  ],
  "texto-muere": [
    "auto primeros(std::string_view s) {",
    "    return s | std::views::take(3);",
    "}",
    'auto* texto = new std::string("hola mundo");',
    "auto r = primeros(*texto);",
    "delete texto;",
    "for (char c : r) usar(c);",
  ],
};

interface Pregunta {
  pregunta: string;
  opciones: readonly (readonly [string, string])[];
  pista: string;
  acierto: string;
}

function correr(fuente: Fuente, q?: Pregunta) {
  const { m, g } = escenario();
  const preguntar = (linea: number) => {
    if (!q) return;
    g.pregunta(linea, {
      pregunta: q.pregunta,
      opciones: opciones(q.opciones),
      pista: q.pista,
      acierto: q.acierto,
      respuesta: () => m.fallos.at(-1) ?? "vivo",
    });
  };
  const doble = (l: readonly string[]) => l.map((x) => String(Number(x) * 2));
  if (fuente === "nombre") {
    g.paso(4, () => m.entrar("dobles"));
    g.paso(1, () => m.vector("v", [1, 2, 3]));
    g.paso(
      2,
      () => {
        m.referencia("r", "ref_view", "v", true);
        m.poner("r", "&v");
      },
      "`v` tiene nombre: es un lvalue, y sigue existiendo tras esa línea. La vista guarda solo un puntero a él.",
    );
    g.paso(
      3,
      () => {
        m.salir();
        m.soltarVector("v");
      },
      "`dobles` termina y `v` se destruye. La vista salió de la función igual.",
    );
    preguntar(4);
    g.paso(4, () => m.usar("r"));
  } else if (fuente === "temporal") {
    g.paso(4, () => m.entrar("dobles"));
    g.paso(
      1,
      () => m.vector("tmp", [1, 2, 3]),
      "Un temporal: un rvalue que iba a morir en ese punto y coma.",
    );
    g.paso(
      2,
      () => {
        m.referencia("r", "owning_view", "=tmp", true);
        m.poner("r", "dueña");
        m.apuntar("tmp", undefined);
        m.poner("tmp", "vacío");
      },
      "La vista lo **mueve dentro de sí misma**: un `owning_view` queda como dueña del bloque.",
    );
    g.paso(
      3,
      () => m.salir(),
      "`dobles` termina, y los datos siguen en la vista.",
    );
    preguntar(4);
    g.paso(
      4,
      () => {
        m.usar("r");
        doble(m.celdas("r")).forEach((x) => m.imprimir(x));
      },
      "Imprime 2, 4 y 6: la vista sostiene sus datos.",
    );
  } else {
    const muere = fuente === "texto-muere";
    g.paso(
      3,
      () => {
        m.reservar("texto", "std::string", 10, "10 caracteres");
        m.construir("texto", "hola mundo");
      },
      "`texto` es dueño de sus caracteres.",
    );
    g.paso(
      4,
      () => {
        m.entrar("primeros");
        m.puntero("s", "string_view", "=texto");
        m.poner("s", "mira texto");
      },
      "`s` es una vista: mira la memoria de `texto`.",
    );
    g.paso(
      1,
      () => {
        m.referencia("r", "take_view", "=s", true);
        m.poner("r", "copia de s");
      },
      "A otra vista no se le guarda un puntero: se copia, y la copia mira lo mismo.",
    );
    g.paso(2, () => m.salir(), "`s` termina. La memoria que miraba no.");
    if (muere)
      g.paso(
        5,
        () => {
          m.destruir("texto");
          m.liberar("texto");
        },
        "Ahora sí muere lo que importaba: el texto.",
      );
    preguntar(5);
    g.paso(muere ? 6 : 5, () => {
      m.usar("r");
      if (!m.fallos.length) m.imprimir("hol");
    });
  }
  return { pasos: con(g.pasos, CODIGOS[fuente]), fallos: m.fallos };
}

const LEER = [
  ["vivo", "Lee sus datos"],
  ["local-muerto", "Lee algo que ya no existe"],
] as const;

export const CODIGO_MATERIALIZAR = [
  "auto dobles() {",
  "    std::vector<int> v{1, 2, 3};",
  "    return v | std::views::transform(doble)",
  "             | std::ranges::to<std::vector>();",
  "}",
  "auto r = dobles();",
  'std::println("{}", r);',
];

function pasosMaterializar() {
  const { m, g } = escenario();
  g.paso(
    1,
    () => {
      m.entrar("dobles()");
      m.vector("v", [1, 2, 3]);
    },
    "El mismo `v` local que dejó colgando a la vista.",
  );
  g.paso(
    3,
    () => m.vectorEnLlamador("r", [2, 4, 6]),
    "`std::ranges::to`, de C++23, recorre la tubería y guarda cada valor en un contenedor nuevo. Está desde GCC 14 y Clang 17.",
  );
  g.pregunta(4, {
    pregunta: "`dobles` termina y `v` muere. ¿Y `r`?",
    opciones: opciones([
      ["vivo", "Sigue bien: tiene sus datos"],
      ["cuelga", "Queda colgando, como la vista"],
    ]),
    pista: "¿De quién es el bloque de `r`?",
    acierto: "Sigue bien: es un vector normal, dueño de sus datos.",
    respuesta: () => (m.estadoDe("r") === "vivo" ? "vivo" : "cuelga"),
  });
  g.paso(4, () => {
    m.soltarVector("v");
    return m.salir();
  });
  g.paso(6, () => {
    m.imprimir("[2, 4, 6]");
    return "Deja de importar de dónde salió. Con C++23 también se imprime un rango directamente.";
  });
  return con(g.pasos, CODIGO_MATERIALIZAR);
}

export const DANGLING = "indirection requires pointer operand";
export const CODIGO_DANGLING = [
  "std::vector<int> datos();",
  "",
  "auto it = std::ranges::find(datos(), 2);",
  "int x = *it;",
];

function pasosDangling() {
  const { m, g } = escenario();
  g.paso(
    2,
    () => m.vector("temporal", [1, 2, 3]),
    "`datos()` devuelve un vector temporal.",
  );
  g.pregunta(2, {
    pregunta:
      "Un iterador a ese vector apuntaría a memoria muerta. ¿Qué devuelve `find`?",
    opciones: opciones([
      ["dangling", "Un tipo vacío, `std::ranges::dangling`"],
      ["iterador", "El iterador, y es problema tuyo"],
    ]),
    pista: "`std::vector<int>` no es un rango prestado.",
    acierto: "Un tipo vacío: la biblioteca lo sabe al compilar.",
    respuesta: () =>
      m.cosa("it").tipo === "std::ranges::dangling" ? "dangling" : "iterador",
  });
  g.paso(
    2,
    () => {
      m.soltarVector("temporal");
      m.morir("temporal");
      m.local("it", "std::ranges::dangling", "vacío");
    },
    "Muere el temporal, e `it` no guarda ninguna dirección.",
  );
  g.paso(
    3,
    () => {
      m.rechazar(`No compila: ${DANGLING}`, "[range.dangling]");
    },
    "Al usarlo, el programa no compila. `std::string_view` sí es prestado, y ahí `find` devuelve un iterador normal.",
  );
  return con(g.pasos, CODIGO_DANGLING);
}

export const FILTRO_CONST = "function is not marked const";

function pasosFiltroConst() {
  const { m, g } = escenario();
  g.paso(
    2,
    () => m.local("r", "filter_view", "begin sin guardar"),
    "La vista todavía no ha buscado su primer elemento.",
  );
  g.paso(
    3,
    () => m.poner("r", "begin guardado"),
    "`begin()` lo busca y lo guarda dentro de la vista: escribe en ella.",
  );
  g.pregunta(0, {
    pregunta: "`imprime` recibe `const auto& r`. ¿Compila con este `filter`?",
    opciones: opciones([
      ["no", "No: `begin()` necesita escribir"],
      ["si", "Sí: solo va a leer"],
    ]),
    pista: "`const` prohíbe llamar a un método que no lo sea.",
    acierto: "No. Con `transform` sí compila: no guarda nada.",
    respuesta: () => (m.foto().fallo ? "no" : "si"),
  });
  g.paso(
    0,
    () => {
      m.rechazar(`No compila: ${FILTRO_CONST}`, "[range.filter.view]");
    },
    "Clang dice que `begin` no está marcado `const`. Una función que recibe un rango genérico debe aceptarlo por referencia de reenvío: `auto&& r`.",
  );
  return con(g.pasos, [
    "void imprime(const auto& r);",
    "",
    "auto r = v | std::views::filter(p);",
    'for (int x : r) std::println("{}", x);',
    "imprime(v | std::views::filter(p));",
  ]);
}

export const CAPITULOS = {
  "filtro-const": pasosFiltroConst,
  materializar: pasosMaterializar,
  dangling: pasosDangling,
  nombre: () =>
    correr("nombre", {
      pregunta: "El `for` lee la vista. ¿Qué encuentra?",
      opciones: LEER,
      pista:
        "La vista guarda un puntero, y un puntero no alarga la vida de nada.",
      acierto:
        "Una **vista colgante**, igual que un `string_view` de una cadena destruida.",
    }).pasos,
  temporal: () =>
    correr("temporal", {
      pregunta: "El `for` lee la vista. ¿Qué encuentra?",
      opciones: LEER,
      pista: "¿Quién es dueño ahora del bloque?",
      acierto:
        "Casi el mismo código, y funciona: la categoría de valor decide.",
    }).pasos,
  vista: () =>
    correr("vista", {
      pregunta: "`s` murió. ¿Es seguro recorrer `r`?",
      opciones: [
        ["vivo", "Sí: `r` tiene su copia y `texto` sigue vivo"],
        ["local-muerto", "No: `r` depende de `s`"],
      ],
      pista: "¿Qué memoria mira la copia?",
      acierto:
        "Un `string_view` es un rango **prestado**: importa la memoria que mira, no el objeto.",
    }).pasos,
  cache: pasosCache,
};
export type CapituloGuiado = keyof typeof CAPITULOS;

const CODIGO_CACHE = [
  "std::vector<int> x{1, 2, 3, 4};",
  "auto pares = x | std::views::filter(es_par);",
  'std::println("{}", pares);',
  "x.push_back(6);",
  'std::println("{}", pares);',
];

export const SEGUNDA = "[0, 2, 0, 2, 4, 6]";

function pasosCache() {
  const { m, g } = escenario();
  g.paso(0, () => m.vector("x", [1, 2, 3, 4]));
  g.paso(
    1,
    () => {
      m.local("pares", "filter_view", "sin begin");
    },
    "Crear la vista no busca nada todavía.",
  );
  g.paso(
    2,
    () => {
      m.puntero("cache", "iterador", "x[1]");
      m.poner("pares", "begin guardado");
      m.imprimir("[2, 4]");
    },
    "`begin()` debe ser barato, y encontrar el primer par no lo es. `filter_view` lo busca una vez y **guarda** el resultado.",
  );
  g.paso(
    3,
    () => {
      m.push("x", 6);
      m.soltarViejo("x");
    },
    "`push_back` no cabe: muda el vector y devuelve el bloque viejo. La vista no se entera.",
  );
  g.pregunta(4, {
    pregunta: "¿Qué imprime la segunda línea?",
    opciones: opciones([
      ["vivo", "`[2, 4, 6]`"],
      ["liberado", "Basura: arranca desde memoria devuelta"],
    ]),
    pista: "¿A qué bloque apunta el `begin` guardado?",
    acierto: `Corrido, imprimió \`${SEGUNDA}\`. ASan: \`heap-use-after-free\`.`,
    respuesta: () => m.fallos.at(-1) ?? "vivo",
  });
  g.paso(
    4,
    () => {
      m.imprimir(SEGUNDA);
      m.usar("cache");
    },
    `Corrido, imprimió \`${SEGUNDA}\`. ASan: \`heap-use-after-free\`.`,
  );
  return con(g.pasos, CODIGO_CACHE);
}

export const FUENTES: readonly { id: Fuente; texto: string }[] = [
  { id: "nombre", texto: "un vector con nombre" },
  { id: "temporal", texto: "un vector temporal" },
  { id: "vista", texto: "un string_view" },
  { id: "texto-muere", texto: "un string_view, y muere el texto" },
];

export const inicioLibre = () => new Maquina().foto();

export function probar(fuente: Fuente) {
  const { pasos, fallos } = correr(fuente);
  const logros: string[] = [];
  if (fuente === "nombre" && fallos.length) logros.push("cuelga");
  if (fuente === "temporal" && !fallos.length) logros.push("duena");
  if (fuente === "vista" && !fallos.length) logros.push("prestada");
  if (fuente === "texto-muere" && fallos.length) logros.push("texto");
  return { pasos, logros };
}
