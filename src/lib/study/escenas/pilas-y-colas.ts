export type Valor = number | string;

export interface Pieza {
  id: number;
  valor: Valor;
  origen?: number;
  vida?: number;
}

export interface Pregunta {
  enunciado: string;
  respuesta: string | number;
  opciones?: readonly { valor: string | number; etiqueta: string }[];
  pista: string;
}

export type Toca = "pieza" | "celda" | "cinta" | "marco";

interface PasoEscena {
  texto: string;
  predice?: Pregunta | undefined;
  ocultar?: boolean;
  toca?: Toca;
}

const formato = (n: number) => n.toLocaleString("es");

export function leerValor(texto: string): Valor | undefined {
  const t = texto.trim();
  if (/^-?\d{1,3}$/.test(t)) return Number(t);
  return /^\p{L}{1,6}$/u.test(t) ? t : undefined;
}

export interface OpcionesVector<T> {
  capacidad?: number;
  topeAlInicio?: boolean;
  sinComprobar?: boolean;
  fuera?: T;
}

export class PilaVector<T> {
  celdas: (T | null)[];
  longitud = 0;
  movimientos = 0;
  fuera: T | null;
  readonly topeAlInicio: boolean;
  readonly sinComprobar: boolean;

  constructor(o: OpcionesVector<T> = {}) {
    this.celdas = Array.from({ length: o.capacidad ?? 4 }, () => null);
    this.topeAlInicio = o.topeAlInicio ?? false;
    this.sinComprobar = o.sinComprobar ?? false;
    this.fuera = o.fuera ?? null;
  }

  get capacidad() {
    return this.celdas.length;
  }

  crecer() {
    const nuevas: (T | null)[] = Array.from(
      { length: this.capacidad * 2 },
      () => null,
    );
    for (let i = 0; i < this.longitud; i++) {
      nuevas[i] = this.celdas[i]!;
      this.movimientos++;
    }
    this.celdas = nuevas;
  }

  push(x: T) {
    if (this.longitud === this.capacidad) this.crecer();
    if (this.longitud < 0) this.fuera = x;
    else if (this.topeAlInicio) {
      for (let i = this.longitud; i > 0; i--) {
        this.celdas[i] = this.celdas[i - 1]!;
        this.movimientos++;
      }
      this.celdas[0] = x;
    } else this.celdas[this.longitud] = x;
    this.longitud++;
  }

  pop(): T | undefined {
    if (this.longitud <= 0) {
      if (!this.sinComprobar) return undefined;
      this.longitud--;
      return this.fuera ?? undefined;
    }
    if (this.topeAlInicio) {
      const x = this.celdas[0]!;
      for (let i = 1; i < this.longitud; i++) {
        this.celdas[i - 1] = this.celdas[i]!;
        this.movimientos++;
      }
      this.longitud--;
      return x;
    }
    this.longitud--;
    return this.celdas[this.longitud]!;
  }

  tope(): T | undefined {
    if (this.longitud <= 0) return undefined;
    return this.celdas[this.topeAlInicio ? 0 : this.longitud - 1]!;
  }

  vista(): T[] {
    if (this.longitud <= 0) return [];
    const usadas = this.celdas.slice(0, this.longitud) as T[];
    return this.topeAlInicio ? usadas.reverse() : usadas;
  }
}

export interface FotoPila {
  pila: Pieza[];
  celdas: (Pieza | null)[];
  longitud: number;
  capacidad: number;
  movimientos: number;
  fuera: Pieza | null;
}

export type FasePila =
  | "inicio"
  | "push"
  | "crece"
  | "pop"
  | "tope"
  | "vacia"
  | "error"
  | "sin-definir"
  | "abre"
  | "cierra"
  | "no-corresponde"
  | "sobra"
  | "falta"
  | "ok"
  | "numero"
  | "saca-b"
  | "saca-a"
  | "opera"
  | "resultado";

export interface Calculo {
  a?: number;
  op?: string;
  b?: number;
  r?: number;
}

export interface PasoPila extends PasoEscena {
  fase: FasePila;
  foto: FotoPila;
  salida: Pieza[];
  cinta: readonly string[];
  cursor?: number;
  mal?: number;
  foco?: number;
  calculo?: Calculo;
  documento?: string;
  alcance?: "todas" | "tope";
}

export type OperacionPila =
  { op: "push"; valor: Valor } | { op: "pop" } | { op: "tope" };

export type DisenoVacia = "nada" | "error" | "sin-definir";

const etiqueta = (o: OperacionPila) =>
  o.op === "push" ? `push ${o.valor}` : o.op;

const contador = () => {
  let n = 0;
  return () => ++n;
};

export class Pizarra {
  static readonly MAXIMO = 8;
  pila: PilaVector<Pieza>;
  salida: Pieza[] = [];
  cinta: readonly string[] = [];
  cursor: number | undefined;
  documento: string | undefined;
  readonly diseno: DisenoVacia;
  private readonly id: () => number;

  constructor(
    o: {
      capacidad?: number;
      topeAlInicio?: boolean;
      diseno?: DisenoVacia;
      id?: () => number;
    } = {},
  ) {
    this.id = o.id ?? contador();
    this.diseno = o.diseno ?? "nada";
    this.pila = new PilaVector<Pieza>({
      ...(o.capacidad === undefined ? {} : { capacidad: o.capacidad }),
      topeAlInicio: o.topeAlInicio ?? false,
      sinComprobar: this.diseno === "sin-definir",
      ...(this.diseno === "sin-definir"
        ? { fuera: { id: this.id(), valor: 77 } }
        : {}),
    });
  }

  get lleno() {
    return this.pila.longitud >= Pizarra.MAXIMO;
  }

  pieza(valor: Valor, origen?: number): Pieza {
    return {
      id: this.id(),
      valor,
      ...(origen === undefined ? {} : { origen }),
    };
  }

  foto(): FotoPila {
    const p = this.pila;
    return {
      pila: p.vista(),
      celdas: [...p.celdas],
      longitud: p.longitud,
      capacidad: p.capacidad,
      movimientos: p.movimientos,
      fuera: p.fuera,
    };
  }

  paso(fase: FasePila, texto: string, extra: Partial<PasoPila> = {}): PasoPila {
    return {
      fase,
      texto,
      foto: this.foto(),
      salida: [...this.salida],
      cinta: this.cinta,
      ...(this.cursor === undefined ? {} : { cursor: this.cursor }),
      ...(this.documento === undefined ? {} : { documento: this.documento }),
      ...extra,
    };
  }

  meter(pieza: Pieza): PasoPila[] {
    const pasos: PasoPila[] = [];
    if (this.pila.longitud === this.pila.capacidad) {
      const antes = this.pila.capacidad;
      this.pila.crecer();
      pasos.push(
        this.paso(
          "crece",
          `El vector estaba lleno: reserva ${this.pila.capacidad} celdas en vez de ${antes} y copia los ${this.pila.longitud} valores.`,
        ),
      );
    }
    const antes = this.pila.movimientos;
    this.pila.push(pieza);
    const movidos = this.pila.movimientos - antes;
    const celda = this.pila.topeAlInicio ? 0 : this.pila.longitud - 1;
    pasos.push(
      this.paso(
        "push",
        this.pila.topeAlInicio
          ? `push(${pieza.valor}): el tope vive en la celda 0, así que ${movidos === 1 ? "se corrió 1 valor" : `se corrieron ${movidos} valores`} para hacerle sitio.`
          : `push(${pieza.valor}): queda encima, en la celda ${celda}. longitud sube a ${this.pila.longitud}. Nada se movió.`,
        { foco: pieza.id },
      ),
    );
    return pasos;
  }

  sacar(): PasoPila[] {
    const vacia = this.pila.longitud <= 0;
    const antes = this.pila.movimientos;
    const x = this.pila.pop();
    if (vacia && this.diseno === "sin-definir") {
      if (x) this.salida.push(x);
      return [
        this.paso(
          "sin-definir",
          `Nadie comprobó. longitud baja a ${this.pila.longitud} y pop lee la celda de antes del bloque: devuelve ${x?.valor}, un dato de otra parte del programa.`,
          { ...(x ? { foco: x.id } : {}) },
        ),
      ];
    }
    if (!x)
      return this.diseno === "error"
        ? [
            this.paso(
              "error",
              "pop lanza un error y el programa se detiene aquí, con un aviso de qué pasó.",
            ),
          ]
        : [
            this.paso(
              "vacia",
              "pop devuelve nada. La pila sigue bien: quien llamó decide qué hacer.",
            ),
          ];
    this.salida.push(x);
    const movidos = this.pila.movimientos - antes;
    return [
      this.paso(
        "pop",
        this.pila.topeAlInicio
          ? `pop() devuelve ${x.valor}, y ${movidos === 1 ? "1 valor se corrió" : `${movidos} valores se corrieron`} a la izquierda para tapar el hueco.`
          : `pop() devuelve ${x.valor}. longitud baja a ${this.pila.longitud}. La celda no se borra: el valor sigue en memoria, pero ya no cuenta.`,
        { foco: x.id },
      ),
    ];
  }

  ejecutar(o: OperacionPila): PasoPila[] {
    if (o.op === "push") return this.meter(this.pieza(o.valor));
    if (o.op === "pop") return this.sacar();
    const t = this.pila.tope();
    return [
      t
        ? this.paso("tope", `tope() mira el ${t.valor} sin quitarlo.`, {
            foco: t.id,
          })
        : this.paso("vacia", "La pila está vacía: no tiene tope."),
    ];
  }
}

export function guionPila(
  operaciones: readonly OperacionPila[],
  apertura: string,
  o: {
    predecir?: readonly number[];
    preguntas?: Readonly<Record<number, (paso: PasoPila) => Partial<PasoPila>>>;
    pizarra?: Pizarra;
  } = {},
): PasoPila[] {
  const p = o.pizarra ?? new Pizarra();
  p.cinta = operaciones.map(etiqueta);
  const pasos = [p.paso("inicio", apertura)];
  operaciones.forEach((op, i) => {
    p.cursor = i;
    const nuevos = p.ejecutar(op);
    const ultimo = nuevos.at(-1)!;
    if (o.predecir?.includes(i)) {
      ultimo.ocultar = true;
      ultimo.toca = "pieza";
      ultimo.predice = {
        enunciado: "¿Qué valor sale? Tócalo.",
        respuesta: ultimo.salida.at(-1)!.id,
        pista: "Solo se puede tocar el de arriba: el último que entró.",
      };
    }
    Object.assign(ultimo, o.preguntas?.[i]?.(ultimo));
    pasos.push(...nuevos);
  });
  return pasos;
}

const meter = (...valores: Valor[]): OperacionPila[] =>
  valores.map((valor) => ({ op: "push", valor }));
const sacar = (veces: number): OperacionPila[] =>
  Array.from({ length: veces }, () => ({ op: "pop" }));

export function guionVector(): PasoPila[] {
  return guionPila(
    [...meter(5, 8, 2), ...sacar(1), ...meter(9), ...sacar(2)],
    "Un vector de 4 celdas, vacío. La pila usa su final: longitud dice cuántas celdas cuentan.",
    {
      preguntas: {
        3: () => ({
          ocultar: true,
          predice: {
            enunciado: "Tras este pop, ¿qué guarda la celda 2?",
            respuesta: "valor",
            opciones: [
              { valor: "valor", etiqueta: "Sigue el 2" },
              { valor: "vacia", etiqueta: "Queda vacía" },
            ],
            pista:
              "pop solo baja longitud. Borrar la celda sería trabajo que nadie necesita.",
          },
        }),
        4: () => ({
          ocultar: true,
          toca: "celda",
          predice: {
            enunciado: "longitud vale 2. ¿En qué celda cae el 9? Tócala.",
            respuesta: 2,
            pista: "El siguiente valor va en la celda longitud.",
          },
        }),
      },
    },
  );
}

export function guionPushPop(): PasoPila[] {
  return guionPila(
    [...meter(1, 2), ...sacar(1), ...meter(3), { op: "tope" }, ...sacar(2)],
    "Una pila vacía. Solo hay un sitio por donde entrar y salir: arriba.",
    { predecir: [2, 5] },
  );
}

export function guionExtremo(enElInicio: boolean): PasoPila[] {
  return guionPila(
    [...meter(1, 2, 3, 4), ...sacar(4)],
    enElInicio
      ? "Ahora el tope vive en la celda 0. Mira el contador de movimientos."
      : "El tope vive al final del vector. Mira el contador de movimientos.",
    { pizarra: new Pizarra({ topeAlInicio: enElInicio }) },
  );
}

export function guionDeshacer(): PasoPila[] {
  const p = new Pizarra();
  p.documento = "";
  p.cinta = ["hola", "mundo", "foto", "Deshacer", "Deshacer"];
  const pasos = [
    p.paso(
      "inicio",
      "Un editor vacío. Cada cambio que haces se guarda encima del anterior.",
    ),
  ];
  (["hola", "mundo", "foto"] as const).forEach((v, i) => {
    p.cursor = i;
    p.documento = `${p.documento} ${v}`.trim();
    const [paso] = p.meter(p.pieza(v));
    pasos.push({ ...paso!, texto: `Escribes «${v}»: el cambio queda encima.` });
  });
  [3, 4].forEach((i) => {
    p.cursor = i;
    const [paso] = p.sacar();
    const x = p.salida.at(-1)!;
    p.documento = p.pila
      .vista()
      .map((c) => c.valor)
      .join(" ");
    pasos.push({
      ...paso!,
      documento: p.documento,
      texto: `Deshacer revierte «${x.valor}». El cambio de en medio nunca hizo falta.`,
      ...(i === 3
        ? {
            ocultar: true,
            toca: "pieza" as const,
            predice: {
              enunciado: "¿Qué cambio revierte Deshacer? Tócalo.",
              respuesta: x.id,
              pista: "Deshacer va por el cambio más reciente.",
            },
          }
        : {}),
    });
  });
  return pasos;
}

export function guionPromesa(): PasoPila[] {
  const p = new Pizarra();
  [5, 8, 2, 9].forEach((v) => p.meter(p.pieza(v)));
  const tope = { alcance: "tope" } as const;
  const pasos = [
    p.paso(
      "inicio",
      "Un vector te deja leer cualquier posición, e insertar o borrar donde quieras. Todas las celdas están a tu alcance.",
      { alcance: "todas" },
    ),
    p.paso(
      "inicio",
      "Una pila solo te deja tocar el extremo: el de arriba. Los demás siguen ahí, pero no puedes pedirlos.",
      tope,
    ),
  ];
  const [primero] = p.sacar();
  pasos.push({
    ...primero!,
    alcance: "tope",
    texto: "Sale el 9, el único que podías tocar.",
    ocultar: true,
    predice: {
      enunciado: "Quieres el 8. ¿Cuántos valores debes sacar antes?",
      respuesta: 2,
      opciones: [
        { valor: 0, etiqueta: "Ninguno" },
        { valor: 1, etiqueta: "1" },
        { valor: 2, etiqueta: "2" },
      ],
      pista: "Encima del 8 hay dos valores, y solo sale el de arriba.",
    },
  });
  const [segundo] = p.sacar();
  pasos.push({
    ...segundo!,
    alcance: "tope",
    texto: "Sale el 2. Ahora el 8 está arriba y ya puedes leerlo.",
  });
  pasos.push(
    p.paso(
      "inicio",
      "Parece peor, pero tiene ventajas. Menos errores: con solo push y pop, nadie puede romper el orden de lo que hay debajo.",
      tope,
    ),
    p.paso(
      "inicio",
      "Más libertad: como nadie pide la posición 3, quien implementa la pila puede guardarla como quiera.",
      tope,
    ),
    p.paso(
      "inicio",
      "Se lee la intención: al ver una pila sabes que importa lo último. Al ver un vector, puede pasar cualquier cosa.",
      tope,
    ),
  );
  return pasos;
}

const CIERRA: Readonly<Record<string, string>> = {
  ")": "(",
  "]": "[",
  "}": "{",
};
const ABRE = new Set(Object.values(CIERRA));

export type ErrorParentesis =
  | { tipo: "no-corresponde"; pos: number }
  | { tipo: "sobra"; pos: number }
  | { tipo: "falta"; pos: number };

export function comprobarParentesis(
  texto: string,
  o: { apertura?: string; predecir?: number; id?: () => number } = {},
): { error?: ErrorParentesis; pasos: PasoPila[] } {
  const p = new Pizarra(o.id ? { id: o.id } : {});
  const cinta = [...texto];
  p.cinta = cinta;
  const apertura = o.apertura ?? `Recorre «${texto}» de izquierda a derecha.`;
  const pasos: PasoPila[] = [
    p.paso(
      "inicio",
      apertura,
      o.predecir === undefined
        ? {}
        : {
            toca: "cinta",
            predice: {
              enunciado: "¿En qué carácter se rompe? Tócalo.",
              respuesta: o.predecir,
              pista:
                "Cada cierre debe corresponder a la apertura más reciente que siga abierta.",
            },
          },
    ),
  ];
  for (const [i, c] of cinta.entries()) {
    p.cursor = i;
    if (ABRE.has(c)) {
      p.salida = [];
      p.pila.push(p.pieza(c, i));
      pasos.push(
        p.paso("abre", `«${c}» abre: entra a la pila.`, {
          foco: p.pila.tope()!.id,
        }),
      );
      continue;
    }
    const pide = CIERRA[c];
    if (!pide) continue;
    const a = p.pila.pop();
    if (!a) {
      pasos.push(
        p.paso(
          "sobra",
          `«${c}» cierra, pero la pila está vacía: este cierre está de más.`,
          { mal: i },
        ),
      );
      return { error: { tipo: "sobra", pos: i }, pasos };
    }
    p.salida = [a];
    pasos.push(
      p.paso("cierra", `«${c}» cierra: saca el tope, que es «${a.valor}».`, {
        foco: a.id,
      }),
    );
    if (a.valor !== pide) {
      pasos.push(
        p.paso(
          "no-corresponde",
          `«${a.valor}» no abre «${c}»: el error está justo aquí.`,
          { mal: i, foco: a.id },
        ),
      );
      return { error: { tipo: "no-corresponde", pos: i }, pasos };
    }
  }
  p.cursor = undefined;
  p.salida = [];
  const queda = p.pila.tope();
  if (queda) {
    const pos = queda.origen ?? 0;
    pasos.push(
      p.paso("falta", `Se acabó el texto y «${queda.valor}» sigue abierto.`, {
        mal: pos,
        foco: queda.id,
      }),
    );
    return { error: { tipo: "falta", pos }, pasos };
  }
  pasos.push(p.paso("ok", "La pila termina vacía: cierra bien."));
  return { pasos };
}

export function guionParentesis(): PasoPila[] {
  const id = contador();
  return [
    ...comprobarParentesis("([])", {
      id,
      apertura:
        "Un compilador comprueba que todo lo abierto se cierre. Cada apertura entra a la pila.",
    }).pasos,
    ...comprobarParentesis("([)]", {
      id,
      predecir: 2,
      apertura: "Mismos caracteres, otro orden. Sigue el recorrido.",
    }).pasos,
    ...comprobarParentesis("())", {
      id,
      predecir: 2,
      apertura: "Ahora un cierre de más. Sigue el recorrido.",
    }).pasos,
    ...comprobarParentesis("(()", {
      id,
      apertura: "El último caso: mira qué queda al terminar.",
    }).pasos,
  ];
}

export type ErrorPosfija =
  | { tipo: "invalida"; pos: number }
  | { tipo: "falta"; pos: number }
  | { tipo: "sobra"; pos: number };

const OPERA: Readonly<Record<string, (a: number, b: number) => number>> = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
};

export function evaluarPosfija(
  texto: string,
  o: {
    apertura?: string;
    id?: () => number;
    preguntas?: Readonly<Record<number, Pick<PasoPila, "predice">>>;
  } = {},
): { resultado?: number; error?: ErrorPosfija; pasos: PasoPila[] } {
  const p = new Pizarra(o.id ? { id: o.id } : {});
  const simbolos = texto.trim().split(/\s+/);
  p.cinta = simbolos;
  const validos = simbolos.every((s) => /^\d{1,3}$/.test(s) || s in OPERA);
  if (!validos || simbolos.length > 11) {
    const pos = simbolos.findIndex(
      (s) => !/^\d{1,3}$/.test(s) && !(s in OPERA),
    );
    return {
      error: { tipo: "invalida", pos },
      pasos: [
        p.paso(
          "inicio",
          "Escribe hasta 11 símbolos separados por espacios: números de hasta 3 cifras y + - *.",
        ),
      ],
    };
  }
  const pasos: PasoPila[] = [
    p.paso("inicio", o.apertura ?? `Evalúa ${texto.trim()}.`),
  ];
  for (const [i, s] of simbolos.entries()) {
    p.cursor = i;
    const opera = OPERA[s];
    if (!opera) {
      p.salida = [];
      p.pila.push(p.pieza(Number(s)));
      pasos.push(
        p.paso("numero", `${s} es un número: entra.`, {
          foco: p.pila.tope()!.id,
        }),
      );
      continue;
    }
    p.salida = [];
    const b = p.pila.pop();
    if (b) {
      p.salida = [b];
      pasos.push(
        p.paso(
          "saca-b",
          `${s} necesita dos números. Sale ${b.valor}: es el de la derecha.`,
          {
            foco: b.id,
            calculo: { op: s, b: Number(b.valor) },
          },
        ),
      );
    }
    const a = p.pila.pop();
    if (!a || !b) {
      pasos.push(
        p.paso(
          "resultado",
          `${s} necesita dos números y no los hay: la expresión está mal.`,
          {
            mal: i,
          },
        ),
      );
      return { error: { tipo: "falta", pos: i }, pasos };
    }
    p.salida = [b, a];
    const calculo = { a: Number(a.valor), op: s, b: Number(b.valor) };
    pasos.push(
      p.paso("saca-a", `Sale ${a.valor}: es el de la izquierda.`, {
        foco: a.id,
        calculo,
      }),
    );
    const r = opera(calculo.a, calculo.b);
    p.salida = [];
    p.pila.push(p.pieza(r));
    pasos.push(
      p.paso(
        "opera",
        `${calculo.a} ${s} ${calculo.b} = ${formato(r)}: el resultado vuelve a la pila.`,
        {
          foco: p.pila.tope()!.id,
          calculo: { ...calculo, r },
          ...(o.preguntas?.[i] ? { ...o.preguntas[i], ocultar: true } : {}),
        },
      ),
    );
  }
  p.cursor = undefined;
  const r = p.pila.tope();
  if (p.pila.longitud !== 1 || !r) {
    const pos = simbolos.length - 1;
    pasos.push(
      p.paso(
        "resultado",
        "Al terminar debe quedar un solo número, y no es así: la expresión está mal.",
        {
          mal: pos,
        },
      ),
    );
    return { error: { tipo: "sobra", pos }, pasos };
  }
  pasos.push(
    p.paso(
      "resultado",
      `Lo que queda en la pila es el resultado: ${formato(Number(r.valor))}.`,
      {
        foco: r.id,
      },
    ),
  );
  return { resultado: Number(r.valor), pasos };
}

export function guionPosfija(): PasoPila[] {
  const id = contador();
  return [
    ...evaluarPosfija("3 4 2 * +", {
      id,
      apertura:
        "En 3 + 4 * 2 la multiplicación va primero. Escrito con el operador después, no hacen falta paréntesis: 3 4 2 * +.",
      preguntas: {
        4: {
          predice: {
            enunciado: "En la pila hay 3 y 8. ¿Qué número mete el +?",
            respuesta: 11,
            opciones: [
              { valor: 8, etiqueta: "8" },
              { valor: 11, etiqueta: "11" },
              { valor: 14, etiqueta: "14" },
            ],
            pista: "Saca los dos números de arriba y súmalos.",
          },
        },
      },
    }).pasos,
    ...evaluarPosfija("8 2 -", {
      id,
      apertura: "En una resta importa el orden. Sigue quién sale primero.",
      preguntas: {
        2: {
          predice: {
            enunciado: "Salió 2 y luego 8. ¿Qué da?",
            respuesta: 6,
            opciones: [
              { valor: 6, etiqueta: "6" },
              { valor: -6, etiqueta: "−6" },
            ],
            pista: "El primero que sale es el de la derecha: 8 − 2.",
          },
        },
      },
    }).pasos,
  ];
}

export interface Marco {
  id: number;
  nombre: string;
  detalle: string;
  devuelve?: number;
}

export type FaseLlamada = "entra" | "linea" | "sale" | "desborde";

export interface PasoLlamada extends PasoEscena {
  fase: FaseLlamada;
  linea: number;
  marcos: Marco[];
  terminados: Marco[];
  impreso: string[];
  foco?: number;
  desborde?: boolean;
}

class Desbordamiento extends Error {}

class Llamadas {
  readonly pasos: PasoLlamada[] = [];
  readonly marcos: Marco[] = [];
  readonly terminados: Marco[] = [];
  readonly impreso: string[] = [];
  private id = contador();

  constructor(private readonly limite = Number.POSITIVE_INFINITY) {}

  paso(fase: FaseLlamada, linea: number, texto: string, foco?: number) {
    this.pasos.push({
      fase,
      linea,
      texto,
      marcos: this.marcos.map((m) => ({ ...m })),
      terminados: this.terminados.map((m) => ({ ...m })),
      impreso: [...this.impreso],
      ...(foco === undefined ? {} : { foco }),
    });
    return this.pasos.at(-1)!;
  }

  llamar<T>(
    nombre: string,
    detalle: string,
    linea: number,
    cuerpo: (m: Marco) => T,
    resultado?: (r: T) => number | undefined,
  ): T {
    if (this.marcos.length >= this.limite) throw new Desbordamiento();
    const m: Marco = { id: this.id(), nombre, detalle };
    this.marcos.push(m);
    this.paso(
      "entra",
      linea,
      `Se llama a ${nombre}: entra su marco, con sus variables y el punto al que debe volver.`,
      m.id,
    );
    const r = cuerpo(m);
    this.marcos.pop();
    const devuelve = resultado?.(r);
    if (devuelve !== undefined) m.devuelve = devuelve;
    this.terminados.push(m);
    const quien = this.marcos.at(-1);
    this.paso(
      "sale",
      linea,
      `${nombre} termina: su marco sale${devuelve === undefined ? "" : ` y devuelve ${formato(devuelve)}`}.${quien ? ` ${quien.nombre} sigue justo donde estaba.` : ""}`,
      m.id,
    );
    return r;
  }

  imprimir(texto: string, linea: number) {
    this.impreso.push(texto);
    return this.paso("linea", linea, `Imprime «${texto}».`);
  }
}

export function guionTrazaLlamadas(): PasoLlamada[] {
  const l = new Llamadas();
  const c = () =>
    l.llamar("c()", "", 4, () => {
      const p = l.imprimir("c", 7);
      p.ocultar = true;
      p.predice = {
        enunciado: "¿Qué se imprime primero?",
        respuesta: "c",
        opciones: [
          { valor: "fin a", etiqueta: "fin a" },
          { valor: "fin b", etiqueta: "fin b" },
          { valor: "c", etiqueta: "c" },
        ],
        pista:
          "a y b todavía esperan: no pueden seguir hasta que termine lo que llamaron.",
      };
    });
  const b = () =>
    l.llamar("b()", "", 1, () => {
      l.paso("linea", 4, "b llama a c y se queda esperando.");
      c();
      l.imprimir("fin b", 5);
    });
  l.llamar("a()", "", 1, () => {
    l.paso("linea", 1, "a llama a b y se queda esperando.");
    b();
    l.imprimir("fin a", 2);
  });
  l.paso(
    "linea",
    2,
    "Salieron en orden inverso al de entrada: el último en empezar fue el primero en acabar.",
  );
  return l.pasos;
}

const MARCOS_MAXIMOS = 8;

export function guionRecursion(sinCasoBase: boolean): PasoLlamada[] {
  const l = new Llamadas(MARCOS_MAXIMOS);
  const fact = (n: number): number =>
    l.llamar(
      `fact(${n})`,
      `n = ${n}`,
      2,
      (m) => {
        if (!sinCasoBase && n <= 1) {
          l.paso(
            "linea",
            1,
            `n vale ${n}: este es el caso que no llama a nadie.`,
            m.id,
          );
          return 1;
        }
        l.paso(
          "linea",
          2,
          `Para saber fact(${n}) hace falta fact(${n - 1}).`,
          m.id,
        );
        const r = fact(n - 1);
        m.detalle = `n = ${n}, r = ${r}`;
        l.paso("linea", 3, `Ya tiene r = ${r}. Calcula ${n} × ${r}.`, m.id);
        return n * r;
      },
      (r) => r,
    );
  try {
    fact(4);
  } catch (e) {
    if (!(e instanceof Desbordamiento)) throw e;
    const fin = l.paso(
      "desborde",
      2,
      `Nadie para la recursión: la pila se llenó con ${l.marcos.length} marcos. Es el desbordamiento de pila, en inglés stack overflow. Una pila real aguanta miles, pero también se acaba.`,
    );
    fin.desborde = true;
    return l.pasos;
  }
  const salida = l.pasos.find((p) => p.fase === "sale")!;
  salida.ocultar = true;
  salida.toca = "marco";
  salida.predice = {
    enunciado: "¿Qué marco sale primero? Tócalo.",
    respuesta: salida.terminados.at(-1)!.id,
    pista: "Sale el último que entró: el que está en el tope.",
  };
  return l.pasos;
}

export function guionVacia(diseno: DisenoVacia): PasoPila[] {
  const p = new Pizarra({ diseno });
  const ops: OperacionPila[] = [
    { op: "push", valor: 7 },
    ...sacar(2),
    ...(diseno === "sin-definir" ? meter(4) : []),
  ];
  const pasos = guionPila(
    ops,
    "Una pila con un solo valor. Sácalo, y luego intenta sacar otra vez.",
    { pizarra: p },
  );
  if (diseno === "sin-definir") {
    const fin = pasos.at(-1)!;
    fin.fase = "sin-definir";
    fin.texto =
      "push(4) escribe en esa misma celda: acaba de pisar el dato ajeno y nadie avisó. Esta es solo una de las cosas que pueden pasar: nadie la define.";
  }
  return pasos;
}

export class ColaArray<T> {
  datos: T[] = [];
  movimientos = 0;

  encolar(x: T) {
    this.datos.push(x);
  }

  desencolar(): T | undefined {
    if (this.datos.length === 0) return undefined;
    const x = this.datos[0]!;
    for (let i = 1; i < this.datos.length; i++) {
      this.datos[i - 1] = this.datos[i]!;
      this.movimientos++;
    }
    this.datos.pop();
    return x;
  }
}

export class ColaDosPilas<T> {
  entrada = new PilaVector<T>();
  salida = new PilaVector<T>();
  movimientos = 0;

  encolar(x: T) {
    this.entrada.push(x);
  }

  volcarUno(): T | undefined {
    const x = this.entrada.pop();
    if (x === undefined) return undefined;
    this.salida.push(x);
    this.movimientos++;
    return x;
  }

  get debeVolcar() {
    return this.salida.longitud === 0 && this.entrada.longitud > 0;
  }

  desencolar(): T | undefined {
    if (this.debeVolcar) while (this.entrada.longitud > 0) this.volcarUno();
    return this.salida.pop();
  }
}

export interface Nodo<T> {
  valor: T;
  sig: Nodo<T> | null;
}

export class ColaEnlazada<T> {
  cabeza: Nodo<T> | null = null;
  cola: Nodo<T> | null = null;
  readonly olvidaCola: boolean;

  constructor(o: { olvidaCola?: boolean } = {}) {
    this.olvidaCola = o.olvidaCola ?? false;
  }

  encolar(x: T) {
    const nodo: Nodo<T> = { valor: x, sig: null };
    if (this.cola) this.cola.sig = nodo;
    else this.cabeza = nodo;
    this.cola = nodo;
  }

  desencolar(): T | undefined {
    if (!this.cabeza) return undefined;
    const x = this.cabeza.valor;
    this.cabeza = this.cabeza.sig;
    if (!this.cabeza && !this.olvidaCola) this.cola = null;
    return x;
  }
}

export interface NodoFoto {
  pieza: Pieza;
  hueco: number;
  sig: number | null;
  muerto?: boolean;
}

export type FotoCola =
  | { tipo: "array"; celdas: (Pieza | null)[]; limite?: number }
  | { tipo: "dos-pilas"; entrada: Pieza[]; salida: Pieza[] }
  | {
      tipo: "lista";
      nodos: NodoFoto[];
      cabeza: number | null;
      cola: number | null;
    }
  | { tipo: "ambas"; pila: Pieza[]; cola: Pieza[]; salenPila: Pieza[] }
  | { tipo: "caso"; estructura: Estructura; piezas: Pieza[] };

export type FaseCola =
  | "inicio"
  | "entra"
  | "sale"
  | "corre"
  | "vuelca"
  | "vacia"
  | "perdido"
  | "rechaza"
  | "agotada";

export interface PasoCola extends PasoEscena {
  fase: FaseCola;
  foto: FotoCola;
  salieron: Pieza[];
  cinta: readonly string[];
  cursor?: number;
  movimientos: number;
  operaciones: number;
  suma?: number[];
  foco?: number;
  perdido?: boolean;
  rechazados?: number;
  documento?: string;
  acierto?: boolean;
}

export type Representacion = "array" | "dos-pilas" | "lista";

export const MAXIMO_COLA = 8;

export class EscenaCola {
  private readonly id = contador();
  readonly array = new ColaArray<Pieza>();
  readonly pilas = new ColaDosPilas<Pieza>();
  readonly lista: ColaEnlazada<Pieza>;
  private readonly huecos = new Map<Nodo<Pieza>, number>();
  private salieron: Pieza[] = [];
  private suma: number[] = [];
  private operaciones = 0;
  private pasosDePila = 0;
  cinta: readonly string[] = [];
  cursor: number | undefined;

  constructor(
    readonly rep: Representacion,
    o: { olvidaCola?: boolean } = {},
  ) {
    this.lista = new ColaEnlazada<Pieza>(o);
  }

  get lleno() {
    if (this.rep === "array") return this.array.datos.length >= MAXIMO_COLA;
    if (this.rep === "dos-pilas")
      return (
        this.pilas.entrada.longitud + this.pilas.salida.longitud >= MAXIMO_COLA
      );
    return this.huecos.size >= MAXIMO_COLA;
  }

  private fotoLista(): FotoCola {
    const { cabeza, cola } = this.lista;
    const vivos = new Set<Nodo<Pieza>>();
    for (let n = cabeza; n; n = n.sig) vivos.add(n);
    const nodos: NodoFoto[] = [...this.huecos].map(([n, hueco]) => ({
      pieza: n.valor,
      hueco,
      sig: n.sig ? (this.huecos.get(n.sig) ?? null) : null,
      ...(vivos.has(n) ? {} : { muerto: true }),
    }));
    return {
      tipo: "lista",
      nodos,
      cabeza: cabeza ? this.huecos.get(cabeza)! : null,
      cola: cola ? this.huecos.get(cola)! : null,
    };
  }

  private foto(celdas?: (Pieza | null)[]): FotoCola {
    if (this.rep === "array")
      return { tipo: "array", celdas: celdas ?? [...this.array.datos] };
    if (this.rep === "dos-pilas")
      return {
        tipo: "dos-pilas",
        entrada: this.pilas.entrada.vista().map((p) => ({ ...p })),
        salida: this.pilas.salida.vista().map((p) => ({ ...p })),
      };
    return this.fotoLista();
  }

  private movimientos() {
    if (this.rep === "array") return this.array.movimientos;
    return this.rep === "dos-pilas" ? this.pasosDePila : 0;
  }

  paso(
    fase: FaseCola,
    texto: string,
    extra: Partial<PasoCola> & { celdas?: (Pieza | null)[] } = {},
  ): PasoCola {
    const { celdas, ...resto } = extra;
    return {
      fase,
      texto,
      foto: this.foto(celdas),
      salieron: this.salieron.map((p) => ({ ...p })),
      cinta: this.cinta,
      ...(this.cursor === undefined ? {} : { cursor: this.cursor }),
      movimientos: this.movimientos(),
      operaciones: this.operaciones,
      ...(this.suma.length ? { suma: [...this.suma] } : {}),
      ...resto,
    };
  }

  private tocar(p: Pieza) {
    p.vida = (p.vida ?? 0) + 1;
    this.pasosDePila++;
  }

  private huecoLibre() {
    const usados = new Set(this.huecos.values());
    let h = 0;
    while (usados.has(h)) h++;
    return h;
  }

  encolar(valor: Valor): PasoCola[] {
    this.operaciones++;
    const pieza: Pieza = { id: this.id(), valor };
    if (this.rep === "array") {
      this.array.encolar(pieza);
      return [
        this.paso(
          "entra",
          `encolar(${valor}): entra al final, en la celda ${this.array.datos.length - 1}.`,
          { foco: pieza.id },
        ),
      ];
    }
    if (this.rep === "dos-pilas") {
      this.pilas.encolar(pieza);
      this.tocar(pieza);
      return [
        this.paso("entra", `encolar(${valor}): push en entrada.`, {
          foco: pieza.id,
        }),
      ];
    }
    const antes = this.lista.cola;
    const estabaVacia = !this.lista.cabeza;
    this.lista.encolar(pieza);
    this.huecos.set(this.lista.cola!, this.huecoLibre());
    const perdido = estabaVacia && antes !== null;
    return [
      this.paso(
        "entra",
        perdido
          ? `encolar(${valor}) se engancha al nodo que ya salió. cabeza sigue en nada: nadie puede llegar a este valor.`
          : estabaVacia
            ? `encolar(${valor}): la cola estaba vacía, así que cabeza y cola apuntan al nodo nuevo.`
            : `encolar(${valor}): nodo nuevo tras la cola. Solo cambió un enlace.`,
        { foco: pieza.id, ...(perdido ? { perdido } : {}) },
      ),
    ];
  }

  desencolar(): PasoCola[] {
    this.operaciones++;
    if (this.rep === "array") return this.desencolarArray();
    if (this.rep === "dos-pilas") return this.desencolarPilas();
    return this.desencolarLista();
  }

  private desencolarArray(): PasoCola[] {
    const antes = [...this.array.datos];
    const movidos = this.array.movimientos;
    const x = this.array.desencolar();
    if (!x)
      return [this.paso("vacia", "La cola está vacía: no hay nada que sacar.")];
    this.salieron.push(x);
    const hueco = [null, ...antes.slice(1)];
    const sale = this.paso(
      "sale",
      `desencolar() devuelve ${x.valor}. La celda 0 queda libre, pero el siguiente debe estar en la celda 0.`,
      { foco: x.id, celdas: hueco },
    );
    sale.movimientos = movidos;
    const n = this.array.movimientos - movidos;
    this.suma.push(n);
    return [
      sale,
      this.paso(
        "corre",
        n === 0
          ? "No queda nadie por mover."
          : `Por eso ${n === 1 ? "1 valor se corre" : `${n} valores se corren`} una celda a la izquierda.`,
      ),
    ];
  }

  private desencolarPilas(): PasoCola[] {
    const pasos: PasoCola[] = [];
    const q = this.pilas;
    if (q.salida.longitud === 0 && q.entrada.longitud === 0)
      return [
        this.paso(
          "vacia",
          "Las dos pilas están vacías: no hay nada que sacar.",
        ),
      ];
    while (q.debeVolcar || (pasos.length > 0 && q.entrada.longitud > 0)) {
      const x = q.volcarUno()!;
      this.tocar(x);
      this.tocar(x);
      pasos.push(
        this.paso(
          "vuelca",
          `salida está vacía: el ${x.valor} pasa de entrada a salida.`,
          { foco: x.id },
        ),
      );
    }
    const x = q.salida.pop()!;
    this.tocar(x);
    this.salieron.push(x);
    pasos.push(
      this.paso(
        "sale",
        `desencolar() hace pop de salida y devuelve ${x.valor}.`,
        {
          foco: x.id,
        },
      ),
    );
    return pasos;
  }

  private desencolarLista(): PasoCola[] {
    const nodo = this.lista.cabeza;
    if (!nodo) {
      const perdidos = [...this.huecos.keys()].length > 1;
      return [
        this.paso(
          "vacia",
          perdidos
            ? "cabeza está en nada: para la cola no hay nada que sacar, aunque el valor sigue en memoria. Se perdió."
            : "La cola está vacía: no hay nada que sacar.",
          perdidos ? { perdido: true } : {},
        ),
      ];
    }
    const x = this.lista.desencolar()!;
    this.salieron.push(x);
    if (this.lista.cola !== nodo) this.huecos.delete(nodo);
    const vacia = !this.lista.cabeza;
    return [
      this.paso(
        "sale",
        !vacia
          ? `desencolar() devuelve ${x.valor}: cabeza pasa al siguiente. Ningún valor se movió.`
          : this.lista.cola
            ? `desencolar() devuelve ${x.valor}, pero cola sigue apuntando al nodo que salió.`
            : `desencolar() devuelve ${x.valor}. Era el último: cabeza y cola quedan en nada.`,
        { foco: x.id },
      ),
    ];
  }
}

type OperacionCola = { op: "encolar"; valor: Valor } | { op: "desencolar" };

const encolar = (...valores: Valor[]): OperacionCola[] =>
  valores.map((valor) => ({ op: "encolar", valor }));
const desencolar = (veces: number): OperacionCola[] =>
  Array.from({ length: veces }, () => ({ op: "desencolar" }));

function guionDe(
  rep: Representacion,
  ops: readonly OperacionCola[],
  apertura: string,
  preguntas: Readonly<Record<number, (pasos: PasoCola[]) => void>>,
  cierre?: (e: EscenaCola) => PasoCola,
): PasoCola[] {
  const e = new EscenaCola(rep);
  e.cinta = ops.map((o) =>
    o.op === "encolar" ? `encolar ${o.valor}` : "desencolar",
  );
  const pasos = [e.paso("inicio", apertura)];
  ops.forEach((o, i) => {
    e.cursor = i;
    const nuevos = o.op === "encolar" ? e.encolar(o.valor) : e.desencolar();
    preguntas[i]?.(nuevos);
    pasos.push(...nuevos);
  });
  if (cierre) pasos.push(cierre(e));
  return pasos;
}

const preguntar = (paso: PasoCola, predice: Pregunta) => {
  paso.ocultar = true;
  paso.predice = predice;
};

const numeros = (...valores: number[]) =>
  valores.map((v) => ({ valor: v, etiqueta: String(v) }));

function guionFifo(): PasoCola[] {
  const id = contador();
  const pila = new PilaVector<Pieza>();
  const cola = new ColaArray<Pieza>();
  const salieron: Pieza[] = [];
  const salenPila: Pieza[] = [];
  const ops: (number | "sacar")[] = [
    1,
    2,
    3,
    "sacar",
    "sacar",
    4,
    "sacar",
    "sacar",
  ];
  const cinta = ops.map((o) => (o === "sacar" ? "sacar" : `meter ${o}`));
  const paso = (
    fase: FaseCola,
    texto: string,
    extra: Partial<PasoCola> = {},
  ): PasoCola => ({
    fase,
    texto,
    foto: {
      tipo: "ambas",
      pila: pila.vista(),
      cola: [...cola.datos],
      salenPila: [...salenPila],
    },
    salieron: [...salieron],
    cinta,
    movimientos: 0,
    operaciones: 0,
    ...extra,
  });
  const pasos = [
    paso(
      "inicio",
      "Dos estructuras reciben exactamente lo mismo: una pila y una cola. En la pila se entra y se sale por arriba. En la cola se entra por un extremo y se sale por el otro.",
    ),
  ];
  ops.forEach((o, i) => {
    if (o !== "sacar") {
      pila.push({ id: id(), valor: o });
      cola.encolar({ id: id(), valor: o });
      pasos.push(paso("entra", `Entra el ${o} en las dos.`, { cursor: i }));
      return;
    }
    const dePila = pila.pop()!;
    const deCola = cola.desencolar()!;
    salenPila.push(dePila);
    salieron.push(deCola);
    const p = paso(
      "sale",
      `De la pila sale el ${dePila.valor}, el último que entró. De la cola, el ${deCola.valor}, el primero.`,
      { cursor: i, foco: deCola.id },
    );
    if (i === 3) {
      p.toca = "pieza";
      preguntar(p, {
        enunciado: "¿Qué valor sale de la cola? Tócalo.",
        respuesta: deCola.id,
        pista: "En una cola sale el que lleva más tiempo esperando.",
      });
    }
    pasos.push(p);
  });
  pasos.push(
    paso(
      "inicio",
      "Misma entrada, salidas distintas. La cola entrega en el orden de llegada: el primero que entra es el primero que sale.",
    ),
  );
  return pasos;
}

export type CapituloCola = "fifo" | "ingenua" | "dos-pilas" | "enlazada";

export function guionCola(capitulo: CapituloCola): PasoCola[] {
  if (capitulo === "fifo") return guionFifo();
  if (capitulo === "ingenua")
    return guionDe(
      "array",
      [...encolar(1, 2, 3, 4, 5), ...desencolar(5)],
      "Una cola sobre un array: encolar agrega al final y desencolar borra la celda 0.",
      {
        5: (p) =>
          preguntar(p.at(-1)!, {
            enunciado: "Salió el 1. ¿Cuántos valores deben correrse?",
            respuesta: 4,
            opciones: numeros(1, 4, 5),
            pista: "Todos los que quedan deben bajar una celda.",
          }),
        7: (p) =>
          preguntar(p.at(-1)!, {
            enunciado: "Ahora quedan 2 tras sacar el 3. ¿Cuántos se corren?",
            respuesta: 2,
            opciones: numeros(1, 2, 3),
            pista: "Se mueven todos los que quedaron.",
          }),
      },
      (e) =>
        e.paso(
          "inicio",
          "Con 5 valores: 4 + 3 + 2 + 1 = 10 movimientos. Con n valores la suma es n(n − 1)/2: crece mucho más rápido que n.",
        ),
    );
  if (capitulo === "dos-pilas")
    return guionDe(
      "dos-pilas",
      [...encolar(1, 2, 3), ...desencolar(1), ...encolar(4), ...desencolar(3)],
      "Dos pilas: entrada recibe y salida entrega. Los puntos de cada valor cuentan sus paradas.",
      {
        3: (p) => {
          preguntar(p[0]!, {
            enunciado: "salida está vacía. ¿Cuántos valores pasan a salida?",
            respuesta: 3,
            opciones: numeros(0, 1, 3),
            pista: "Pasan todos los que están en entrada, uno a uno.",
          });
        },
        5: (p) => {
          preguntar(p[0]!, {
            enunciado: "¿Este desencolar vuelve a volcar?",
            respuesta: "no",
            opciones: [
              { valor: "si", etiqueta: "Sí" },
              { valor: "no", etiqueta: "No" },
            ],
            pista:
              "Solo se vuelca cuando salida está vacía. Aún tiene valores.",
          });
        },
      },
      (e) => {
        const fin = e.paso("inicio", "");
        fin.texto = `${fin.operaciones} operaciones, ${fin.movimientos} pasos de pila: ${fin.movimientos / fin.operaciones} por operación. Un desencolar puede mover mucho, pero cada valor hace solo 4 paradas: entra, sale, entra, sale. Repartido, cada operación es O(1) amortizado.`;
        return fin;
      },
    );
  return guionDe(
    "lista",
    [...encolar(1, 2, 3), ...desencolar(1), ...encolar(4), ...desencolar(3)],
    "Sin array: cada valor vive en un nodo, en cualquier sitio de la memoria. cabeza y cola son dos flechas.",
    {
      3: (p) =>
        preguntar(p.at(-1)!, {
          enunciado: "Sale el 1. ¿Cuántos valores cambian de sitio?",
          respuesta: 0,
          opciones: numeros(0, 2, 3),
          pista: "Solo se mueve una flecha: cabeza pasa al siguiente nodo.",
        }),
      7: (p) =>
        preguntar(p.at(-1)!, {
          enunciado: "Sale el último nodo. ¿A qué debe apuntar cola?",
          respuesta: "nada",
          opciones: [
            { valor: "nada", etiqueta: "A nada" },
            { valor: "nodo", etiqueta: "Al nodo que salió" },
          ],
          pista:
            "Si cola siguiera en ese nodo, el próximo valor se engancharía a algo que ya no está en la lista.",
        }),
    },
  );
}

const MEMORIA = 6;

export function guionLimite(limite: number | undefined): PasoCola[] {
  const e = new EscenaCola("array");
  let rechazados = 0;
  const conLimite = (p: PasoCola): PasoCola => {
    if (p.foto.tipo === "array" && limite !== undefined) p.foto.limite = limite;
    p.rechazados = rechazados;
    return p;
  };
  const pasos = [
    conLimite(
      e.paso(
        "inicio",
        limite === undefined
          ? "Cada turno llegan 2 trabajos y solo se atiende 1. La memoria tiene 6 celdas."
          : `Lo mismo, pero con un límite de ${limite}: si está llena, el trabajo nuevo se rechaza.`,
      ),
    ),
  ];
  let trabajo = 0;
  for (let turno = 1; turno <= 6; turno++) {
    for (let k = 0; k < 2; k++) {
      trabajo++;
      const n = e.array.datos.length;
      if (limite !== undefined && n >= limite) {
        rechazados++;
        pasos.push(
          conLimite(
            e.paso(
              "rechaza",
              `Llega el trabajo ${trabajo}, pero la cola está llena: se rechaza. Quien lo envió se entera y el sistema sigue en pie.`,
            ),
          ),
        );
      } else if (n >= MEMORIA) {
        pasos.push(
          conLimite(
            e.paso(
              "agotada",
              `Llega el trabajo ${trabajo} y no queda memoria. La cola solo aplazó el problema: entraban más trabajos de los que salían.`,
            ),
          ),
        );
        return pasos;
      } else {
        const [p] = e.encolar(trabajo);
        pasos.push(conLimite({ ...p!, texto: `Llega el trabajo ${trabajo}.` }));
      }
    }
    const [sale, corre] = e.desencolar();
    pasos.push(
      conLimite({
        ...corre!,
        texto: `Se atiende el trabajo ${sale?.salieron.at(-1)?.valor}.`,
      }),
    );
  }
  return pasos;
}

export type Estructura = "pila" | "cola";
export type Caso = "deshacer" | "turnos" | "parentesis";

function bolsa(estructura: Estructura) {
  if (estructura === "pila") {
    const p = new PilaVector<Pieza>();
    return {
      meter: (x: Pieza) => p.push(x),
      sacar: () => p.pop(),
      vista: () => p.vista(),
    };
  }
  const c = new ColaArray<Pieza>();
  return {
    meter: (x: Pieza) => c.encolar(x),
    sacar: () => c.desencolar(),
    vista: () => [...c.datos],
  };
}

export function guionCaso(
  caso: Caso,
  estructura: Estructura,
): { correcta: boolean; pasos: PasoCola[] } {
  const b = bolsa(estructura);
  const id = contador();
  const salieron: Pieza[] = [];
  const paso = (
    fase: FaseCola,
    texto: string,
    extra: Partial<PasoCola> = {},
  ): PasoCola => ({
    fase,
    texto,
    foto: { tipo: "caso", estructura, piezas: b.vista() },
    salieron: [...salieron],
    cinta: [],
    movimientos: 0,
    operaciones: 0,
    ...extra,
  });
  const pieza = (valor: Valor): Pieza => ({ id: id(), valor });
  const sacar = () => {
    const x = b.sacar()!;
    salieron.push(x);
    return x;
  };

  if (caso === "deshacer") {
    const cinta = ["hola", "mundo", "foto", "Deshacer"];
    const doc = () =>
      b
        .vista()
        .map((p) => p.valor)
        .join(" ");
    const pasos = [
      paso("inicio", "Tres cambios en un editor, y luego Deshacer.", {
        cinta,
        documento: "",
      }),
    ];
    ["hola", "mundo", "foto"].forEach((v, i) => {
      b.meter(pieza(v));
      pasos.push(
        paso("entra", `Escribes «${v}».`, {
          cinta,
          cursor: i,
          documento: doc(),
        }),
      );
    });
    const x = sacar();
    const correcta = doc() === "hola mundo";
    pasos.push(
      paso(
        "sale",
        correcta
          ? `Deshacer revierte «${x.valor}», lo último que hiciste. Es lo que esperabas.`
          : `Deshacer revierte «${x.valor}», lo primero que escribiste, y «foto» sigue ahí. Importa el último.`,
        { cinta, cursor: 3, documento: doc(), acierto: correcta },
      ),
    );
    return { correcta, pasos };
  }

  if (caso === "turnos") {
    const ops = [
      "Ana",
      "Beto",
      "Caro",
      "atender",
      "Dani",
      "atender",
      "Eva",
      "atender",
    ];
    const pasos = [
      paso(
        "inicio",
        "Llega gente a una impresora, o peticiones a un servidor. Se atiende a uno de vez en cuando.",
        {
          cinta: ops,
        },
      ),
    ];
    ops.forEach((o, i) => {
      if (o === "atender") {
        const x = sacar();
        pasos.push(
          paso("sale", `Se atiende a ${x.valor}.`, { cinta: ops, cursor: i }),
        );
      } else {
        b.meter(pieza(o));
        pasos.push(paso("entra", `Llega ${o}.`, { cinta: ops, cursor: i }));
      }
    });
    const correcta = salieron[0]?.valor === "Ana";
    pasos.push(
      paso(
        "inicio",
        correcta
          ? "Cada quien pasó en su orden de llegada: nadie espera para siempre."
          : "Ana llegó primero y sigue esperando. Mientras lleguen nuevos, quizá nunca pase.",
        { cinta: ops, acierto: correcta },
      ),
    );
    return { correcta, pasos };
  }

  const texto = "([])";
  const cinta = [...texto];
  const pasos = [
    paso("inicio", "Comprueba un texto que cierra bien: ([]).", { cinta }),
  ];
  for (const [i, c] of cinta.entries()) {
    if (ABRE.has(c)) {
      b.meter(pieza(c));
      pasos.push(paso("entra", `«${c}» abre: entra.`, { cinta, cursor: i }));
      continue;
    }
    const a = sacar();
    if (a.valor !== CIERRA[c]) {
      pasos.push(
        paso(
          "sale",
          `«${c}» recibe «${a.valor}», la apertura más antigua, y da error en un texto correcto. Cada cierre pide la más reciente.`,
          { cinta, cursor: i, acierto: false },
        ),
      );
      return { correcta: false, pasos };
    }
    pasos.push(
      paso("sale", `«${c}» cierra «${a.valor}».`, { cinta, cursor: i }),
    );
  }
  pasos.push(
    paso(
      "inicio",
      "Todo cerró bien: cada cierre encontró la apertura más reciente.",
      { cinta, acierto: true },
    ),
  );
  return { correcta: true, pasos };
}

export function medirVaciado(n: number) {
  const ingenua = new ColaArray<number>();
  const dosPilas = new ColaDosPilas<number>();
  for (let i = 0; i < n; i++) {
    ingenua.encolar(i);
    dosPilas.encolar(i);
  }
  for (let i = 0; i < n; i++) {
    ingenua.desencolar();
    dosPilas.desencolar();
  }
  return { ingenua: ingenua.movimientos, dosPilas: dosPilas.movimientos };
}

export interface PasoMedida extends PasoEscena {
  hasta: number;
  n: number;
  ingenua: number;
  dosPilas: number;
}

const PUNTOS = 8;

export function pasosMedida(
  mayor: number,
  o: { predecir?: boolean } = {},
): {
  ns: number[];
  ingenua: number[];
  dosPilas: number[];
  pasos: PasoMedida[];
} {
  const ns = Array.from({ length: PUNTOS }, (_, i) =>
    Math.round((mayor * (i + 1)) / PUNTOS),
  );
  const medidas = ns.map(medirVaciado);
  const predecir = o.predecir ?? true;
  const pasos = ns.map((n, i): PasoMedida => {
    const { ingenua, dosPilas } = medidas[i]!;
    const base: PasoMedida = {
      hasta: i + 1,
      n,
      ingenua,
      dosPilas,
      texto: `Con ${formato(n)} valores: la ingenua movió ${formato(ingenua)} veces y la de dos pilas, ${formato(dosPilas)}.`,
    };
    if (predecir && i === 1) {
      const antes = medidas[0]!.ingenua;
      base.ocultar = true;
      base.predice = {
        enunciado: `Con ${formato(ns[0]!)} valores la ingenua movió ${formato(antes)}. ¿Y con el doble?`,
        respuesta: ingenua,
        opciones: [
          { valor: antes * 2, etiqueta: formato(antes * 2) },
          { valor: ingenua, etiqueta: formato(ingenua) },
          { valor: antes * 8, etiqueta: formato(antes * 8) },
        ],
        pista: "La suma n(n − 1)/2 lleva n multiplicado por n.",
      };
      base.texto = `El doble de valores cuesta cerca de ${(ingenua / antes).toFixed(1)} veces más. Las dos pilas, solo el doble.`;
    }
    return base;
  });
  return {
    ns,
    ingenua: medidas.map((m) => m.ingenua),
    dosPilas: medidas.map((m) => m.dosPilas),
    pasos,
  };
}
