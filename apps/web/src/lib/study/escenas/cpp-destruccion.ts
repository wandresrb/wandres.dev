import { Memoria } from "./cpp-maquina";
import {
  Grabador,
  responderPorSalida,
  type Fallo,
  type FotoMemoria,
  type PasoTraza,
  type Pregunta,
} from "./cpp-traza";

export interface FotoClase extends FotoMemoria {
  abiertos: number;
}
export type PasoClase = PasoTraza<FotoClase>;

export interface Parte {
  nombre: string;
  tipo: string;
  linea: number;
  valor?: string;
  crudo?: boolean;
  usa?: string;
}

export interface Clase {
  nombre: string;
  codigo: readonly string[];
  partes: readonly Parte[];
  verbos: readonly [string, string];
  textoFalla: (parte: string) => string;
  ctor: number;
  dtor: number;
  cuerpoCtor?: string;
  cuerpoDtor?: readonly string[];
  dtorCierra?: boolean;
}

const codigoConexion = (primero: string, segundo: string) => [
  'struct Base { Parte b{"base"}; };',
  "",
  "struct Conexion : Base {",
  `    Parte ${primero};`,
  `    Parte ${segundo};`,
  '    Conexion() : socket("socket"), sesion("sesion") {',
  '        std::println("cuerpo del constructor");',
  "    }",
  '    ~Conexion() { std::println("cuerpo del destructor"); }',
  "};",
];

export const CONEXION: Clase = {
  nombre: "Conexion c",
  codigo: codigoConexion("socket", "sesion"),
  partes: [
    { nombre: "base", tipo: "Base", linea: 0 },
    { nombre: "socket", tipo: "Parte", linea: 3 },
    { nombre: "sesion", tipo: "Parte", linea: 4, usa: "socket" },
  ],
  verbos: ["construye", "destruye"],
  textoFalla: (p) => `falla ${p}`,
  ctor: 6,
  dtor: 8,
  cuerpoCtor: "cuerpo del constructor",
  cuerpoDtor: ["cuerpo del destructor"],
};
export const INVERTIDA: Clase = {
  ...CONEXION,
  codigo: codigoConexion("sesion", "socket"),
  partes: [
    { nombre: "base", tipo: "Base", linea: 0 },
    { nombre: "sesion", tipo: "Parte", linea: 3, usa: "socket" },
    { nombre: "socket", tipo: "Parte", linea: 4 },
  ],
};
export const PAR: Clase = {
  nombre: "Par p",
  codigo: [
    "class Par {",
    "    Archivo a_;",
    "    Archivo b_;",
    "public:",
    "    Par(const char* x, const char* y) : a_(x), b_(y) {}",
    '    ~Par() { std::puts("adios"); }',
    "};",
  ],
  partes: [
    { nombre: "a_", valor: "x", tipo: "Archivo", linea: 1 },
    { nombre: "b_", valor: "y", tipo: "Archivo", linea: 2 },
  ],
  verbos: ["abrir", "cerrar"],
  textoFalla: (p) => `abrir ${p} falla`,
  ctor: 4,
  dtor: 5,
  cuerpoDtor: ["adios"],
};
export const PAR_MAL: Clase = {
  nombre: "ParMal p",
  codigo: [
    "class ParMal {",
    "    std::FILE* a_;",
    "    std::FILE* b_;",
    "public:",
    "    ParMal(const char* x, const char* y) {",
    '        a_ = std::fopen(x, "r");',
    '        b_ = std::fopen(y, "r");',
    '        if (!b_) throw std::runtime_error("b");',
    "    }",
    "    ~ParMal() { std::fclose(a_); std::fclose(b_); }",
    "};",
  ],
  partes: [
    { nombre: "a_", valor: "x", tipo: "FILE*", linea: 5, crudo: true },
    { nombre: "b_", valor: "y", tipo: "FILE*", linea: 6, crudo: true },
  ],
  verbos: ["abrir", "cerrar"],
  textoFalla: (p) => `abrir ${p} falla`,
  ctor: 7,
  dtor: 9,
  dtorCierra: true,
};

const SIN_ORDEN: Fallo = {
  id: "sin-orden",
  titulo: "`sesion` usa un `socket` que aún no existe",
  norma: "[class.base.init]",
};
const FUGA: Fallo = {
  id: "fuga",
  titulo: "Nadie cierra lo que se abrió: el destructor no corrió",
  norma: "[except.ctor]",
};

type Duda = Pregunta & { acierto: string };

export interface Preguntas {
  alNacer?: Duda;
  alFallar?: Duda;
  alMorir?: Duda;
}

export function correr(clase: Clase, falla?: string, dudas: Preguntas = {}) {
  const m = new Memoria("main", clase.verbos);
  let abiertos = 0;
  let extra: Fallo | undefined;
  const g = new Grabador<FotoClase>(() => ({
    ...m.foto(),
    abiertos,
    ...(extra && { fallo: extra }),
  }));
  const hechas: Parte[] = [];
  const nombreClase = clase.nombre.split(" ")[0];
  const fin = () => ({ pasos: responderPorSalida(g.pasos), m });

  g.paso(clase.ctor, () => {
    m.entrar(clase.nombre);
    for (const p of clase.partes)
      m.declarar(p.nombre, p.tipo, p.valor ?? p.nombre, !p.crudo);
    return "La memoria del objeto ya existe. Sus partes, no.";
  });
  if (dudas.alNacer) g.pregunta(clase.partes[0]!.linea, dudas.alNacer);

  const fallar = (parte: Parte, valor: string) => {
    g.paso(
      parte.linea,
      () => {
        m.imprimir(clase.textoFalla(valor));
        m.excepcion = {
          tipo: "runtime_error",
          marco: m.foto().pila.at(-1)!.id,
        };
      },
      `\`${parte.nombre}\` lanza. El objeto entero no llegará a existir.`,
    );
    if (dudas.alFallar) g.pregunta(parte.linea, dudas.alFallar);
    for (const p of [...hechas].reverse())
      if (!p.crudo)
        g.paso(
          p.linea,
          () => {
            m.morir(p.nombre);
            abiertos -= 1;
          },
          `\`${p.nombre}\` ya estaba construido: se destruye.`,
        );
    g.paso(
      clase.ctor,
      () => {
        m.salir();
        m.excepcion = undefined;
        m.imprimir("catch");
        if (abiertos > 0) extra = FUGA;
      },
      abiertos > 0
        ? "El destructor no corre, y un puntero crudo no cierra nada al destruirse."
        : `El destructor de \`${nombreClase}\` no corre: el objeto nunca existió.`,
    );
  };

  for (const p of clase.partes) {
    const valor = p.valor ?? p.nombre;
    if (valor === falla) {
      fallar(p, valor);
      return fin();
    }
    g.paso(
      p.linea,
      () => {
        m.nacer(p.nombre);
        if (p.crudo) m.imprimir(`abrir ${valor}`);
        abiertos += 1;
        const faltante = p.usa && !hechas.some((h) => h.nombre === p.usa);
        extra = faltante ? SIN_ORDEN : undefined;
      },
      `Se construye \`${p.nombre}\`.`,
    );
    hechas.push(p);
  }
  if (clase.cuerpoCtor)
    g.paso(
      clase.ctor,
      () => {
        extra = undefined;
        m.imprimir(clase.cuerpoCtor!);
      },
      "Con todas sus partes listas corre el cuerpo del constructor. Ahora el objeto existe.",
    );
  if (dudas.alMorir) g.pregunta(clase.dtor, dudas.alMorir);
  for (const t of clase.cuerpoDtor ?? [])
    g.paso(
      clase.dtor,
      () => m.imprimir(t),
      "Al morir, corre primero el cuerpo del destructor.",
    );
  if (clase.dtorCierra)
    for (const p of clase.partes)
      g.paso(
        clase.dtor,
        () => {
          m.imprimir(`cerrar ${p.valor ?? p.nombre}`);
          abiertos -= 1;
        },
        `El destructor cierra \`${p.nombre}\` a mano.`,
      );
  for (const p of [...hechas].reverse())
    g.paso(
      p.linea,
      () => {
        m.morir(p.nombre);
        if (!p.crudo) abiertos -= 1;
      },
      `\`${p.nombre}\` se destruye: al revés de la declaración.`,
    );
  g.paso(clase.dtor, () => m.salir());
  return fin();
}

const duda = (
  pregunta: string,
  opciones: readonly string[],
  pista: string,
  acierto: string,
): Duda => ({
  pregunta,
  opciones: opciones.map((id) => ({
    id,
    texto: id.split("|").join(", "),
  })),
  pista,
  acierto,
});

export type Capitulo = "miembros" | "invertida" | "constructor" | "par";

export function pasosDe(capitulo: Capitulo) {
  if (capitulo === "miembros")
    return correr(CONEXION, undefined, {
      alNacer: duda(
        "¿Qué se construye primero?",
        ["construye sesion", "construye socket", "construye base"],
        "Una parte puede usar lo que ya existe: la base va antes que todo.",
        "La base, y después los campos en orden de declaración.",
      ),
      alMorir: duda(
        "Ahora muere. ¿Qué corre primero?",
        ["destruye base", "destruye sesion", "cuerpo del destructor"],
        "El cuerpo del destructor todavía puede usar los campos.",
        "El cuerpo del destructor. Después, los campos del último al primero, y la base al final.",
      ),
    }).pasos;
  if (capitulo === "invertida")
    return correr(INVERTIDA, undefined, {
      alNacer: duda(
        "`sesion` se declara ahora antes que `socket`. ¿Qué se construye tras la base?",
        ["construye base|construye sesion", "construye base|construye socket"],
        "Manda la declaración, no la lista de inicialización.",
        "`sesion`, que recibe una referencia a un `socket` que aún no existe.",
      ),
    }).pasos;
  if (capitulo === "constructor")
    return correr(CONEXION, "sesion", {
      alFallar: duda(
        "`sesion` lanzó. ¿Qué se imprime ahora?",
        [
          "cuerpo del destructor|destruye socket|destruye base",
          "destruye socket|destruye base",
          "destruye base|destruye socket",
        ],
        "`Conexion` nunca existió, pero `socket` y `base` sí.",
        "Lo ya construido, al revés. El cuerpo del destructor no corre.",
      ),
    }).pasos;
  return correr(PAR_MAL, "y", {
    alFallar: duda(
      "El segundo `fopen` falló y se lanza. ¿Se cierra `x`?",
      ["cerrar x|catch", "catch"],
      "¿Quién llamaría a `fclose`? El destructor de `ParMal` no corre.",
      "No. Destruir un puntero crudo no hace nada.",
    ),
  }).pasos;
}

export type VersionGuardar = "c" | "olvido" | "cpp";
export type FallaGuardar = "" | "archivo" | "bufer" | "preparar";

export const CODIGO_C = [
  "int guardar(const char *ruta, const char *datos) {",
  '    FILE *f = fopen(ruta, "w");',
  "    if (!f) return -1;",
  "    char *buf = malloc(4096);",
  "    if (!buf) { fclose(f); return -1; }",
  "    pthread_mutex_lock(&cerrojo);",
  "    if (preparar(buf, datos) < 0) {",
  "        pthread_mutex_unlock(&cerrojo);",
  "        free(buf);",
  "        fclose(f);",
  "        return -1;",
  "    }",
  "    int r = fputs(buf, f);",
  "    pthread_mutex_unlock(&cerrojo);",
  "    free(buf);",
  "    fclose(f);",
  "    return r;",
  "}",
];
export const CODIGO_CPP = [
  "int guardar(const char* ruta, const std::string& datos) {",
  "    Archivo f(ruta);",
  "    std::string buf(4096, '\\0');",
  "    std::scoped_lock guardia(cerrojo);",
  "    preparar(buf, datos);",
  "    return std::fputs(buf.c_str(), f.get());",
  "}",
];

const RECURSOS = ["archivo", "bufer", "cerrojo"] as const;
type Recurso = (typeof RECURSOS)[number];
const ESCRIBE: Record<Recurso, number> = { archivo: 1, bufer: 3, cerrojo: 5 };
const SUELTA_FIN: Record<Recurso, number> = {
  cerrojo: 13,
  bufer: 14,
  archivo: 15,
};
const SUELTA_FALLO: Record<Recurso, number> = {
  cerrojo: 7,
  bufer: 8,
  archivo: 9,
};

export function guardar(version: VersionGuardar, falla: FallaGuardar) {
  const m = new Memoria("guardar()", ["toma", "suelta"]);
  const tomados: Recurso[] = [];
  let extra: Fallo | undefined;
  const g = new Grabador<FotoClase>(() => ({
    ...m.foto(),
    abiertos: tomados.length,
    ...(extra && { fallo: extra }),
  }));
  const codigo = version === "cpp" ? CODIGO_CPP : CODIGO_C;
  const cpp = version === "cpp";
  const toma = (r: Recurso, linea: number) => {
    g.paso(
      linea,
      () => {
        m.nacer(r);
        tomados.push(r);
      },
      `Se toma ${r === "bufer" ? "el búfer" : r === "archivo" ? "el archivo" : "el cerrojo"}.`,
    );
  };
  const suelta = (r: Recurso, linea: number, nota: string) => {
    g.paso(
      linea,
      () => {
        m.morir(r);
        tomados.splice(tomados.indexOf(r), 1);
      },
      nota,
    );
  };
  const puede = (r: FallaGuardar, linea: number) => {
    if (r !== falla) return true;
    g.paso(
      linea,
      () => {
        m.imprimir(`falla ${r}`);
      },
      `Falla ${r}.`,
    );
    return false;
  };
  g.paso([], () => {
    for (const r of RECURSOS) m.declarar(r, "recurso", r);
    return cpp
      ? "La misma función con cada recurso en su objeto. Elige qué falla."
      : "Tres recursos y varias salidas. En cada una hay que soltar a mano lo tomado.";
  });
  const salirCpp = (linea: number, fallo: boolean) => {
    for (const r of [...tomados].reverse())
      suelta(
        r,
        linea,
        `${fallo ? "La excepción sale" : "La función sale"} y el destructor suelta ${r}.`,
      );
    if (fallo)
      g.paso(
        linea,
        () => void m.imprimir("catch"),
        "Nadie escribió una línea para este camino.",
      );
  };
  if (cpp) {
    const cierre = (linea: number, fallo: boolean) => {
      salirCpp(linea, fallo);
      return { pasos: g.pasos, codigo };
    };
    if (!puede("archivo", 1)) return cierre(1, true);
    toma("archivo", 1);
    if (!puede("bufer", 2)) return cierre(2, true);
    toma("bufer", 2);
    toma("cerrojo", 3);
    if (!puede("preparar", 4)) return cierre(4, true);
    g.paso(5, () => void m.imprimir("escribe"), "Escribe.");
    return cierre(6, false);
  }
  const salir = () =>
    g.paso(
      16,
      () => {
        if (tomados.length)
          extra = {
            id: "fuga",
            titulo: `Fuga: ${tomados.join(", ")} sigue tomado`,
            norma: "fuga de recurso",
          };
      },
      tomados.length
        ? `La función retorna con ${tomados.join(", ")} sin soltar. No falla ahora: pierde un descriptor cada vez, y un día «too many open files».`
        : "La función retorna y no queda nada tomado.",
    );
  if (!puede("archivo", 2)) return (salir(), { pasos: g.pasos, codigo });
  toma("archivo", ESCRIBE.archivo);
  if (!puede("bufer", 4)) {
    suelta("archivo", 4, "Esta salida suelta el archivo a mano.");
    return (salir(), { pasos: g.pasos, codigo });
  }
  toma("bufer", ESCRIBE.bufer);
  toma("cerrojo", ESCRIBE.cerrojo);
  if (!puede("preparar", 6)) {
    for (const r of ["cerrojo", "bufer", "archivo"] as const)
      if (!(version === "olvido" && r === "archivo"))
        suelta(r, SUELTA_FALLO[r], `Esta salida suelta ${r} a mano.`);
    return (salir(), { pasos: g.pasos, codigo });
  }
  g.paso(12, () => void m.imprimir("escribe"), "Escribe.");
  for (const r of ["cerrojo", "bufer", "archivo"] as const)
    suelta(r, SUELTA_FIN[r], `La salida normal suelta ${r}.`);
  salir();
  return { pasos: g.pasos, codigo };
}

export function guardarConPregunta(version: "olvido" | "cpp") {
  const { pasos, codigo } = guardar(version, "preparar");
  const k = pasos.findIndex((p) => p.foto.salida.at(-1) === "falla preparar");
  const final = pasos.at(-1)!.foto.abiertos;
  const antes = pasos[k - 1]!;
  const pregunta: PasoClase = {
    texto: "Mira el código y síguelo.",
    lineas: pasos[k]!.lineas,
    foto: antes.foto,
    predice: {
      pregunta:
        "`preparar` va a fallar. Cuando la función termine, ¿cuántos recursos quedarán tomados?",
      opciones: ["0", "1", "2", "3"].map((id) => ({ id, texto: id })),
      respuesta: String(final),
      pista:
        version === "cpp"
          ? "Cada recurso está en un objeto local."
          : "Lee esa salida línea por línea: ¿están los tres?",
    },
  };
  return { pasos: [...pasos.slice(0, k), pregunta, ...pasos.slice(k)], codigo };
}
