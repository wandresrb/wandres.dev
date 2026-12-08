import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export type Grafo = Readonly<Record<string, readonly string[]>>;

export interface Orden {
  rondas: string[][];
  atascados: string[];
}

export function ordenar(g: Grafo): Orden {
  const hechos = new Set<string>();
  const pendientes = new Set(Object.keys(g));
  const rondas: string[][] = [];
  for (;;) {
    const listos = [...pendientes].filter((m) =>
      g[m]!.every((i) => hechos.has(i)),
    );
    if (!listos.length) break;
    for (const m of listos) {
      hechos.add(m);
      pendientes.delete(m);
    }
    rondas.push(listos);
  }
  return { rondas, atascados: [...pendientes] };
}

export function importadores(g: Grafo, m: string) {
  const r = new Set([m]);
  let crece = true;
  while (crece) {
    crece = false;
    for (const [q, imports] of Object.entries(g))
      if (!r.has(q) && imports.some((i) => r.has(i))) {
        r.add(q);
        crece = true;
      }
  }
  return ordenar(g)
    .rondas.flat()
    .filter((x) => r.has(x));
}

export type Cambio = "cuerpo" | "interfaz" | "plantilla";

export const CAMBIOS: readonly { id: Cambio; texto: string }[] = [
  { id: "cuerpo", texto: "un cuerpo en la implementación" },
  { id: "interfaz", texto: "una firma exportada" },
  { id: "plantilla", texto: "el cuerpo de una plantilla exportada" },
];

export function recompila(g: Grafo, m: string, c: Cambio) {
  return c === "cuerpo" ? [m] : importadores(g, m);
}

export const CUATRO: Grafo = {
  texto: [],
  protocolo: ["texto"],
  red: ["protocolo"],
  app: ["red", "texto"],
};

const conUtil: Grafo = { ...CUATRO, util: [] };

const ficha = (g: Grafo, id: string) => ({
  id,
  titulo: id,
  lineas: [g[id]!.length ? `import ${g[id]!.join(", ")}` : "no importa nada"],
});

const codigoDe = (g: Grafo) =>
  Object.entries(g).map(([m, i]) =>
    [`export module ${m};`, ...i.map((x) => `import ${x};`)].join(" "),
  );

const lineaDe = (g: Grafo, m: string) => Object.keys(g).indexOf(m);

function mesaDe(g: Grafo) {
  const m = new Mesa([
    ["espera", "Esperan su import"],
    ["compila", "Compilando"],
    ["hecho", "BMI listo"],
  ]);
  for (const id of Object.keys(g)) m.poner("espera", ficha(g, id));
  for (const [q, imports] of Object.entries(g))
    for (const i of imports) m.enlazar(q, i);
  return m;
}

function construir(g: Grafo, m: Mesa) {
  const { rondas, atascados } = ordenar(g);
  rondas.forEach((ronda, k) => {
    m.g.paso(
      ronda.map((x) => lineaDe(g, x)),
      () => {
        for (const x of ronda) m.mover(x, "compila", { estado: "nueva" });
      },
      ronda.length > 1
        ? `Ronda ${k + 1}: ${ronda.map((x) => `\`${x}\``).join(" y ")} a la vez, porque no dependen entre sí.`
        : `Ronda ${k + 1}: \`${ronda[0]}\` ya tiene lo que importa.`,
    );
    m.g.paso(
      ronda.map((x) => lineaDe(g, x)),
      () => {
        for (const x of ronda)
          m.mover(x, "hecho", { estado: undefined, etiqueta: "BMI listo" });
      },
      ronda.length > 1
        ? "Sus BMI ya existen."
        : `El BMI de \`${ronda[0]}\` ya existe.`,
    );
  });
  if (atascados.length)
    m.g.paso(
      atascados.map((x) => lineaDe(g, x)),
      () => {
        for (const x of atascados)
          m.marcar(x, { estado: "error", etiqueta: "espera para siempre" });
        m.fallo = {
          id: "ciclo",
          titulo: `Ciclo de importación: ${atascados.join(", ")}`,
          norma: "[module.import]",
        };
      },
      "Ninguno de estos puede empezar: cada uno espera el BMI de otro. Ningún orden funciona, y es un error.",
    );
  return { rondas, atascados };
}

function orden(): Capitulo {
  const m = mesaDe(CUATRO);
  m.g.paso(
    [0, 1, 2, 3],
    () => {},
    "Para compilar algo con `import red;`, el BMI de `red` debe existir. Una flecha va de quien importa a lo importado: forman un **grafo de dependencias**.",
  );
  const { rondas } = ordenar(CUATRO);
  m.g.pregunta(0, {
    pregunta: "¿Cuál se puede compilar primero?",
    opciones: opciones(Object.keys(CUATRO).map((x) => [x, `\`${x}\``])),
    respuesta: () => rondas[0]![0]!,
    pista: "Busca el módulo del que no sale ninguna flecha.",
    acierto: "El que no importa nada.",
  });
  construir(CUATRO, m);
  m.g.paso(
    [0, 1, 2, 3],
    () => {},
    "`texto`, `protocolo`, `red`, `app`: es un **orden topológico**, el de Algoritmos. Antes de los módulos, cada `.cpp` se compilaba sin esperar a nadie.",
  );
  return m.capitulo(codigoDe(CUATRO));
}

function paralelo(): Capitulo {
  const m = mesaDe(conUtil);
  const { rondas } = ordenar(conUtil);
  m.g.paso(
    4,
    () => {},
    "Llega `util`, que nadie importa y que no importa nada.",
  );
  m.g.pregunta(4, {
    pregunta: "¿Cuándo se puede compilar `util`?",
    opciones: opciones([
      ["cualquiera", "Cuando sea: en paralelo con cualquiera"],
      ["ultimo", "Al final"],
      ["primero", "Antes que todos"],
    ]),
    respuesta: () => (conUtil.util!.length === 0 ? "cualquiera" : "ultimo"),
    pista: "No hay ninguna flecha que salga de `util` ni que llegue a él.",
    acierto: "Sin flechas, sin espera.",
  });
  construir(conUtil, m);
  m.g.paso(
    [],
    () => {},
    `Con varios núcleos son ${rondas.length} rondas para ${Object.keys(conUtil).length} módulos. La cadena larga de flechas fija el mínimo.`,
  );
  return m.capitulo(codigoDe(conUtil));
}

function pintarCambio(m: Mesa, g: Grafo, mod: string, c: Cambio) {
  const r = recompila(g, mod, c);
  for (const x of Object.keys(g)) {
    if (r.includes(x))
      m.mover(x, "compila", {
        estado: "error",
        etiqueta:
          x === mod && c === "cuerpo" ? "solo esta unidad" : "se recompila",
      });
    else m.mover(x, "hecho", { estado: undefined, etiqueta: "sigue igual" });
  }
}

function cambio(): Capitulo {
  const m = new Mesa([
    ["compila", "Se recompila"],
    ["hecho", "Sigue igual"],
  ]);
  for (const id of Object.keys(CUATRO)) m.poner("hecho", ficha(CUATRO, id));
  for (const [q, imports] of Object.entries(CUATRO))
    for (const i of imports) m.enlazar(q, i);
  const texto = (mod: string, c: Cambio) => {
    const r = recompila(CUATRO, mod, c);
    return r.length === 1 && c === "cuerpo"
      ? "Un cuerpo en una unidad de implementación no cambia el BMI: se recompila esa unidad y nadie más."
      : `Cambió el BMI de \`${mod}\`. Se recompila ${r.map((x) => `\`${x}\``).join(", ")}.`;
  };
  m.g.pregunta(2, {
    pregunta:
      "Cambias el cuerpo de una función en la implementación de `red`. ¿Qué se recompila?",
    opciones: opciones([
      ["uno", "Esa unidad"],
      ["sube", "`red` y `app`"],
    ]),
    respuesta: () =>
      recompila(CUATRO, "red", "cuerpo").length === 1 ? "uno" : "sube",
    pista: "Lo que decide es si cambió el BMI, y el BMI sale de la interfaz.",
    acierto: "El BMI sigue igual.",
  });
  m.g.paso(
    2,
    () => pintarCambio(m, CUATRO, "red", "cuerpo"),
    texto("red", "cuerpo"),
  );
  m.g.pregunta(1, {
    pregunta:
      "Ahora cambias una firma exportada de `protocolo`. `app` no lo importa de forma directa. ¿Se recompila `app`?",
    opciones: opciones([
      ["si", "Sí"],
      ["no", "No"],
    ]),
    respuesta: () =>
      recompila(CUATRO, "protocolo", "interfaz").includes("app") ? "si" : "no",
    pista:
      "Sigue las flechas hacia arriba: `app` importa `red`, y `red` importa `protocolo`.",
    acierto:
      "El cambio sube por todos los que dependen, de forma directa o indirecta.",
  });
  m.g.paso(
    1,
    () => pintarCambio(m, CUATRO, "protocolo", "interfaz"),
    texto("protocolo", "interfaz"),
  );
  m.g.paso(
    0,
    () => pintarCambio(m, CUATRO, "texto", "interfaz"),
    "En `texto`, la base, son los cuatro. Quienes dependen de un módulo, directa o indirectamente, se llaman su **cierre transitivo**.",
  );
  m.g.paso(
    3,
    () => pintarCambio(m, CUATRO, "app", "interfaz"),
    "Y en `app`, la cima, solo `app`.",
  );
  m.g.pregunta(1, {
    pregunta:
      "Una plantilla exportada debe tener su cuerpo en la interfaz, porque quien importa genera su versión. Tocas ese cuerpo en `protocolo`. ¿Se recompila `red`?",
    opciones: opciones([
      ["si", "Sí"],
      ["no", "No: solo cambió un cuerpo"],
    ]),
    respuesta: () =>
      recompila(CUATRO, "protocolo", "plantilla").includes("red") ? "si" : "no",
    pista: "Ese cuerpo está en la interfaz, y la interfaz produce el BMI.",
    acierto: "Ese cuerpo es parte del BMI.",
  });
  m.g.paso(
    1,
    () => pintarCambio(m, CUATRO, "protocolo", "plantilla"),
    "Y otro detalle: una función definida dentro de una clase **no** es `inline` de manera implícita si la clase pertenece a un módulo con nombre. `inline` permitía repetirla en cada archivo, y aquí hay una sola definición.",
  );
  return m.capitulo(codigoDe(CUATRO));
}

export const CICLO: Grafo = { a: ["b"], b: ["a"] };
export const SIN_CICLO: Grafo = { comun: [], a: ["comun"], b: ["comun"] };

function ciclo(): Capitulo {
  const m = mesaDe(CICLO);
  m.g.paso([0, 1], () => {}, "`a` usa algo de `b`, y `b` usa algo de `a`.");
  m.g.pregunta([0, 1], {
    pregunta: "¿Qué se compila primero?",
    opciones: opciones([
      ["a", "`a`"],
      ["b", "`b`"],
      ["ninguno", "Ninguno: cada uno necesita el BMI del otro"],
    ]),
    respuesta: () => ordenar(CICLO).rondas[0]?.[0] ?? "ninguno",
    pista: "Para que exista el BMI de `a`, hace falta el de `b`, y al revés.",
    acierto: "No hay por dónde empezar.",
  });
  construir(CICLO, m);
  const arreglo = mesaDe(SIN_CICLO);
  m.g.paso(
    [],
    () => {},
    "Con cabeceras, un ciclo se salvaba con declaraciones adelantadas. Aquí hay que romperlo.",
  );
  const pasos = [...m.g.pasos];
  const codigo = codigoDe(CICLO);
  arreglo.g.paso([0], () => {}, "Lo común sale a un tercer módulo.");
  construir(SIN_CICLO, arreglo);
  const tercero = codigoDe(SIN_CICLO);
  return {
    pasos: [
      ...pasos,
      ...arreglo.g.pasos.map((p) => ({ ...p, codigo: tercero })),
    ],
    codigo,
  };
}

export interface Fuente {
  nombre: string;
  lineas: readonly string[];
}

export const FUENTES: readonly Fuente[] = [
  {
    nombre: "red.cppm",
    lineas: [
      "export module red;",
      "#ifdef CON_TLS",
      "import tls;",
      "#endif",
      "import protocolo;",
    ],
  },
  { nombre: "protocolo.cppm", lineas: ["export module protocolo;"] },
  { nombre: "tls.cppm", lineas: ["export module tls;"] },
];

export function escanear(f: Fuente, definidas: readonly string[]) {
  let vivo = true;
  const necesita: string[] = [];
  let provee = "";
  for (const l of f.lineas) {
    const si = /^#ifdef (\w+)$/.exec(l);
    if (si) vivo = definidas.includes(si[1]!);
    else if (l === "#endif") vivo = true;
    else if (!vivo) continue;
    else if (l.startsWith("export module ")) provee = l.slice(14, -1);
    else if (l.startsWith("import ")) necesita.push(l.slice(7, -1));
  }
  return { provee, necesita };
}

function escaneo(): Capitulo {
  const m = new Mesa([
    ["fuente", "red.cppm"],
    ["sale", "Lo que escribe el escaneo"],
  ]);
  const red = FUENTES[0]!;
  m.poner("fuente", { id: "red", titulo: "red.cppm", lineas: red.lineas });
  m.g.paso(
    [1, 2, 3],
    () => {},
    "¿Quién conoce el grafo? Está escrito dentro de los archivos, en sus `import`.",
  );
  const sinTls = escanear(red, []);
  m.g.pregunta([1, 2, 3], {
    pregunta: "Sin definir `CON_TLS`, ¿`red` importa `tls`?",
    opciones: opciones([
      ["no", "No: el preprocesador borra esa línea"],
      ["si", "Sí: la línea está en el archivo"],
    ]),
    respuesta: () => (sinTls.necesita.includes("tls") ? "si" : "no"),
    pista: "`#ifdef` se resuelve antes de compilar.",
    acierto: "Un `import` no se puede ver sin preprocesar.",
  });
  for (const definidas of [[], ["CON_TLS"]]) {
    const e = escanear(red, definidas);
    m.g.paso(
      4,
      () => {
        const id = `e${definidas.length}`;
        m.poner("sale", {
          id,
          titulo: definidas.length ? "con -DCON_TLS" : "sin banderas",
          lineas: [`provee ${e.provee}`, `necesita ${e.necesita.join(", ")}`],
          estado: "nueva",
        });
      },
      definidas.length
        ? "Con otra bandera, otro grafo. Por eso el build pregunta al compilador."
        : "El compilador **escanea** cada archivo y escribe qué provee y qué necesita, en el formato común P1689.",
    );
  }
  m.g.paso(
    4,
    () => {},
    "Un sistema de build de los de siempre fijaba el orden antes de compilar nada. Ninja ganó *dyndep* para descubrir dependencias durante la construcción, y por eso el soporte tardó años después de 2020.",
  );
  return m.capitulo(red.lineas);
}

export const CAPITULOS_GRAFO = {
  orden,
  paralelo,
  cambio,
  ciclo,
  escaneo,
} as const;

export type CapituloGrafo = keyof typeof CAPITULOS_GRAFO;

export function probarGrafo(g: Grafo) {
  const m = mesaDe(g);
  m.g.paso([], () => {}, "Así queda tu grafo. Compilamos.");
  const { rondas, atascados } = construir(g, m);
  const logros = new Set<string>();
  if (atascados.length) logros.add("ciclo");
  if (!atascados.length && rondas.length <= 2) logros.add("plano");
  return { ...m.capitulo(codigoDe(g)), logros };
}

export function probarCambio(g: Grafo, mod: string, c: Cambio) {
  const m = new Mesa([
    ["compila", "Se recompila"],
    ["hecho", "Sigue igual"],
  ]);
  for (const id of Object.keys(g)) m.poner("hecho", ficha(g, id));
  for (const [q, imports] of Object.entries(g))
    for (const i of imports) m.enlazar(q, i);
  const logros = new Set<string>();
  if (ordenar(g).atascados.length) {
    m.g.paso([], () => {}, "Primero quita el ciclo: ese grafo no compila.");
    return { ...m.capitulo(codigoDe(g)), logros };
  }
  m.g.paso(
    lineaDe(g, mod),
    () => pintarCambio(m, g, mod, c),
    `Cambias ${CAMBIOS.find((x) => x.id === c)!.texto} en \`${mod}\`.`,
  );
  const r = recompila(g, mod, c);
  if (r.length === Object.keys(g).length) logros.add("todos");
  if (c !== "cuerpo" && r.length === 1) logros.add("nadie");
  return { ...m.capitulo(codigoDe(g)), logros };
}
