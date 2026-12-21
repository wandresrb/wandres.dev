import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import type { Enlace, FotoFichas, Zona } from "./cpp-fichas";
import { Grabador, responderPorSalida, type PasoTraza } from "./cpp-traza";

export interface FotoTubo extends FotoFichas {
  salida: readonly string[];
}
export type PasoTubo = PasoTraza<FotoTubo>;

class Tope extends Error {}

interface Suceso {
  etapa: string;
  texto: string;
  linea?: string;
}

type Avisar = (s: Suceso) => void;

interface Nivel {
  inicio(): void;
  fin(): boolean;
  leer(): number;
  avanzar(): void;
}

class Fuente implements Nivel {
  pos = 0;
  constructor(
    readonly valores: readonly number[] | undefined,
    readonly desde = 1,
  ) {}
  inicio() {
    this.pos = 0;
  }
  fin() {
    return this.valores !== undefined && this.pos >= this.valores.length;
  }
  leer() {
    return this.valores ? this.valores[this.pos]! : this.desde + this.pos;
  }
  avanzar() {
    this.pos += 1;
  }
}

class Filtro implements Nivel {
  constructor(
    private base: Nivel,
    private id: string,
    private pred: (x: number) => boolean,
    private avisar: Avisar,
    private eco: string | undefined,
  ) {}
  private buscar() {
    while (!this.base.fin()) {
      const x = this.base.leer();
      const pasa = this.pred(x);
      this.avisar({
        etapa: this.id,
        texto: `${x} ${pasa ? "pasa" : "no pasa"}`,
        ...(this.eco && { linea: `${this.eco} ${x}` }),
      });
      if (pasa) return;
      this.base.avanzar();
    }
  }
  inicio() {
    this.base.inicio();
    this.buscar();
  }
  fin() {
    return this.base.fin();
  }
  leer() {
    return this.base.leer();
  }
  avanzar() {
    this.base.avanzar();
    this.buscar();
  }
}

class Transformar implements Nivel {
  constructor(
    private base: Nivel,
    private id: string,
    private fn: (x: number) => number,
    private avisar: Avisar,
    private eco: string | undefined,
  ) {}
  inicio() {
    this.base.inicio();
  }
  fin() {
    return this.base.fin();
  }
  leer() {
    const x = this.base.leer();
    const y = this.fn(x);
    this.avisar({
      etapa: this.id,
      texto: `${x} da ${y}`,
      ...(this.eco && { linea: `${this.eco} ${x}` }),
    });
    return y;
  }
  avanzar() {
    this.base.avanzar();
  }
}

class Tomar implements Nivel {
  private resto = 0;
  constructor(
    private base: Nivel,
    private id: string,
    private n: number,
    private avisar: Avisar,
  ) {}
  inicio() {
    this.resto = this.n;
    this.base.inicio();
  }
  fin() {
    return this.resto === 0 || this.base.fin();
  }
  leer() {
    return this.base.leer();
  }
  avanzar() {
    this.base.avanzar();
    this.resto -= 1;
    this.avisar({ etapa: this.id, texto: `quedan ${this.resto}` });
  }
}

class TomarMientras implements Nivel {
  constructor(
    private base: Nivel,
    private id: string,
    private pred: (x: number) => boolean,
    private avisar: Avisar,
  ) {}
  inicio() {
    this.base.inicio();
  }
  fin() {
    if (this.base.fin()) return true;
    const x = this.base.leer();
    const para = !this.pred(x);
    this.avisar({
      etapa: this.id,
      texto: para ? `${x}: termina` : `${x} sigue`,
    });
    return para;
  }
  leer() {
    return this.base.leer();
  }
  avanzar() {
    this.base.avanzar();
  }
}

export type Etapa =
  | {
      tipo: "filter";
      nombre?: string;
      eco?: string;
      pred: (x: number) => boolean;
      codigo: string;
    }
  | {
      tipo: "transform";
      nombre?: string;
      eco?: string;
      fn: (x: number) => number;
      codigo: string;
    }
  | { tipo: "take"; n: number }
  | { tipo: "take_while"; pred: (x: number) => boolean; codigo: string };

export interface Tuberia {
  fuente: { nombre: string; valores?: readonly number[]; desde?: number };
  etapas: readonly Etapa[];
  creada?: string;
  limite?: number;
  cuentaFiltros?: boolean;
}

const nombreEtapa = (e: Etapa) =>
  e.tipo === "take"
    ? `take(${e.n})`
    : e.tipo === "take_while"
      ? "take_while"
      : e.tipo;

const textoEtapa = (e: Etapa) =>
  e.tipo === "take"
    ? `std::views::take(${e.n})`
    : `std::views::${e.tipo}(${e.codigo})`;

export const codigoTuberia = (t: Tuberia) => [
  `auto r = ${t.fuente.nombre}`,
  ...t.etapas.map((e) => `    | ${textoEtapa(e)}`),
  'for (int x : r) std::println("sale {}", x);',
];

export interface Corrida {
  pasos: PasoTubo[];
  salida: string[];
  tope: boolean;
  filtros: number;
  repetidos: boolean;
  miradas: number;
}

export function correr(t: Tuberia): Corrida {
  const limite = t.limite ?? 200;
  const salida: string[] = [];
  const pasos: PasoTubo[] = [];
  const ids = t.etapas.map((_, k) => `e${k}`);
  const estado = new Map<string, string>();
  const llamadas = new Map<string, number>();
  let activa = "";
  let hechas = 0;
  let filtros = 0;
  let repetidos = false;
  const vistos = new Set<string>();
  const fuente = new Fuente(t.fuente.valores, t.fuente.desde);

  const verFuente = () => {
    if (fuente.valores)
      return fuente.valores
        .map((x, k) => (k === fuente.pos ? `[${x}]` : String(x)))
        .join(" ");
    return `… [${fuente.leer()}] …`;
  };
  const foto = (): FotoTubo => {
    const carta = (id: string, titulo: string, lineas: string[]) => ({
      id,
      titulo,
      lineas: lineas.length ? lineas : ["sin pedir nada"],
      estado: activa === id ? ("nueva" as const) : ("base" as const),
    });
    const zonas: Zona[] = [
      {
        id: "z-fuente",
        titulo: "Datos",
        fichas: [carta("fuente", t.fuente.nombre, [verFuente()])],
      },
      ...t.etapas.map((e, k) => ({
        id: `z-${k}`,
        titulo: nombreEtapa(e),
        fichas: [
          carta(
            ids[k]!,
            e.tipo === "filter" ||
              e.tipo === "transform" ||
              e.tipo === "take_while"
              ? ("nombre" in e && e.nombre) || e.tipo
              : "cuenta",
            estado.get(ids[k]!) ? [estado.get(ids[k]!)!] : [],
          ),
        ],
      })),
      {
        id: "z-for",
        titulo: "for",
        fichas: [
          carta(
            "for",
            "tira de arriba",
            estado.get("for") ? [estado.get("for")!] : [],
          ),
        ],
      },
    ];
    const orden = ["fuente", ...ids, "for"];
    const enlaces: Enlace[] = orden.slice(1).map((id, k) => ({
      desde: orden[k]!,
      hacia: id,
    }));
    return { zonas, enlaces, salida: [...salida] };
  };
  const paso = (lineas: readonly number[], texto: string) =>
    pasos.push({ texto, lineas, foto: foto() });

  const avisar: Avisar = (s) => {
    hechas += 1;
    activa = s.etapa;
    estado.set(s.etapa, s.texto);
    if (s.linea) salida.push(s.linea);
    llamadas.set(s.etapa, (llamadas.get(s.etapa) ?? 0) + 1);
    const k = ids.indexOf(s.etapa);
    const e = t.etapas[k]!;
    if (e.tipo === "filter") filtros += 1;
    if (e.tipo === "transform") {
      const clave = `${s.etapa}:${s.texto}`;
      if (vistos.has(clave)) repetidos = true;
      vistos.add(clave);
    }
    paso([k + 1], `\`${nombreEtapa(e)}\`: ${s.texto}.`);
    if (hechas >= limite) throw new Tope();
  };

  let base: Nivel = fuente;
  t.etapas.forEach((e, k) => {
    const id = ids[k]!;
    if (e.tipo === "filter") base = new Filtro(base, id, e.pred, avisar, e.eco);
    else if (e.tipo === "transform")
      base = new Transformar(base, id, e.fn, avisar, e.eco);
    else if (e.tipo === "take") base = new Tomar(base, id, e.n, avisar);
    else base = new TomarMientras(base, id, e.pred, avisar);
  });

  const lineaFor = t.etapas.length + 1;
  if (t.creada) salida.push(t.creada);
  paso(
    [0],
    t.creada
      ? "La tubería ya existe, y ninguna de tus funciones ha corrido."
      : "Crear la tubería no llama a nada.",
  );
  let tope = false;
  try {
    activa = "for";
    paso([lineaFor], "El `for` pide `begin()`, y eso baja por la cadena.");
    base.inicio();
    while (!base.fin()) {
      const x = base.leer();
      activa = "for";
      estado.set("for", `sale ${x}`);
      salida.push(`sale ${x}`);
      paso([lineaFor], `El valor llegó arriba: el \`for\` imprime ${x}.`);
      activa = "for";
      paso([lineaFor], "`++it` baja por la cadena y pide el siguiente.");
      base.avanzar();
    }
    activa = "for";
    paso([lineaFor], "La tubería dice que terminó.");
  } catch (e) {
    if (!(e instanceof Tope)) throw e;
    tope = true;
    activa = "fuente";
    paso(
      [lineaFor],
      `Sigue buscando. La escena corta aquí, tras ${limite} llamadas; el programa no terminaría nunca.`,
    );
  }
  return {
    pasos,
    salida,
    tope,
    filtros,
    repetidos,
    miradas: fuente.pos,
  };
}

const filtra: Etapa = {
  tipo: "filter",
  nombre: "es_par",
  eco: "filtra",
  pred: (x) => x % 2 === 0,
  codigo: "filtra",
};
const cuadra: Etapa = {
  tipo: "transform",
  nombre: "cuadra",
  eco: "cuadra",
  fn: (x) => x * x,
  codigo: "cuadra",
};

export const PROGRAMAS = {
  perezosa: (valores: readonly number[]): Tuberia => ({
    fuente: { nombre: "v", valores },
    etapas: [filtra, cuadra],
    creada: "creada",
  }),
  orden: (valores: readonly number[]): Tuberia => ({
    fuente: { nombre: "v", valores },
    etapas: [cuadra, filtra],
  }),
  conTake: (valores: readonly number[]): Tuberia => ({
    fuente: { nombre: "v", valores },
    etapas: [filtra, cuadra, { tipo: "take", n: 1 }],
  }),
  multiplos: (divisor: number): Tuberia => ({
    fuente: { nombre: "iota(1)" },
    etapas: [
      {
        tipo: "filter",
        nombre: `múltiplo de ${divisor}`,
        pred: (x) => x % divisor === 0,
        codigo: `[&](int x) { ++n; return x % ${divisor} == 0; }`,
      },
      { tipo: "take", n: 2 },
    ],
  }),
  infinito: (): Tuberia => ({
    fuente: { nombre: "iota(0)", desde: 0 },
    etapas: [
      {
        tipo: "filter",
        nombre: "menor que 3",
        pred: (x) => x < 3,
        codigo: "menor_que_3",
      },
      { tipo: "take", n: 3 },
    ],
    limite: 12,
  }),
  mientras: (): Tuberia => ({
    fuente: { nombre: "iota(0)", desde: 0 },
    etapas: [{ tipo: "take_while", pred: (x) => x < 3, codigo: "menor_que_3" }],
  }),
};

const opciones = (l: readonly (readonly [string, string])[]) =>
  l.map(([id, texto]) => ({ id, texto }));

function preguntar(
  pasos: PasoTubo[],
  k: number,
  p: {
    pregunta: string;
    opciones: readonly (readonly [string, string])[];
    pista: string;
    acierto: string;
  },
) {
  const anterior = pasos[k - 1]!;
  pasos.splice(k, 0, {
    texto: p.acierto,
    lineas: anterior.lineas,
    foto: anterior.foto,
    predice: {
      pregunta: p.pregunta,
      opciones: opciones(p.opciones),
      pista: p.pista,
      respuesta: "",
    },
  });
}

function conCodigo(pasos: PasoTubo[], codigo: readonly string[]) {
  return pasos.map((p) => ({ ...p, codigo }));
}

const tras = (pasos: readonly PasoTubo[], linea: string) =>
  pasos.findIndex((p) => p.foto.salida.includes(linea));

const CODIGO_PEREZOSA = [
  "auto r = v",
  "    | std::views::filter(filtra)",
  "    | std::views::transform(cuadra);",
  'std::println("creada");',
  'for (int x : r) std::println("sale {}", x);',
];

function pasosPerezosa() {
  const { pasos } = correr(PROGRAMAS.perezosa([1, 2, 3, 4]));
  const lineas = pasos.map((p) =>
    p.lineas[0] === 3 ? { ...p, lineas: [4] } : p,
  );
  const primero = {
    pregunta:
      "`filtra` y `cuadra` imprimen su nombre al correr. ¿Qué sale primero?",
    opciones: [
      ["creada", "`creada`"],
      ["filtra 1", "`filtra 1`"],
    ],
    pista: "Crear la tubería solo arma un objeto.",
    acierto:
      "Hasta que el `for` pide algo, no pasa nada. Eso es **evaluación perezosa**.",
  } as const;
  const inicio = lineas[0]!;
  lineas.splice(0, 0, {
    ...inicio,
    texto: primero.acierto,
    lineas: [0],
    foto: { ...inicio.foto, salida: [] },
    predice: {
      pregunta: primero.pregunta,
      opciones: opciones(primero.opciones),
      pista: primero.pista,
      respuesta: "",
    },
  });
  preguntar(lineas, tras(lineas, "sale 4") + 1, {
    pregunta: "Salió el 4. ¿Qué se imprime ahora?",
    opciones: [
      ["cuadra 4", "`cuadra 4`"],
      ["filtra 3", "`filtra 3`"],
    ],
    pista:
      "Un valor atraviesa la tubería entera antes de que se mire el siguiente.",
    acierto:
      "Corre elemento por elemento, no por etapas. Por eso no hacen falta vectores intermedios.",
  });
  return conCodigo(responderPorSalida(lineas), CODIGO_PEREZOSA);
}

function pasosOrden() {
  const { pasos } = correr(PROGRAMAS.orden([1, 2, 3]));
  preguntar(pasos, tras(pasos, "filtra 4") + 1, {
    pregunta: "El filtro aceptó el 4. ¿Qué se imprime ahora?",
    opciones: [
      ["sale 4", "`sale 4`"],
      ["cuadra 2", "`cuadra 2`"],
    ],
    pista: "`transform` no guarda nada, y el `for` tiene que leer el valor.",
    acierto:
      "`transform` llama a tu función **cada vez** que alguien lee el valor.",
  });
  return conCodigo(responderPorSalida(pasos), [
    "auto r = v",
    "    | std::views::transform(cuadra)",
    "    | std::views::filter(es_par);",
    'for (int x : r) std::println("sale {}", x);',
  ]);
}

function pasosTake() {
  const c = correr(PROGRAMAS.multiplos(3));
  const n = c.filtros;
  const pasos = c.pasos;
  pasos.push({
    ...pasos.at(-1)!,
    texto: `\`n\` vale ${n}. Tras el último valor, el \`++\` bajó hasta \`filter\` antes de mirar la cuenta.`,
    foto: { ...pasos.at(-1)!.foto, salida: [...c.salida, `n ${n}`] },
  });
  preguntar(pasos, pasos.length - 1, {
    pregunta: "Salieron el 3 y el 6. ¿Cuánto vale `n`, las llamadas al filtro?",
    opciones: [
      ["n 6", "6"],
      ["n 9", "9"],
    ],
    pista: "Después del 6, el `for` hizo `++`. ¿Hasta dónde llegó `filter`?",
    acierto:
      "`take` no para en seco. Es lo que pide la norma, no un detalle de un compilador.",
  });
  return conCodigo(responderPorSalida(pasos), [
    "int n = 0;",
    "auto r = std::views::iota(1)",
    "    | std::views::filter([&](int x) { ++n; return x % 3 == 0; })",
    "    | std::views::take(2);",
    'for (int x : r) std::println("sale {}", x);',
  ]).map((p) => ({ ...p, lineas: p.lineas.map((l) => l + 1) }));
}

function pasosInfinito() {
  const a = correr(PROGRAMAS.infinito());
  const pasos = a.pasos;
  preguntar(pasos, tras(pasos, "sale 2") + 2, {
    pregunta:
      "Ya salieron 0, 1 y 2, y `take(3)` tiene sus tres. ¿Termina el programa?",
    opciones: [
      ["si", "Sí: `take` ya tiene sus tres"],
      ["no", "No: `filter` busca un cuarto valor que no existe"],
    ],
    pista: "Antes de mirar la cuenta corre `++`, y `++` busca el siguiente.",
    acierto:
      "Medido con un tope de cinco millones de llamadas: el predicado siguió hasta el tope.",
  });
  pasos.find((p) => p.predice)!.predice!.respuesta = a.tope ? "no" : "si";
  const b = correr(PROGRAMAS.mientras()).pasos;
  return [
    ...conCodigo(pasos, [
      "auto r = std::views::iota(0)",
      "    | std::views::filter(menor_que_3)",
      "    | std::views::take(3);",
      'for (int x : r) std::println("sale {}", x);',
    ]),
    ...conCodigo(b, [
      "auto r = std::views::iota(0)",
      "    | std::views::take_while(menor_que_3);",
      'for (int x : r) std::println("sale {}", x);',
    ]),
  ];
}

export const CAPITULOS = {
  perezosa: pasosPerezosa,
  orden: pasosOrden,
  take: pasosTake,
  infinito: pasosInfinito,
};
export type CapituloGuiado = keyof typeof CAPITULOS;

export const ADAPTADORES: Record<string, Etapa | undefined> = {
  ninguno: undefined,
  "filter(par)": {
    tipo: "filter",
    nombre: "es_par",
    pred: (x) => x % 2 === 0,
    codigo: "es_par",
  },
  "transform(x10)": {
    tipo: "transform",
    nombre: "por_10",
    fn: (x) => x * 10,
    codigo: "por_10",
  },
  "take(2)": { tipo: "take", n: 2 },
  "take_while(<4)": {
    tipo: "take_while",
    pred: (x) => x < 4,
    codigo: "menor_que_4",
  },
};

export type Origen = "v" | "iota";

export function probar(origen: Origen, nombres: readonly string[]) {
  const etapas = nombres.flatMap((n) => {
    const e = ADAPTADORES[n];
    return e ? [e] : [];
  });
  const t: Tuberia = {
    fuente:
      origen === "v"
        ? { nombre: "v", valores: [1, 2, 3, 4, 5, 6] }
        : { nombre: "iota(1)" },
    etapas,
    limite: 40,
  };
  const c = correr(t);
  const logros: string[] = [];
  if (c.tope) logros.push("sin-fin");
  if (c.repetidos) logros.push("doble");
  if (origen === "v" && !c.tope && c.miradas < 6) logros.push("temprano");
  if (origen === "iota" && !c.tope) logros.push("corta");
  return { pasos: conCodigo(c.pasos, codigoTuberia(t)), logros };
}

function escenario() {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  return { c, g };
}
const codigo = (pasos: PasoCeldas[], lineas: readonly string[]) =>
  pasos.map((p) => ({ ...p, codigo: lineas }));

function pasosCentinela() {
  const { c, g } = escenario();
  const letras = ["h", "o", "l", "a", "\\0"];
  c.tira("s", "s", letras, false);
  c.marca("s", "it", 0);
  g.paso(0, () => {}, "Una cadena de C. Nadie guardó dónde termina.");
  g.pregunta(2, {
    pregunta: "¿Hay que recorrerla entera para conseguir un iterador `end`?",
    opciones: opciones([
      ["si", "Sí: el final debe ser otro iterador"],
      ["no", "No: basta preguntar si el carácter es cero"],
    ]),
    pista: "El final solo tiene que saber responder: ¿ya terminaste?",
    acierto:
      "A ese final se le llama **centinela**, y no necesita ser del tipo del iterador.",
    respuesta: () => "no",
  });
  letras.forEach((l, k) =>
    g.paso(
      2,
      () => {
        c.marca("s", "it", k);
        c.enfocar("s", k);
        if (l === "\\0") c.cuenta("*it == 0", "sí: terminó");
        else c.cuenta("*it == 0", "no");
      },
      l === "\\0"
        ? "El centinela responde que sí. Nadie calculó la longitud."
        : `\`${l}\` no es cero: sigue.`,
    ),
  );
  return codigo(g.pasos, [
    'const char* s = "hola";',
    "struct Fin { bool operator==(const char* p) const { return *p == 0; } };",
    "for (auto it = s; it != Fin{}; ++it) usar(*it);",
  ]);
}

interface Persona {
  nombre: string;
  edad: number;
}
export const PERSONAS: readonly Persona[] = [
  { nombre: "ana", edad: 31 },
  { nombre: "beto", edad: 25 },
  { nombre: "cata", edad: 40 },
];
export const porEdad = (l: readonly Persona[]) =>
  [...l].sort((a, b) => a.edad - b.edad).map((p) => p.nombre);

function pasosProyeccion() {
  const { c, g } = escenario();
  c.tira(
    "ps",
    "ps",
    PERSONAS.map((p) => p.nombre),
    false,
  );
  g.paso(
    0,
    () => {
      c.tira(
        "edad",
        "lo que mira el algoritmo",
        PERSONAS.map((p) => p.edad),
        false,
      );
    },
    "`&Persona::edad` es la proyección: dice qué mirar de cada elemento antes de comparar.",
  );
  g.pregunta(1, {
    pregunta:
      "`std::ranges::sort(ps, {}, &Persona::edad)`. ¿Quién queda primero?",
    opciones: opciones(
      PERSONAS.map((p) => [p.nombre, `\`${p.nombre}\``] as const),
    ),
    pista: "Compara las edades, y mueve las personas.",
    acierto:
      "La menor edad va primero. Se comparan edades y se mueven personas.",
    respuesta: () => porEdad(PERSONAS)[0]!,
  });
  g.paso(
    1,
    () => {
      const final = [...PERSONAS].sort((a, b) => a.edad - b.edad);
      c.tira(
        "ps",
        "ps",
        final.map((p) => p.nombre),
        false,
      );
      c.tira(
        "edad",
        "lo que mira el algoritmo",
        final.map((p) => p.edad),
        false,
      );
      c.pintar("edad", "queda");
    },
    "El `{}` del medio es el comparador por defecto, `std::ranges::less`.",
  );
  return codigo(g.pasos, [
    'std::vector<Persona> ps{{"ana", 31}, {"beto", 25}, {"cata", 40}};',
    "std::ranges::sort(ps, {}, &Persona::edad);",
  ]);
}

export const CAPITULOS_CELDAS = {
  centinela: pasosCentinela,
  proyeccion: pasosProyeccion,
};
export type CapituloCeldas = keyof typeof CAPITULOS_CELDAS;

const SEIS = [1, 2, 3, 4, 5, 6];

export interface Muestra {
  id: string;
  codigo: string;
  entrada: readonly string[];
  salida: readonly string[];
  norma: "C++20" | "C++23" | "C++26";
  sinClang?: boolean;
  nota?: string;
}

const textos = (l: readonly (number | string)[]) => l.map(String);

export const MUESTRAS: readonly Muestra[] = [
  {
    id: "filter",
    codigo: "v | views::filter(es_par)",
    entrada: textos(SEIS),
    salida: textos(SEIS.filter((x) => x % 2 === 0)),
    norma: "C++20",
    nota: "Se queda con los que cumplen.",
  },
  {
    id: "transform",
    codigo: "v | views::transform(por_10)",
    entrada: textos(SEIS),
    salida: textos(SEIS.map((x) => x * 10)),
    norma: "C++20",
    nota: "Calcula otro valor por cada uno.",
  },
  {
    id: "take",
    codigo: "v | views::take(2)",
    entrada: textos(SEIS),
    salida: textos(SEIS.slice(0, 2)),
    norma: "C++20",
    nota: "Los primeros `n`.",
  },
  {
    id: "drop",
    codigo: "v | views::drop(2)",
    entrada: textos(SEIS),
    salida: textos(SEIS.slice(2)),
    norma: "C++20",
    nota: "Todos menos los primeros `n`.",
  },
  {
    id: "take_while",
    codigo: "v | views::take_while(menor_que_3)",
    entrada: textos(SEIS),
    salida: textos(SEIS.filter((x) => x < 3)),
    norma: "C++20",
    nota: "Hasta que falle la condición.",
  },
  {
    id: "drop_while",
    codigo: "v | views::drop_while(menor_que_3)",
    entrada: textos(SEIS),
    salida: textos(SEIS.filter((x) => x >= 3)),
    norma: "C++20",
    nota: "Desde que falle la condición.",
  },
  {
    id: "reverse",
    codigo: "v | views::reverse",
    entrada: textos(SEIS),
    salida: textos([...SEIS].reverse()),
    norma: "C++20",
    nota: "Al revés.",
  },
  {
    id: "iota",
    codigo: "views::iota(1, 4)",
    entrada: [],
    salida: textos([1, 2, 3]),
    norma: "C++20",
    nota: "Una secuencia de números, sin vector detrás.",
  },
  {
    id: "join",
    codigo: "g | views::join",
    entrada: ["[1, 2]", "[3]"],
    salida: textos([1, 2, 3]),
    norma: "C++20",
    nota: "Aplana un rango de rangos.",
  },
  {
    id: "split",
    codigo: "w | views::split(0)",
    entrada: textos([1, 0, 2, 3]),
    salida: ["[1]", "[2, 3]"],
    norma: "C++20",
    nota: "Parte por un separador.",
  },
  {
    id: "keys",
    codigo: "m | views::keys",
    entrada: ["(1, a)", "(2, b)"],
    salida: textos([1, 2]),
    norma: "C++20",
    nota: "El primero de cada par.",
  },
  {
    id: "values",
    codigo: "m | views::values",
    entrada: ["(1, a)", "(2, b)"],
    salida: ["'a'", "'b'"],
    norma: "C++20",
    nota: "El segundo de cada par.",
  },
  {
    id: "zip",
    codigo: "views::zip(a, b)",
    entrada: ["1", "2", "3"],
    salida: ["(1, 'x')", "(2, 'y')"],
    norma: "C++23",
    nota: "Recorre varios rangos en paralelo, hasta el más corto.",
  },
  {
    id: "enumerate",
    codigo: "v | views::enumerate",
    entrada: textos([7, 8]),
    salida: ["(0, 7)", "(1, 8)"],
    norma: "C++23",
    sinClang: true,
    nota: "Cada valor con su posición.",
  },
  {
    id: "chunk",
    codigo: "v | views::chunk(2)",
    entrada: textos([1, 2, 3, 4, 5]),
    salida: ["[1, 2]", "[3, 4]", "[5]"],
    norma: "C++23",
    sinClang: true,
    nota: "De a grupos.",
  },
  {
    id: "slide",
    codigo: "v | views::slide(2)",
    entrada: textos([1, 2, 3]),
    salida: ["[1, 2]", "[2, 3]"],
    norma: "C++23",
    sinClang: true,
    nota: "Una ventana que se desliza.",
  },
];

export function pasoMuestra(id: string): PasoCeldas {
  const m = MUESTRAS.find((x) => x.id === id)!;
  const c = new Cinta();
  if (m.entrada.length) c.tira("in", "entra", m.entrada, false);
  c.tira("out", "sale", m.salida, false);
  c.pintar("out", "queda");
  const aviso = m.sinClang
    ? " Apple clang 21 no lo trae: este resultado sale de su definición, no de correrlo."
    : "";
  return {
    texto: `${m.nota} ${m.norma}.${aviso}`,
    lineas: [0],
    foto: c.foto(),
    codigo: [m.codigo],
  };
}
