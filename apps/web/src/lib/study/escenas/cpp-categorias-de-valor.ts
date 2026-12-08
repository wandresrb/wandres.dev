import { Memoria } from "./cpp-maquina";
import { MemoriaRecursos } from "./cpp-recursos";
import {
  Grabador,
  type Fallo,
  type FotoMemoria,
  type PasoTraza,
  type Pregunta,
} from "./cpp-traza";

export type Categoria = "lvalue" | "xvalue" | "prvalue";

export type Forma =
  | "nombre"
  | "desreferencia"
  | "indice"
  | "campo"
  | "preincremento"
  | "cadena"
  | "llamada-ref"
  | "literal"
  | "calculo"
  | "postincremento"
  | "temporal"
  | "llamada-valor"
  | "move"
  | "llamada-rref"
  | "campo-de-rvalue";

const REGLAS: Record<Forma, { categoria: Categoria; porque: string }> = {
  nombre: {
    categoria: "lvalue",
    porque: "es el nombre de una variable, sea cual sea su tipo",
  },
  desreferencia: {
    categoria: "lvalue",
    porque: "nombra un sitio que sigue ahí",
  },
  indice: { categoria: "lvalue", porque: "nombra un sitio que sigue ahí" },
  campo: { categoria: "lvalue", porque: "nombra un sitio que sigue ahí" },
  preincremento: { categoria: "lvalue", porque: "devuelve la propia variable" },
  cadena: {
    categoria: "lvalue",
    porque: "un literal de cadena es un array que vive todo el programa",
  },
  "llamada-ref": {
    categoria: "lvalue",
    porque: "devolver `T&` da otro nombre de algo que ya existe",
  },
  literal: { categoria: "prvalue", porque: "es un valor sin sitio" },
  calculo: { categoria: "prvalue", porque: "es un resultado sin sitio" },
  postincremento: {
    categoria: "prvalue",
    porque: "devuelve una copia del valor anterior",
  },
  temporal: { categoria: "prvalue", porque: "es un valor recién descrito" },
  "llamada-valor": {
    categoria: "prvalue",
    porque: "devolver `T` saca el resultado por valor",
  },
  move: {
    categoria: "xvalue",
    porque: "`std::move` declara que se puede saquear",
  },
  "llamada-rref": {
    categoria: "xvalue",
    porque: "devolver `T&&` declara que se puede saquear",
  },
  "campo-de-rvalue": {
    categoria: "xvalue",
    porque: "es un campo de algo que está muriendo",
  },
};

export const categoriaDe = (f: Forma) => REGLAS[f].categoria;

export interface Expresion {
  codigo: string;
  forma: Forma;
  tipo: string;
  constante?: boolean;
}

export const EXPRESIONES: readonly Expresion[] = [
  { codigo: "x", forma: "nombre", tipo: "int" },
  { codigo: "*p", forma: "desreferencia", tipo: "int" },
  { codigo: "v[0]", forma: "indice", tipo: "int" },
  { codigo: "obj.campo", forma: "campo", tipo: "int" },
  { codigo: "++i", forma: "preincremento", tipo: "int" },
  { codigo: '"hola"', forma: "cadena", tipo: "const char[5]" },
  { codigo: "ref()", forma: "llamada-ref", tipo: "int" },
  { codigo: "42", forma: "literal", tipo: "int" },
  { codigo: "x + 1", forma: "calculo", tipo: "int" },
  { codigo: "i++", forma: "postincremento", tipo: "int" },
  { codigo: 'std::string("a")', forma: "temporal", tipo: "std::string" },
  { codigo: "val()", forma: "llamada-valor", tipo: "int" },
  { codigo: "std::move(x)", forma: "move", tipo: "int" },
  { codigo: "rval()", forma: "llamada-rref", tipo: "int" },
  { codigo: "hacer().campo", forma: "campo-de-rvalue", tipo: "int" },
  { codigo: "r", forma: "nombre", tipo: "int&&" },
];
const expr = (codigo: string) => EXPRESIONES.find((e) => e.codigo === codigo)!;

export type Firma = "int&" | "const int&" | "int&&";
export const FIRMAS: readonly Firma[] = ["int&", "const int&", "int&&"];

export function seAta(f: Firma, categoria: Categoria, constante = false) {
  if (f === "const int&") return true;
  if (constante) return false;
  return f === "int&" ? categoria === "lvalue" : categoria !== "lvalue";
}

export interface Candidato {
  firma: string;
  estado: "no-se-ata" | "viable" | "gana";
}

export function resolver(
  firmas: readonly Firma[],
  categoria: Categoria,
  constante = false,
): Candidato[] {
  const viables = firmas.filter((f) => seAta(f, categoria, constante));
  const gana =
    viables.find((f) =>
      categoria === "lvalue" ? f === "int&" : f === "int&&",
    ) ?? viables[0];
  return firmas.map((firma) => ({
    firma,
    estado: !viables.includes(firma)
      ? "no-se-ata"
      : firma === gana
        ? "gana"
        : "viable",
  }));
}

export interface FotoCategoria {
  expresion?: { codigo: string; tipo: string; categoria?: Categoria };
  candidatos: readonly Candidato[];
  salida: readonly string[];
  fallo?: Fallo;
}
export type PasoCategoria = PasoTraza<FotoCategoria>;

export type Capitulo =
  | "sitio"
  | "clasifica"
  | "nombre"
  | "atar"
  | "sobrecarga"
  | "quitar"
  | "push-back"
  | "libre";

const pregunta = (
  texto: string,
  opciones: Record<string, string>,
  pista: string,
): Pregunta => ({
  pregunta: texto,
  opciones: Object.entries(opciones).map(([id, t]) => ({ id, texto: t })),
  pista,
});

const noCompila = (mensaje: string, norma: string): Fallo => ({
  id: "no-compila",
  titulo: `No compila: ${mensaje}`,
  norma,
});

const CATEGORIAS = {
  lvalue: "lvalue",
  xvalue: "xvalue",
  prvalue: "prvalue",
};

class Mesa {
  foto: FotoCategoria = { candidatos: [], salida: [] };
  readonly g = new Grabador(() => this.foto);

  poner(e: Expresion, revelar: boolean, candidatos: readonly Candidato[] = []) {
    const { fallo: _, ...resto } = this.foto;
    this.foto = {
      ...resto,
      expresion: {
        codigo: e.codigo,
        tipo: e.tipo,
        ...(revelar && { categoria: categoriaDe(e.forma) }),
      },
      candidatos,
    };
  }
  clasificar(linea: number, e: Expresion, pista: string, acierto?: string) {
    this.g.paso(linea, () => {
      this.poner(e, false);
      return `\`${e.codigo}\`. Su tipo es \`${e.tipo}\`.`;
    });
    this.g.pregunta(linea, {
      ...pregunta(`¿Qué categoría tiene \`${e.codigo}\`?`, CATEGORIAS, pista),
      acierto: acierto ?? "Míralo caer en su casilla.",
      respuesta: () => categoriaDe(e.forma),
    });
    this.g.paso(linea, () => {
      this.poner(e, true);
      return `\`${e.codigo}\` es **${categoriaDe(e.forma)}**: ${REGLAS[e.forma].porque}.`;
    });
  }
  ver(linea: number, e: Expresion) {
    this.g.paso(linea, () => {
      this.poner(e, true);
      return `\`${e.codigo}\` es **${categoriaDe(e.forma)}**: ${REGLAS[e.forma].porque}.`;
    });
  }
  llamar(
    linea: number,
    firmas: readonly Firma[],
    e: Expresion,
    salida: boolean,
    p?: { pista: string },
  ) {
    const cat = categoriaDe(e.forma);
    const r = resolver(firmas, cat, e.constante);
    const gana = r.find((c) => c.estado === "gana")?.firma;
    if (p)
      this.g.pregunta(linea, {
        ...pregunta(
          `\`${e.codigo}\` tiene tipo \`${e.tipo}\`. ¿Qué sobrecarga gana?`,
          Object.fromEntries(firmas.map((f) => [f, `\`${f}\``])),
          p.pista,
        ),
        acierto: `Gana \`${gana}\`.`,
        respuesta: () => gana!,
      });
    this.g.paso(linea, () => {
      this.poner(e, true, r);
      if (salida && gana)
        this.foto = {
          ...this.foto,
          salida: [...this.foto.salida, gana],
        };
      return `\`${e.codigo}\` es ${cat}${e.constante ? " de solo lectura" : ""}: gana \`${gana}\`.`;
    });
  }
}

const F3 = [
  "void f(int&);",
  "void f(const int&);",
  "void f(int&&);",
  "",
  "int x = 1;",
  "const int c = 2;",
  "int&& r = 3;",
  "",
  "f(x);",
  "f(c);",
  "f(4);",
  "f(x + 1);",
  "f(std::move(x));",
  "f(r);",
];

const LLAMADAS: readonly Expresion[] = [
  expr("x"),
  { codigo: "c", forma: "nombre", tipo: "const int", constante: true },
  { codigo: "4", forma: "literal", tipo: "int" },
  expr("x + 1"),
  expr("std::move(x)"),
  expr("r"),
];

export function correrLlamadas(firmas: readonly Firma[]) {
  return LLAMADAS.map(
    (e) =>
      resolver(firmas, categoriaDe(e.forma), e.constante).find(
        (c) => c.estado === "gana",
      )?.firma,
  );
}

export const PROGRAMAS: Record<
  Exclude<Capitulo, "libre">,
  { codigo: readonly string[]; correr: (m: Mesa) => void }
> = {
  sitio: {
    codigo: ["int x = 5;", "", "int* a = &x;", "int* b = &(x + 1);"],
    correr(m) {
      m.g.paso(
        0,
        () =>
          "`x` y `x + 1` tienen el mismo tipo: `int`. Mira si son la misma clase de cosa.",
      );
      m.g.paso(2, () => {
        m.poner(expr("x"), true);
        return "`x` nombra un sitio de la memoria: puedes pedir su dirección y asignarle. Es un **lvalue**.";
      });
      m.g.pregunta(3, {
        ...pregunta(
          "`x + 1` es el resultado de una cuenta. ¿Se puede pedir su dirección?",
          { no: "No: es un número sin sitio", si: "Sí, igual que con `x`" },
          "¿En qué sitio de la memoria vive ese resultado?",
        ),
        acierto: "No. El compilador lo rechaza.",
        respuesta: () => (m.foto.fallo ? "no" : "si"),
      });
      m.g.paso(3, () => {
        m.poner(expr("x + 1"), true);
        m.foto = {
          ...m.foto,
          fallo: noCompila(
            "cannot take the address of an rvalue of type 'int'",
            "[expr.unary.op]",
          ),
        };
        return "Es un **prvalue**: un valor que todavía no ocupa ningún objeto.";
      });
    },
  },
  clasifica: {
    codigo: [
      "int x = 1, i = 0;",
      "int* p = &x;",
      "std::vector<int> v{1};",
      "",
      "*p;   v[0];   ++i;   i++;",
      '"hola";   42;   std::string("a");',
      "std::move(x);   hacer().campo;",
    ],
    correr(m) {
      m.g.paso(
        [],
        () =>
          "Tres casillas y dos grupos. Un **glvalue** tiene identidad. Un **rvalue** se puede saquear, es decir, usar su contenido sin miramientos.",
      );
      m.ver(4, expr("*p"));
      m.ver(4, expr("v[0]"));
      m.ver(4, expr("++i"));
      m.clasificar(
        4,
        expr("i++"),
        "`i++` entrega el valor que `i` tenía antes. ¿Dónde vive ese valor viejo?",
      );
      m.clasificar(
        5,
        expr('"hola"'),
        "Un literal de cadena es un array guardado en el programa.",
      );
      m.ver(5, expr("42"));
      m.ver(5, expr('std::string("a")'));
      m.ver(6, expr("std::move(x)"));
      m.g.paso(
        6,
        () =>
          "El **xvalue** es las dos cosas: nombra un objeto que existe, pero que se declara a punto de terminar.",
      );
      m.clasificar(
        6,
        expr("hacer().campo"),
        "`hacer()` devuelve un objeto que está muriendo.",
      );
      m.g.paso(
        6,
        () =>
          "Prueba rápida: si `&expresion` compila, es un lvalue. Los otros dos no dejan tomar su dirección.",
      );
    },
  },
  nombre: {
    codigo: [
      "void h(const std::string&);   // A",
      "void h(std::string&&);        // B",
      "",
      "void g(std::string&& s) {",
      "    h(s);",
      "    h(std::move(s));",
      "}",
    ],
    correr(m) {
      const s: Expresion = {
        codigo: "s",
        forma: "nombre",
        tipo: "std::string&&",
      };
      m.g.paso(3, () => {
        m.poner(s, false);
        return "`s` tiene tipo `std::string&&`. El tipo dice qué se le pudo atar.";
      });
      m.g.pregunta(4, {
        ...pregunta(
          "Dentro de `g`, ¿qué categoría tiene la expresión `s`?",
          CATEGORIAS,
          "Tiene nombre, y se puede usar otra vez en la línea siguiente.",
        ),
        acierto: "Lvalue: el nombre engaña.",
        respuesta: () => categoriaDe(s.forma),
      });
      const cands = (e: Expresion) =>
        resolver(["const int&", "int&&"], categoriaDe(e.forma)).map((c) => ({
          ...c,
          firma:
            c.firma === "const int&"
              ? "A: const std::string&"
              : "B: std::string&&",
        }));
      m.g.paso(4, () => {
        m.poner(s, true, cands(s));
        return "Va a la sobrecarga A. La categoría dice cómo se comporta el nombre ahora.";
      });
      const mov: Expresion = {
        codigo: "std::move(s)",
        forma: "move",
        tipo: "std::string",
      };
      m.g.paso(5, () => {
        m.poner(mov, true, cands(mov));
        return "Si quieres pasarla como algo que se puede saquear, debes decirlo: `std::move(s)` va a B.";
      });
    },
  },
  atar: {
    codigo: [
      "int& a = 1;",
      "const int& b = 1;",
      "int&& c = 1;",
      "",
      "int x = 1;",
      "int&& d = x;",
    ],
    correr(m) {
      const uno = expr("42");
      const lit = { ...uno, codigo: "1" };
      m.g.pregunta(0, {
        ...pregunta(
          "`T&` permite modificar. ¿Compila `int& a = 1;`?",
          { no: "No", si: "Sí" },
          "Modificar un valor sin sitio no tendría sentido: el cambio se perdería.",
        ),
        acierto: "No compila.",
        respuesta: () => (seAta("int&", "prvalue") ? "si" : "no"),
      });
      m.g.paso(0, () => {
        m.poner(lit, true, resolver(["int&"], "prvalue"));
        m.foto = {
          ...m.foto,
          fallo: noCompila(
            "non-const lvalue reference to type 'int' cannot bind to a temporary of type 'int'",
            "[dcl.init.ref]",
          ),
        };
        return "`T&` se ata solo a lvalues.";
      });
      m.g.paso(1, () => {
        m.poner(lit, true, resolver(["const int&"], "prvalue"));
        return "Con `const` solo vas a leer, así que no hay riesgo: el compilador crea un objeto temporal con el 1 y ata la referencia a él.";
      });
      m.g.paso(2, () => {
        m.poner(lit, true, resolver(["int&&"], "prvalue"));
        return "`T&&`, la **referencia a rvalue** de C++11, se ata a lo que va a morir.";
      });
      m.g.pregunta(5, {
        ...pregunta(
          "¿Compila `int&& d = x;`, con `x` una variable?",
          { no: "No: `x` es un lvalue", si: "Sí: el tipo es `int`" },
          "Mira la lista de arriba: ¿a qué se ata `T&&`?",
        ),
        acierto: "No: `T&&` no se ata a un lvalue.",
        respuesta: () => (seAta("int&&", "lvalue") ? "si" : "no"),
      });
      m.g.paso(5, () => {
        m.poner(expr("x"), true, resolver(["int&&"], "lvalue"));
        m.foto = {
          ...m.foto,
          fallo: noCompila(
            "rvalue reference to type 'int' cannot bind to lvalue of type 'int'",
            "[dcl.init.ref]",
          ),
        };
        return "Las tres, en una frase: `T&` para cambiar, `const T&` para leer y `T&&` para quedarse con lo que va a morir.";
      });
    },
  },
  sobrecarga: {
    codigo: F3,
    correr(m) {
      m.g.paso(
        [0, 1, 2],
        () =>
          "Varias funciones con el mismo nombre se llaman **sobrecargas**. El compilador elige por los argumentos, y la categoría cuenta.",
      );
      LLAMADAS.forEach((e, k) =>
        m.llamar(
          8 + k,
          FIRMAS,
          e,
          true,
          k === 1
            ? { pista: "`c` es de solo lectura: `int&` podría cambiarla." }
            : k === 5
              ? {
                  pista:
                    "`r` tiene tipo `int&&`, pero ¿qué categoría tiene un nombre?",
                }
              : undefined,
        ),
      );
      m.g.paso(13, () => "La salida es la del programa real.");
    },
  },
  quitar: {
    codigo: F3.filter((l) => l !== "void f(int&&);"),
    correr(m) {
      const firmas: Firma[] = ["int&", "const int&"];
      m.g.paso([0, 1], () => "El mismo programa, sin la sobrecarga `int&&`.");
      m.llamar(9, firmas, LLAMADAS[2]!, true, {
        pista: "`const int&` acepta cualquier cosa.",
      });
      m.g.paso(
        9,
        () =>
          "Las llamadas de rvalue caen en `const int&`. Por eso un código con solo `const T&` compila siempre, y copia siempre.",
      );
    },
  },
  "push-back": {
    codigo: [
      "void push_back(const T& valor);   // copia",
      "void push_back(T&& valor);        // se lleva el contenido",
      "",
      "v.push_back(linea);",
      'v.push_back(linea + "\\n");',
      "v.push_back(std::move(linea));",
    ],
    correr(m) {
      const firmas: Firma[] = ["const int&", "int&&"];
      const cands = (f: Forma) =>
        resolver(firmas, categoriaDe(f)).map((c) => ({
          ...c,
          firma:
            c.firma === "int&&"
              ? "T&&: se lleva el contenido"
              : "const T&: copia",
        }));
      const casos: [number, Expresion][] = [
        [3, { codigo: "linea", forma: "nombre", tipo: "std::string" }],
        [4, { codigo: 'linea + "\\n"', forma: "calculo", tipo: "std::string" }],
        [5, { codigo: "std::move(linea)", forma: "move", tipo: "std::string" }],
      ];
      m.g.paso(3, () => {
        m.poner(casos[0]![1], true, cands("nombre"));
        return "`linea` sigue existiendo y podrías usarla después: se copia.";
      });
      m.g.pregunta(4, {
        ...pregunta(
          '`linea + "\\n"` crea una cadena que nadie nombra. ¿Qué sobrecarga gana?',
          {
            "T&&": "`T&&`: se lleva el contenido",
            "const T&": "`const T&`: copia",
          },
          "Es un resultado sin nombre: un prvalue.",
        ),
        acierto:
          "`T&&`. Copiar para luego destruir el original sería trabajo tirado.",
        respuesta: () =>
          resolver(firmas, "prvalue").find((c) => c.estado === "gana")!
            .firma === "int&&"
            ? "T&&"
            : "const T&",
      });
      m.g.paso(4, () => {
        m.poner(casos[1]![1], true, cands("calculo"));
        return "**Mover** es construir un objeto nuevo quedándose con los recursos del viejo, sin copiarlos.";
      });
      m.g.paso(5, () => {
        m.poner(casos[2]![1], true, cands("move"));
        return "`std::move` no mueve nada: equivale a `static_cast<T&&>(x)`, no genera instrucciones. Solo deja elegir otra sobrecarga, y le prometes al vector no usar `linea` más.";
      });
    },
  },
};

export function pasosDe(c: Exclude<Capitulo, "libre">): PasoCategoria[] {
  const m = new Mesa();
  PROGRAMAS[c].correr(m);
  return m.g.pasos;
}

export function probar(e: Expresion, firmas: readonly Firma[]): PasoCategoria {
  const cat = categoriaDe(e.forma);
  const candidatos = resolver(firmas, cat, e.constante);
  const gana = candidatos.find((c) => c.estado === "gana");
  return {
    texto: gana
      ? `\`${e.codigo}\` es ${cat}: gana \`${gana.firma}\`.`
      : `\`${e.codigo}\` es ${cat}, y ninguna sobrecarga la acepta.`,
    lineas: [firmas.length + 1],
    codigo: [...firmas.map((f) => `void f(${f});`), "", `f(${e.codigo});`],
    foto: {
      expresion: { codigo: e.codigo, tipo: e.tipo, categoria: cat },
      candidatos,
      salida: [],
      ...(!gana && {
        fallo: noCompila(
          "no matching function for call to 'f'",
          "[over.match]",
        ),
      }),
    },
  };
}
export const PARA_PROBAR: readonly Expresion[] = [
  ...LLAMADAS,
  expr("i++"),
  expr("rval()"),
  expr("*p"),
];

export type CapituloTemporal =
  "punto-y-coma" | "alargar" | "funcion" | "bucle" | "mayor";
export type PasoMemoria = PasoTraza<FotoMemoria>;

type Tablero = (g: Grabador<FotoMemoria>, poner: (m: Memoria) => void) => void;

export const TEMPORALES: Record<
  CapituloTemporal,
  { codigo: readonly string[]; correr: Tablero }
> = {
  "punto-y-coma": {
    codigo: [
      'std::size_t n = std::string("hola").size();',
      'const char* p = std::string("hola").c_str();',
      'std::println("{}", p);',
    ],
    correr(g, poner) {
      const m = new Memoria();
      poner(m);
      g.paso(0, () => {
        m.local("temporal", "std::string", '"hola"');
        return "Para llamar a `.size()` hace falta un objeto. El compilador crea un **temporal**, un objeto sin nombre: eso se llama **materialización**.";
      });
      g.paso(0, () => {
        m.local("n", "size_t", "4");
        m.morir("temporal");
        return "Un temporal vive hasta el final de la expresión completa: hasta el punto y coma. `n` ya tiene su 4.";
      });
      g.paso(1, () => {
        m.local("temporal", "std::string", '"hola"');
        m.puntero("p", "const char*", "temporal");
        return "Otro temporal. `c_str()` entrega un puntero a sus caracteres.";
      });
      g.pregunta(1, {
        ...pregunta(
          "Llega el punto y coma. ¿Qué le pasa a `p`?",
          { cuelga: "Queda colgante", vive: "Sigue valiendo" },
          "`p` no es dueño de nada: el temporal muere igual.",
        ),
        acierto: "Colgante: el temporal murió con sus caracteres.",
        respuesta: () => (m.estadoDe("p") === "vivo" ? "vive" : "cuelga"),
      });
      g.paso(1, () => {
        m.morir("temporal");
        return "Muere el temporal, y `p` sigue guardando la dirección.";
      });
      g.paso(2, () => m.usar("p"));
    },
  },
  alargar: {
    codigo: [
      "{",
      '    const std::string& a = std::string("alarga");',
      '    std::println("{}", a);',
      "}",
    ],
    correr(g, poner) {
      const m = new Memoria();
      poner(m);
      g.paso(1, () => {
        m.local("temporal", "std::string", '"alarga"');
        return "Un temporal, y una referencia que se ata **directamente** a él.";
      });
      g.pregunta(1, {
        ...pregunta(
          "Llega el punto y coma. ¿Muere el temporal?",
          { no: "No: su vida se alarga", si: "Sí, como siempre" },
          "Es la excepción que hace funcionar a `const T&`.",
        ),
        acierto:
          "No. Su vida se alarga hasta el final del alcance de la referencia.",
        respuesta: () => (m.estadoDe("a") === "vivo" ? "no" : "si"),
      });
      g.paso(1, () => m.referencia("a", "const string&", "temporal"));
      g.paso(2, () => {
        m.usar("a", { imprime: true });
        return "Se puede usar: `const T&` y `T&&` alargan así. Atarla a un campo, `const std::string& c = hacer().texto;`, alarga el temporal entero.";
      });
      g.paso(3, () => {
        m.morir("temporal");
        return "Al cerrar el bloque termina el alcance de `a`, y con él muere el temporal.";
      });
    },
  },
  funcion: {
    codigo: [
      "const std::string& id(const std::string& s) { return s; }",
      "",
      'const std::string& b = id(std::string("x"));',
      'std::println("{}", b);',
    ],
    correr(g, poner) {
      const m = new Memoria();
      poner(m);
      g.paso(2, () => {
        m.local("temporal", "std::string", '"x"');
        return "Un temporal para el argumento.";
      });
      g.paso(0, () => {
        m.entrar("id()");
        m.referencia("s", "const string&", "temporal");
        return "`s` se ata a él. Vive lo que dura la llamada.";
      });
      g.paso(0, () => {
        m.referencia("b", "const string&", "temporal", true);
        m.salir();
        return "`id` devuelve la misma referencia, y `b` se ata a lo que devolvió una función.";
      });
      g.pregunta(2, {
        ...pregunta(
          "`b` es `const std::string&`. ¿Se alarga la vida del temporal?",
          {
            no: "No: el alargamiento no atraviesa una función",
            si: "Sí: `const T&` siempre alarga",
          },
          "El compilador no sabe de dónde salió lo que devolvió `id`.",
        ),
        acierto: "No. Hay que atar el temporal directamente.",
        respuesta: () => {
          return m.estadoDe("b") === "vivo" ? "si" : "no";
        },
      });
      g.paso(2, () => {
        m.morir("temporal");
        return "El temporal muere en el punto y coma. C++23 no cambió esto.";
      });
      g.paso(3, () => m.usar("b"));
    },
  },
  mayor: {
    codigo: [
      "const T& mayor_ref(const T& a, const T& b) { return a.v > b.v ? a : b; }",
      "T        mayor_val(const T& a, const T& b) { return a.v > b.v ? a : b; }",
      "",
      "const T& m = mayor_ref(T(1), T(2));",
      'std::println("{}", m.v);',
      "",
      "const T& n = mayor_val(T(1), T(2));",
      'std::println("{}", n.v);',
    ],
    correr(g, poner) {
      const m = new Memoria();
      poner(m);
      const elige = (a: number, b: number) => (a > b ? `T(${a})` : `T(${b})`);
      g.paso(3, () => {
        m.local("T(1)", "T", "1");
        m.local("T(2)", "T", "2");
        return "Dos temporales para los argumentos.";
      });
      g.paso(3, () => {
        m.referencia("m", "const T&", elige(1, 2));
        return "`mayor_ref` no copia nada, y `m` se ata al temporal que ganó.";
      });
      g.pregunta(3, {
        ...pregunta(
          "Llega el punto y coma. ¿Qué le pasa a `m`?",
          { cuelga: "Queda colgante", vive: "`const T&` alarga la vida" },
          "Es el caso de `id`: lo que se alarga se ata directamente.",
        ),
        acierto: "Colgante: los temporales mueren en el punto y coma.",
        respuesta: () => (m.estadoDe("m") === "vivo" ? "vive" : "cuelga"),
      });
      g.paso(3, () => {
        m.morir("T(2)");
        m.morir("T(1)");
        return "Mueren los dos.";
      });
      g.paso(4, () => m.usar("m"));
      g.paso(6, () => {
        m.local("T(1)", "T", "1");
        m.local("T(2)", "T", "2");
        m.local("resultado", "T", "2");
        return "`mayor_val` hace una copia, porque el operador `? :` da un lvalue y no hay nada que mover. A cambio, `resultado` es un objeto propio.";
      });
      g.pregunta(6, {
        ...pregunta(
          "`n` se ata a ese resultado, y llega el punto y coma. ¿Qué le pasa?",
          { vive: "Sigue valiendo", cuelga: "Queda colgante" },
          "Ahora se ata a un prvalue directamente.",
        ),
        acierto: "Vale: se ata a un prvalue directamente y alarga su vida.",
        respuesta: () => (m.estadoDe("n") === "vivo" ? "vive" : "cuelga"),
      });
      g.paso(6, () => {
        m.referencia("n", "const T&", "resultado");
        m.morir("T(2)");
        m.morir("T(1)");
        return "Los argumentos mueren, y el resultado sigue.";
      });
      g.paso(7, () => {
        m.usar("n", { imprime: true });
        return "Lee 2 sin problema.";
      });
    },
  },
  bucle: {
    codigo: [
      "struct Caja {",
      "    std::vector<int> v{1, 2, 3};",
      "    const std::vector<int>& datos() const { return v; }",
      "};",
      "",
      "for (int e : caja().datos()) { /* ... */ }",
    ],
    correr(g, poner) {
      const m20 = new Memoria();
      poner(m20);
      g.paso(5, () => {
        m20.local("temporal", "Caja", "{1, 2, 3}");
        return "Con `-std=c++20`. `caja()` crea una `Caja` temporal.";
      });
      g.paso(5, () => {
        m20.referencia("rango", "const vector&", "temporal");
        return "El `for` guarda el resultado de `datos()` en una referencia que dura todo el bucle. Parece el caso de `id`.";
      });
      g.paso(5, () => {
        m20.morir("temporal");
        return "Lo es: en C++20 la `Caja` muere antes de la primera vuelta.";
      });
      g.paso(
        5,
        () => m20.usar("rango"),
        "ASan lo reporta como `stack-use-after-scope`, un detector que verás en el tema de diagnóstico.",
      );
      g.pregunta(5, {
        ...pregunta(
          "C++23 cambia la regla solo para este `for`. ¿Hasta cuándo vive la `Caja` ahora?",
          { fin: "Hasta terminar el bucle", antes: "Igual que antes" },
          "Propuesta P2718: los temporales de esa expresión viven lo que viva el bucle.",
        ),
        acierto: "Hasta terminar el bucle. En `id`, sigue colgando.",
        respuesta: () => "fin",
      });
      const m = new Memoria();
      g.paso(5, () => {
        poner(m);
        m.local("temporal", "Caja", "{1, 2, 3}");
        m.referencia("rango", "const vector&", "temporal");
        return "Con `-std=c++23`, el mismo programa. GCC lo implementa desde la versión 15 y Clang desde la 20.";
      });
      for (const v of ["1", "2", "3"])
        g.paso(5, () => {
          m.usar("rango");
          m.imprimir(v);
          return `Vuelta con ${v}: la \`Caja\` sigue viva.`;
        });
      g.paso(5, () => {
        m.morir("temporal");
        return "Termina el bucle y muere la `Caja`. Es un arreglo del `for` de rango y nada más.";
      });
    },
  },
};

export function pasosTemporal(c: CapituloTemporal): PasoMemoria[] {
  let m: Memoria = new Memoria();
  const g = new Grabador(() => m.foto());
  TEMPORALES[c].correr(g, (x) => {
    m = x;
  });
  return g.pasos;
}

export type Caso =
  | "prvalue"
  | "nombrado"
  | "con-move"
  | "condicional"
  | "parametro"
  | "fijo-prvalue"
  | "fijo-nombre";

const fijo = (x: string) => [
  "struct Fijo {",
  "    explicit Fijo(int) {}",
  "    Fijo(const Fijo&) = delete;",
  "    Fijo(Fijo&&) = delete;",
  "};",
  "",
  ...x.split("\n"),
];

export const CASOS: Record<
  Caso,
  {
    titulo: string;
    codigo: readonly string[];
    correr: (m: MemoriaRecursos, g: Grabador<FotoMemoria>) => void;
  }
> = {
  prvalue: {
    titulo: "return T(1);",
    codigo: ["T prvalue() { return T(1); }", "", "T a = prvalue();"],
    correr(m, g) {
      g.paso(2, () => {
        m.declarar("a", "T", "1");
        return "`a` ya tiene su sitio en `main`, sin objeto todavía.";
      });
      g.paso(0, () => {
        m.entrar("prvalue()");
        return "`T(1)` no crea nada aún. Un prvalue es una **receta** para inicializar un objeto.";
      });
      g.paso(0, () => {
        m.nacer("a");
        return "La receta llega a `a` y se ejecuta ahí: el constructor corre sobre la memoria de `a`.";
      });
      g.paso(2, () => {
        m.salir();
        return "Nunca hubo copia que quitar. Desde C++17 es la regla: se llama **elisión garantizada**.";
      });
      g.paso(2, () => m.morir("a"), "`a` termina su vida.");
    },
  },
  nombrado: {
    titulo: "T x(2); return x;",
    codigo: [
      "T nombrado() {",
      "    T x(2);",
      "    x.v += 1;",
      "    return x;",
      "}",
      "",
      "T a = nombrado();",
    ],
    correr(m, g) {
      g.paso(6, () => {
        m.declarar("a", "T", "2");
        return "`a` tiene su sitio en `main`.";
      });
      g.paso(1, () => {
        m.entrar("nombrado()");
        m.nacer("a");
        return "`x` es un objeto de verdad, pero el compilador lo construye en el lugar del resultado: `x` y `a` son el mismo objeto.";
      });
      g.paso(2, () => {
        m.usar("a", { escribe: "3" });
        return "Lo que le haces a `x` se lo haces a `a`.";
      });
      g.paso(3, () => {
        m.salir();
        return "No se copia ni se mueve. Esto se llama **NRVO**, y está permitida, no garantizada.";
      });
      g.paso(6, () => m.morir("a"), "Un solo objeto, una sola muerte.");
    },
  },
  "con-move": {
    titulo: "return std::move(x);",
    codigo: [
      "T con_move() {",
      "    T x(3);",
      "    return std::move(x);",
      "}",
      "",
      "T a = con_move();",
    ],
    correr(m, g) {
      g.paso(5, () => {
        m.declarar("a", "T", "3", false);
        return "`a` espera en `main`.";
      });
      g.paso(1, () => {
        m.entrar("con_move()");
        m.local("x", "T", "3", true);
        return "`x` nace en su propio marco.";
      });
      g.paso(2, () => {
        m.construirDesde("a", "x", "mueve");
        return "NRVO solo se aplica si el `return` nombra la variable. `std::move(x)` es otra expresión, así que hay que construir el resultado.";
      });
      g.paso(3, () => m.salir(), "Mueren los locales: un destructor de más.");
      g.paso(
        5,
        () => m.morir("a"),
        "Es peor que `nombrado`, y nunca gana nada. Clang avisa con `-Wpessimizing-move`.",
      );
    },
  },
  condicional: {
    titulo: "dos locales y un if",
    codigo: [
      "T condicional(bool b) {",
      "    T x(4);",
      "    T y(5);",
      "    if (b) return x;",
      "    return y;",
      "}",
      "",
      "T a = condicional(true);",
    ],
    correr(m, g) {
      g.paso(7, () => {
        m.declarar("a", "T", "4", false);
        return "`a` espera en `main`.";
      });
      g.paso(1, () => {
        m.entrar("condicional()");
        m.local("x", "T", "4", true);
        return "Se construye `x`.";
      });
      g.paso(
        2,
        () => m.local("y", "T", "5", true),
        "Y también `y`. No caben las dos en el sitio de `a`: NRVO no se puede aplicar.",
      );
      g.paso(3, () => {
        m.construirDesde("a", "x", "mueve");
        return "Una variable local en un `return` se trata como rvalue: se prueba primero el movimiento. Tiene sentido, porque muere en esa línea.";
      });
      g.paso(
        3,
        () => m.salir(),
        "Mueren los locales, al revés de como nacieron.",
      );
      g.paso(
        7,
        () => m.morir("a"),
        "Si el tipo no se pudiera mover, se copiaría.",
      );
    },
  },
  parametro: {
    titulo: "T f(T p) { return p; }",
    codigo: ["T parametro(T p) { return p; }", "", "T a = parametro(T(6));"],
    correr(m, g) {
      g.paso(2, () => {
        m.declarar("a", "T", "6", false);
        return "`a` espera en `main`.";
      });
      g.paso(2, () => {
        m.entrar("parametro()");
        m.local("p", "T", "6", true);
        return "`T(6)` es un prvalue: construye el parámetro directamente. A ese sitio lo eligió quien llama.";
      });
      g.paso(0, () => {
        m.construirDesde("a", "p", "mueve");
        return "Por eso un parámetro nunca se elide con el resultado. Se mueve.";
      });
      g.paso(0, () => m.salir(), "Muere `p`.");
      g.paso(2, () => m.morir("a"), "Muere `a`.");
    },
  },
  "fijo-prvalue": {
    titulo: "Fijo: return Fijo(1);",
    codigo: fijo("Fijo crea() { return Fijo(1); }\nFijo f = crea();"),
    correr(m, g) {
      g.paso(7, () => {
        m.declarar("f", "Fijo", undefined, false);
        return "`Fijo` prohíbe copiar y mover.";
      });
      g.paso(6, () => {
        m.nacer("f");
        return "Compila: nunca hubo copia, solo una receta que construye en `f`.";
      });
    },
  },
  "fijo-nombre": {
    titulo: "Fijo: Fijo x(1); return x;",
    codigo: fijo("Fijo crea() {\n    Fijo x(1);\n    return x;\n}"),
    correr(m, g) {
      g.paso(8, () => {
        m.entrar("crea()");
        m.local("x", "Fijo");
        return "NRVO está permitida, no garantizada, así que el tipo debe tener un constructor accesible aunque no se llame.";
      });
      g.paso(8, () => "Clang dice: call to deleted constructor of 'Fijo'.");
      const foto = g.pasos.at(-1)!;
      foto.foto = {
        ...foto.foto,
        fallo: {
          id: "no-compila",
          titulo: "No compila: call to deleted constructor of 'Fijo'",
          norma: "[class.copy.elision]",
        },
      };
    },
  },
};

export const contar = (salida: readonly string[]) => ({
  construye: salida.filter((l) => l.startsWith("construye")).length,
  copia: salida.filter((l) => l.startsWith("copia")).length,
  mueve: salida.filter((l) => l.startsWith("mueve")).length,
});

function correrCaso(c: Caso) {
  const m = new MemoriaRecursos("main", ["construye", "destruye"]);
  const g = new Grabador(() => m.foto());
  CASOS[c].correr(m, g);
  return g.pasos;
}

export function pasosElision(c: Caso, predecir = false): PasoMemoria[] {
  const pasos = correrCaso(c);
  if (!predecir) return pasos;
  const { mueve } = contar(pasos.at(-1)!.foto.salida);
  const m = new MemoriaRecursos("main", ["construye", "destruye"]);
  const primera: PasoMemoria = {
    texto: "Tu turno: mira cómo corre.",
    lineas: [],
    foto: m.foto(),
    predice: {
      ...pregunta(
        "Antes de correrlo: ¿cuántas veces se mueve?",
        { "0": "0", "1": "1", "2": "2" },
        "Piensa si el compilador puede construir directamente en el resultado.",
      ),
      respuesta: String(mueve),
    },
  };
  return [primera, ...pasos];
}
