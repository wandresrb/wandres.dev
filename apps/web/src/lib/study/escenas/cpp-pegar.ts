import { empiezaNombre, esDePalabra } from "@lib/caracteres";
import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export type Archivos = Readonly<Record<string, readonly string[]>>;

interface Macro {
  parametros?: readonly string[];
  cuerpo: string;
}

export interface Expansion {
  lineas: string[];
  origen: string[];
  errores: string[];
}

export const POCOS_ARGUMENTOS =
  "too few arguments provided to function-like macro invocation";

function argumentos(texto: string, abre: number) {
  const lista: string[] = [];
  let hondo = 0;
  let actual = "";
  for (let k = abre; k < texto.length; k++) {
    const c = texto[k]!;
    if (c === "(" && hondo++ === 0) continue;
    if (c === ")" && --hondo === 0) {
      if (actual.trim() || lista.length) lista.push(actual.trim());
      return { lista, fin: k + 1 };
    }
    if (c === "," && hondo === 1) {
      lista.push(actual.trim());
      actual = "";
      continue;
    }
    actual += c;
  }
  throw new Error(`Paréntesis sin cerrar: ${texto}`);
}

function sustituir(
  linea: string,
  macros: ReadonlyMap<string, Macro>,
  errores: string[],
) {
  let salida = "";
  let k = 0;
  while (k < linea.length) {
    if (!empiezaNombre(linea[k]!)) {
      salida += linea[k];
      k += 1;
      continue;
    }
    let fin = k + 1;
    while (fin < linea.length && esDePalabra(linea[fin]!)) fin += 1;
    const palabra = linea.slice(k, fin);
    const macro = macros.get(palabra);
    if (!macro) {
      salida += palabra;
      k = fin;
      continue;
    }
    if (!macro.parametros) {
      salida += macro.cuerpo;
      k = fin;
      continue;
    }
    if (linea[fin] !== "(") {
      salida += palabra;
      k = fin;
      continue;
    }
    const { lista, fin: despues } = argumentos(linea, fin);
    k = despues;
    if (lista.length < macro.parametros.length) {
      errores.push(POCOS_ARGUMENTOS);
      salida += palabra;
      continue;
    }
    salida += macro.cuerpo.replace(/[A-Za-z_]\w*/g, (p) => {
      const i = macro.parametros!.indexOf(p);
      return i < 0 ? p : lista[i]!;
    });
  }
  return salida;
}

export function preprocesar(archivos: Archivos, inicio: string): Expansion {
  const macros = new Map<string, Macro>();
  const r: Expansion = { lineas: [], origen: [], errores: [] };
  const leer = (nombre: string) => {
    const lineas = archivos[nombre];
    if (!lineas) throw new Error(`No existe ${nombre}`);
    for (const linea of lineas) {
      const inc = /^#include "(.+)"$/.exec(linea);
      if (inc) {
        leer(inc[1]!);
        continue;
      }
      const def = /^#define (\w+)(?:\(([^)]*)\))? (.*)$/.exec(linea);
      if (def) {
        const parametros = def[2]?.split(",").map((p) => p.trim());
        macros.set(def[1]!, {
          cuerpo: def[3]!,
          ...(parametros && { parametros }),
        });
        continue;
      }
      r.lineas.push(sustituir(linea, macros, r.errores));
      r.origen.push(nombre);
    }
  };
  leer(inicio);
  return r;
}

export const MATES: Archivos = {
  "mates.hpp": [
    "#define LIMITE 100",
    "int doble(int x);",
    "int recorta(int x);",
  ],
  "a.cpp": [
    '#include "mates.hpp"',
    "int main() { return recorta(doble(LIMITE)); }",
  ],
};

const MAX = "#define max(a, b) ((a) > (b) ? (a) : (b))";
const MAIN_CAJA = "int main() { return max(Caja{}.tope(), 1); }";
export const CAJA = [
  "struct Caja {",
  "    int max() const { return 16; }",
  "    int tope() const { return max(); }",
  "};",
];

export type Orden = "antes" | "despues";

export const programaCaja = (orden: Orden): Archivos => ({
  "caja.hpp": CAJA,
  "orden.cpp":
    orden === "antes"
      ? [MAX, '#include "caja.hpp"', MAIN_CAJA]
      : ['#include "caja.hpp"', MAX, MAIN_CAJA],
});

export const LINEAS_CABECERA = [
  ["iostream", 56966],
  ["vector", 40476],
  ["format", 44450],
  ["algorithm", 31324],
] as const;

const miles = (n: number) => n.toLocaleString("es");

const archivo = (nombre: string, a: Archivos) => ({
  id: nombre,
  titulo: nombre,
  lineas: a[nombre]!,
});

function pegar(): Capitulo {
  const r = preprocesar(MATES, "a.cpp");
  const m = new Mesa([
    ["disco", "En el disco"],
    ["lee", "Lo que lee el compilador"],
  ]);
  m.poner("disco", archivo("a.cpp", MATES), archivo("mates.hpp", MATES));
  m.g.paso(
    0,
    () => {},
    "`a.cpp` pide `mates.hpp`. El **preprocesador**, que corre antes que el compilador, atiende cada línea que empieza con `#`.",
  );
  m.g.pregunta(0, {
    pregunta: '¿Qué hace con `#include "mates.hpp"`?',
    opciones: opciones([
      ["pega", "Copia ese archivo en este lugar, como texto"],
      ["enlaza", "Anota que `a.cpp` usa `mates.hpp` y sigue"],
    ]),
    respuesta: () => "pega",
    pista:
      "Abre el archivo y mira qué recibe el compilador: nada recuerda que hubo un `#include`.",
    acierto: "Copia y pega, sin entender nada de C++.",
  });
  m.g.paso(
    0,
    () => {
      m.poner("lee", {
        id: "pegado",
        titulo: "copiado de mates.hpp",
        lineas: r.lineas.filter((_, k) => r.origen[k] === "mates.hpp"),
        estado: "nueva",
      });
      m.enlazar("mates.hpp", "pegado");
    },
    "Las dos funciones ya están dentro de `a.cpp`. La línea `#define` se consumió: define `LIMITE`, una **macro**, un nombre que el preprocesador cambia por su texto.",
  );
  m.g.paso(
    1,
    () => {
      m.marcar("pegado", { estado: undefined });
      m.poner("lee", {
        id: "propio",
        titulo: "el resto de a.cpp",
        lineas: r.lineas.filter((_, k) => r.origen[k] === "a.cpp"),
        estado: "nueva",
      });
    },
    "`LIMITE` se volvió `100` antes de que el compilador lo viera. Es la salida real de `clang++ -std=c++23 -E -P a.cpp`.",
  );
  return m.capitulo(MATES["a.cpp"]!);
}

function cuenta(): Capitulo {
  const m = new Mesa([
    ["pide", "Una línea en tu archivo"],
    ["sale", "Líneas que salen, en Apple clang 21"],
  ]);
  m.g.paso(
    0,
    () => {
      m.poner("pide", { id: "uno", titulo: "#include <vector>" });
    },
    "Una biblioteca estándar también son archivos de texto. Mira qué pasa con una sola línea.",
  );
  const [, v] = LINEAS_CABECERA[1];
  m.g.pregunta(0, {
    pregunta: "¿Cuántas líneas recibe el compilador por `#include <vector>`?",
    opciones: opciones([
      ["cien", "Unas 100"],
      ["mil", "Unas 3.000"],
      ["cuarenta", "Unas 40.000"],
    ]),
    respuesta: () => (v > 10000 ? "cuarenta" : "mil"),
    pista: "`<vector>` incluye otras cabeceras, y cada una incluye más.",
    acierto: "Cada cabecera arrastra otras, y todo se pega.",
  });
  for (const [h, n] of LINEAS_CABECERA)
    m.g.paso(
      0,
      () => {
        m.poner("sale", {
          id: h,
          titulo: `<${h}>`,
          lineas: [`${miles(n)} líneas`],
          estado: "nueva",
        });
      },
      `\`<${h}>\` da ${miles(n)} líneas. Salen de \`clang++ -std=c++23 -E\` en esta Mac: otro compilador da otros números.`,
    );
  const total = 1000 * v;
  m.g.pregunta(0, {
    pregunta:
      "Mil archivos `.cpp` incluyen `<vector>`. ¿Cuántas líneas analiza el compilador?",
    opciones: opciones([
      ["una", `${miles(v)}: la primera vez y ya`],
      ["mil", `${miles(total)}: cada archivo empieza de cero`],
    ]),
    respuesta: () => "mil",
    pista:
      "Cada archivo se compila por separado, y el compilador no guarda nada de uno para el siguiente.",
    acierto: `Son ${miles(total)} líneas. Cada **unidad de traducción**, un \`.cpp\` con lo que pegó, empieza de cero.`,
  });
  m.g.paso(
    0,
    () => {
      m.poner("pide", {
        id: "mil",
        titulo: "× 1.000 archivos",
        lineas: [`${miles(total)} líneas`],
        estado: "gana",
      });
    },
    "Y al terminar cada archivo, el compilador tira todo lo que aprendió.",
  );
  return m.capitulo(["#include <vector>"]);
}

export function correrCaja(orden: Orden, conPregunta = true): Capitulo {
  const a = programaCaja(orden);
  const r = preprocesar(a, "orden.cpp");
  const fuente = a["orden.cpp"]!;
  const m = new Mesa([
    ["disco", "orden.cpp"],
    ["lee", "Lo que lee el compilador"],
  ]);
  const titulo = (l: string) =>
    l.startsWith("#define")
      ? "#define max(a, b)"
      : l.startsWith("#include")
        ? l
        : "main";
  fuente.forEach((l, k) =>
    m.poner("disco", {
      id: `l${k}`,
      titulo: titulo(l),
      ...(l === MAIN_CAJA && { lineas: ["max(Caja{}.tope(), 1)"] }),
    }),
  );
  const iMacro = fuente.indexOf(MAX);
  const iInc = fuente.findIndex((l) => l.startsWith("#include"));
  m.g.paso(
    0,
    () => {},
    "Tres líneas. `caja.hpp` declara una función llamada `max`, y alguien definió una macro `max`.",
  );
  if (conPregunta)
    m.g.pregunta(iInc, {
      pregunta:
        orden === "antes"
          ? "La macro va antes del `#include`. ¿Compila?"
          : "La macro va después del `#include`. ¿Compila?",
      opciones: opciones([
        ["si", "Sí"],
        ["no", "No"],
      ]),
      respuesta: () => (r.errores.length ? "no" : "si"),
      pista:
        "El preprocesador lee de arriba abajo, y una macro solo vale desde su `#define`.",
      acierto: r.errores.length
        ? "La macro alcanza el texto pegado."
        : "La macro llega tarde al texto pegado.",
    });
  m.g.paso(
    iMacro < iInc ? iMacro : iInc,
    () => {
      m.marcar(`l${Math.min(iMacro, iInc)}`, { estado: "nueva" });
    },
    iMacro < iInc
      ? "Desde aquí, todo `max(` es una llamada a la macro, venga de donde venga."
      : "El texto de `caja.hpp` entra limpio: `max` aún no significa nada especial.",
  );
  m.g.paso(
    iInc,
    () => {
      const lineas = r.lineas.filter((_, k) => r.origen[k] === "caja.hpp");
      const roto = r.errores.length > 0;
      m.poner("lee", {
        id: "pegado",
        titulo: "copiado de caja.hpp",
        lineas: lineas.slice(1, -1).map((l) => l.trim()),
        estado: roto ? "error" : "nueva",
        ...(roto && { etiqueta: "max se comió sus paréntesis" }),
      });
      m.enlazar(`l${iInc}`, "pegado", roto);
      if (roto)
        m.fallo = {
          id: "macro",
          titulo: `${r.errores.length} errores en caja.hpp, que nadie tocó: ${POCOS_ARGUMENTOS}`,
          norma: "clang++ -std=c++23 -c -DANTES orden.cpp",
        };
    },
    r.errores.length
      ? "Tu cabecera no cambió y dejó de compilar, porque el texto se pegó detrás de la macro."
      : "El mismo texto, en otro orden, compila.",
  );
  return m.capitulo(fuente);
}

export const CAPITULOS_PEGAR = {
  pegar,
  cuenta,
  macro: () => correrCaja("antes"),
} as const;

export type CapituloPegar = keyof typeof CAPITULOS_PEGAR;
