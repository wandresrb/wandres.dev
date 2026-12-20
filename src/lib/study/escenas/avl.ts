import type {
  Cuenta,
  Foto,
  Id,
  Lado,
  NodoFoto,
  Pregunta,
} from "./arbol-busqueda";

export { leerClave } from "./arbol-busqueda";
export type { Cuenta, Id, Lado };

interface Nodo {
  id: Id;
  clave: number;
  izq: Nodo | null;
  der: Nodo | null;
  alt: number;
  sub?: string;
}

export interface NodoAvl extends NodoFoto {
  alt: number;
  real: number;
  bal: number;
  balReal: number;
  sub?: string | undefined;
}

export interface FotoAvl extends Foto {
  nodos: NodoAvl[];
}

export interface Paso {
  texto: string;
  predice?: Pregunta | undefined;
  foto: FotoAvl;
  bloque: Bloque;
  linea?: string | undefined;
  foco?: Id | undefined;
  oro?: readonly Id[] | undefined;
  camino?: readonly Id[] | undefined;
  apagados?: readonly Id[] | undefined;
  malos?: readonly Id[] | undefined;
  viajero?: number | undefined;
  marcas?: "no" | "altura" | "dentro" | undefined;
  cuentas?: readonly Cuenta[] | undefined;
  rotulos?: Readonly<Record<number, string>> | undefined;
  enlaces?: readonly string[] | undefined;
  puntero?: boolean | undefined;
  sinRecta?: boolean | undefined;
  lento?: boolean | undefined;
  elegidas?: readonly number[] | undefined;
  tablaN?: number | undefined;
  falla?: boolean | undefined;
  rotacion?: "simple" | "doble" | undefined;
}

export interface Errores {
  sinAlturas?: boolean;
  nodoEquivocado?: boolean;
  sinEnlazar?: boolean;
}

export const CODIGO = {
  altura: [
    "altura(nada) = −1",
    "altura(n) = 1 + máx(altura(izq), altura(der))",
    "balance(n) = altura(izq) − altura(der)",
    "regla: balance(n) es −1, 0 o 1, en cada nodo",
  ],
  minimo: [
    "N(0) = 1",
    "N(1) = 2",
    "N(h) = 1 + N(h − 1) + N(h − 2)",
    "# la raíz, su hijo alto y su hijo un nivel más bajo",
  ],
  rotarDer: [
    "función rotar_derecha(x):",
    "    y ← x.izquierdo",
    "    x.izquierdo ← y.derecho   # el subárbol del medio",
    "    y.derecho ← x             # x baja",
    "    devolver y                # y ocupa el lugar de x",
  ],
  rotarIzq: [
    "función rotar_izquierda(x):",
    "    y ← x.derecho",
    "    x.derecho ← y.izquierdo   # el subárbol del medio",
    "    y.izquierdo ← x           # x baja",
    "    devolver y                # y ocupa el lugar de x",
  ],
  insertar: [
    "función insertar(raíz, x):",
    "    camino ← bajar como en un árbol de búsqueda",
    "    colgar Nodo(x), con altura 0",
    "    para cada n en camino, de abajo arriba:",
    "        antes ← n.altura",
    "        n.altura ← 1 + máx(altura(izq), altura(der))",
    "        si balance(n) es 2 o −2: n ← arreglar(n)",
    "        si n.altura = antes: parar",
  ],
  arreglar: [
    "función arreglar(n):",
    "    si balance(n) = 2:               # pesa la izquierda",
    "        si balance(n.izquierdo) < 0: # por dentro",
    "            n.izquierdo ← rotar_izquierda(n.izquierdo)",
    "        devolver rotar_derecha(n)",
    "    si balance(n.derecho) > 0:       # por dentro",
    "        n.derecho ← rotar_derecha(n.derecho)",
    "    devolver rotar_izquierda(n)",
  ],
} as const;

export type Bloque = keyof typeof CODIGO;

export const signo = (b: number) => (b > 0 ? `+${b}` : b < 0 ? `−${-b}` : "0");

const alturaGuardada = (n: Nodo | null) => (n ? n.alt : -1);
const calcular = (n: Nodo) =>
  1 + Math.max(alturaGuardada(n.izq), alturaGuardada(n.der));
const balance = (n: Nodo) => alturaGuardada(n.izq) - alturaGuardada(n.der);
const alturaReal = (n: Nodo | null): number =>
  !n ? -1 : n.sub ? n.alt : 1 + Math.max(alturaReal(n.izq), alturaReal(n.der));
const contrario = (l: Lado): Lado => (l === "izq" ? "der" : "izq");
const nombreLado = (l: Lado) => (l === "izq" ? "izquierda" : "derecha");

const hilera = (n: Nodo | null): Nodo[] =>
  n ? [...hilera(n.izq), n, ...hilera(n.der)] : [];

interface Visor {
  ya(n: Nodo, camino: readonly Nodo[]): void;
  baja(n: Nodo, lado: Lado, camino: readonly Nodo[]): void;
  cuelga(hoja: Nodo, camino: readonly Nodo[]): void;
  sube(n: Nodo, antes: number, resto: readonly Nodo[]): void;
  rompe(n: Nodo, dentro: boolean, hijo: Nodo): void;
  rotado(x: Nodo, y: Nodo, giro: Lado, dentro: boolean): void;
  para(n: Nodo, antes: number, resto: readonly Nodo[]): void;
}

export interface Opciones {
  errores?: Errores;
  equilibra?: boolean;
}

export interface Plano {
  id?: Id;
  clave: number;
  izq?: Plano | null;
  der?: Plano | null;
  sub?: string;
  alt?: number;
}

type Extra = Omit<Paso, "texto" | "foto" | "bloque">;

export interface ModoInsertar {
  preguntar?: boolean;
  breve?: boolean;
  cuentas?: (() => readonly Cuenta[]) | undefined;
}

export class Avl {
  private raiz: Nodo | null = null;
  private nodos = new Map<Id, Nodo>();
  private lugares = new Map<Id, number>();
  errores: Errores;
  equilibra: boolean;
  rotaciones = 0;
  visitas = 0;

  constructor(iniciales: readonly number[] = [], o: Opciones = {}) {
    this.errores = o.errores ?? {};
    this.equilibra = o.equilibra ?? true;
    for (const c of iniciales) this.meterSolo(c);
  }

  get n() {
    return this.nodos.size;
  }

  plantar(plano: Plano) {
    const crear = (p: Plano | null | undefined): Nodo | null => {
      if (!p) return null;
      const n: Nodo = {
        id: p.id ?? p.clave,
        clave: p.clave,
        izq: crear(p.izq),
        der: crear(p.der),
        alt: p.alt ?? 0,
        ...(p.sub ? { sub: p.sub } : {}),
      };
      if (!p.sub) n.alt = calcular(n);
      this.nodos.set(n.id, n);
      return n;
    };
    this.nodos.clear();
    this.raiz = crear(plano);
  }

  private buscar(c: number) {
    return hilera(this.raiz).find((n) => n.clave === c);
  }

  rama(clave: number): Id[] {
    return hilera(this.buscar(clave) ?? null).map((n) => n.id);
  }

  idDe(clave: number) {
    return this.buscar(clave)?.id;
  }

  enOrden() {
    return hilera(this.raiz).map((n) => n.clave);
  }

  altura() {
    return alturaReal(this.raiz);
  }

  valido(n = this.raiz, min = -Infinity, max = Infinity): boolean {
    if (!n) return true;
    return (
      n.clave > min &&
      n.clave < max &&
      this.valido(n.izq, min, n.clave) &&
      this.valido(n.der, n.clave, max)
    );
  }

  rotos() {
    return hilera(this.raiz)
      .filter((n) => Math.abs(alturaReal(n.izq) - alturaReal(n.der)) >= 2)
      .map((n) => n.clave);
  }

  perdidas() {
    const vivas = new Set(this.enOrden());
    return [...this.nodos.values()]
      .map((n) => n.clave)
      .filter((c) => !vivas.has(c))
      .sort((a, b) => a - b);
  }

  mentiras() {
    return hilera(this.raiz)
      .filter((n) => n.alt !== alturaReal(n))
      .map((n) => n.clave);
  }

  foto(base?: FotoAvl): FotoAvl {
    const prof = new Map<Id, number>();
    const ir = (n: Nodo | null, p: number) => {
      if (!n) return;
      prof.set(n.id, p);
      ir(n.izq, p + 1);
      ir(n.der, p + 1);
    };
    if (base) for (const m of base.nodos) prof.set(m.id, m.prof);
    else ir(this.raiz, 0);
    const alcanzados = new Set(hilera(this.raiz).map((n) => n.id));
    for (const [id, p] of prof) this.lugares.set(id, p);
    const nodos: NodoAvl[] = [...this.nodos.values()].map((n) => ({
      id: n.id,
      clave: n.clave,
      izq: n.izq?.id ?? null,
      der: n.der?.id ?? null,
      prof: prof.get(n.id) ?? this.lugares.get(n.id) ?? 0,
      alt: n.alt,
      real: alturaReal(n),
      bal: balance(n),
      balReal: alturaReal(n.izq) - alturaReal(n.der),
      ...(n.sub ? { sub: n.sub } : {}),
      ...(base || alcanzados.has(n.id) ? {} : { perdido: true }),
    }));
    return { raiz: this.raiz?.id ?? null, nodos };
  }

  paso(texto: string, extra: Extra = {}, bloque: Bloque = "insertar"): Paso {
    return { texto, foto: this.foto(), bloque, ...extra };
  }

  private enlazar(padre: Nodo | null, lado: Lado, hijo: Nodo) {
    if (padre) padre[lado] = hijo;
    else this.raiz = hijo;
  }

  private rotar(x: Nodo, giro: Lado, padre: Nodo | null, v?: Visor, d = false) {
    const sube = contrario(giro);
    const y = x[sube]!;
    x[sube] = y[giro];
    y[giro] = x;
    if (!this.errores.sinEnlazar)
      this.enlazar(padre, padre?.izq === x ? "izq" : "der", y);
    if (!this.errores.sinAlturas) {
      x.alt = calcular(x);
      y.alt = calcular(y);
    }
    this.rotaciones++;
    v?.rotado(x, y, giro, d);
    return y;
  }

  private arreglar(n: Nodo, padre: Nodo | null, v?: Visor) {
    const pesa: Lado = balance(n) > 0 ? "izq" : "der";
    const hijo = n[pesa]!;
    const dentro = pesa === "izq" ? balance(hijo) < 0 : balance(hijo) > 0;
    v?.rompe(n, dentro, hijo);
    if (dentro && !this.errores.nodoEquivocado)
      this.rotar(hijo, pesa, n, v, true);
    return this.rotar(n, contrario(pesa), padre, v, dentro);
  }

  private meter(x: number, v?: Visor) {
    const camino: Nodo[] = [];
    let n = this.raiz;
    let lado: Lado = "izq";
    while (n) {
      this.visitas++;
      if (x === n.clave) return void v?.ya(n, camino);
      camino.push(n);
      lado = x < n.clave ? "izq" : "der";
      v?.baja(n, lado, camino);
      n = n[lado];
    }
    const hoja: Nodo = { id: x, clave: x, izq: null, der: null, alt: 0 };
    this.nodos.set(x, hoja);
    this.enlazar(camino.at(-1) ?? null, lado, hoja);
    v?.cuelga(hoja, camino);
    for (let k = camino.length - 1; k >= 0; k--) {
      let m = camino[k]!;
      const antes = m.alt;
      m.alt = calcular(m);
      v?.sube(m, antes, camino.slice(0, k));
      if (this.equilibra && Math.abs(balance(m)) >= 2)
        m = this.arreglar(m, camino[k - 1] ?? null, v);
      if (m.alt === antes) {
        if (k > 0) v?.para(m, antes, camino.slice(0, k));
        break;
      }
    }
  }

  meterSolo(x: number) {
    this.meter(x);
  }

  apuntar(de: number | null, lado: Lado, a: number) {
    const hijo = this.buscarEnTodos(a);
    if (de === null) this.raiz = hijo;
    else this.buscarEnTodos(de)[lado] = hijo;
  }

  private buscarEnTodos(c: number) {
    return [...this.nodos.values()].find((n) => n.clave === c)!;
  }

  recalcular(clave: number) {
    const n = this.buscarEnTodos(clave);
    n.alt = calcular(n);
    return n.alt;
  }

  puedeRotar(clave: number, giro: Lado) {
    return Boolean(this.buscar(clave)?.[contrario(giro)]);
  }

  rotarAMano(clave: number, giro: Lado): Paso[] {
    const x = this.buscar(clave);
    if (!x?.[contrario(giro)]) return [];
    const padre =
      hilera(this.raiz).find((n) => n.izq === x || n.der === x) ?? null;
    const y = this.rotar(x, giro, padre);
    return [
      this.paso(
        `Giras a la ${nombreLado(giro)} en el ${clave}: sube el ${y.clave}. La recta no se movió.`,
        {
          foco: y.id,
          lento: true,
          rotacion: "simple",
          linea: "devolver y",
        },
        giro === "der" ? "rotarDer" : "rotarIzq",
      ),
    ];
  }

  insertar(x: number, o: ModoInsertar = {}): Paso[] {
    const pasos: Paso[] = [];
    const rutaIds = (c: readonly Nodo[]) => c.map((n) => n.id);
    const extra = (e: Extra = {}): Extra => ({
      ...(o.cuentas ? { cuentas: o.cuentas() } : {}),
      ...e,
    });
    const nota = (texto: string, e: Extra = {}, b: Bloque = "insertar") =>
      pasos.push(this.paso(texto, extra(e), b));
    const marcas = o.preguntar ? ({ marcas: "altura" } as const) : {};
    let rotadas = 0;

    this.meter(x, {
      ya: (n, c) =>
        nota(`El ${x} ya estaba: no se añade nada.`, {
          foco: n.id,
          camino: rutaIds(c),
        }),
      baja: (n, lado, c) => {
        if (o.breve) return;
        nota(
          `${x} es ${lado === "izq" ? "menor" : "mayor"} que ${n.clave}: ${nombreLado(lado)}.`,
          {
            ...marcas,
            foco: n.id,
            viajero: x,
            camino: rutaIds(c),
            linea: "camino ← bajar",
          },
        );
      },
      cuelga: (hoja, c) => {
        const ruta = c.map((n) => n.clave).join(", ");
        nota(
          c.length
            ? `${o.breve ? `Inserta ${x}: baja por ${ruta} y queda` : `El ${x} queda`} como hoja, con altura 0. Ahora hay que volver subiendo.`
            : `Inserta ${x}: el árbol estaba vacío, así que es la raíz.`,
          {
            ...marcas,
            foco: hoja.id,
            camino: [...rutaIds(c), hoja.id],
            linea: "colgar Nodo(x)",
          },
        );
      },
      sube: (n, antes, resto) => {
        const b = balance(n);
        const camino = [...rutaIds(resto), n.id];
        nota(
          (n.alt === antes
            ? `Vuelve al ${n.clave}: su altura sigue en ${n.alt}.`
            : `Vuelve al ${n.clave}: su altura sube de ${antes} a ${n.alt}.`) +
            (o.preguntar ? "" : ` Balance ${signo(b)}.`),
          {
            ...marcas,
            foco: n.id,
            camino,
            linea: "n.altura ←",
          },
        );
      },
      rompe: (n, dentro, hijo) => {
        const b = balance(n);
        const cuantas = dentro ? "dos" : "una";
        const lado = b > 0 ? "izquierda" : "derecha";
        nota(
          `El ${n.clave} tiene balance ${signo(b)}: pesa la ${lado}, y es el nodo más bajo que rompe la regla.`,
          {
            foco: n.id,
            malos: [n.id],
            linea: "si balance(n) es 2",
            ...(o.preguntar
              ? {
                  predice: {
                    enunciado:
                      "cada número es una altura. ¿Qué nodo rota? Tócalo.",
                    respuesta: n.id,
                    sobre: "nodo" as const,
                    pista:
                      "Resta las alturas de los dos hijos, desde abajo. Un enlace vacío cuenta −1.",
                  },
                }
              : {}),
          },
        );
        if (this.errores.nodoEquivocado && dentro) {
          nota(
            `El error: el peso va por dentro, pero rota solo el ${n.clave}, sin enderezar antes al ${hijo.clave}.`,
            { foco: hijo.id, falla: true, linea: "si balance(n.izquierdo)" },
            "arreglar",
          );
          return;
        }
        if (o.breve && !o.preguntar && !dentro) return;
        nota(
          dentro
            ? `Su hijo, el ${hijo.clave}, se inclina al lado contrario (${signo(balance(hijo))}): el peso va por dentro, en zigzag. Son dos rotaciones.`
            : `Su hijo, el ${hijo.clave}, se inclina al mismo lado (${signo(balance(hijo))}): el peso va por fuera, en línea recta. Basta una rotación.`,
          {
            foco: hijo.id,
            malos: [n.id],
            linea: dentro ? "por dentro" : "si balance(n) = 2",
            ...(o.preguntar
              ? {
                  predice: {
                    enunciado: `el ${n.clave} tiene ${signo(b)} y su hijo ${signo(balance(hijo))}. ¿Una o dos rotaciones?`,
                    respuesta: cuantas,
                    opciones: [
                      { valor: "una", etiqueta: "Una" },
                      { valor: "dos", etiqueta: "Dos" },
                    ],
                    pista:
                      "Si los dos signos coinciden, los tres nodos van en línea recta. Si no, hacen zigzag.",
                  },
                }
              : {}),
          },
          "arreglar",
        );
      },
      rotado: (nx, y, giro, dentro) => {
        rotadas++;
        const medio = nx[contrario(giro)];
        const mentira = this.errores.sinAlturas;
        const suelto = this.errores.sinEnlazar;
        nota(
          (dentro && rotadas === 1
            ? `Primero endereza: rota a la ${nombreLado(giro)} en el ${nx.clave}, y sube el ${y.clave}.`
            : `Rota a la ${nombreLado(giro)} en el ${nx.clave}: sube el ${y.clave}.`) +
            (medio ? ` El ${medio.clave} cambia de padre.` : "") +
            (mentira
              ? ` El error: nadie recalcula las alturas, y el ${nx.clave} sigue diciendo ${nx.alt}.`
              : suelto
                ? ` El error: su padre sigue apuntando al ${nx.clave}, y nadie llega ya al ${y.clave}.`
                : ""),
          {
            foco: y.id,
            lento: true,
            linea: "devolver y",
            ...(mentira ? { malos: [nx.id, y.id], falla: true } : {}),
            ...(suelto ? { malos: [y.id], falla: true } : {}),
            rotacion: dentro ? "doble" : "simple",
          },
          giro === "der" ? "rotarDer" : "rotarIzq",
        );
      },
      para: (n, antes, resto) =>
        nota(
          this.errores.sinAlturas
            ? `El ${n.clave} dice medir lo mismo que antes, así que aquí se detiene. Los de arriba se quedan sin actualizar.`
            : rotadas
              ? `Este subárbol vuelve a medir ${antes}, como antes de insertar. Más arriba nadie lo nota: termina aquí.`
              : `La altura del ${n.clave} no cambió, así que más arriba nadie lo nota: termina aquí.`,
          {
            foco: n.id,
            apagados: rutaIds(resto),
            linea: "si n.altura = antes",
          },
        ),
    });
    return pasos;
  }
}

export const minimoDeNodos = (h: number): number =>
  h < 0 ? 0 : h === 0 ? 1 : 1 + minimoDeNodos(h - 1) + minimoDeNodos(h - 2);

function planoMinimo(h: number, inicio: number): Plano | null {
  if (h < 0) return null;
  const ladoAlto = minimoDeNodos(h - 1);
  return {
    id: inicio + minimoDeNodos(h) - 1,
    clave: 0,
    izq: planoMinimo(h - 1, inicio),
    der: planoMinimo(h - 2, inicio + ladoAlto),
  };
}

function numerar(p: Plano | null | undefined, sig = { v: 0 }): void {
  if (!p) return;
  numerar(p.izq, sig);
  p.clave = sig.v++;
  numerar(p.der, sig);
}

export function arbolMinimo(h: number) {
  const plano = planoMinimo(h, 0)!;
  numerar(plano);
  const a = new Avl([], { equilibra: false });
  a.plantar(plano);
  return a;
}
