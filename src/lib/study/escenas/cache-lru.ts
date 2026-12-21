import type { Pregunta } from "./crecimiento-tipos";
import type { Clave } from "./tabla-hash";

export const CAB = -1;
export const FIN = -2;

interface Nodo {
  id: number;
  clave: Clave;
  valor: string;
  ant: Nodo;
  sig: Nodo;
  vivo: boolean;
  caduca?: number;
}

export interface NodoFoto {
  id: number;
  clave: Clave;
  valor: string;
  ant: number;
  sig: number;
  caduca?: number;
}

export interface EntradaFoto {
  casilla: number;
  clave: Clave;
  nodo: number;
}

export interface Foto {
  capacidad: number;
  nodos: NodoFoto[];
  orden: number[];
  lista: number[];
  suelto?: number;
  cabSig: number;
  finAnt: number;
  tabla: EntradaFoto[];
}

export interface Chequeo {
  nodos: number;
  entradas: number;
  capacidad: number;
  coinciden: boolean;
  cabe: boolean;
  orden: boolean;
}

export type Fase =
  | "inicio"
  | "busca"
  | "acierto"
  | "fallo"
  | "suelta"
  | "engancha"
  | "escribe"
  | "al-frente"
  | "sin-mover"
  | "resucita"
  | "caduca"
  | "actualiza"
  | "lleno"
  | "elige"
  | "quita-lista"
  | "quita-tabla"
  | "olvida-tabla"
  | "crea";

export type Operacion =
  { op: "leer"; clave: Clave } | { op: "poner"; clave: Clave; valor: string };

export interface PasoLru {
  fase: Fase;
  op?: Operacion["op"];
  llamada?: string;
  texto: string;
  foto: Foto;
  chequeo: Chequeo;
  nodo?: number;
  entrada?: Clave;
  enlaces?: readonly string[];
  linea?: number;
  resultado?: string;
  aciertos: number;
  fallos: number;
  escrituras: number;
  predice?: Pregunta;
}

export interface Errores {
  olvidarTabla?: boolean;
  noMover?: boolean;
}

export interface Opciones {
  capacidad: number;
  errores?: Errores;
  detalle?: boolean;
  grabar?: boolean;
  ttl?: number;
  predecirSale?: readonly Clave[];
}

export const enlace = (id: number, campo: "ant" | "sig") => `${id}:${campo}`;

const NOMBRE = { ant: "anterior", sig: "siguiente" } as const;

export class CacheLru {
  readonly capacidad: number;
  aciertos = 0;
  fallos = 0;
  private readonly cab: Nodo;
  private readonly fin: Nodo;
  private readonly tabla = new Map<Clave, { casilla: number; nodo: Nodo }>();
  private readonly errores: Errores;
  private readonly detalle: boolean;
  private readonly grabar: boolean;
  private readonly ttl: number | undefined;
  private readonly predecirSale: ReadonlySet<Clave>;
  private ahora = 0;
  private proximoId = 1;
  private escrituras = 0;
  private totalEscrituras = 0;
  private suelto: { nodo: Nodo; desde: number } | undefined;
  private llamada: string | undefined;
  private pasos: PasoLru[] = [];
  private usos: Clave[] = [];

  constructor(o: Opciones) {
    this.capacidad = o.capacidad;
    this.errores = o.errores ?? {};
    this.detalle = o.detalle ?? false;
    this.grabar = o.grabar ?? true;
    this.ttl = o.ttl;
    this.predecirSale = new Set(o.predecirSale);
    const centinela = (id: number) => {
      const n = { id, clave: "", valor: "", vivo: true } as Nodo;
      n.ant = n;
      n.sig = n;
      return n;
    };
    this.cab = centinela(CAB);
    this.fin = centinela(FIN);
    this.cab.sig = this.fin;
    this.fin.ant = this.cab;
  }

  get tamano() {
    return this.tabla.size;
  }

  get contador() {
    return this.totalEscrituras;
  }

  avanzar(tiempo: number) {
    this.ahora += tiempo;
  }

  private caminar() {
    const lista: Nodo[] = [];
    const vistos = new Set<Nodo>();
    for (let n = this.cab.sig; n !== this.fin; n = n.sig) {
      if (vistos.has(n) || n === this.cab) break;
      vistos.add(n);
      lista.push(n);
    }
    return lista;
  }

  foto(): Foto {
    const lista = this.caminar();
    const nodos = new Map<number, Nodo>(lista.map((n) => [n.id, n]));
    for (const { nodo } of this.tabla.values()) nodos.set(nodo.id, nodo);
    const suelto = this.suelto;
    if (suelto) nodos.set(suelto.nodo.id, suelto.nodo);
    const orden = lista.map((n) => n.id);
    if (suelto) orden.splice(suelto.desde, 0, suelto.nodo.id);
    return {
      capacidad: this.capacidad,
      nodos: [...nodos.values()].map((n) => ({
        id: n.id,
        clave: n.clave,
        valor: n.valor,
        ant: n.ant.id,
        sig: n.sig.id,
        ...(n.caduca === undefined ? {} : { caduca: n.caduca }),
      })),
      orden,
      lista: lista.map((n) => n.id),
      ...(suelto ? { suelto: suelto.nodo.id } : {}),
      cabSig: this.cab.sig.id,
      finAnt: this.fin.ant.id,
      tabla: [...this.tabla].map(([clave, e]) => ({
        casilla: e.casilla,
        clave,
        nodo: e.nodo.id,
      })),
    };
  }

  chequeo(): Chequeo {
    const lista = this.caminar();
    const enLista = new Set(lista);
    const entradas = [...this.tabla.values()];
    const claves = new Set(lista.map((n) => n.clave));
    const quedan = this.usos.filter((c) => claves.has(c));
    return {
      nodos: lista.length,
      entradas: entradas.length,
      capacidad: this.capacidad,
      coinciden:
        lista.length === entradas.length &&
        entradas.every((e) => enLista.has(e.nodo)),
      cabe: entradas.length <= this.capacidad && lista.length <= this.capacidad,
      orden:
        quedan.length === lista.length &&
        quedan.every((c, i) => c === lista[i]!.clave),
    };
  }

  inicio(texto: string): PasoLru {
    return {
      fase: "inicio",
      texto,
      foto: this.foto(),
      chequeo: this.chequeo(),
      aciertos: this.aciertos,
      fallos: this.fallos,
      escrituras: 0,
    };
  }

  private anotar(
    fase: Fase,
    texto: () => string,
    extra: Partial<PasoLru> = {},
  ) {
    if (!this.grabar) return;
    this.pasos.push({
      fase,
      texto: texto(),
      foto: this.foto(),
      chequeo: this.chequeo(),
      aciertos: this.aciertos,
      fallos: this.fallos,
      escrituras: this.escrituras,
      ...(this.llamada ? { llamada: this.llamada } : {}),
      ...extra,
    });
  }

  private escribir(de: Nodo, campo: "ant" | "sig", a: Nodo) {
    de[campo] = a;
    this.escrituras++;
    this.totalEscrituras++;
  }

  private rotulo(n: Nodo) {
    if (n === this.cab) return "cab";
    if (n === this.fin) return "fin";
    return String(n.clave);
  }

  private mover(n: Nodo) {
    const yaAlFrente = this.cab.sig === n;
    if (yaAlFrente && !this.detalle) {
      this.anotar(
        "al-frente",
        () => `${n.clave} ya es la más reciente: no hay que mover nada.`,
        { nodo: n.id },
      );
      return;
    }
    if (this.grabar)
      this.suelto = { nodo: n, desde: Math.max(0, this.caminar().indexOf(n)) };
    const antes = { ant: n.ant, sig: n.sig };
    if (this.detalle) return this.moverPorPuntero(n);
    this.escribir(n.ant, "sig", n.sig);
    this.escribir(n.sig, "ant", n.ant);
    this.anotar(
      "suelta",
      () =>
        `Se suelta el nodo de ${n.clave}: sus dos vecinos se apuntan entre sí. Dos punteros, sin buscar nada.`,
      {
        nodo: n.id,
        enlaces: [enlace(antes.ant.id, "sig"), enlace(antes.sig.id, "ant")],
      },
    );
    const primero = this.cab.sig;
    this.escribir(n, "ant", this.cab);
    this.escribir(n, "sig", primero);
    this.escribir(primero, "ant", n);
    this.escribir(this.cab, "sig", n);
    this.suelto = undefined;
    this.anotar(
      "engancha",
      () =>
        `Se engancha tras cab: ahora ${n.clave} es la más reciente. La tabla no cambia: el nodo sigue en el mismo sitio de la memoria, solo cambiaron sus enlaces.`,
      {
        nodo: n.id,
        enlaces: [enlace(n.id, "ant"), enlace(n.id, "sig"), enlace(CAB, "sig")],
      },
    );
  }

  private moverPorPuntero(n: Nodo) {
    const izq = n.ant;
    const der = n.sig;
    const escribe = (
      linea: number,
      de: Nodo,
      campo: "ant" | "sig",
      a: Nodo,
      porque: string,
    ) => {
      this.escribir(de, campo, a);
      if (linea === 5) this.suelto = undefined;
      this.anotar(
        "escribe",
        () =>
          `${this.rotulo(de)}.${NOMBRE[campo]} ← ${this.rotulo(a)}. ${porque}`,
        { nodo: n.id, linea, enlaces: [enlace(de.id, campo)] },
      );
    };
    escribe(
      0,
      izq,
      "sig",
      der,
      `Quien iba antes de ${n.clave} salta por encima de él.`,
    );
    escribe(
      1,
      der,
      "ant",
      izq,
      `Y el de después mira hacia atrás saltándolo. ${n.clave} ya está fuera de la lista.`,
    );
    escribe(2, n, "ant", this.cab, "El nodo suelto apunta atrás, a la cabeza.");
    const primero = this.cab.sig;
    escribe(
      3,
      n,
      "sig",
      primero,
      `Y adelante, a la que hoy es la más reciente.`,
    );
    escribe(
      4,
      primero,
      "ant",
      n,
      `${this.rotulo(primero)} acepta que ahora tiene a alguien delante.`,
    );
    escribe(
      5,
      this.cab,
      "sig",
      n,
      `El último enganche: ${n.clave} queda en la cabeza.`,
    );
  }

  private usar(clave: Clave) {
    if (!this.grabar) return;
    this.usos = [clave, ...this.usos.filter((c) => c !== clave)];
  }

  private quitarUso(clave: Clave) {
    if (!this.grabar) return;
    this.usos = this.usos.filter((c) => c !== clave);
  }

  private quitarDeLaLista(n: Nodo) {
    this.escribir(n.ant, "sig", n.sig);
    this.escribir(n.sig, "ant", n.ant);
  }

  private leer(clave: Clave) {
    const e = this.tabla.get(clave);
    this.anotar(
      "busca",
      () =>
        e
          ? `La tabla da el nodo de ${clave} en un solo paso, sin tocar la lista.`
          : `La tabla no tiene la clave ${clave}.`,
      e ? { entrada: clave, nodo: e.nodo.id } : {},
    );
    if (!e) {
      this.fallos++;
      this.anotar(
        "fallo",
        () =>
          `Fallo: ${clave} no está. Toca ir a la base de datos, que es lo lento.`,
        { resultado: "nada" },
      );
      return;
    }
    const n = e.nodo;
    if (this.ttl !== undefined && (n.caduca ?? Infinity) <= this.ahora) {
      this.quitarDeLaLista(n);
      this.tabla.delete(clave);
      this.quitarUso(clave);
      n.vivo = false;
      this.fallos++;
      this.anotar(
        "caduca",
        () =>
          `Ya estaba, pero caducó en t = ${n.caduca} y ahora es t = ${this.ahora}. La copia vieja sale de las dos estructuras y la lectura cuenta como fallo.`,
        { resultado: "nada" },
      );
      return;
    }
    this.aciertos++;
    this.usar(clave);
    if (!n.vivo) {
      this.anotar(
        "resucita",
        () =>
          `La tabla apunta a un nodo que ya se expulsó. Sus punteros son viejos, y aun así se engancha otra vez en la lista.`,
        { nodo: n.id, entrada: clave },
      );
      n.vivo = true;
    }
    if (this.errores.noMover)
      this.anotar(
        "sin-mover",
        () =>
          `Aquí está el error: se lee ${clave} y su nodo se queda donde estaba.`,
        { nodo: n.id },
      );
    else this.mover(n);
    this.anotar("acierto", () => `Acierto: devuelve ${n.valor}.`, {
      nodo: n.id,
      resultado: n.valor,
    });
  }

  private casillaLibre() {
    const usadas = new Set([...this.tabla.values()].map((e) => e.casilla));
    let c = 0;
    while (usadas.has(c)) c++;
    return c;
  }

  private expulsar(entra: Clave) {
    const v = this.fin.ant;
    if (v === this.cab) return;
    this.anotar(
      "elige",
      () => `La más vieja es fin.anterior: ${v.clave}. Esa sale.`,
      {
        nodo: v.id,
        ...(this.predecirSale.has(entra)
          ? {
              predice: {
                enunciado: `${entra} no cabe. ¿Qué nodo sale? Tócalo.`,
                respuesta: v.clave,
                pista: "Sale el que lleva más tiempo sin usarse.",
              },
            }
          : {}),
      },
    );
    const izq = v.ant;
    if (this.grabar)
      this.suelto = { nodo: v, desde: this.caminar().indexOf(v) };
    this.quitarDeLaLista(v);
    this.anotar(
      "quita-lista",
      () =>
        `Sale de la lista. Se llegó a él desde la cola, sin pasar por la tabla: por eso el nodo guarda su clave, ${v.clave}.`,
      {
        nodo: v.id,
        entrada: v.clave,
        enlaces: [enlace(izq.id, "sig"), enlace(FIN, "ant")],
      },
    );
    v.vivo = false;
    this.suelto = undefined;
    this.quitarUso(v.clave);
    if (this.errores.olvidarTabla) {
      this.anotar(
        "olvida-tabla",
        () =>
          `Aquí está el error: la entrada ${v.clave} sigue en la tabla, apuntando a un nodo muerto.`,
        { nodo: v.id, entrada: v.clave },
      );
      return;
    }
    this.tabla.delete(v.clave);
    this.anotar(
      "quita-tabla",
      () =>
        `Con esa clave se borra su entrada. Las dos estructuras siguen de acuerdo.`,
    );
  }

  private poner(clave: Clave, valor: string) {
    const e = this.tabla.get(clave);
    this.anotar(
      "busca",
      () =>
        e
          ? `La tabla ya tiene ${clave}.`
          : `La tabla no tiene ${clave}: hay que crear un nodo.`,
      e ? { entrada: clave, nodo: e.nodo.id } : {},
    );
    if (e) {
      e.nodo.valor = valor;
      this.usar(clave);
      this.anotar(
        "actualiza",
        () => `Cambia el valor, sin crear otro nodo. Nadie sale.`,
        { nodo: e.nodo.id },
      );
      e.nodo.vivo = true;
      this.mover(e.nodo);
      return;
    }
    if (this.tabla.size === this.capacidad) {
      this.anotar(
        "lleno",
        () => `${this.tabla.size} de ${this.capacidad}: no cabe.`,
      );
      this.expulsar(clave);
    }
    const n: Nodo = {
      id: this.proximoId++,
      clave,
      valor,
      ant: this.cab,
      sig: this.cab.sig,
      vivo: true,
      ...(this.ttl === undefined ? {} : { caduca: this.ahora + this.ttl }),
    };
    this.escrituras += 2;
    this.totalEscrituras += 2;
    const primero = this.cab.sig;
    this.escribir(primero, "ant", n);
    this.escribir(this.cab, "sig", n);
    this.tabla.set(clave, {
      casilla: this.grabar ? this.casillaLibre() : 0,
      nodo: n,
    });
    this.usar(clave);
    this.anotar(
      "crea",
      () => `${clave} entra en la cabeza de la lista y en la tabla, a la vez.`,
      { nodo: n.id, entrada: clave },
    );
  }

  ejecutar(o: Operacion): PasoLru[] {
    this.pasos = [];
    this.escrituras = 0;
    this.llamada = this.grabar
      ? o.op === "leer"
        ? `leer(${o.clave})`
        : `poner(${o.clave}, ${o.valor})`
      : undefined;
    if (o.op === "leer") this.leer(o.clave);
    else this.poner(o.clave, o.valor);
    return this.pasos.map((p) => ({ ...p, op: o.op }));
  }
}

export function guionCache(
  opciones: Opciones,
  operaciones: readonly Operacion[],
  apertura: string,
) {
  const cache = new CacheLru(opciones);
  return {
    cache,
    pasos: [
      cache.inicio(apertura),
      ...operaciones.flatMap((o) => cache.ejecutar(o)),
    ],
  };
}

export const poner = (clave: Clave, valor: string | number): Operacion => ({
  op: "poner",
  clave,
  valor: String(valor),
});
export const leer = (clave: Clave): Operacion => ({ op: "leer", clave });
