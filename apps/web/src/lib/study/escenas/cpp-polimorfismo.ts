import type { Ficha, FotoFichas, Zona, Enlace } from "./cpp-fichas";
import {
  Grabador,
  responderPorSalida,
  type Fallo,
  type PasoTraza,
} from "./cpp-traza";

export interface FotoPoli extends FotoFichas {
  salida: readonly string[];
}
export type PasoPoli = PasoTraza<FotoPoli>;

interface Funcion {
  nombre: string;
  virtual: boolean;
  constante: boolean;
  hace: string;
}

export interface Clase {
  nombre: string;
  base?: Clase;
  funciones: readonly Funcion[];
}

export function tabla(c: Clase): Map<string, string> {
  const t = new Map(c.base ? tabla(c.base) : []);
  for (const f of c.funciones) {
    const heredada = buscar(c.base, f.nombre);
    const virtualEnBase = heredada?.virtual;
    if (f.virtual || (virtualEnBase && heredada.constante === f.constante))
      t.set(f.nombre, `${c.nombre}::${f.nombre}`);
  }
  return t;
}

function buscar(c: Clase | undefined, nombre: string): Funcion | undefined {
  for (let k = c; k; k = k.base) {
    const f = k.funciones.find((x) => x.nombre === nombre);
    if (f) return f;
  }
  return undefined;
}

const dueno = (c: Clase, nombre: string): Clase => {
  for (let k: Clase | undefined = c; k; k = k.base)
    if (k.funciones.some((x) => x.nombre === nombre)) return k;
  throw new Error(`No existe ${nombre}`);
};

export const hace = (nombreCompleto: string, clases: readonly Clase[]) => {
  const [c, f] = nombreCompleto.split("::");
  return clases
    .find((x) => x.nombre === c)!
    .funciones.find((x) => x.nombre === f)!.hace;
};

export function resolver(declarado: Clase, real: Clase, fn: string) {
  const f = buscar(declarado, fn)!;
  const virtual = f.virtual || tabla(declarado).has(fn);
  return {
    virtual,
    corre: virtual
      ? tabla(real).get(fn)!
      : `${dueno(declarado, fn).nombre}::${fn}`,
  };
}

export const BASE: Clase = {
  nombre: "Base",
  funciones: [
    { nombre: "quien", virtual: true, constante: true, hace: "Base" },
    { nombre: "fija", virtual: false, constante: true, hace: "Base::fija" },
  ],
};
export const DERIV: Clase = {
  nombre: "Deriv",
  base: BASE,
  funciones: [
    { nombre: "quien", virtual: false, constante: true, hace: "Deriv" },
    { nombre: "fija", virtual: false, constante: true, hace: "Deriv::fija" },
  ],
};
const REGLA = [BASE, DERIV];

export const FIGURA: Clase = {
  nombre: "Figura",
  funciones: [{ nombre: "area", virtual: true, constante: true, hace: "0" }],
};
export const CUADRADO: Clase = {
  nombre: "Cuadrado",
  base: FIGURA,
  funciones: [
    { nombre: "area", virtual: false, constante: true, hace: "l_ * l_" },
  ],
};
export const CIRCULO: Clase = {
  nombre: "Circulo",
  base: FIGURA,
  funciones: [
    { nombre: "area", virtual: false, constante: true, hace: "3 * r_ * r_" },
  ],
};
export const MAL: Clase = {
  nombre: "Mal",
  base: FIGURA,
  funciones: [{ nombre: "area", virtual: false, constante: false, hace: "7" }],
};

const opciones = (l: readonly (readonly [string, string])[]) =>
  l.map(([id, texto]) => ({ id, texto }));

const mismo = (p: readonly PasoPoli[], codigo: readonly string[]) =>
  p.map((x) => ({ ...x, codigo }));

interface Vista {
  nombre?: Ficha;
  objeto?: Ficha;
  clase?: Clase;
  lee?: string;
  corre?: string;
  salida?: readonly string[];
  fallo?: Fallo;
}

function fotoCadena(v: Vista): FotoPoli {
  const entradas = v.clase ? [...tabla(v.clase)] : [];
  const zonas: Zona[] = [
    {
      id: "z-nombre",
      titulo: "Por dónde llamas",
      fichas: v.nombre ? [v.nombre] : [],
    },
    { id: "z-objeto", titulo: "Objeto", fichas: v.objeto ? [v.objeto] : [] },
    {
      id: "z-tabla",
      titulo: "Tabla virtual",
      fichas: v.clase
        ? [
            {
              id: `t-${v.clase.nombre}`,
              titulo: `de ${v.clase.nombre}`,
              lineas: entradas.map(([, destino]) =>
                destino === v.lee ? `→ ${destino}` : destino,
              ),
              ...(v.lee && { estado: "nueva" as const }),
            },
          ]
        : [],
    },
    {
      id: "z-corre",
      titulo: "Corre",
      fichas: v.corre
        ? [{ id: "corre", titulo: v.corre, estado: "gana" as const }]
        : [],
    },
  ];
  const enlaces: Enlace[] = [];
  if (v.nombre && v.objeto)
    enlaces.push({ desde: v.nombre.id, hacia: v.objeto.id });
  if (v.objeto && v.clase)
    enlaces.push({ desde: v.objeto.id, hacia: `t-${v.clase.nombre}` });
  if (v.clase && v.corre)
    enlaces.push({ desde: `t-${v.clase.nombre}`, hacia: "corre" });
  return {
    zonas,
    enlaces,
    salida: v.salida ?? [],
    ...(v.fallo && { fallo: v.fallo }),
  };
}

function pasosDespacho() {
  let v: Vista = {};
  const g = new Grabador<FotoPoli>(() => fotoCadena(v));
  const objetos = [
    { clase: CUADRADO, campo: "l_ = 3", area: 9 },
    { clase: CIRCULO, campo: "r_ = 2", area: 12 },
  ];
  let suma = 0;
  const nombre: Ficha = { id: "f", titulo: "f", lineas: ["Figura*"] };
  objetos.forEach((o, k) => {
    const objeto: Ficha = {
      id: `o${k}`,
      titulo: o.clase.nombre,
      lineas: ["vptr", o.campo],
    };
    g.paso(
      2,
      () => {
        v = { nombre, objeto };
      },
      `\`f\` apunta a un \`${o.clase.nombre}\`. El objeto guarda, además de sus campos, un puntero escondido: el **vptr**.`,
    );
    g.paso(
      2,
      () => {
        v = { nombre, objeto, clase: o.clase };
      },
      "Primera lectura: el vptr lleva a la **tabla virtual** de su clase.",
    );
    const corre = resolver(FIGURA, o.clase, "area").corre;
    if (k === 1)
      g.pregunta(2, {
        pregunta:
          "La entrada de `area` está en la misma posición en todas las tablas. ¿Qué corre?",
        opciones: opciones([
          ["Figura::area", "`Figura::area`"],
          ["Cuadrado::area", "`Cuadrado::area`"],
          ["Circulo::area", "`Circulo::area`"],
        ]),
        pista: "Mira a qué tabla llegaste.",
        acierto:
          "La misma línea de código corre otra función: decide el objeto.",
        respuesta: () => corre,
      });
    g.paso(
      2,
      () => {
        v = { nombre, objeto, clase: o.clase, lee: corre };
      },
      "Segunda lectura: la entrada de `area`, en la misma posición para todas las derivadas.",
    );
    g.paso(
      2,
      () => {
        suma += o.area;
        v = { nombre, objeto, clase: o.clase, lee: corre, corre };
      },
      `Un salto indirecto a \`${corre}\`, con \`f\` como \`this\`. Da ${o.area}; la suma va en ${suma}.`,
    );
  });
  return mismo(g.pasos, [
    "int suma = 0;",
    "for (const auto& f : lista)",
    "    suma += f->area();",
  ]);
}

export const TAMANOS = { sinV: 4, conV: 16, puntero: 8 };

function pasosTamano() {
  let conV = false;
  const g = new Grabador<FotoPoli>(() => ({
    zonas: [
      {
        id: "sin",
        titulo: "Sin virtual",
        fichas: [
          { id: "a", titulo: `${TAMANOS.sinV} bytes`, lineas: ["int x: 4"] },
        ],
      },
      {
        id: "con",
        titulo: "Con una función virtual",
        fichas: conV
          ? [
              {
                id: "b",
                titulo: `${TAMANOS.conV} bytes`,
                lineas: [
                  `vptr: ${TAMANOS.puntero}`,
                  "int x: 4",
                  `relleno: ${TAMANOS.conV - TAMANOS.puntero - TAMANOS.sinV}`,
                ],
                estado: "nueva",
              },
            ]
          : [],
      },
    ],
    salida: [],
  }));
  g.paso(0, () => {}, "Un `struct` con un `int`: 4 bytes.");
  g.pregunta(1, {
    pregunta: "Le añades una función virtual. ¿Cuánto mide?",
    opciones: opciones([
      ["4", "4: las funciones no ocupan sitio en el objeto"],
      ["12", "12: suma el vptr"],
      ["16", "16"],
    ]),
    pista: "El vptr mide 8, y el objeto debe alinearse a 8.",
    acierto: "Dieciséis: el vptr, el campo y el relleno que alinea.",
    respuesta: () => String(TAMANOS.conV),
  });
  g.paso(
    1,
    () => {
      conV = true;
    },
    "Medido en esta máquina. Cada objeto paga 8 bytes más, aunque la tabla exista una sola vez por clase.",
  );
  return mismo(g.pasos, [
    "struct SinV { int x; };",
    "struct ConV { virtual ~ConV() = default; int x; };",
  ]);
}

function pasosRegla() {
  const salida: string[] = [];
  const objeto: Ficha = { id: "d", titulo: "Deriv", lineas: ["vptr"] };
  const nombre: Ficha = { id: "b", titulo: "b", lineas: ["const Base&"] };
  const nombreD: Ficha = { id: "dn", titulo: "d", lineas: ["Deriv"] };
  let v: Vista = { nombre, objeto, clase: DERIV };
  const g = new Grabador<FotoPoli>(() =>
    fotoCadena({ ...v, salida: [...salida] }),
  );
  const llamar = (decl: Clase, fn: string) => {
    const r = resolver(decl, DERIV, fn);
    salida.push(hace(r.corre, REGLA));
    v = {
      nombre: decl === BASE ? nombre : nombreD,
      objeto,
      clase: DERIV,
      ...(r.virtual && { lee: r.corre }),
      corre: r.corre,
    };
  };
  g.pregunta(2, {
    pregunta: "`b.quien()`, y `quien` es virtual. ¿Qué imprime?",
    opciones: opciones([
      ["Deriv", "`Deriv`"],
      ["Base", "`Base`"],
    ]),
    pista: "Una virtual se elige por el tipo real.",
    acierto: "Una función virtual se elige por el tipo real del objeto.",
  });
  g.paso(2, () => llamar(BASE, "quien"));
  g.pregunta(3, {
    pregunta: "`b.fija()`, y `fija` no es virtual. ¿Qué imprime?",
    opciones: opciones([
      ["Deriv::fija", "`Deriv::fija`"],
      ["Base::fija", "`Base::fija`"],
    ]),
    pista: "Sin `virtual` no se mira el objeto: solo el tipo declarado.",
    acierto:
      "Una no virtual se elige por el tipo declarado. La de `Deriv` solo **oculta** a la de `Base`.",
  });
  g.paso(3, () => llamar(BASE, "fija"));
  g.paso(
    4,
    () => llamar(DERIV, "fija"),
    "Por `d`, el tipo declarado es `Deriv`.",
  );
  return mismo(responderPorSalida(g.pasos), [
    "Deriv d;",
    "const Base& b = d;",
    "b.quien();",
    "b.fija();",
    "d.fija();",
  ]);
}

const OVERRIDE: Fallo = {
  id: "override",
  titulo:
    "non-virtual member function marked 'override' hides virtual member function",
  norma: "[class.virtual]",
};

function pasosFirma() {
  const nombre: Ficha = { id: "r", titulo: "r", lineas: ["const Figura&"] };
  const objeto: Ficha = { id: "m", titulo: "Mal", lineas: ["vptr"] };
  let v: Vista = { nombre, objeto };
  const g = new Grabador<FotoPoli>(() => fotoCadena(v));
  const r = resolver(FIGURA, MAL, "area");
  g.paso(
    1,
    () => {},
    "`Mal` escribe `int area()`, sin `const`. La base declara `int area() const`.",
  );
  g.pregunta(4, {
    pregunta: "`r.area()`. ¿Qué devuelve?",
    opciones: opciones([
      ["7", "7, la de `Mal`"],
      ["0", "0, la de `Figura`"],
    ]),
    pista:
      "Una firma distinta es otra función. ¿Cambió la entrada de la tabla?",
    acierto:
      "La tabla sigue apuntando a la versión de la base. No hay error, y el resultado es equivocado.",
    respuesta: () => hace(r.corre, [FIGURA, MAL]),
  });
  g.paso(
    4,
    () => {
      v = {
        nombre,
        objeto,
        clase: MAL,
        lee: r.corre,
        corre: r.corre,
        salida: ["0"],
      };
    },
    "La tabla sigue apuntando a la versión de la base. Compila; solo `-Wall` lo señala, con `-Woverloaded-virtual`.",
  );
  g.paso(
    2,
    () => {
      v = { nombre, objeto, clase: MAL, salida: ["0"], fallo: OVERRIDE };
    },
    "Con `override`, el compilador lo rechaza. Por eso se escribe siempre.",
  );
  return mismo(g.pasos, [
    "struct Mal : Figura {",
    "    int area() { return 7; }         // no const: otra función",
    "    // int area() override { ... }   // error",
    "};",
    "const Figura& r = m;  r.area();",
  ]);
}

export const CREA: Clase = {
  nombre: "Crea",
  funciones: [
    { nombre: "quien", virtual: true, constante: true, hace: "Crea" },
  ],
};
export const HIJA: Clase = {
  nombre: "Hija",
  base: CREA,
  funciones: [
    { nombre: "quien", virtual: false, constante: true, hace: "Hija" },
  ],
};

export function ciclo() {
  return [CREA, HIJA, HIJA, CREA].map((c) =>
    hace(tabla(c).get("quien")!, [CREA, HIJA]),
  );
}

function pasosConstructor() {
  const objeto = (c: Clase, nota: string): Ficha => ({
    id: "o",
    titulo: c.nombre,
    lineas: ["vptr", nota],
  });
  const salida: string[] = [];
  let v: Vista = {};
  const g = new Grabador<FotoPoli>(() =>
    fotoCadena({ ...v, salida: [...salida] }),
  );
  const etapas = [
    {
      c: CREA,
      l: 0,
      t: "Primero corre el constructor de la base. La parte de `Hija` todavía no existe.",
      n: "solo la base",
    },
    {
      c: HIJA,
      l: 1,
      t: "Corre el de `Hija`, y el lenguaje ajusta el vptr: ahora es una `Hija`.",
      n: "completo",
    },
    {
      c: HIJA,
      l: 2,
      t: "Al morir, primero el destructor de `Hija`.",
      n: "completo",
    },
    {
      c: CREA,
      l: 3,
      t: "El vptr vuelve a la base: la parte de `Hija` ya no existe.",
      n: "solo la base",
    },
  ];
  etapas.forEach((e, k) => {
    if (k === 0)
      g.pregunta(0, {
        pregunta:
          "`Hija h;`: cada constructor llama a `quien()`. ¿Qué imprime primero?",
        opciones: opciones([
          ["Hija", "`Hija`"],
          ["Crea", "`Crea`"],
        ]),
        pista:
          "Mientras corre el constructor de la base, ¿qué tipo tiene el objeto?",
        acierto:
          "Dentro de un constructor, el objeto es de la clase que se está construyendo.",
      });
    g.paso(
      e.l,
      () => {
        const corre = tabla(e.c).get("quien")!;
        salida.push(hace(corre, [CREA, HIJA]));
        v = { objeto: objeto(e.c, e.n), clase: e.c, lee: corre, corre };
      },
      e.t,
    );
  });
  return mismo(responderPorSalida(g.pasos), [
    "Crea() { quien(); }",
    "Hija() { quien(); }",
    "~Hija() { quien(); }",
    "~Crea() { quien(); }",
  ]);
}

function pasosRebanado() {
  const salida: string[] = [];
  const zonas = (fFicha: boolean, rFicha: boolean): Zona[] => [
    {
      id: "z-c",
      titulo: "El original",
      fichas: [
        {
          id: "c",
          titulo: "c: Cuadrado",
          lineas: ["vptr de Cuadrado", "l_ = 3"],
        },
      ],
    },
    {
      id: "z-f",
      titulo: "Forma f = c",
      fichas: fFicha
        ? [
            {
              id: "f",
              titulo: "f: Forma",
              lineas: ["vptr de Forma"],
              etiqueta: "l_ se perdió",
              estado: "error",
            },
          ]
        : [],
    },
    {
      id: "z-r",
      titulo: "const Forma& r = c",
      fichas: rFicha
        ? [{ id: "r", titulo: "r", lineas: ["otro nombre de c"] }]
        : [],
    },
  ];
  let f = false;
  let r = false;
  const g = new Grabador<FotoPoli>(() => ({
    zonas: zonas(f, r),
    enlaces: r ? [{ desde: "r", hacia: "c" }] : [],
    salida: [...salida],
  }));
  g.paso(
    0,
    () => {},
    "`Forma` no es abstracta: su `area` devuelve 0. Un objeto de la base tiene el tamaño de la base.",
  );
  g.paso(
    1,
    () => {
      f = true;
    },
    "Copiar a una variable de la base copia solo la parte base, con el vptr de `Forma`. Es el **rebanado**.",
  );
  g.paso(
    2,
    () => {
      r = true;
    },
    "Una referencia no copia nada.",
  );
  g.pregunta(3, {
    pregunta: "`f.area()` y `r.area()`. ¿Qué imprime?",
    opciones: opciones([
      ["9 9", "`9 9`"],
      ["0 9", "`0 9`"],
      ["0 0", "`0 0`"],
    ]),
    pista: "`f` es una `Forma` de verdad. `r` nombra a `c`.",
    acierto:
      "El polimorfismo solo funciona a través de punteros y referencias.",
  });
  const area = (real: Clase) =>
    resolver(FIGURA, real, "area").corre === "Cuadrado::area" ? 3 * 3 : 0;
  g.paso(
    3,
    () => {
      salida.push(`${area(FIGURA)} ${area(CUADRADO)}`);
    },
    "El polimorfismo solo funciona a través de punteros y referencias.",
  );
  return mismo(responderPorSalida(g.pasos), [
    "Cuadrado c(3);",
    "Forma f = c;",
    "const Forma& r = c;",
    'std::println("{} {}", f.area(), r.area());',
  ]);
}

const DELETE_BASE: Fallo = {
  id: "delete-base",
  titulo: "Borras una derivada por una base sin destructor virtual",
  norma: "[expr.delete]",
};

function pasosDestructor() {
  let v: FotoPoli;
  const foto = (estado: "vivo" | "mal" | "bien"): FotoPoli => ({
    zonas: [
      {
        id: "z-p",
        titulo: "unique_ptr",
        fichas: [
          {
            id: "p",
            titulo: estado === "bien" ? "Bueno*" : "Malo*",
            lineas: ["llama a delete"],
          },
        ],
      },
      {
        id: "z-g",
        titulo: "Objeto",
        fichas: [
          {
            id: "g",
            titulo: "Grande",
            lineas: [
              "parte de la base",
              estado === "mal"
                ? "datos: sin destruir"
                : estado === "bien"
                  ? "datos: destruidos"
                  : "datos: vector",
            ],
            ...(estado === "mal" && { estado: "error" as const }),
            ...(estado === "bien" && { estado: "apagada" as const }),
          },
        ],
      },
    ],
    enlaces: [{ desde: "p", hacia: "g" }],
    salida: estado === "bien" ? ["muere Grande"] : [],
    ...(estado === "mal" && { fallo: DELETE_BASE }),
  });
  v = foto("vivo");
  const g = new Grabador<FotoPoli>(() => v);
  g.paso(
    0,
    () => {},
    "`p` es un puntero a la base, y el objeto es una `Grande` con un vector dentro.",
  );
  g.pregunta(1, {
    pregunta:
      "`Malo` no tiene destructor virtual. ¿Corre `~Grande` al destruir `p`?",
    opciones: opciones([
      ["si", "Sí: `unique_ptr` sabe qué tipo creó"],
      ["no", "No: `delete` usa el tipo del puntero"],
    ]),
    pista: "`unique_ptr<Malo>` llama a `delete` sobre un `Malo*`.",
    acierto:
      "Comportamiento indefinido. Medido: `~Grande` no corrió y clang no avisó, ni con `-Wall -Wextra`.",
    respuesta: () => "no",
  });
  g.paso(
    1,
    () => {
      v = foto("mal");
    },
    "Comportamiento indefinido. Medido: `~Grande` no corrió, y clang no avisó ni con `-Wall -Wextra`. Lo típico es perder `datos`, pero la norma no promete nada.",
  );
  g.paso(
    2,
    () => {
      v = foto("bien");
    },
    "Con `virtual ~Bueno()`, el destructor también pasa por la tabla.",
  );
  return mismo(g.pasos, [
    "struct Grande : Malo { std::vector<int> datos; };",
    "std::unique_ptr<Malo> p = std::make_unique<Grande>();",
    "struct Bueno { virtual ~Bueno() = default; };",
  ]);
}

export const CAPITULOS = {
  despacho: pasosDespacho,
  tamano: pasosTamano,
  regla: pasosRegla,
  firma: pasosFirma,
  constructor: pasosConstructor,
  rebanado: pasosRebanado,
  destructor: pasosDestructor,
};
export type CapituloGuiado = keyof typeof CAPITULOS;

export type Tipo = "Base" | "Deriv";
export const FUNCIONES = ["quien", "fija"] as const;
export type Fn = (typeof FUNCIONES)[number];

const BAJA: Fallo = {
  id: "baja",
  titulo:
    "cannot initialize a variable of type 'Deriv *' with an rvalue of type 'Base *'",
  norma: "[conv.ptr]",
};

export const inicioLibre = () => fotoCadena({});

export function probar(puntero: Tipo, objeto: Tipo, fn: Fn) {
  const declarado = puntero === "Base" ? BASE : DERIV;
  const real = objeto === "Base" ? BASE : DERIV;
  const codigo = [`${objeto} o;`, `${puntero}* p = &o;`, `p->${fn}();`];
  const nombre: Ficha = { id: "p", titulo: "p", lineas: [`${puntero}*`] };
  const ficha: Ficha = { id: "o", titulo: objeto, lineas: ["vptr"] };
  if (puntero === "Deriv" && objeto === "Base")
    return {
      logros: ["baja"],
      paso: {
        texto: "Una `Base` no tiene la parte de `Deriv`: no compila.",
        lineas: [1],
        codigo,
        foto: fotoCadena({ nombre, objeto: ficha, fallo: BAJA }),
      } satisfies PasoPoli,
    };
  const r = resolver(declarado, real, fn);
  const salida = [hace(r.corre, REGLA)];
  const logros: string[] = [];
  if (r.virtual && puntero !== objeto) logros.push("tipo-real");
  if (!r.virtual && puntero !== objeto) logros.push("oculta");
  return {
    logros,
    paso: {
      texto: r.virtual
        ? "Es virtual: decide el objeto, por su tabla."
        : "No es virtual: decide el tipo declarado, sin mirar el objeto.",
      lineas: [2],
      codigo,
      foto: fotoCadena({
        nombre,
        objeto: ficha,
        ...(r.virtual && { clase: real, lee: r.corre }),
        corre: r.corre,
        salida,
      }),
    } satisfies PasoPoli,
  };
}
