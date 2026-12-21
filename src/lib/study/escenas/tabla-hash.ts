export type Clave = number | string;

export interface Entrada {
  clave: Clave;
  pendiente?: boolean;
}

export interface Foto {
  m: number;
  cubetas: Entrada[][];
}

export interface FilaHash {
  letra: string;
  cuenta: string;
  h: number;
}

export type Prediccion =
  | { tipo: "cubeta"; respuesta: number; pista: string }
  | { tipo: "crece"; respuesta: boolean; pista: string };

export type Fase =
  | "inicio"
  | "hash"
  | "modulo"
  | "compara"
  | "coloca"
  | "reemplaza"
  | "encuentra"
  | "no-esta"
  | "borra"
  | "umbral"
  | "crece"
  | "recoloca";

export interface Paso {
  fase: Fase;
  op?: Operacion["op"];
  texto: string;
  foto: Foto;
  clave?: Clave;
  hash?: number;
  filas?: FilaHash[];
  cubeta?: number;
  comparando?: Clave;
  comparaciones?: number;
  predice?: Prediccion;
  nueva?: Clave;
  perdida?: boolean;
}

export type Operacion =
  | { op: "poner"; clave: Clave }
  | { op: "buscar"; clave: Clave }
  | { op: "borrar"; clave: Clave };

export interface Opciones {
  m: number;
  umbral?: number;
  sinRecolocar?: boolean;
  crece?: (m: number) => number;
  verCarga?: boolean;
  predecirCubeta?: readonly Clave[];
  predecirCrecimiento?: readonly Clave[];
}

const A = "a".charCodeAt(0) - 1;

export function codigo(letra: string) {
  return letra.charCodeAt(0) - A;
}

export function hashDe(clave: Clave): { hash: number; filas: FilaHash[] } {
  if (typeof clave === "number") return { hash: clave, filas: [] };
  const filas: FilaHash[] = [];
  let h = 0;
  for (const letra of clave) {
    const c = codigo(letra);
    filas.push({ letra, cuenta: `${h} × 31 + ${c}`, h: h * 31 + c });
    h = h * 31 + c;
  }
  return { hash: h, filas };
}

export const indice = (hash: number, m: number) => ((hash % m) + m) % m;

export const cubetaDe = (clave: Clave, m: number) =>
  indice(hashDe(clave).hash, m);

export function leerClave(texto: string): Clave | undefined {
  const t = texto.trim().toLowerCase();
  if (/^-?\d{1,6}$/.test(t)) return Number(t);
  return /^[a-z]{1,8}$/.test(t) ? t : undefined;
}

const formato = (n: number) => n.toLocaleString("es");

export class TablaHash {
  m: number;
  readonly umbral: number;
  sinRecolocar: boolean;
  private cubetas: Entrada[][];
  private readonly crece: (m: number) => number;
  private readonly verCarga: boolean;
  private readonly predecirCubeta: ReadonlySet<Clave>;
  private readonly predecirCrecimiento: ReadonlySet<Clave>;

  constructor(o: Opciones) {
    this.m = o.m;
    this.umbral = o.umbral ?? 0.75;
    this.sinRecolocar = o.sinRecolocar ?? false;
    this.cubetas = Array.from({ length: o.m }, () => []);
    this.crece = o.crece ?? ((m) => m * 2);
    this.verCarga = o.verCarga ?? false;
    this.predecirCubeta = new Set(o.predecirCubeta);
    this.predecirCrecimiento = new Set(o.predecirCrecimiento);
  }

  get n() {
    return this.cubetas.reduce((sum, c) => sum + c.length, 0);
  }

  foto(): Foto {
    return {
      m: this.m,
      cubetas: this.cubetas.map((c) => c.map((e) => ({ ...e }))),
    };
  }

  inicio(texto: string): Paso {
    return { fase: "inicio", texto, foto: this.foto() };
  }

  private llegar(clave: Clave, preguntar: boolean): Paso[] {
    const { hash, filas } = hashDe(clave);
    const pasos: Paso[] = [];
    if (filas.length)
      pasos.push({
        fase: "hash",
        texto: `Una palabra no es una posición. Se convierte en un número letra a letra: ${clave} da ${formato(hash)}.`,
        foto: this.foto(),
        clave,
        hash,
        filas,
      });
    const cubeta = indice(hash, this.m);
    const cuenta = `${formato(hash)} mod ${this.m} = ${cubeta}`;
    pasos.push({
      fase: "modulo",
      texto: `${cuenta}. El resto siempre cae dentro de la tabla.`,
      foto: this.foto(),
      clave,
      hash,
      filas,
      cubeta,
      ...(preguntar
        ? {
            predice: {
              tipo: "cubeta" as const,
              respuesta: cubeta,
              pista: `Divide ${formato(hash)} entre ${this.m} y mira el resto.`,
            },
          }
        : {}),
    });
    return pasos;
  }

  private recorrer(clave: Clave, cubeta: number) {
    const pasos: Paso[] = [];
    const cadena = this.cubetas[cubeta]!;
    let comparaciones = 0;
    for (const e of cadena) {
      comparaciones++;
      const igual = e.clave === clave;
      pasos.push({
        fase: "compara",
        texto: igual
          ? `Compara con ${e.clave}: es la misma clave.`
          : `Compara con ${e.clave}: misma cubeta, pero otra clave.`,
        foto: this.foto(),
        clave,
        cubeta,
        comparando: e.clave,
        comparaciones,
      });
      if (igual) return { pasos, comparaciones, entrada: e };
    }
    return { pasos, comparaciones, entrada: undefined };
  }

  private crecer(clave: Clave): Paso[] {
    const nuevo = this.crece(this.m);
    const viejas = this.cubetas;
    const pasos: Paso[] = [];
    this.cubetas = Array.from({ length: nuevo }, (_, i) =>
      (viejas[i] ?? []).map((e) => ({ ...e, pendiente: !this.sinRecolocar })),
    );
    const anterior = this.m;
    this.m = nuevo;
    pasos.push({
      fase: "crece",
      texto: this.sinRecolocar
        ? `La tabla pasa de ${anterior} a ${nuevo} cubetas, y las claves se quedan donde estaban. Aquí está el error.`
        : `La tabla pasa de ${anterior} a ${nuevo} cubetas. Cambió m, así que ninguna clave sabe aún dónde va.`,
      foto: this.foto(),
      clave,
    });
    if (this.sinRecolocar) return pasos;
    for (const e of viejas.flat()) {
      for (const c of this.cubetas) {
        const i = c.findIndex((x) => x.clave === e.clave);
        if (i >= 0) c.splice(i, 1);
      }
      const cubeta = cubetaDe(e.clave, nuevo);
      this.cubetas[cubeta]!.push({ clave: e.clave });
      const { hash } = hashDe(e.clave);
      pasos.push({
        fase: "recoloca",
        texto: `${formato(hash)} mod ${nuevo} = ${cubeta}: la clave ${e.clave} recalcula su cubeta.`,
        foto: this.foto(),
        clave,
        hash,
        cubeta,
        nueva: e.clave,
      });
    }
    return pasos;
  }

  private poner(clave: Clave): Paso[] {
    const pasos: Paso[] = [];
    const yaEsta = this.cubetas.flat().some((e) => e.clave === clave);
    const carga = (this.n + 1) / this.m;
    if (!yaEsta) {
      const crece = carga > this.umbral;
      const preguntar = this.predecirCrecimiento.has(clave);
      if (crece || preguntar || this.verCarga)
        pasos.push({
          fase: "umbral",
          texto: crece
            ? `Con esta clave serían ${this.n + 1} en ${this.m} cubetas: ${(carga * 100).toFixed(0)} % de carga, por encima de ${(this.umbral * 100).toFixed(0)} %.`
            : `Con esta clave serían ${this.n + 1} en ${this.m} cubetas: ${(carga * 100).toFixed(0)} % de carga. Cabe.`,
          foto: this.foto(),
          clave,
          ...(preguntar
            ? {
                predice: {
                  tipo: "crece" as const,
                  respuesta: crece,
                  pista: `Calcula (${this.n} + 1) / ${this.m} y compáralo con ${String(this.umbral).replace(".", ",")}.`,
                },
              }
            : {}),
        });
      if (crece) pasos.push(...this.crecer(clave));
    }
    pasos.push(...this.llegar(clave, this.predecirCubeta.has(clave)));
    const cubeta = cubetaDe(clave, this.m);
    const r = this.recorrer(clave, cubeta);
    pasos.push(...r.pasos);
    if (r.entrada) {
      pasos.push({
        fase: "reemplaza",
        texto: `${clave} ya estaba: se actualiza su valor y no se añade otra entrada.`,
        foto: this.foto(),
        clave,
        cubeta,
        comparaciones: r.comparaciones,
      });
      return pasos;
    }
    this.cubetas[cubeta]!.push({ clave });
    pasos.push({
      fase: "coloca",
      texto:
        r.comparaciones > 0
          ? `Colisión: ${clave} entra a la cadena de la cubeta ${cubeta}, sin pisar a nadie.`
          : `${clave} entra en la cubeta ${cubeta}, que estaba vacía.`,
      foto: this.foto(),
      cubeta,
      nueva: clave,
      comparaciones: r.comparaciones,
    });
    return pasos;
  }

  private buscar(clave: Clave): Paso[] {
    const pasos = this.llegar(clave, this.predecirCubeta.has(clave));
    const cubeta = cubetaDe(clave, this.m);
    const r = this.recorrer(clave, cubeta);
    pasos.push(...r.pasos);
    const estaEnOtra = this.cubetas.flat().some((e) => e.clave === clave);
    pasos.push(
      r.entrada
        ? {
            fase: "encuentra",
            texto: `Encontrada tras ${r.comparaciones} ${r.comparaciones === 1 ? "comparación" : "comparaciones"}.`,
            foto: this.foto(),
            cubeta,
            comparando: clave,
            comparaciones: r.comparaciones,
          }
        : {
            fase: "no-esta",
            ...(estaEnOtra ? { perdida: true } : {}),
            texto: estaEnOtra
              ? `${clave} está en la tabla, pero en otra cubeta. Para quien busca, se perdió.`
              : `Cadena terminada tras ${r.comparaciones} ${r.comparaciones === 1 ? "comparación" : "comparaciones"}: ${clave} no está.`,
            foto: this.foto(),
            cubeta,
            clave,
            comparaciones: r.comparaciones,
          },
    );
    return pasos;
  }

  private borrar(clave: Clave): Paso[] {
    const pasos = this.llegar(clave, false);
    const cubeta = cubetaDe(clave, this.m);
    const r = this.recorrer(clave, cubeta);
    pasos.push(...r.pasos);
    if (!r.entrada) {
      pasos.push({
        fase: "no-esta",
        texto: `${clave} no está: no hay nada que borrar.`,
        foto: this.foto(),
        cubeta,
        clave,
      });
      return pasos;
    }
    const cadena = this.cubetas[cubeta]!;
    cadena.splice(cadena.indexOf(r.entrada), 1);
    pasos.push({
      fase: "borra",
      texto: `${clave} sale de la cadena.`,
      foto: this.foto(),
      cubeta,
    });
    return pasos;
  }

  ejecutar(operacion: Operacion): Paso[] {
    const pasos =
      operacion.op === "poner"
        ? this.poner(operacion.clave)
        : operacion.op === "buscar"
          ? this.buscar(operacion.clave)
          : this.borrar(operacion.clave);
    return pasos.map((p) => ({ ...p, op: operacion.op }));
  }
}

export function guion(
  opciones: Opciones,
  operaciones: readonly Operacion[],
  apertura: string,
) {
  const tabla = new TablaHash(opciones);
  return {
    tabla,
    pasos: [
      tabla.inicio(apertura),
      ...operaciones.flatMap((o) => tabla.ejecutar(o)),
    ],
  };
}
