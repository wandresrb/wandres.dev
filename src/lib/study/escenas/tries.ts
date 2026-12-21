import type { Pregunta } from "./crecimiento-tipos";

export type Id = number;

export interface NodoFoto {
  id: Id;
  padre: Id | null;
  tramo: string;
  fin: boolean;
  cuenta: number;
  dato?: string | undefined;
  palabra: string;
}

export interface Foto {
  nodos: readonly NodoFoto[];
}

export type Op =
  | "insertar"
  | "contiene"
  | "prefijo"
  | "listar"
  | "borrar"
  | "ruta"
  | "compactar";

export type Fase =
  | "inicio"
  | "baja"
  | "crea"
  | "falta"
  | "marca"
  | "sin-marca"
  | "si"
  | "no"
  | "visita"
  | "anota"
  | "tope"
  | "quita-marca"
  | "poda"
  | "para"
  | "funde"
  | "parte";

export interface PasoTrie {
  texto: string;
  predice?: Pregunta | undefined;
  op: Op;
  fase: Fase;
  foto: Foto;
  palabra: string;
  leidas: number;
  cursor: Id;
  camino: readonly Id[];
  visitados: number;
  nuevos: number;
  resultado?: boolean | undefined;
  salida?: readonly string[] | undefined;
  sub?: Id | undefined;
  condena?: readonly Id[] | undefined;
  ultima?: string | undefined;
}

export interface Errores {
  sinMarca?: boolean | undefined;
  ignoraMarca?: boolean | undefined;
  podaDeMas?: boolean | undefined;
}

export interface Opciones {
  errores?: Errores | undefined;
  separador?: string | undefined;
}

export class Nodo {
  hijos = new Map<string, Nodo>();
  fin = false;
  cuenta = 0;
  dato: string | undefined;
  constructor(
    readonly id: Id,
    public tramo: string,
    public padre: Nodo | null,
  ) {}
  enOrden() {
    return [...this.hijos.keys()].sort().map((k) => this.hijos.get(k)!);
  }
}

interface Curso {
  op: Op;
  palabra: string;
  leidas: number;
  cursor: Nodo;
  camino: Nodo[];
  visitados: number;
  nuevos: number;
  salida?: string[];
  sub?: Id;
  ultima?: string;
}

export class Trie {
  raiz: Nodo;
  errores: Errores;
  protected siguiente = 0;
  protected cinta: PasoTrie[] | undefined;
  protected curso: Curso;
  readonly separador: string | undefined;

  constructor(o: Opciones = {}) {
    this.errores = o.errores ?? {};
    this.separador = o.separador;
    this.raiz = new Nodo(this.siguiente++, "", null);
    this.curso = this.nuevoCurso("insertar", "");
  }

  trocear(clave: string): string[] {
    return this.separador === undefined
      ? [...clave]
      : clave.split(this.separador).filter(Boolean);
  }

  protected unir(partes: readonly string[]) {
    return this.separador === undefined
      ? partes.join("")
      : partes.map((p) => this.separador + p).join("");
  }

  protected nuevoCurso(op: Op, palabra: string): Curso {
    return {
      op,
      palabra,
      leidas: 0,
      cursor: this.raiz,
      camino: [this.raiz],
      visitados: 1,
      nuevos: 0,
    };
  }

  protected crearNodo(tramo: string, padre: Nodo) {
    return new Nodo(this.siguiente++, tramo, padre);
  }

  foto(): Foto {
    const nodos: NodoFoto[] = [];
    const ir = (n: Nodo, palabra: string) => {
      nodos.push({
        id: n.id,
        padre: n.padre?.id ?? null,
        tramo: n.tramo,
        fin: n.fin,
        cuenta: n.cuenta,
        dato: n.dato,
        palabra,
      });
      for (const h of n.enOrden())
        ir(
          h,
          this.separador === undefined
            ? palabra + h.tramo
            : `${palabra}${this.separador}${h.tramo}`,
        );
    };
    ir(this.raiz, "");
    return { nodos };
  }

  get tamano() {
    let n = 0;
    const ir = (m: Nodo) => {
      for (const h of m.hijos.values()) {
        n++;
        ir(h);
      }
    };
    ir(this.raiz);
    return n;
  }

  palabras(): string[] {
    const out: string[] = [];
    const ir = (n: Nodo, partes: string[]) => {
      if (n.fin) out.push(this.unir(partes));
      for (const h of n.enOrden()) ir(h, [...partes, h.tramo]);
    };
    ir(this.raiz, []);
    return out;
  }

  protected anotar(fase: Fase, texto: string, extra: Partial<PasoTrie> = {}) {
    if (!this.cinta) return;
    const c = this.curso;
    this.cinta.push({
      texto,
      fase,
      op: c.op,
      foto: this.foto(),
      palabra: c.palabra,
      leidas: c.leidas,
      cursor: c.cursor.id,
      camino: c.camino.map((n) => n.id),
      visitados: c.visitados,
      nuevos: c.nuevos,
      salida: c.salida ? [...c.salida] : undefined,
      sub: c.sub,
      ultima: c.ultima,
      ...extra,
    });
  }

  grabar(accion: () => unknown): PasoTrie[] {
    this.cinta = [];
    accion();
    const out = this.cinta;
    this.cinta = undefined;
    return out;
  }

  protected entrar(n: Nodo) {
    const c = this.curso;
    c.cursor = n;
    c.camino.push(n);
    c.leidas++;
    c.visitados++;
  }

  protected bajar(partes: readonly string[]): Nodo | undefined {
    let n = this.raiz;
    for (const c of partes) {
      const h = n.hijos.get(c);
      if (!h) {
        this.anotar(
          "falta",
          `No hay enlace «${c}» desde aquí: el camino termina y no hace falta mirar más.`,
          { resultado: false },
        );
        return undefined;
      }
      this.entrar(h);
      n = h;
      this.anotar("baja", `Lees «${c}» y sigues su enlace.`);
    }
    return n;
  }

  insertar(palabra: string, dato?: string) {
    this.curso = this.nuevoCurso("insertar", palabra);
    const partes = this.trocear(palabra);
    this.anotar("inicio", `Insertar «${palabra}»: empiezas en la raíz.`);
    let n = this.raiz;
    n.cuenta++;
    for (const c of partes) {
      let h = n.hijos.get(c);
      if (h) {
        this.entrar(h);
        h.cuenta++;
        this.anotar(
          "baja",
          `El enlace «${c}» ya existe: lo sigues sin crear nada.`,
        );
      } else {
        h = this.crearNodo(c, n);
        n.hijos.set(c, h);
        this.curso.nuevos++;
        this.entrar(h);
        h.cuenta++;
        this.anotar("crea", `No hay enlace «${c}»: se crea un nodo nuevo.`);
      }
      n = h;
    }
    if (dato !== undefined) n.dato = dato;
    if (n.fin) {
      for (let m: Nodo | null = n; m; m = m.padre) m.cuenta--;
      this.anotar("marca", `«${palabra}» ya estaba: no cambia nada.`);
      return 0;
    }
    if (this.errores.sinMarca) {
      this.anotar(
        "sin-marca",
        `Fin de «${palabra}», y el código olvida poner la marca.`,
      );
      return this.curso.nuevos;
    }
    n.fin = true;
    const { nuevos } = this.curso;
    this.anotar(
      "marca",
      nuevos === 0
        ? `No se creó ningún nodo: «${palabra}» ya era un camino. Solo gana su marca.`
        : `Fin de la palabra: pones la marca. ${nuevos === 1 ? "1 nodo nuevo" : `${nuevos} nodos nuevos`}.`,
    );
    return nuevos;
  }

  contiene(palabra: string) {
    this.curso = this.nuevoCurso("contiene", palabra);
    this.anotar("inicio", `¿Está «${palabra}»? Empiezas en la raíz.`);
    const n = this.bajar(this.trocear(palabra));
    if (!n) return false;
    if (this.errores.ignoraMarca) {
      this.anotar(
        "si",
        `El camino existe y el código responde que sí, sin mirar la marca.`,
        { resultado: true },
      );
      return true;
    }
    this.anotar(
      n.fin ? "si" : "no",
      n.fin
        ? `El camino existe y su último nodo tiene marca: «${palabra}» está.`
        : `El camino existe, pero el nodo no tiene marca: «${palabra}» no está.`,
      { resultado: n.fin },
    );
    return n.fin;
  }

  prefijo(texto: string) {
    this.curso = this.nuevoCurso("prefijo", texto);
    this.anotar("inicio", `¿Hay palabras que empiecen por «${texto}»?`);
    const n = this.bajar(this.trocear(texto));
    if (!n) return false;
    this.anotar(
      "si",
      `Llegaste, y eso basta: aquí no se mira la marca. Hay ${n.cuenta === 1 ? "1 palabra" : `${n.cuenta} palabras`}.`,
      { resultado: true },
    );
    return true;
  }

  listar(prefijo: string, tope = Number.POSITIVE_INFINITY) {
    this.curso = this.nuevoCurso("listar", prefijo);
    this.curso.salida = [];
    const salida = this.curso.salida;
    this.anotar("inicio", `Listar lo que empieza por «${prefijo}».`);
    const n = this.bajar(this.trocear(prefijo));
    if (!n) return salida;
    this.curso.sub = n.id;
    const ir = (m: Nodo, partes: string[]): boolean => {
      if (m.fin) {
        salida.push(this.unir(partes));
        this.anotar(
          "anota",
          `Este nodo tiene marca: «${this.unir(partes)}» sale a la lista.`,
        );
        if (salida.length >= tope) {
          this.anotar("tope", `Ya tienes ${tope}: paras sin mirar el resto.`);
          return true;
        }
      } else
        this.anotar(
          "visita",
          `«${this.unir(partes)}» no tiene marca: sigues bajando.`,
        );
      for (const h of m.enOrden()) {
        this.curso.cursor = h;
        this.curso.camino.push(h);
        this.curso.visitados++;
        const parar = ir(h, [...partes, h.tramo]);
        if (parar) return true;
        this.curso.camino.pop();
        this.curso.cursor = m;
      }
      return false;
    };
    ir(n, this.trocear(prefijo));
    return salida;
  }

  borrar(palabra: string) {
    this.curso = this.nuevoCurso("borrar", palabra);
    this.anotar("inicio", `Borrar «${palabra}»: primero bajas hasta su nodo.`);
    const partes = this.trocear(palabra);
    let n = this.bajar(partes);
    if (!n) return false;
    if (!n.fin) {
      this.anotar(
        "no",
        `«${palabra}» no tiene marca: no había nada que borrar.`,
        {
          resultado: false,
        },
      );
      return false;
    }
    n.fin = false;
    for (let m: Nodo | null = n; m; m = m.padre) m.cuenta--;
    this.anotar(
      "quita-marca",
      "Quitas la marca. Ahora subes y miras si este nodo aún sirve para algo.",
    );
    if (this.errores.podaDeMas && n.hijos.size > 0) {
      const padre: Nodo = n.padre!;
      this.anotar(
        "poda",
        "El código borra el nodo sin mirar: se lleva todo lo que cuelga de él.",
        { condena: [n.id] },
      );
      padre.hijos.delete(n.tramo);
      this.curso.camino.pop();
      this.curso.cursor = padre;
      this.anotar(
        "para",
        "Las palabras que pasaban por ese nodo desaparecieron.",
      );
      return true;
    }
    while (n !== this.raiz) {
      if (n.hijos.size > 0 || n.fin) break;
      const padre: Nodo = n.padre!;
      this.anotar(
        "poda",
        `Sin marca y sin hijos: nadie lo necesita, se poda el enlace «${n.tramo}».`,
        { condena: [n.id] },
      );
      padre.hijos.delete(n.tramo);
      this.curso.camino.pop();
      this.curso.cursor = padre;
      this.curso.leidas--;
      n = padre;
    }
    this.anotar(
      "para",
      n === this.raiz
        ? "Llegaste a la raíz: la raíz nunca se borra."
        : n.fin
          ? "Este nodo tiene marca: otra palabra termina aquí. Paras."
          : "Este nodo tiene hijos: otras palabras pasan por aquí. Paras.",
      { resultado: true },
    );
    return true;
  }

  rutaMasLarga(direccion: string) {
    this.curso = this.nuevoCurso("ruta", direccion);
    const c = this.curso;
    if (this.raiz.fin && this.raiz.dato) c.ultima = this.raiz.dato;
    this.anotar(
      "inicio",
      `Paquete para ${direccion}. Bajas bit a bit y recuerdas la última marca.`,
    );
    let n = this.raiz;
    for (const b of this.trocear(direccion)) {
      const h = n.hijos.get(b);
      if (!h) {
        this.anotar(
          "falta",
          `No hay enlace «${b}»: se acabó el camino. Gana la última marca vista${c.ultima ? `, ${c.ultima}` : ""}.`,
          { resultado: c.ultima !== undefined },
        );
        return c.ultima;
      }
      this.entrar(h);
      n = h;
      if (h.fin && h.dato) {
        c.ultima = h.dato;
        this.anotar(
          "anota",
          `Bit ${b}: aquí hay marca, ruta ${h.dato}. Es la mejor hasta ahora.`,
        );
      } else
        this.anotar(
          "baja",
          `Bit ${b}: sin marca. La mejor sigue siendo ${c.ultima ?? "ninguna"}.`,
        );
    }
    this.anotar("si", `La dirección se acabó. Gana ${c.ultima ?? "ninguna"}.`, {
      resultado: c.ultima !== undefined,
    });
    return c.ultima;
  }
}

export function trieCon(palabras: readonly string[], o: Opciones = {}) {
  const t = new Trie(o);
  for (const p of palabras) t.insertar(p);
  return t;
}

export function letrasDe(palabras: readonly string[]) {
  return palabras.reduce((s, p) => s + [...p].length, 0);
}
