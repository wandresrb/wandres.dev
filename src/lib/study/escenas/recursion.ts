import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export interface Lugar {
  x: number;
  fila: number;
}

export function colocarArbol<N>(
  raiz: N,
  hijos: (n: N) => readonly N[],
  id: (n: N) => string,
) {
  const lugares = new Map<string, Lugar>();
  let hojas = 0;
  let hondura = 0;
  const visitar = (n: N, fila: number): number => {
    hondura = Math.max(hondura, fila + 1);
    const propios = hijos(n);
    let x: number;
    if (propios.length === 0) {
      x = hojas;
      hojas += 1;
    } else {
      const xs = propios.map((h) => visitar(h, fila + 1));
      x = (xs[0]! + xs.at(-1)!) / 2;
    }
    lugares.set(id(n), { x, fila });
    return x;
  };
  visitar(raiz, 0);
  return { lugares, hojas, hondura };
}

const opciones = (...valores: (string | number)[]) => [
  ...new Set(valores.map(String)),
];

export const num = (v: number) => String(v).replace("-", "−");

export interface Carpeta {
  id: string;
  archivos: number;
  hijas: readonly Carpeta[];
}

const carpeta = (
  id: string,
  archivos: number,
  ...hijas: Carpeta[]
): Carpeta => ({ id, archivos, hijas });

export const CARPETA_INICIAL = carpeta(
  "A",
  2,
  carpeta("B", 1, carpeta("D", 2)),
  carpeta("C", 3),
);

export const CARPETA_HONDA = carpeta(
  "A",
  2,
  carpeta("B", 1, carpeta("D", 2, carpeta("E", 4))),
  carpeta("C", 3),
);

const MAX_CARPETAS = 9;
const MAX_HOJAS = 5;
const MAX_HONDURA = 6;
const MAX_ARCHIVOS = 9;

export function medirCarpetas(raiz: Carpeta) {
  const { hojas, hondura } = colocarArbol(
    raiz,
    (c) => c.hijas,
    (c) => c.id,
  );
  const todas = aplanar(raiz);
  return {
    hojas,
    hondura,
    carpetas: todas.length,
    archivos: todas.reduce((s, c) => s + c.archivos, 0),
  };
}

function aplanar(c: Carpeta): Carpeta[] {
  return [c, ...c.hijas.flatMap(aplanar)];
}

const cambiar = (
  c: Carpeta,
  id: string,
  f: (c: Carpeta) => Carpeta,
): Carpeta =>
  c.id === id ? f(c) : { ...c, hijas: c.hijas.map((h) => cambiar(h, id, f)) };

export type Edicion =
  { ok: true; raiz: Carpeta; nueva: string } | { ok: false; error: string };

export function agregarCarpeta(raiz: Carpeta, id: string): Edicion {
  const todas = aplanar(raiz);
  if (todas.length >= MAX_CARPETAS)
    return { ok: false, error: `Caben hasta ${MAX_CARPETAS} carpetas.` };
  const nueva = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    .split("")
    .find((l) => !todas.some((c) => c.id === l))!;
  const editada = cambiar(raiz, id, (c) => ({
    ...c,
    hijas: [...c.hijas, carpeta(nueva, 1)],
  }));
  const m = medirCarpetas(editada);
  if (m.hojas > MAX_HOJAS)
    return {
      ok: false,
      error: `Caben hasta ${MAX_HOJAS} carpetas al final de las ramas.`,
    };
  if (m.hondura > MAX_HONDURA)
    return { ok: false, error: `Caben hasta ${MAX_HONDURA} niveles.` };
  return { ok: true, raiz: editada, nueva };
}

export function agregarArchivo(raiz: Carpeta, id: string): Edicion {
  const c = aplanar(raiz).find((x) => x.id === id);
  if (c && c.archivos >= MAX_ARCHIVOS)
    return {
      ok: false,
      error: `Caben hasta ${MAX_ARCHIVOS} archivos por carpeta.`,
    };
  return {
    ok: true,
    raiz: cambiar(raiz, id, (x) => ({ ...x, archivos: x.archivos + 1 })),
    nueva: id,
  };
}

export function quitarCarpeta(raiz: Carpeta, id: string): Edicion {
  if (raiz.id === id)
    return { ok: false, error: "La carpeta de arriba no se puede quitar." };
  const sin = (c: Carpeta): Carpeta => ({
    ...c,
    hijas: c.hijas.filter((h) => h.id !== id).map(sin),
  });
  return { ok: true, raiz: sin(raiz), nueva: raiz.id };
}

export interface PasoCarpetas extends PasoDeEscena {
  fase: "entra" | "sumar" | "llama" | "recibe" | "devuelve" | "nivel" | "fin";
  activa: string | undefined;
  pila: readonly string[];
  cuentas: Readonly<Record<string, number>>;
  listas: readonly string[];
  vuelo?: { desde: string; hasta: string; valor: number } | undefined;
  total: number;
  real: number;
  fuera: readonly string[];
}

export function trazarContar(
  raiz: Carpeta,
  preguntar = false,
  piezas = false,
): PasoCarpetas[] {
  const real = medirCarpetas(raiz).archivos;
  const pasos: PasoCarpetas[] = [];
  const pila: string[] = [];
  const cuentas: Record<string, number> = {};
  const listas: string[] = [];
  const foto = (
    fase: PasoCarpetas["fase"],
    activa: string | undefined,
    texto: string,
    extra: Partial<PasoCarpetas> = {},
  ) =>
    pasos.push({
      fase,
      activa,
      texto,
      pila: [...pila],
      cuentas: { ...cuentas },
      listas: [...listas],
      total: cuentas[raiz.id] ?? 0,
      real,
      fuera: [],
      ...extra,
    });

  const contar = (c: Carpeta, madre?: Carpeta): number => {
    pila.push(c.id);
    cuentas[c.id] = c.archivos;
    foto(
      "entra",
      c.id,
      `Entra en ${c.id}: tiene ${c.archivos} archivos sueltos.`,
    );
    for (const sub of c.hijas) {
      foto(
        "llama",
        c.id,
        `${c.id} le hace la misma pregunta a ${sub.id} y espera.`,
      );
      const r = contar(sub, c);
      cuentas[c.id] = cuentas[c.id]! + r;
      foto(
        "recibe",
        c.id,
        `${sub.id} responde ${r}. ${c.id} suma: ${cuentas[c.id]! - r} + ${r} = ${cuentas[c.id]}.`,
        { vuelo: { desde: sub.id, hasta: c.id, valor: r } },
      );
    }
    listas.push(c.id);
    const quien = madre?.id;
    const ultimaDeLaRaiz =
      preguntar && quien === raiz.id && madre?.hijas.at(-1)?.id === c.id;
    const responde = cuentas[c.id]!;
    foto(
      "devuelve",
      c.id,
      c.hijas.length === 0
        ? piezas
          ? `${c.id} no entra al para cada y responde ${responde} sin llamar a nadie. Es el caso base, y no está escrito con un si ni en las primeras líneas.`
          : `${c.id} no tiene subcarpetas: responde ${responde} sin preguntarle a nadie.`
        : piezas
          ? `${c.id} combinó lo que recibió y responde ${responde}: es el paso recursivo.`
          : `${c.id} ya no tiene a quién preguntar: responde ${responde}.`,
      ultimaDeLaRaiz
        ? {
            pregunta: {
              texto: `${raiz.id} lleva ${cuentas[raiz.id]} y ${c.id} responde ${responde}. ¿Cuántos archivos hay en total?`,
              opciones: opciones(
                responde,
                cuentas[raiz.id]! + responde,
                cuentas[raiz.id]!,
              ),
              respuesta: String(cuentas[raiz.id]! + responde),
              pista: "Cada carpeta suma lo suyo y lo que le responden.",
            },
          }
        : {},
    );
    pila.pop();
    return responde;
  };
  const total = contar(raiz);
  foto(
    "fin",
    undefined,
    piezas
      ? "Lo que importa es que exista un camino por el que la función responde sin llamarse."
      : `${raiz.id} responde ${total}: todos los archivos, sin importar cuántos niveles haya.`,
    { total },
  );
  return pasos;
}

export function trazarBucles(raiz: Carpeta): PasoCarpetas[] {
  const real = medirCarpetas(raiz).archivos;
  const pasos: PasoCarpetas[] = [];
  const listas: string[] = [];
  let total = 0;
  const foto = (
    fase: PasoCarpetas["fase"],
    activa: string | undefined,
    texto: string,
    fuera: readonly string[] = [],
  ) =>
    pasos.push({
      fase,
      activa,
      texto,
      pila: [],
      cuentas: {},
      listas: [...listas],
      total,
      real,
      fuera,
    });
  const mirar = (c: Carpeta, nivel: number) => {
    total += c.archivos;
    listas.push(c.id);
    foto(
      "nivel",
      c.id,
      `Bucle ${nivel}: ${c.id} tiene ${c.archivos}. El total va en ${total}.`,
    );
  };
  mirar(raiz, 0);
  for (const sub of raiz.hijas) {
    mirar(sub, 1);
    for (const sub2 of sub.hijas) mirar(sub2, 2);
  }
  const fuera = aplanar(raiz)
    .filter((c) => !listas.includes(c.id))
    .map((c) => c.id);
  foto(
    "fin",
    undefined,
    fuera.length > 0
      ? `Contó ${total} de ${real}. Faltó ${fuera.join(", ")}: no hay un bucle para ese nivel. ¿Cuántos bucles escribes si no sabes cuántos niveles hay?`
      : `Contó ${total} de ${real}: acierta con tres niveles. Elige la carpeta más honda y métele una carpeta dentro.`,
    fuera,
  );
  return pasos;
}

export type ProblemaBase = "suma" | "producto" | "mayor";

export interface PasoBase extends PasoDeEscena {
  fase: "baja" | "base" | "sube" | "fin";
  a: readonly number[];
  problema: ProblemaBase;
  i: number;
  ultimo: number;
  respuestas: readonly (number | undefined)[];
  cuentas: readonly (string | undefined)[];
  real: number;
}

const NOMBRES: Record<ProblemaBase, string> = {
  suma: "La suma",
  producto: "El producto",
  mayor: "El mayor valor",
};

export function basesDe(p: ProblemaBase, a: readonly number[]) {
  if (p === "suma")
    return [
      { nombre: "0", valor: 0, correcta: true },
      { nombre: "1", valor: 1, correcta: false },
    ];
  if (p === "producto")
    return [
      { nombre: "1", valor: 1, correcta: true },
      { nombre: "0", valor: 0, correcta: false },
    ];
  return [
    { nombre: "a[último]", valor: a.at(-1)!, correcta: true },
    { nombre: "0", valor: 0, correcta: false },
  ];
}

const REAL: Record<ProblemaBase, (a: readonly number[]) => number> = {
  suma: (a) => a.reduce((s, v) => s + v, 0),
  producto: (a) => a.reduce((s, v) => s * v, 1),
  mayor: (a) => Math.max(...a),
};

export const CODIGO_BASE: Record<ProblemaBase, (base: string) => string[]> = {
  suma: (b) => [
    "función suma(a, i):",
    "    si i = longitud(a):",
    `        devolver ${b}`,
    "    devolver a[i] + suma(a, i + 1)",
  ],
  producto: (b) => [
    "función producto(a, i):",
    "    si i = longitud(a):",
    `        devolver ${b}`,
    "    devolver a[i] × producto(a, i + 1)",
  ],
  mayor: (b) => [
    "función mayor(a, i):",
    "    si i = longitud(a) − 1:",
    `        devolver ${b}`,
    "    devolver máximo(a[i], mayor(a, i + 1))",
  ],
};

export function trazarBase(
  a: readonly number[],
  problema: ProblemaBase,
  base: number,
  preguntar = false,
): PasoBase[] {
  const ultimo = problema === "mayor" ? a.length - 1 : a.length;
  const real = REAL[problema](a);
  const respuestas: (number | undefined)[] = Array(a.length + 1).fill(
    undefined,
  );
  const cuentas: (string | undefined)[] = Array(a.length + 1).fill(undefined);
  const pasos: PasoBase[] = [];
  const foto = (
    fase: PasoBase["fase"],
    i: number,
    texto: string,
    pregunta?: Pregunta,
  ) =>
    pasos.push({
      fase,
      a,
      problema,
      i,
      ultimo,
      real,
      respuestas: [...respuestas],
      cuentas: [...cuentas],
      texto,
      pregunta,
    });
  const combinar = (x: number, r: number) =>
    problema === "suma"
      ? { v: x + r, c: `${num(x)} + ${num(r)}` }
      : problema === "producto"
        ? { v: x * r, c: `${num(x)} × ${num(r)}` }
        : { v: Math.max(x, r), c: `máx(${num(x)}, ${num(r)})` };

  const resolver = (i: number): number => {
    if (i === ultimo) {
      respuestas[i] = base;
      const correctas = basesDe(problema, a);
      foto(
        "base",
        i,
        problema === "mayor"
          ? `Queda un solo valor. El caso base responde ${num(base)}.`
          : `No quedan valores. El caso base responde ${num(base)}.`,
        preguntar
          ? {
              texto:
                problema === "mayor"
                  ? "Queda un solo valor. ¿Qué debe responder?"
                  : `${NOMBRES[problema]} de cero valores, ¿cuánto debe valer?`,
              opciones: correctas.map((b) => String(b.valor)),
              respuesta: String(correctas.find((b) => b.correcta)!.valor),
              pista:
                problema === "suma"
                  ? "No debe cambiar lo que se le sume después."
                  : "Piensa en qué valor deja intacto lo de arriba.",
            }
          : undefined,
      );
      return base;
    }
    foto(
      "baja",
      i,
      `Quedan ${a.length - i} ${a.length - i === 1 ? "valor" : "valores"}: separa a[${i}] = ${num(a[i]!)} y pregunta por el resto.`,
    );
    const r = resolver(i + 1);
    const { v, c } = combinar(a[i]!, r);
    respuestas[i] = v;
    cuentas[i] = c;
    foto("sube", i, `Con la respuesta de abajo: ${c} = ${num(v)}.`);
    return v;
  };

  const v = resolver(0);
  foto(
    "fin",
    0,
    v === real
      ? `Da ${num(v)}, la respuesta correcta.`
      : `Da ${num(v)} y lo correcto es ${num(real)}: el caso base se arrastró hasta arriba.`,
  );
  return pasos;
}

export interface Marco {
  id: number;
  nombre: string;
  arg: string;
  n: number;
  espera?: string | undefined;
}

export interface LineaCodigo {
  texto: string;
  clave?: string;
}

export type FasePila =
  | "receta"
  | "entra"
  | "base"
  | "llama"
  | "escribe"
  | "acumula"
  | "recibe"
  | "tope"
  | "fin-llamada"
  | "fin";

export interface PasoPila extends PasoDeEscena {
  fase: FasePila;
  linea: string | undefined;
  marcos: readonly Marco[];
  vuelo?: { valor: string; hasta: number } | undefined;
  salida: readonly { valor: string; momento: "baja" | "vuelve" }[];
  sumas: number;
  maximo: number;
  devuelto?: string | undefined;
  acumulado?: number | undefined;
  desbordo: boolean;
  visibles?: number | undefined;
}

export const TOPE_DIBUJO = 10;

class Desborde extends Error {}

class Pila {
  pasos: PasoPila[] = [];
  marcos: Marco[] = [];
  salida: PasoPila["salida"][number][] = [];
  sumas = 0;
  maximo = 0;
  acumulado: number | undefined;
  private siguiente = 1;

  constructor(private tope = Infinity) {}

  foto(
    fase: FasePila,
    linea: string | undefined,
    texto: string,
    extra: Partial<PasoPila> = {},
  ) {
    this.pasos.push({
      fase,
      linea,
      texto,
      marcos: this.marcos.map((m) => ({ ...m })),
      salida: [...this.salida],
      sumas: this.sumas,
      maximo: this.maximo,
      acumulado: this.acumulado,
      desbordo: false,
      ...extra,
    });
  }

  entrar(nombre: string, variable: string, n: number, alLlenar?: string) {
    const marco: Marco = {
      id: this.siguiente,
      nombre,
      arg: `${variable} = ${num(n)}`,
      n,
    };
    this.siguiente += 1;
    this.marcos.push(marco);
    this.maximo = Math.max(this.maximo, this.marcos.length);
    if (this.marcos.length >= this.tope) {
      this.foto("tope", "llamada", alLlenar ?? "La pila se llenó.", {
        desbordo: true,
      });
      throw new Desborde();
    }
    return marco;
  }

  salir() {
    this.marcos.pop();
  }
}

export const CODIGO_SUMA: LineaCodigo[] = [
  { texto: "función suma(a, i):" },
  { texto: "    si i = longitud(a):", clave: "si" },
  { texto: "        devolver 0", clave: "base" },
  { texto: "    devolver a[i] + suma(a, i + 1)", clave: "llamada" },
];

export function trazarSuma(
  a: readonly number[],
  preguntar = false,
): PasoPila[] {
  const p = new Pila();
  const n = a.length;
  const suma = (i: number): number => {
    const m = p.entrar("suma", "i", i);
    p.foto(
      "entra",
      "si",
      i === n
        ? `Entra suma con i = ${i}. ¿i = longitud(a)? Esta vez sí: la condición se evalúa en cada llamada.`
        : i === 0
          ? "Entra suma con i = 0 y le toca un marco. ¿i = longitud(a)? No."
          : `Entra suma con i = ${i}, en un marco nuevo: esta i es otra variable, aunque se llame igual. ¿i = longitud(a)? No.`,
    );
    if (i === n) {
      p.foto(
        "base",
        "base",
        "Caso base: no quedan valores y devuelve 0. Hasta aquí no se ha sumado nada.",
        preguntar
          ? {
              pregunta: {
                texto:
                  "Se llegó al fondo. ¿Cuántas sumas se han hecho hasta ahora?",
                opciones: opciones(0, 1, n),
                respuesta: "0",
                pista: "Cada llamada se pausó antes de poder sumar.",
              },
            }
          : {},
      );
      p.salir();
      return 0;
    }
    m.espera = `${num(a[i]!)} + ?`;
    p.foto(
      "llama",
      "llamada",
      `Necesita suma(a, ${i + 1}). Se pausa aquí, con su cuenta a medias.`,
    );
    const r = suma(i + 1);
    const v = a[i]! + r;
    m.espera = `${num(a[i]!)} + ${num(r)}`;
    p.sumas += 1;
    const abajo = i === n - 1 && n >= 2 ? a[i - 1]! : undefined;
    p.foto(
      "recibe",
      "llamada",
      `El marco de arriba desapareció. La llamada con i = ${i} recibe ${num(r)} y sigue donde estaba: ${num(a[i]!)} + ${num(r)} = ${num(v)}.`,
      {
        vuelo: { valor: num(r), hasta: m.id },
        ...(preguntar && abajo !== undefined
          ? {
              pregunta: {
                texto: `Esta llamada devolverá ${num(v)}. ¿Cuánto devolverá la de i = ${i - 1}, que espera ${num(abajo)} + ?`,
                opciones: opciones(num(v), num(abajo + v), num(abajo)),
                respuesta: num(abajo + v),
                pista: "Suma su propio valor con lo que recibe.",
              },
            }
          : {}),
      },
    );
    p.salir();
    return v;
  };
  const v = suma(0);
  p.foto(
    "fin",
    undefined,
    `suma(a, 0) devuelve ${num(v)}. Primero se bajó hasta el caso base sin sumar nada: las sumas se hicieron a la vuelta.`,
    {
      devuelto: num(v),
    },
  );
  return p.pasos;
}

export function codigoEco(antes: boolean, despues: boolean): LineaCodigo[] {
  return [
    { texto: "función eco(n):" },
    { texto: "    si n = 0:", clave: "si" },
    { texto: "        devolver", clave: "base" },
    ...(antes ? [{ texto: "    escribir n", clave: "antes" }] : []),
    { texto: "    eco(n − 1)", clave: "llamada" },
    ...(despues ? [{ texto: "    escribir n", clave: "despues" }] : []),
  ];
}

export function trazarEco(
  inicial: number,
  antes: boolean,
  despues: boolean,
  preguntar = false,
): PasoPila[] {
  const p = new Pila();
  const eco = (n: number) => {
    const m = p.entrar("eco", "n", n);
    p.foto(
      "entra",
      "si",
      `Entra eco(${n}). ¿n = 0? ${n === 0 ? "Sí." : "No."}`,
    );
    if (n === 0) {
      p.foto("base", "base", "eco(0) no escribe nada y vuelve.");
      p.salir();
      return;
    }
    if (antes) {
      p.salida.push({ valor: String(n), momento: "baja" });
      p.foto("escribe", "antes", `eco(${n}) escribe ${n} antes de llamar.`);
    }
    m.espera = `eco(${n - 1})`;
    p.foto("llama", "llamada", `eco(${n}) llama a eco(${n - 1}) y se pausa.`);
    eco(n - 1);
    m.espera = undefined;
    if (despues) {
      p.salida.push({ valor: String(n), momento: "vuelve" });
      p.foto(
        "escribe",
        "despues",
        `eco(${n}) continúa en la línea que seguía y escribe ${n}.`,
        { vuelo: { valor: "listo", hasta: m.id } },
      );
    } else {
      p.foto(
        "recibe",
        "llamada",
        `eco(${n}) continúa y no le queda nada por hacer.`,
        {
          vuelo: { valor: "listo", hasta: m.id },
        },
      );
    }
    p.salir();
  };
  eco(inicial);
  const escrito = p.salida.map((s) => s.valor).join(" ");
  p.foto(
    "fin",
    undefined,
    `Salida: ${escrito || "nada"}. Lo de antes corrió al bajar, en orden. Lo de después corrió al volver, en orden inverso: sí corre, solo que más tarde.`,
  );
  if (preguntar) {
    const de = Array.from({ length: inicial }, (_, k) => inicial - k).join(" ");
    const a = [...de.split(" ")].reverse().join(" ");
    p.pasos[0]!.pregunta = {
      texto: `Antes de correrla: ¿qué escribe eco(${inicial})?`,
      opciones: opciones(de, `${a} ${de}`, escrito),
      respuesta: escrito,
      pista: "Una línea corre al bajar y la otra corre al volver.",
    };
  }
  return p.pasos;
}

export const codigoDevolver = (con: boolean): LineaCodigo[] =>
  con
    ? CODIGO_SUMA
    : [
        { texto: "función suma_mal(a, i):" },
        { texto: "    si i = longitud(a):", clave: "si" },
        { texto: "        devolver 0", clave: "base" },
        {
          texto: "    a[i] + suma_mal(a, i + 1)  # calcula y tira",
          clave: "llamada",
        },
      ];

export function trazarDevolver(a: readonly number[], con: boolean): PasoPila[] {
  if (con) return trazarSuma(a);
  const p = new Pila();
  const n = a.length;
  const mal = (i: number): number | undefined => {
    const m = p.entrar("suma_mal", "i", i);
    p.foto("entra", "si", `Entra suma_mal con i = ${i}.`);
    if (i === n) {
      p.foto(
        "base",
        "base",
        "Caso base: devuelve 0. Este camino sí tiene devolver.",
      );
      p.salir();
      return 0;
    }
    m.espera = `${num(a[i]!)} + ?`;
    p.foto("llama", "llamada", `Necesita suma_mal(a, ${i + 1}) y se pausa.`);
    const r = mal(i + 1);
    const recibido = r === undefined ? "nada" : num(r);
    m.espera = `${num(a[i]!)} + ${recibido}`;
    p.foto(
      "recibe",
      "llamada",
      r === undefined
        ? `Recibe nada: ${num(a[i]!)} + nada no da ningún número, y tampoco devuelve nada.`
        : `Calcula ${num(a[i]!)} + ${recibido} = ${num(a[i]! + r)}. La línea no dice devolver: ese valor se pierde.`,
      {
        vuelo: { valor: recibido, hasta: m.id },
        ...(r !== undefined
          ? {
              pregunta: {
                texto: `Esta llamada calculó ${num(a[i]! + r)}. ¿Qué recibe la que la llamó?`,
                opciones: opciones(num(a[i]! + r), "nada", 0),
                respuesta: "nada",
                pista: "Solo sube lo que la línea devuelve.",
              },
            }
          : {}),
      },
    );
    p.salir();
    return undefined;
  };
  mal(0);
  p.foto(
    "fin",
    undefined,
    "Quien llamó a suma_mal(a, 0) recibe nada: la cuenta se perdió por el camino.",
    {
      devuelto: "nada",
    },
  );
  return p.pasos;
}

export type SinAcercarse = "cuenta_atras" | "mitad_mal" | "mitad";

export const CODIGO_ACERCARSE: Record<SinAcercarse, LineaCodigo[]> = {
  cuenta_atras: [
    { texto: "función cuenta_atras(n):" },
    { texto: "    si n = 0:", clave: "si" },
    { texto: "        devolver 0", clave: "base" },
    { texto: "    devolver cuenta_atras(n)  # n no cambió", clave: "llamada" },
  ],
  mitad_mal: [
    { texto: "función mitad_mal(n):" },
    { texto: "    si n = 0:", clave: "si" },
    { texto: "        devolver 0", clave: "base" },
    { texto: "    devolver 1 + mitad_mal(n − 2)", clave: "llamada" },
  ],
  mitad: [
    { texto: "función mitad(n):" },
    { texto: "    si n ≤ 0:", clave: "si" },
    { texto: "        devolver 0", clave: "base" },
    { texto: "    devolver 1 + mitad(n − 2)", clave: "llamada" },
  ],
};

export function trazarSinAcercarse(
  f: SinAcercarse,
  inicial: number,
  tope = TOPE_DIBUJO,
  preguntar = false,
): PasoPila[] {
  const p = new Pila(tope);
  const salto = f === "cuenta_atras" ? 0 : 2;
  const termina = (n: number) => (f === "mitad" ? n <= 0 : n === 0);
  const avisoTope = (n: number) =>
    `La pila se llenó con ${tope} marcos y n vale ${num(n)}: el programa se detiene. Esto se llama desbordamiento de pila.`;
  const correr = (n: number): number => {
    const m = p.entrar(f, "n", n, avisoTope(n));
    if (termina(n)) {
      p.foto("base", "base", `n = ${num(n)}: caso base, devuelve 0.`);
      p.salir();
      return 0;
    }
    m.espera = salto === 0 ? "?" : "1 + ?";
    p.foto(
      "llama",
      "llamada",
      salto === 0
        ? `n = ${num(n)} no es 0. Vuelve a llamar con el mismo n: el mismo problema.`
        : n < 0
          ? `n = ${num(n)}: ya pasó el 0 y sigue bajando.`
          : `n = ${num(n)} no es caso base. Llama con ${num(n - salto)}.`,
    );
    const r = correr(n - salto);
    const v = salto === 0 ? r : 1 + r;
    m.espera = salto === 0 ? num(r) : `1 + ${num(r)}`;
    p.foto("recibe", "llamada", `Recibe ${num(r)} y devuelve ${num(v)}.`, {
      vuelo: { valor: num(r), hasta: m.id },
    });
    p.salir();
    return v;
  };
  let termino = true;
  try {
    const v = correr(inicial);
    p.foto("fin", undefined, `Termina y devuelve ${num(v)}.`, {
      devuelto: num(v),
    });
  } catch (e) {
    if (!(e instanceof Desborde)) throw e;
    termino = false;
  }
  if (preguntar)
    p.pasos[0]!.pregunta = {
      texto: `Con n = ${num(inicial)}, ¿llega al caso base?`,
      opciones: ["Sí, llega a 0", "No, se lo salta"],
      respuesta: termino ? "Sí, llega a 0" : "No, se lo salta",
      pista: "Mira de dos en dos: ¿cae exactamente en 0?",
    };
  return p.pasos;
}

export const CODIGO_GLOBAL: LineaCodigo[] = [
  { texto: "acumulado ← 0" },
  { texto: "" },
  { texto: "función suma_global(a, i):" },
  { texto: "    si i = longitud(a):", clave: "si" },
  { texto: "        devolver", clave: "base" },
  { texto: "    acumulado ← acumulado + a[i]", clave: "acumula" },
  { texto: "    suma_global(a, i + 1)", clave: "llamada" },
];

export function trazarGlobal(a: readonly number[]): PasoPila[] {
  const p = new Pila();
  const n = a.length;
  p.acumulado = 0;
  const suma = (i: number) => {
    const m = p.entrar("suma_global", "i", i);
    if (i === n) {
      p.foto(
        "base",
        "base",
        "Caso base: no devuelve nada, el resultado quedó afuera.",
      );
      p.salir();
      return;
    }
    p.acumulado! += a[i]!;
    m.espera = "…";
    p.foto(
      "acumula",
      "acumula",
      `Con i = ${i} suma ${num(a[i]!)} a la variable de afuera: acumulado = ${num(p.acumulado!)}.`,
    );
    suma(i + 1);
    p.salir();
  };
  suma(0);
  const primera = p.acumulado;
  const total = primera * 2;
  p.foto(
    "fin-llamada",
    undefined,
    `Primera llamada: acumulado = ${num(primera)}. Es correcto.`,
    {
      pregunta: {
        texto:
          "Llamas a suma_global(a, 0) otra vez, con el mismo array. ¿Cuánto valdrá acumulado al final?",
        opciones: opciones(num(primera), num(total), 0),
        respuesta: num(total),
        pista: "Nadie vuelve a poner acumulado en 0.",
      },
    },
  );
  suma(0);
  p.foto(
    "fin",
    undefined,
    `Segunda llamada, mismo array: ${num(p.acumulado)}. El resultado depende de lo que pasó antes.`,
  );
  return p.pasos;
}

export const CODIGO_CUENTA: LineaCodigo[] = [
  { texto: "función cuenta(a, i, x):" },
  { texto: "    si i = longitud(a):", clave: "si" },
  { texto: "        devolver 0", clave: "base" },
  { texto: "    resto ← cuenta(a, i + 1, x)", clave: "llamada" },
  { texto: "    si a[i] = x:", clave: "compara" },
  { texto: "        devolver resto + 1", clave: "mas" },
  { texto: "    devolver resto", clave: "igual" },
];

export function trazarCuenta(
  a: readonly number[],
  x: number,
  preguntar = false,
): PasoPila[] {
  const p = new Pila();
  const n = a.length;
  if (preguntar) {
    const frase = "Cuántas x hay de a[i] al final";
    const pequena = "i = longitud(a)";
    const falta = "Sumar 1 si a[i] = x";
    const acerca = "i sube de uno en uno";
    p.foto(
      "receta",
      undefined,
      "Frase: cuenta(a, i, x) devuelve cuántas veces está x entre a[i] y el final.",
      {
        visibles: 1,
        pregunta: {
          texto:
            "Paso 1: escribe qué devuelve, en una frase. Es lo que supondrás cierto de la llamada menor. ¿Cuál?",
          opciones: [frase, "La posición de x", "El valor de a[i]"],
          respuesta: frase,
          pista: "Debe servir para cualquier i, y hablar del tramo que queda.",
        },
      },
    );
    p.foto("receta", undefined, "Sin valores no hay ninguna x: devuelve 0.", {
      visibles: 1,
      pregunta: {
        texto: "Paso 2: encuentra la entrada más pequeña. ¿Cuál es?",
        opciones: [pequena, "i = 0", "a[i] = x"],
        respuesta: pequena,
        pista: "Es la que deja el tramo sin ningún valor.",
      },
    });
    p.foto(
      "receta",
      undefined,
      "Falta decidir si a[i] cuenta: si es x, suma uno.",
      {
        visibles: 4,
        pregunta: {
          texto:
            "Paso 3: imagina que la llamada menor ya funciona. Con resto en la mano, ¿qué te falta?",
          opciones: [falta, "Volver a contar todo", "Sumar a[i]"],
          respuesta: falta,
          pista: "resto ya cubre desde i + 1. Solo queda a[i].",
        },
      },
    );
    p.foto(
      "receta",
      undefined,
      "i crece hasta longitud(a), de uno en uno, sin saltársela.",
      {
        visibles: 7,
        pregunta: {
          texto:
            "Paso 4: comprueba que cada llamada se acerca al caso base. ¿Qué se acerca?",
          opciones: [acerca, "x baja", "a se acorta"],
          respuesta: acerca,
          pista: "Mira qué cambia entre una llamada y la siguiente.",
        },
      },
    );
  }
  const cuenta = (i: number): number => {
    const m = p.entrar("cuenta", "i", i);
    p.foto("entra", "si", `Entra cuenta con i = ${i}.`);
    if (i === n) {
      p.foto("base", "base", "No quedan valores: devuelve 0.");
      p.salir();
      return 0;
    }
    m.espera = "resto = ?";
    p.foto("llama", "llamada", `Pide el resto desde i = ${i + 1} y se pausa.`);
    const r = cuenta(i + 1);
    const es = a[i] === x;
    const v = es ? r + 1 : r;
    m.espera = `resto = ${r}`;
    p.foto(
      "recibe",
      es ? "mas" : "igual",
      `resto = ${r}. a[${i}] = ${num(a[i]!)} ${es ? "es" : "no es"} x: devuelve ${v}.`,
      { vuelo: { valor: String(r), hasta: m.id } },
    );
    p.salir();
    return v;
  };
  const v = cuenta(0);
  p.foto(
    "fin",
    undefined,
    `x = ${num(x)} aparece ${v} ${v === 1 ? "vez" : "veces"}.`,
    {
      devuelto: String(v),
    },
  );
  return p.pasos;
}

export type ModoConfianza = "correcta" | "base-mal" | "pierde" | "no-baja";

export interface PasoConfianza extends PasoDeEscena {
  fase: "frase" | "base" | "paso" | "fin";
  a: readonly number[];
  modo: ModoConfianza;
  i: number;
  caja: number | undefined;
  esperado: number;
  da: number | undefined;
  caidas: readonly number[];
  falla: number | undefined;
}

export function codigoConfianza(modo: ModoConfianza): LineaCodigo[] {
  const paso =
    modo === "pierde"
      ? "devolver suma(a, i + 1)"
      : modo === "no-baja"
        ? "devolver a[i] + suma(a, i)"
        : "devolver a[i] + suma(a, i + 1)";
  return [
    { texto: "# devuelve la suma desde a[i] hasta el final", clave: "frase" },
    { texto: "función suma(a, i):" },
    { texto: "    si i = longitud(a):" },
    { texto: `        devolver ${modo === "base-mal" ? 1 : 0}`, clave: "base" },
    { texto: `    ${paso}`, clave: "paso" },
  ];
}

const sumaDesde = (a: readonly number[], i: number) =>
  a.slice(i).reduce((s, v) => s + v, 0);

export function trazarConfianza(
  a: readonly number[],
  modo: ModoConfianza,
  preguntar = false,
): PasoConfianza[] {
  const n = a.length;
  const pasos: PasoConfianza[] = [];
  const caidas: number[] = [];
  let falla: number | undefined;
  const foto = (
    fase: PasoConfianza["fase"],
    i: number,
    texto: string,
    extra: Partial<PasoConfianza> = {},
  ) =>
    pasos.push({
      fase,
      a,
      modo,
      i,
      texto,
      caja: undefined,
      esperado: sumaDesde(a, i),
      da: undefined,
      caidas: [...caidas],
      falla,
      ...extra,
    });

  foto(
    "frase",
    n,
    "La frase: suma(a, i) devuelve la suma desde a[i] hasta el final. No vas a ejecutarla: vas a comprobar dos cosas.",
  );
  const base = modo === "base-mal" ? 1 : 0;
  if (base === 0) {
    caidas.push(n);
    foto(
      "base",
      n,
      "Caso base: sin valores, la frase pide 0 y la función devuelve 0. Cae la primera ficha.",
      { da: 0 },
    );
  } else {
    falla = n;
    foto(
      "base",
      n,
      `Caso base: sin valores, la frase pide 0 y la función devuelve ${base}. Ninguna ficha cae.`,
      { da: base },
    );
  }
  for (let i = n - 1; i >= 0 && falla === undefined; i -= 1) {
    if (modo === "no-baja") {
      falla = i;
      foto(
        "paso",
        i,
        `La caja es suma(a, ${i}): el mismo problema, no uno menor. No hay nada en qué apoyarse.`,
      );
      break;
    }
    const caja = sumaDesde(a, i + 1);
    const da = modo === "pierde" ? caja : a[i]! + caja;
    const esperado = sumaDesde(a, i);
    if (da !== esperado) {
      falla = i;
      foto(
        "paso",
        i,
        `Si la caja vale ${num(caja)}, la función da ${num(da)} y la frase pide ${num(esperado)}. a[${i}] se perdió.`,
        { caja, da },
      );
      break;
    }
    caidas.push(i);
    const preguntaAqui = preguntar && i === n - 2;
    foto(
      "paso",
      i,
      `Supón que la caja cumple la frase: vale ${num(caja)}. Entonces ${num(a[i]!)} + ${num(caja)} = ${num(da)}, lo que pide la frase. Cae otra ficha.`,
      {
        caja,
        da,
        ...(preguntaAqui
          ? {
              pregunta: {
                texto: `La caja vale ${num(caja)} y a[${i}] = ${num(a[i]!)}. ¿Qué debe dar suma(a, ${i})?`,
                opciones: opciones(num(caja), num(da), num(a[i]!)),
                respuesta: num(da),
                pista: "La frase pide todo lo que hay desde a[i].",
              },
            }
          : {}),
      },
    );
  }
  const ultimo = pasos.at(-1)!;
  foto(
    "fin",
    ultimo.i,
    falla === undefined
      ? "Cayeron todas: cada una empuja a la siguiente. Nada dependió de los valores de este array."
      : "El argumento se detuvo en esa ficha. Ahí está el defecto, sin ejecutar nada.",
    { caja: ultimo.caja, da: ultimo.da },
  );
  return pasos;
}

export interface Nodo {
  v: number;
  izq?: Nodo | undefined;
  der?: Nodo | undefined;
}

export function arbolDesde(valores: readonly number[]): Nodo {
  const raiz: Nodo = { v: valores[0]! };
  for (const v of valores.slice(1)) {
    let n = raiz;
    while (v !== n.v) {
      const lado = v < n.v ? "izq" : "der";
      const hijo = n[lado];
      if (!hijo) {
        n[lado] = { v };
        break;
      }
      n = hijo;
    }
  }
  return raiz;
}

export interface Vista {
  id: string;
  v?: number | undefined;
  hijos: readonly Vista[];
}

export function vistaDe(n: Nodo | undefined, id = "r"): Vista {
  if (!n) return { id, hijos: [] };
  return {
    id,
    v: n.v,
    hijos: [vistaDe(n.izq, `${id}I`), vistaDe(n.der, `${id}D`)],
  };
}

export type PreguntaArbol = "altura" | "hojas";

export interface PasoAltura extends PasoDeEscena {
  fase: "entra" | "vacio" | "hoja" | "combina" | "fin";
  linea: string | undefined;
  activo: string | undefined;
  pila: readonly string[];
  respuestas: Readonly<Record<string, number>>;
  maximo: number;
  llamadas: number;
}

export const CODIGO_ARBOL: Record<PreguntaArbol, LineaCodigo[]> = {
  altura: [
    { texto: "función altura(nodo):" },
    { texto: "    si nodo = nada:", clave: "si" },
    { texto: "        devolver 0", clave: "vacio" },
    { texto: "    i ← altura(nodo.izquierdo)", clave: "izq" },
    { texto: "    d ← altura(nodo.derecho)", clave: "der" },
    { texto: "    devolver 1 + máximo(i, d)", clave: "combina" },
  ],
  hojas: [
    { texto: "función hojas(nodo):" },
    { texto: "    si nodo = nada:", clave: "si" },
    { texto: "        devolver 0", clave: "vacio" },
    { texto: "    si no tiene hijos:", clave: "sin-hijos" },
    { texto: "        devolver 1", clave: "hoja" },
    { texto: "    i ← hojas(nodo.izquierdo)", clave: "izq" },
    { texto: "    d ← hojas(nodo.derecho)", clave: "der" },
    { texto: "    devolver i + d", clave: "combina" },
  ],
};

export function trazarAltura(
  raiz: Nodo,
  que: PreguntaArbol,
  preguntar = false,
): PasoAltura[] {
  const pasos: PasoAltura[] = [];
  const pila: string[] = [];
  const respuestas: Record<string, number> = {};
  let maximo = 0;
  let llamadas = 0;
  let preguntada = false;
  const foto = (
    fase: PasoAltura["fase"],
    linea: string | undefined,
    activo: string | undefined,
    texto: string,
    pregunta?: Pregunta,
  ) =>
    pasos.push({
      fase,
      linea,
      activo,
      texto,
      pregunta,
      pila: [...pila],
      respuestas: { ...respuestas },
      maximo,
      llamadas,
    });
  const entrar = (id: string) => {
    pila.push(id);
    llamadas += 1;
    maximo = Math.max(maximo, pila.length);
  };
  const resolver = (n: Nodo | undefined, id: string): number => {
    entrar(id);
    if (!n) {
      respuestas[id] = 0;
      foto("vacio", "vacio", id, "Hijo vacío: es el caso base, responde 0.");
      pila.pop();
      return 0;
    }
    if (que === "hojas" && !n.izq && !n.der) {
      respuestas[id] = 1;
      foto(
        "hoja",
        "hoja",
        id,
        `${num(n.v)} no tiene hijos: segundo caso base, responde 1.`,
      );
      pila.pop();
      return 1;
    }
    foto(
      "entra",
      "izq",
      id,
      `Entra en ${num(n.v)}. Primero pregunta a su izquierda.`,
    );
    const i = resolver(n.izq, `${id}I`);
    foto(
      "entra",
      "der",
      id,
      `${num(n.v)} recibió ${i}. Ahora pregunta a su derecha.`,
    );
    const d = resolver(n.der, `${id}D`);
    const v = que === "altura" ? 1 + Math.max(i, d) : i + d;
    const cuenta =
      que === "altura" ? `1 + máximo(${i}, ${d}) = ${v}` : `${i} + ${d} = ${v}`;
    respuestas[id] = v;
    const pide = preguntar && !preguntada && Math.max(i, d) > 0;
    if (pide) preguntada = true;
    foto(
      "combina",
      "combina",
      id,
      `${num(n.v)} junta lo que recibió: ${cuenta}.`,
      pide
        ? {
            texto: `${num(n.v)} recibió ${i} y ${d}. ¿Qué responde?`,
            opciones: opciones(v, Math.max(i, d), i + d + 2),
            respuesta: String(v),
            pista:
              que === "altura"
                ? "Su propio nivel, más el mayor de los dos."
                : "Las hojas de los dos lados se suman.",
          }
        : undefined,
    );
    pila.pop();
    return v;
  };
  const v = resolver(raiz, "r");
  foto(
    "fin",
    undefined,
    undefined,
    `${que === "altura" ? "Altura" : "Hojas"}: ${v}. Hubo ${llamadas} llamadas, y como mucho ${maximo} a la vez.`,
  );
  return pasos;
}

export const fibReal = (n: number): number => {
  let [a, b] = [0, 1];
  for (let k = 0; k < n; k += 1) [a, b] = [b, a + b];
  return a;
};

export interface LlamadaFib {
  id: number;
  n: number;
  hijos: readonly number[];
  valor?: number | undefined;
  memo?: boolean | undefined;
}

export interface PasoFib extends PasoDeEscena {
  fase: "llamada" | "memo" | "fin";
  linea: string | undefined;
  llamadas: readonly LlamadaFib[];
  activa: number | undefined;
  veces: Readonly<Record<number, number>>;
  total: number;
}

export const codigoFib = (memo: boolean): LineaCodigo[] => [
  { texto: "función fib(n):" },
  ...(memo
    ? [
        { texto: "    si n está en recuerdos:", clave: "recuerda" },
        { texto: "        devolver recuerdos[n]", clave: "memo" },
      ]
    : []),
  { texto: "    si n < 2:", clave: "si" },
  { texto: "        devolver n", clave: "base" },
  { texto: "    r ← fib(n − 1) + fib(n − 2)", clave: "dos" },
  ...(memo ? [{ texto: "    recuerdos[n] ← r", clave: "guarda" }] : []),
  { texto: "    devolver r" },
];

export function trazarFib(
  inicial: number,
  memo: boolean,
  preguntar = false,
): PasoFib[] {
  const pasos: PasoFib[] = [];
  const llamadas: LlamadaFib[] = [];
  const veces: Record<number, number> = {};
  const recuerdos = new Map<number, number>();
  const foto = (
    fase: PasoFib["fase"],
    linea: string | undefined,
    activa: number | undefined,
    texto: string,
  ) =>
    pasos.push({
      fase,
      linea,
      activa,
      texto,
      llamadas: llamadas.map((l) => ({ ...l })),
      veces: { ...veces },
      total: llamadas.length,
    });
  const fib = (n: number, madre?: LlamadaFib): number => {
    const l: LlamadaFib = { id: llamadas.length, n, hijos: [] };
    llamadas.push(l);
    if (madre) madre.hijos = [...madre.hijos, l.id];
    veces[n] = (veces[n] ?? 0) + 1;
    const guardado = memo ? recuerdos.get(n) : undefined;
    if (guardado !== undefined) {
      l.memo = true;
      l.valor = guardado;
      foto(
        "memo",
        "memo",
        l.id,
        `fib(${n}) ya está en recuerdos: ${guardado}, sin llamar a nadie.`,
      );
      return guardado;
    }
    const repetida = veces[n]! > 1;
    foto(
      "llamada",
      n < 2 ? "base" : "dos",
      l.id,
      n < 2
        ? `fib(${n}) es caso base: devuelve ${n}.`
        : repetida
          ? `fib(${n}) otra vez, con todo lo que tiene debajo. Vez número ${veces[n]}.`
          : `fib(${n}) necesita dos llamadas.`,
    );
    if (n < 2) {
      l.valor = n;
      recuerdos.set(n, n);
      return n;
    }
    l.valor = fib(n - 1, l) + fib(n - 2, l);
    recuerdos.set(n, l.valor);
    return l.valor;
  };
  fib(inicial);
  foto(
    "fin",
    undefined,
    undefined,
    memo
      ? `fib(${inicial}) = ${fibReal(inicial)} con ${llamadas.length} llamadas.`
      : `fib(${inicial}) = ${fibReal(inicial)} con ${llamadas.length} llamadas, casi todas repetidas.`,
  );
  if (preguntar && inicial >= 3) {
    const k = Math.max(2, inicial - 3);
    const real = pasos.at(-1)!.veces[k]!;
    pasos[0]!.pregunta = {
      texto: `Sin correrla: para fib(${inicial}), ¿cuántas veces se calcula fib(${k})?`,
      opciones: opciones(1, real, real + 2),
      respuesta: String(real),
      pista: "Cada llamada abre dos, y las dos ramas piden lo mismo.",
    };
  }
  return pasos;
}

export type FuncionMedida =
  | "suma"
  | "bucle"
  | "altura-equilibrado"
  | "altura-cadena"
  | "fib"
  | "fib-memo";

function equilibrado(n: number): Nodo | undefined {
  if (n === 0) return undefined;
  const izq = Math.floor((n - 1) / 2);
  return { v: n, izq: equilibrado(izq), der: equilibrado(n - 1 - izq) };
}

function cadena(n: number): Nodo | undefined {
  let raiz: Nodo | undefined;
  for (let k = 0; k < n; k += 1) raiz = { v: k, der: raiz };
  return raiz;
}

export function medirFuncion(f: FuncionMedida, n: number) {
  let llamadas = 0;
  let abiertas = 0;
  let marcos = 0;
  const contada = <T>(cuerpo: () => T): T => {
    llamadas += 1;
    abiertas += 1;
    marcos = Math.max(marcos, abiertas);
    const v = cuerpo();
    abiertas -= 1;
    return v;
  };
  const a = Array.from({ length: n }, (_, k) => k + 1);
  const suma = (i: number): number =>
    contada(() => (i === n ? 0 : a[i]! + suma(i + 1)));
  const altura = (x: Nodo | undefined): number =>
    contada(() => (x ? 1 + Math.max(altura(x.izq), altura(x.der)) : 0));
  const recuerdos = new Map<number, number>();
  const fib = (k: number, memo: boolean): number =>
    contada(() => {
      const r = memo ? recuerdos.get(k) : undefined;
      if (r !== undefined) return r;
      const v = k < 2 ? k : fib(k - 1, memo) + fib(k - 2, memo);
      recuerdos.set(k, v);
      return v;
    });
  const bucle = () =>
    contada(() => {
      let s = 0;
      for (const v of a) s += v;
      return s;
    });
  const resultado =
    f === "suma"
      ? suma(0)
      : f === "bucle"
        ? bucle()
        : f === "altura-equilibrado"
          ? altura(equilibrado(n))
          : f === "altura-cadena"
            ? altura(cadena(n))
            : fib(n, f === "fib-memo");
  return { llamadas, marcos, resultado };
}

export const TOPE_PYTHON = 1000;

const MARCAS_N = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
const MARCAS_FIB = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24];

export interface PasoCosto extends PasoDeEscena {
  funcion: FuncionMedida;
  nombre: string;
  marcas: readonly number[];
  llamadas: readonly number[];
  marcos: readonly number[];
  log: boolean;
  codigo: readonly string[];
  maximoN: number;
}

const FICHAS: Record<
  FuncionMedida,
  { nombre: string; codigo: string[]; marcas: number[]; maximoN: number }
> = {
  suma: {
    nombre: "suma recursiva",
    marcas: MARCAS_N,
    maximoN: 2000,
    codigo: [
      "función suma(a, i):",
      "    si i = longitud(a):",
      "        devolver 0",
      "    devolver a[i] + suma(a, i + 1)",
    ],
  },
  bucle: {
    nombre: "suma con un bucle",
    marcas: MARCAS_N,
    maximoN: 2000,
    codigo: [
      "función suma(a):",
      "    s ← 0",
      "    para cada v en a:",
      "        s ← s + v",
      "    devolver s",
    ],
  },
  "altura-equilibrado": {
    nombre: "altura, árbol equilibrado",
    marcas: MARCAS_N,
    maximoN: 2000,
    codigo: [
      "función altura(nodo):",
      "    si nodo = nada:",
      "        devolver 0",
      "    devolver 1 + máximo(altura(nodo.izquierdo),",
      "                        altura(nodo.derecho))",
      "# cada nodo parte el resto por la mitad",
    ],
  },
  "altura-cadena": {
    nombre: "altura, árbol en cadena",
    marcas: MARCAS_N,
    maximoN: 2000,
    codigo: [
      "función altura(nodo):",
      "    si nodo = nada:",
      "        devolver 0",
      "    devolver 1 + máximo(altura(nodo.izquierdo),",
      "                        altura(nodo.derecho))",
      "# cada nodo tiene un solo hijo",
    ],
  },
  fib: {
    nombre: "fib, dos llamadas",
    marcas: MARCAS_FIB,
    maximoN: 26,
    codigo: [
      "función fib(n):",
      "    si n < 2:",
      "        devolver n",
      "    devolver fib(n − 1) + fib(n − 2)",
    ],
  },
  "fib-memo": {
    nombre: "fib, recordando",
    marcas: MARCAS_FIB,
    maximoN: 26,
    codigo: codigoFib(true).map((l) => l.texto),
  },
};

const pasoCosto = (
  funcion: FuncionMedida,
  texto: string,
  log: boolean,
  pregunta?: Pregunta,
): PasoCosto => {
  const f = FICHAS[funcion];
  const medidas = f.marcas.map((n) => medirFuncion(funcion, n));
  return {
    funcion,
    nombre: f.nombre,
    marcas: f.marcas,
    llamadas: medidas.map((m) => m.llamadas),
    marcos: medidas.map((m) => m.marcos),
    log,
    codigo: f.codigo,
    maximoN: f.maximoN,
    texto,
    pregunta,
  };
};

export function trazarCosto(capitulo: "memoria" | "dos-llamadas"): PasoCosto[] {
  if (capitulo === "dos-llamadas")
    return [
      pasoCosto(
        "fib",
        "Mira la escala: cada marca multiplica por 10. Los marcos apenas suben; las llamadas se disparan.",
        true,
      ),
      pasoCosto(
        "fib-memo",
        "Recordando, cada fib(k) se calcula una vez. Las llamadas crecen como n.",
        true,
      ),
    ];
  const enCadena = medirFuncion("altura-cadena", 1000).marcos;
  const repartido = medirFuncion("altura-equilibrado", 1000).marcos;
  return [
    pasoCosto(
      "suma",
      "Tiempo: una llamada por valor, más la del caso base, cada una con trabajo constante: O(n). Memoria: ninguna termina hasta llegar al fondo, así que están todas abiertas a la vez: O(n) adicional. Las dos líneas coinciden.",
      false,
    ),
    pasoCosto(
      "bucle",
      "El mismo trabajo con un bucle: un solo marco, sea cual sea n. O(1) de memoria adicional. Por eso, sobre un array con millones de valores, un bucle es mejor elección.",
      false,
    ),
    pasoCosto(
      "altura-equilibrado",
      "altura visita cada nodo una vez, más los vacíos: O(n) de tiempo. Pero solo una rama está abierta a la vez: la pila crece hasta la profundidad máxima, no hasta el número de llamadas.",
      false,
    ),
    pasoCosto(
      "altura-cadena",
      "Las mismas llamadas, y la altura ahora es n: la pila llega tan alto como en suma.",
      false,
      {
        texto: `Con 1000 nodos equilibrados hubo ${repartido} marcos a la vez. Si los 1000 forman una cadena, ¿cuántos?`,
        opciones: opciones(repartido, enCadena, 2001),
        respuesta: String(enCadena),
        pista: "La pila crece hasta la altura, y en una cadena la altura es n.",
      },
    ),
  ];
}
