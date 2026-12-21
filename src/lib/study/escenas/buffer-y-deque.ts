import { leerValor, type Valor } from "./pilas-y-colas";

export { leerValor };
export type { Valor };

export interface Pregunta {
  enunciado: string;
  respuesta: string | number;
  opciones?: readonly { valor: string | number; etiqueta: string }[];
  pista: string;
}

export type Modo = "logico" | "tal-cual";

export class Anillo<T> {
  private datos: (T | null)[];
  inicio = 0;
  longitud = 0;

  constructor(capacidad: number) {
    this.datos = Array.from({ length: capacidad }, () => null);
  }

  static desde<T>(
    celdas: readonly (T | null)[],
    inicio: number,
    longitud: number,
  ) {
    const a = new Anillo<T>(celdas.length);
    a.datos = [...celdas];
    a.inicio = inicio;
    a.longitud = longitud;
    return a;
  }

  get c() {
    return this.datos.length;
  }
  get fin() {
    return (this.inicio + this.longitud) % this.c;
  }
  get lleno() {
    return this.longitud === this.c;
  }
  get vacia() {
    return this.longitud === 0;
  }
  get celdas(): readonly (T | null)[] {
    return [...this.datos];
  }

  agregarAtras(x: T) {
    if (this.lleno) return false;
    this.datos[this.fin] = x;
    this.longitud++;
    return true;
  }

  agregarFrente(x: T) {
    if (this.lleno) return false;
    this.inicio = (this.inicio - 1 + this.c) % this.c;
    this.datos[this.inicio] = x;
    this.longitud++;
    return true;
  }

  quitarFrente(): T | null {
    if (this.vacia) return null;
    const x = this.datos[this.inicio]!;
    this.datos[this.inicio] = null;
    this.inicio = (this.inicio + 1) % this.c;
    this.longitud--;
    return x;
  }

  quitarAtras(): T | null {
    if (this.vacia) return null;
    this.longitud--;
    const x = this.datos[this.fin]!;
    this.datos[this.fin] = null;
    return x;
  }

  sobrescribir(x: T) {
    this.datos[this.inicio] = x;
    this.inicio = (this.inicio + 1) % this.c;
  }

  leer(i: number) {
    return this.datos[(this.inicio + i) % this.c] ?? null;
  }

  orden() {
    return Array.from({ length: this.longitud }, (_, i) => this.leer(i));
  }

  crecer(modo: Modo) {
    const nuevo: (T | null)[] = Array.from({ length: this.c * 2 }, () => null);
    if (modo === "logico") {
      this.orden().forEach((x, i) => (nuevo[i] = x));
      this.inicio = 0;
    } else this.datos.forEach((x, i) => (nuevo[i] = x));
    this.datos = nuevo;
  }
}

export class AnilloDosIndices<T> {
  private readonly datos: (T | null)[];
  inicio = 0;
  fin = 0;

  constructor(capacidad: number) {
    this.datos = Array.from({ length: capacidad }, () => null);
  }
  get celdas(): readonly (T | null)[] {
    return [...this.datos];
  }
  get pareceVacia() {
    return this.inicio === this.fin;
  }
  agregar(x: T) {
    this.datos[this.fin] = x;
    this.fin = (this.fin + 1) % this.datos.length;
  }
}

export class AnilloCeldaLibre<T> {
  private readonly datos: (T | null)[];
  inicio = 0;
  fin = 0;

  constructor(capacidad: number) {
    this.datos = Array.from({ length: capacidad }, () => null);
  }
  get celdas(): readonly (T | null)[] {
    return [...this.datos];
  }
  get lleno() {
    return (this.fin + 1) % this.datos.length === this.inicio;
  }
  agregar(x: T) {
    if (this.lleno) return false;
    this.datos[this.fin] = x;
    this.fin = (this.fin + 1) % this.datos.length;
    return true;
  }
}

export type Fase =
  | "inicio"
  | "entra"
  | "sale"
  | "frente"
  | "quita-atras"
  | "lleno"
  | "vacia"
  | "pisa"
  | "crece"
  | "copia"
  | "reubica"
  | "fuera";

export interface Foto {
  c: number;
  celdas: readonly (Valor | null)[];
  inicio: number | null;
  fin: number | null;
  longitud: number | null;
}

export interface Calculo {
  nombre: string;
  suma: string;
  a: number;
  res: number;
  c: number;
}

export interface Crece {
  vieja: readonly (Valor | null)[];
  nuevo: readonly (Valor | null)[];
  origen: readonly (number | null)[];
}

export interface PasoAnillo {
  texto: string;
  predice?: Pregunta | undefined;
  ocultar?: boolean;
  toca?: "celda";
  fase: Fase;
  forma: "recta" | "anillo";
  foto: Foto;
  foco?: readonly number[];
  calculo?: Calculo;
  devuelto?: Valor;
  oculto?: boolean;
  reservada?: number;
  crece?: Crece;
  nombreMarca?: string;
  conteo?: { a: number; cociente: number; resto: number; c: number };
  bits?: { a: string; mascara: string; resto: string };
  alerta?: string;
  logros?: readonly string[];
}

export interface Errores {
  sinMod?: boolean;
  sinC?: boolean;
  talCual?: boolean;
}

interface Opcion {
  texto?: string;
  predice?: { enunciado: string; pista: string };
  nombre?: string;
}

export const numero = (n: number) => String(n).replace("-", "−");

export function calculoAtras(a: Anillo<Valor>): Calculo {
  const suma = a.inicio + a.longitud;
  return {
    nombre: "inicio + longitud",
    suma: `${a.inicio} + ${a.longitud}`,
    a: suma,
    res: suma % a.c,
    c: a.c,
  };
}

function calculoAvance(a: Anillo<Valor>): Calculo {
  const suma = a.inicio + 1;
  return {
    nombre: "inicio + 1",
    suma: `${a.inicio} + 1`,
    a: suma,
    res: suma % a.c,
    c: a.c,
  };
}

function calculoFrente(a: Anillo<Valor>, sinC: boolean): Calculo {
  const c = a.c;
  return sinC
    ? {
        nombre: "inicio − 1",
        suma: `${a.inicio} − 1`,
        a: a.inicio - 1,
        res: (a.inicio - 1) % c,
        c,
      }
    : {
        nombre: "inicio − 1 + c",
        suma: `${a.inicio} − 1 + ${c}`,
        a: a.inicio - 1 + c,
        res: (a.inicio - 1 + c) % c,
        c,
      };
}

export class Guion {
  readonly pasos: PasoAnillo[] = [];
  forma: PasoAnillo["forma"] = "anillo";

  constructor(
    public a: Anillo<Valor>,
    public errores: Errores = {},
  ) {}

  foto(): Foto {
    const { c, celdas, inicio, fin, longitud } = this.a;
    return { c, celdas, inicio, fin, longitud };
  }

  paso(fase: Fase, texto: string, extra: Partial<PasoAnillo> = {}) {
    const p: PasoAnillo = {
      fase,
      forma: this.forma,
      texto,
      foto: this.foto(),
      ...extra,
    };
    this.pasos.push(p);
    return p;
  }

  private preguntar(p: PasoAnillo, cuesta: Opcion["predice"], celda: number) {
    if (!cuesta) return p;
    p.predice = { ...cuesta, respuesta: celda };
    p.toca = "celda";
    p.ocultar = true;
    return p;
  }

  private partido(): string[] {
    const { inicio, longitud, c } = this.a;
    return longitud >= 2 && inicio + longitud > c ? ["partido"] : [];
  }

  atras(x: Valor, o: Opcion = {}) {
    const a = this.a;
    const nombre = o.nombre ?? "agregar_atras";
    const calculo = calculoAtras(a);
    if (this.errores.sinMod && calculo.a >= a.c)
      return this.paso(
        "fuera",
        `${nombre}(${x}) sin mod: escribe en la celda ${calculo.a}, y el array termina en la ${a.c - 1}.`,
        {
          calculo: { ...calculo, res: calculo.a },
          foto: { ...this.foto(), fin: calculo.a },
          alerta: `datos[${calculo.a}] no existe`,
          logros: ["rompe"],
        },
      );
    if (a.lleno)
      return this.preguntar(
        this.paso(
          "lleno",
          o.texto ??
            `${nombre}(${x}): la cuenta caería en la celda ${calculo.res}, sobre el ${a.celdas[calculo.res]}. Por eso se mira primero: longitud = ${a.c}, está lleno.`,
          { foco: [calculo.res], calculo },
        ),
        o.predice,
        calculo.res,
      );
    const dio = calculo.a >= a.c;
    a.agregarAtras(x);
    return this.preguntar(
      this.paso(
        "entra",
        o.texto ??
          `${nombre}(${x}): se escribe en (${calculo.suma}) mod ${a.c} = ${calculo.res}.${dio ? " Dio la vuelta." : ""}`,
        {
          foco: [calculo.res],
          calculo,
          logros: [...(dio ? ["vuelta"] : []), ...this.partido()],
        },
      ),
      o.predice,
      calculo.res,
    );
  }

  frente(x: Valor, o: Opcion = {}) {
    const a = this.a;
    const calculo = calculoFrente(a, this.errores.sinC === true);
    if (calculo.res < 0)
      return this.paso(
        "fuera",
        `agregar_frente(${x}) sin + c: el resto de −1 entre ${a.c} da ${numero(calculo.res)}, y no hay celda ${numero(calculo.res)}.`,
        {
          calculo,
          foto: { ...this.foto(), inicio: calculo.res },
          alerta: `datos[${numero(calculo.res)}] no existe`,
          logros: ["rompe"],
        },
      );
    if (a.lleno)
      return this.paso("lleno", `agregar_frente(${x}): no queda sitio.`);
    const salta = a.inicio === 0;
    a.agregarFrente(x);
    return this.preguntar(
      this.paso(
        "frente",
        o.texto ??
          `agregar_frente(${x}): inicio retrocede a (${calculo.suma}) mod ${a.c} = ${calculo.res} y se escribe ahí.`,
        {
          foco: [calculo.res],
          calculo,
          logros: [...(salta ? ["salto"] : []), ...this.partido()],
        },
      ),
      o.predice,
      calculo.res,
    );
  }

  quitaFrente(o: Opcion = {}) {
    const a = this.a;
    const nombre = o.nombre ?? "quitar_frente";
    if (a.vacia)
      return this.paso("vacia", `${nombre}: no hay nada que devolver.`);
    const calculo = calculoAvance(a);
    if (this.errores.sinMod && calculo.a >= a.c)
      return this.paso(
        "fuera",
        `${nombre} sin mod: inicio pasa a ${calculo.a}, y el array termina en la celda ${a.c - 1}.`,
        {
          calculo: { ...calculo, res: calculo.a },
          foto: { ...this.foto(), inicio: calculo.a },
          alerta: `datos[${calculo.a}] no existe`,
          logros: ["rompe"],
        },
      );
    const celda = a.inicio;
    const x = a.quitarFrente()!;
    return this.paso(
      "sale",
      o.texto ??
        `${nombre}: devuelve el ${x}. inicio ← (${calculo.suma}) mod ${a.c} = ${calculo.res}.`,
      {
        foco: [celda],
        calculo,
        devuelto: x,
        logros: this.partido(),
      },
    );
  }

  quitaAtras(o: Opcion = {}) {
    const a = this.a;
    if (a.vacia)
      return this.paso("vacia", "quitar_atras: no hay nada que devolver.");
    const suma = `${a.inicio} + ${a.longitud - 1}`;
    const total = a.inicio + a.longitud - 1;
    const celda = total % a.c;
    const x = a.quitarAtras()!;
    return this.preguntar(
      this.paso(
        "quita-atras",
        o.texto ??
          `quitar_atras: longitud baja a ${a.longitud} y sale el valor de (${suma}) mod ${a.c} = ${celda}: el ${x}. inicio no se toca.`,
        {
          foco: [celda],
          calculo: {
            nombre: "inicio + longitud",
            suma,
            a: total,
            res: celda,
            c: a.c,
          },
          devuelto: x,
          logros: this.partido(),
        },
      ),
      o.predice,
      celda,
    );
  }

  crecer(modo: Modo, o: { predecirEn?: number } = {}) {
    const a = this.a;
    const { inicio, c, longitud } = a;
    const vieja = a.celdas;
    const nuevo: (Valor | null)[] = Array.from({ length: c * 2 }, () => null);
    const origen: (number | null)[] = nuevo.map(() => null);
    const estado = (): Crece => ({
      vieja,
      nuevo: [...nuevo],
      origen: [...origen],
    });
    this.paso("crece", `Está lleno: se pide un bloque de ${c * 2} celdas.`, {
      crece: estado(),
    });
    const total = modo === "logico" ? longitud : c;
    for (let i = 0; i < total; i++) {
      const celda = modo === "logico" ? (inicio + i) % c : i;
      nuevo[i] = vieja[celda] ?? null;
      origen[i] = celda;
      const p = this.paso(
        "copia",
        modo === "logico"
          ? `i = ${i}: se copia datos[(${inicio} + ${i}) mod ${c}], la celda ${celda}: el ${nuevo[i]}.`
          : `i = ${i}: la celda ${celda} se copia tal cual: el ${nuevo[i]} queda en la celda ${i}.`,
        {
          foco: [celda],
          crece: estado(),
          ...(modo === "logico"
            ? {
                calculo: {
                  nombre: "inicio + i",
                  suma: `${inicio} + ${i}`,
                  a: inicio + i,
                  res: celda,
                  c,
                },
              }
            : {}),
        },
      );
      if (o.predecirEn === i)
        this.preguntar(
          p,
          {
            enunciado: `i = ${i}. ¿Qué celda vieja se copia ahora? Tócala en el anillo.`,
            pista: `Sigue el anillo desde inicio: (${inicio} + ${i}) mod ${c}.`,
          },
          celda,
        );
    }
    a.crecer(modo);
    const hueco = a.orden().indexOf(null);
    return this.paso(
      "reubica",
      modo === "logico"
        ? "inicio ← 0. El orden lógico es el mismo, y ahora está contiguo desde la celda 0."
        : hueco < 0
          ? "Con inicio en 0 copiar tal cual sale bien, por suerte: el orden físico ya era el lógico."
          : `inicio sigue en ${inicio}, pero ahora se cuenta módulo ${c * 2}. El valor número ${hueco + 1} debería estar en la celda ${inicio + hueco}, y está vacía.`,
      hueco < 0
        ? { logros: ["crece"] }
        : {
            alerta: "El orden lógico tiene huecos",
            logros: ["crece", "rompe"],
          },
    );
  }
}
