export type Sentido = "min" | "max";

export interface Pieza {
  id: number;
  valor: number;
}

export interface Pregunta {
  enunciado: string;
  respuesta: string | number;
  opciones?: readonly { valor: string | number; etiqueta: string }[];
  pista: string;
}

export interface Foto {
  a: readonly (Pieza | null)[];
  capacidad: number;
  fuera: readonly Pieza[];
  intercambios: number;
  copias: number;
  sentido: Sentido;
}

export type Fase =
  | "inicio"
  | "nivel"
  | "nombre"
  | "formula"
  | "regla"
  | "ver"
  | "busca"
  | "crece"
  | "escribe"
  | "compara"
  | "sube"
  | "para"
  | "guarda"
  | "ultimo"
  | "elige"
  | "baja"
  | "devuelve"
  | "vacia"
  | "corre"
  | "empieza"
  | "toma"
  | "fin";

export type Codigo =
  | "formulas"
  | "regla"
  | "buscar"
  | "push"
  | "pop"
  | "maximo"
  | "construir"
  | "correr"
  | "malhijo"
  | "arriba"
  | "tiempo";

export interface Dato {
  nombre: string;
  valor: string;
  activa?: boolean;
}

export interface PasoHeap {
  texto: string;
  predice?: Pregunta | undefined;
  fase: Fase;
  foto: Foto;
  rotas: readonly (readonly [number, number])[];
  sel?: number | undefined;
  marcadas?: readonly number[];
  comparar?: readonly number[];
  revisadas?: readonly number[];
  enArbol?: number;
  etiquetas?: readonly { pos: number; texto: string }[];
  elegibles?: readonly number[];
  toca?: boolean;
  tablero?: readonly Dato[];
  codigo?: Codigo;
  mal?: boolean;
}

export interface OpcionesHeap {
  valores?: readonly number[];
  sentido?: Sentido;
  capacidad?: number;
  hijoEquivocado?: boolean;
  mudo?: boolean;
  base?: number;
}

export const padre = (i: number) => Math.floor((i - 1) / 2);
export const hijos = (i: number, n: number) =>
  [2 * i + 1, 2 * i + 2].filter((c) => c < n);
export const ultimoPadre = (n: number) => Math.floor(n / 2) - 1;

const capacidadPara = (n: number) => {
  let c = 1;
  while (c <= n) c = c * 2 + 1;
  return c;
};

export const lista = (a: readonly (Pieza | null)[]) =>
  `[${a.map((p) => p?.valor ?? "·").join(", ")}]`;

export function esHeap(valores: readonly number[], sentido: Sentido = "min") {
  return valores.every(
    (v, i) =>
      i === 0 ||
      (sentido === "min" ? valores[padre(i)]! <= v : valores[padre(i)]! >= v),
  );
}

export function familia(i: number, n: number) {
  return {
    padre: i > 0 ? padre(i) : undefined,
    izquierdo: 2 * i + 1 < n ? 2 * i + 1 : undefined,
    derecho: 2 * i + 2 < n ? 2 * i + 2 : undefined,
    cuentaPadre: i > 0 ? `(${i} − 1) / 2 = ${padre(i)}` : "es la raíz",
    cuentaIzquierdo: `2·${i} + 1 = ${2 * i + 1}${2 * i + 1 < n ? "" : ", no existe"}`,
    cuentaDerecho: `2·${i} + 2 = ${2 * i + 2}${2 * i + 2 < n ? "" : ", no existe"}`,
  };
}

export class Heap {
  a: (Pieza | null)[] = [];
  fuera: Pieza[] = [];
  intercambios = 0;
  comparaciones = 0;
  copias = 0;
  capacidad: number;
  readonly sentido: Sentido;
  readonly hijoEquivocado: boolean;
  private readonly mudo: boolean;
  private pasos: PasoHeap[] = [];
  private sig: number;

  constructor(o: OpcionesHeap = {}) {
    this.sentido = o.sentido ?? "min";
    this.hijoEquivocado = o.hijoEquivocado ?? false;
    this.mudo = o.mudo ?? false;
    this.sig = o.base ?? 1;
    this.a = (o.valores ?? []).map((v) => this.nueva(v));
    this.capacidad = o.capacidad ?? capacidadPara(this.a.length);
  }

  private nueva(valor: number): Pieza {
    return { id: this.sig++, valor };
  }

  get n() {
    return this.a.length;
  }

  private get menor() {
    return this.sentido === "min" ? "menor" : "mayor";
  }

  private get signo() {
    return this.sentido === "min" ? "<" : ">";
  }

  private get signoIgual() {
    return this.sentido === "min" ? "≤" : "≥";
  }

  valores() {
    return this.a.map((p) => p!.valor);
  }

  private arriba(a: number, b: number) {
    return this.sentido === "min" ? a < b : a > b;
  }

  private sobre(i: number, j: number) {
    this.comparaciones++;
    return this.arriba(this.a[i]!.valor, this.a[j]!.valor);
  }

  private v(i: number) {
    return this.a[i]!.valor;
  }

  rotas() {
    const out: (readonly [number, number])[] = [];
    this.a.forEach((p, c) => {
      const q = c > 0 ? this.a[padre(c)] : undefined;
      if (p && q && this.arriba(p.valor, q.valor)) out.push([padre(c), c]);
    });
    return out;
  }

  foto(): Foto {
    return {
      a: [...this.a],
      capacidad: this.capacidad,
      fuera: [...this.fuera],
      intercambios: this.intercambios,
      copias: this.copias,
      sentido: this.sentido,
    };
  }

  private texto() {
    return this.mudo ? "" : lista(this.a);
  }

  paso(
    fase: Fase,
    texto: string,
    extra: Partial<Omit<PasoHeap, "fase" | "texto" | "foto">> = {},
  ): PasoHeap {
    return { fase, texto, foto: this.foto(), rotas: this.rotas(), ...extra };
  }

  private grabar(...args: Parameters<Heap["paso"]>) {
    if (!this.mudo) this.pasos.push(this.paso(...args));
  }

  private cambiar(i: number, j: number) {
    [this.a[i], this.a[j]] = [this.a[j]!, this.a[i]!];
    this.intercambios++;
  }

  private destino(i: number) {
    const clon = new Heap({
      valores: this.valores(),
      sentido: this.sentido,
      mudo: true,
    });
    return clon.subir(i);
  }

  subir(i: number) {
    while (i > 0) {
      const p = padre(i);
      const cuenta = `Su padre está en (${i} − 1) / 2 = ${p} y vale ${this.v(p)}.`;
      const seguir = this.sobre(i, p);
      this.grabar(
        "compara",
        seguir
          ? `${cuenta} Como ${this.v(i)} ${this.signo} ${this.v(p)}, rompe la regla.`
          : `${cuenta} ${this.v(i)} no es ${this.menor} que ${this.v(p)}: se detiene.`,
        { comparar: [i, p] },
      );
      if (!seguir) return i;
      this.cambiar(i, p);
      this.grabar(
        "sube",
        `Se intercambian: ${this.texto()}. El ${this.v(p)} sube a la posición ${p}.`,
        { marcadas: [p] },
      );
      i = p;
    }
    if (this.n > 1)
      this.grabar(
        "para",
        `El ${this.v(0)} llegó a la raíz: no hay más padre.`,
        {
          marcadas: [0],
        },
      );
    return 0;
  }

  private crecer() {
    this.grabar(
      "crece",
      `El array está lleno: ${this.capacidad} de ${this.capacidad}. Se crea uno de ${this.capacidad * 2} y se copian los ${this.n} valores. Este push suelto cuesta O(n).`,
    );
    this.copias += this.n;
    this.capacidad *= 2;
  }

  push(x: number, o: { predecir?: boolean } = {}): PasoHeap[] {
    const desde = this.pasos.length;
    if (this.n === this.capacidad) this.crecer();
    this.a.push(this.nueva(x));
    const i = this.n - 1;
    const pregunta: Pregunta | undefined = o.predecir
      ? {
          enunciado: `¿a qué celda llega el ${x}? Tócala.`,
          respuesta: this.destino(i),
          pista: `Sube mientras sea ${this.menor} que su padre. Haz la cuenta (i − 1) / 2 y compara.`,
        }
      : undefined;
    this.grabar(
      "escribe",
      `El árbol debe seguir sin huecos, así que el ${x} se escribe en la primera posición libre: la ${i}.`,
      { marcadas: [i], predice: pregunta, toca: Boolean(o.predecir) },
    );
    this.subir(i);
    return this.pasos.slice(desde);
  }

  pop(o: { predecir?: boolean } = {}): PasoHeap[] {
    const desde = this.pasos.length;
    if (this.n === 0) {
      this.grabar(
        "vacia",
        "El heap está vacío: pop no tiene nada que devolver.",
      );
      return this.pasos.slice(desde);
    }
    const raiz = this.a[0]!;
    this.fuera.push(raiz);
    this.a[0] = null;
    this.grabar(
      "guarda",
      `Se guarda el ${raiz.valor} para devolverlo, antes de que la línea siguiente lo pise. La raíz queda vacía.`,
    );
    const ultimo = this.a.pop()!;
    if (this.n > 0) {
      this.a[0] = ultimo;
      this.grabar(
        "ultimo",
        `El único valor que se puede quitar sin dejar un hueco es el último. El ${ultimo.valor} pasa a la raíz y el array se acorta: ${this.texto()}.`,
        { marcadas: [0] },
      );
      this.bajar(0, o.predecir);
    }
    this.grabar(
      "devuelve",
      `Se devuelve el ${raiz.valor}.${this.n ? ` La raíz vuelve a ser el ${this.menor} de los que quedan: ${this.v(0)}.` : " El heap quedó vacío."}`,
    );
    return this.pasos.slice(desde);
  }

  ver(): PasoHeap[] {
    const desde = this.pasos.length;
    this.grabar(
      "ver",
      this.n
        ? `ver() lee la posición 0: el ${this.v(0)}. Nada se mueve.`
        : "ver() no tiene qué mirar: el heap está vacío.",
      { marcadas: this.n ? [0] : [] },
    );
    return this.pasos.slice(desde);
  }

  bajar(i: number, predecir = false) {
    for (;;) {
      const [izq, der] = hijos(i, this.n);
      if (izq === undefined) {
        this.grabar(
          "para",
          `El ${this.v(i)} está en la posición ${i}, sin hijos. Termina.`,
          { marcadas: [i] },
        );
        return i;
      }
      let elegido = izq;
      if (der !== undefined) {
        const cambia = this.hijoEquivocado
          ? this.sobre(izq, der)
          : this.sobre(der, izq);
        if (cambia) elegido = der;
      }
      const seguir = this.sobre(elegido, i);
      const preguntar = predecir && seguir && der !== undefined;
      this.grabar(
        "elige",
        der === undefined
          ? `El ${this.v(i)} tiene un solo hijo, el ${this.v(izq)}.`
          : this.hijoEquivocado
            ? `Los hijos del ${this.v(i)} son ${this.v(izq)} y ${this.v(der)}. Este código elige el ${this.v(elegido)}, el que debía quedar abajo.`
            : `Los hijos del ${this.v(i)} son ${this.v(izq)} y ${this.v(der)}. El ${this.menor} es el ${this.v(elegido)}.`,
        {
          comparar: der === undefined ? [i, izq] : [i, izq, der],
          predice: preguntar
            ? {
                enunciado: `¿con qué hijo intercambia el ${this.v(i)}? Tócalo.`,
                respuesta: elegido,
                pista: `Ese hijo va a quedar arriba, como padre del otro: debe ser el ${this.menor} de los dos.`,
              }
            : undefined,
          toca: preguntar,
          elegibles: der === undefined ? [izq] : [izq, der],
        },
      );
      if (!seguir) {
        this.grabar(
          "para",
          `${this.v(i)} ${this.signoIgual} ${this.v(elegido)}: la regla se cumple y termina.`,
          { marcadas: [i] },
        );
        return i;
      }
      this.cambiar(i, elegido);
      this.grabar(
        "baja",
        `Se intercambian: ${this.texto()}. El ${this.v(elegido)} sigue bajando desde la posición ${elegido}.`,
        { marcadas: [elegido] },
      );
      i = elegido;
    }
  }

  bajarDesde(i: number, predecir = false) {
    const desde = this.pasos.length;
    this.bajar(i, predecir);
    return this.pasos.slice(desde);
  }

  construir(o: { predecirInicio?: boolean; predecirHijo?: boolean } = {}) {
    const desde = this.pasos.length;
    const inicio = ultimoPadre(this.n);
    const hojas = this.a.map((_, i) => i).filter((i) => i > inicio);
    this.grabar(
      "empieza",
      `Las hojas no tienen hijos, así que ya cumplen la regla. Falta arreglar a los padres, del último hacia la raíz. El último es el padre de la posición ${this.n - 1}: la ${inicio}.`,
      {
        marcadas: [inicio],
        etiquetas: hojas.map((pos) => ({ pos, texto: "hoja" })),
        predice: o.predecirInicio
          ? {
              enunciado: "¿en qué posición empiezas a arreglar? Tócala.",
              respuesta: inicio,
              pista: `Es el padre del último valor: (${this.n - 1} − 1) / 2.`,
            }
          : undefined,
        toca: Boolean(o.predecirInicio),
      },
    );
    for (let i = inicio; i >= 0; i--) {
      if (!this.mudo)
        this.grabar(
          "toma",
          `Bajar la posición ${i}, que vale ${this.v(i)}. Debajo de ella ya todo cumple la regla.`,
          {
            marcadas: [i],
            revisadas: this.a.map((_, c) => c).filter((c) => c > 2 * i + 2),
          },
        );
      this.bajar(i, o.predecirHijo && i === 0);
    }
    this.grabar(
      "fin",
      `Listo: ${this.texto()}, con ${this.intercambios} intercambios para ${this.n} valores.`,
      { revisadas: this.a.map((_, c) => c).slice(1) },
    );
    return this.pasos.slice(desde);
  }

  colocar(valores: readonly number[]) {
    const quedan = this.a.map((p) => p!);
    this.a = valores.map((v) => {
      const k = quedan.findIndex((p) => p.valor === v);
      return k >= 0 ? quedan.splice(k, 1)[0]! : this.nueva(v);
    });
  }

  correr() {
    const movidos = this.n - 1;
    const raiz = this.a.shift()!;
    this.fuera.push(raiz);
    return movidos;
  }
}

export function leerValor(texto: string): number | undefined {
  const t = texto.trim();
  if (!/^\d{1,2}$/.test(t)) return undefined;
  return Number(t);
}

export function leerLista(texto: string, maximo = 15) {
  const partes = texto.split(/[\s,;]+/).filter(Boolean);
  if (!partes.length || partes.length > maximo) return undefined;
  const valores = partes.map(leerValor);
  return valores.every((v) => v !== undefined)
    ? (valores as number[])
    : undefined;
}

export function unoAUno(valores: readonly number[], sentido: Sentido = "min") {
  const h = new Heap({ sentido, mudo: true, capacidad: valores.length });
  for (const v of valores) h.push(v);
  return h;
}

export function alturaDe(i: number, n: number) {
  let h = 0;
  for (let c = 2 * i + 1; c < n; c = 2 * c + 1) h++;
  return h;
}
