export type Dir = number;
export type Valor = number | string;
export type Campo = "siguiente" | "anterior";

interface Nodo {
  dir: Dir;
  valor: Valor;
  siguiente: Dir | null;
  anterior?: Dir | null;
  centinela?: boolean;
  borrado?: boolean;
}

export interface NodoFoto extends Nodo {
  perdido?: boolean;
  fuera?: boolean;
}

export interface Arreglo {
  base: number;
  valores: (Valor | null)[];
  foco?: number;
  ancho?: number;
}

export interface Foto {
  celdas: readonly Dir[];
  nodos: NodoFoto[];
  refs: Record<string, Dir | null>;
  doble: boolean;
  arreglo?: Arreglo;
}

export interface Cuenta {
  nombre: string;
  valor: string;
  activa?: boolean;
}

export interface Pregunta {
  enunciado: string;
  respuesta: string | number;
  opciones?: readonly { valor: string | number; etiqueta: string }[];
  pista: string;
  ciega?: boolean;
}

export interface Paso {
  texto: string;
  predice?: Pregunta | undefined;
  foto: Foto;
  bloque: Bloque;
  linea?: string;
  foco?: Dir;
  enlace?: { dir: Dir; campo: Campo };
  cuentas?: readonly Cuenta[];
  falla?: boolean;
}

export const CODIGO = {
  estructura: [
    "estructura Nodo:",
    "    valor",
    "    siguiente     # otro Nodo, o nada",
  ],
  vec: [
    "nodos ← Vec de Nodo",
    "estructura Nodo:",
    "    valor",
    "    siguiente     # índice en nodos, o nada",
  ],
  procesos: [
    "estructura Proceso:",
    "    nombre",
    "    listos_sig    # sigue en la cola de listos",
    "    relojes_sig   # sigue en la lista de relojes",
  ],
  array: [
    "función insertar(a, i, x):",
    "    para j desde n hasta i + 1:",
    "        a[j] ← a[j − 1]",
    "    a[i] ← x",
  ],
  insertar: [
    "función insertar_tras(n, x):",
    "    nuevo ← Nodo(x)",
    "    nuevo.siguiente ← n.siguiente",
    "    n.siguiente ← nuevo",
  ],
  insertar_mal: [
    "función insertar_tras(n, x):  # orden equivocado",
    "    nuevo ← Nodo(x)",
    "    n.siguiente ← nuevo",
    "    nuevo.siguiente ← n.siguiente",
  ],
  inicio: [
    "función al_inicio(l, x):",
    "    nuevo ← Nodo(x)",
    "    nuevo.siguiente ← l.cabeza",
    "    l.cabeza ← nuevo",
  ],
  inicio_cola: [
    "función al_inicio(l, x):",
    "    nuevo ← Nodo(x)",
    "    nuevo.siguiente ← l.cabeza",
    "    l.cabeza ← nuevo",
    "    si l.cola = nada:",
    "        l.cola ← nuevo",
  ],
  borrar: [
    "función borrar_valor(l, x):",
    "    si l.cabeza es nada: devolver",
    "    si l.cabeza.valor = x:",
    "        l.cabeza ← l.cabeza.siguiente",
    "        devolver",
    "    p ← l.cabeza",
    "    mientras p.siguiente no sea nada",
    "          y p.siguiente.valor ≠ x:",
    "        p ← p.siguiente",
    "    si p.siguiente no es nada:",
    "        p.siguiente ← p.siguiente.siguiente",
  ],
  borrar_cola: [
    "función borrar_valor(l, x):",
    "    si l.cabeza es nada: devolver",
    "    si l.cabeza.valor = x:",
    "        l.cabeza ← l.cabeza.siguiente",
    "        si l.cabeza es nada: l.cola ← nada",
    "        devolver",
    "    p ← l.cabeza",
    "    mientras p.siguiente no sea nada",
    "          y p.siguiente.valor ≠ x:",
    "        p ← p.siguiente",
    "    si p.siguiente no es nada:",
    "        p.siguiente ← p.siguiente.siguiente",
    "        si p.siguiente es nada: l.cola ← p",
  ],
  llegar: [
    "función nodo_en(lista, i):",
    "    actual ← lista.cabeza",
    "    repetir i veces:",
    "        actual ← actual.siguiente",
    "    devolver actual",
  ],
  recorrer: [
    "función recorrer(lista):",
    "    actual ← lista.cabeza",
    "    mientras actual no sea nada:",
    "        visitar actual",
    "        actual ← actual.siguiente",
  ],
  mover_cabeza: [
    "función largo(lista):  # mal",
    "    n ← 0",
    "    mientras lista.cabeza no sea nada:",
    "        n ← n + 1",
    "        lista.cabeza ← lista.cabeza.siguiente",
    "    devolver n",
  ],
  invertir: [
    "función invertir(l):",
    "    anterior ← nada",
    "    actual ← l.cabeza",
    "    mientras actual no sea nada:",
    "        siguiente ← actual.siguiente  # guarda lo que vas a perder",
    "        actual.siguiente ← anterior   # da la vuelta al enlace",
    "        anterior ← actual",
    "        actual ← siguiente",
    "    l.cabeza ← anterior",
  ],
  invertir_cola: [
    "función invertir(l):",
    "    l.cola ← l.cabeza",
    "    anterior ← nada",
    "    actual ← l.cabeza",
    "    mientras actual no sea nada:",
    "        siguiente ← actual.siguiente  # guarda lo que vas a perder",
    "        actual.siguiente ← anterior   # da la vuelta al enlace",
    "        anterior ← actual",
    "        actual ← siguiente",
    "    l.cabeza ← anterior",
  ],
  al_final: [
    "función agregar_final(l, x):",
    "    nuevo ← Nodo(x)",
    "    si l.cola = nada:          # lista vacía",
    "        l.cabeza ← nuevo",
    "    si no:",
    "        l.cola.siguiente ← nuevo",
    "    l.cola ← nuevo",
  ],
  al_final_sin_avance: [
    "función agregar_final(l, x):",
    "    nuevo ← Nodo(x)",
    "    si l.cola = nada:          # lista vacía",
    "        l.cabeza ← nuevo",
    "    si no:",
    "        l.cola.siguiente ← nuevo",
    "    # olvidado: l.cola ← nuevo",
  ],
  al_final_sin_enganche: [
    "función agregar_final(l, x):",
    "    nuevo ← Nodo(x)",
    "    si l.cola = nada:          # lista vacía",
    "        l.cabeza ← nuevo",
    "    si no:",
    "        # olvidado: l.cola.siguiente ← nuevo",
    "    l.cola ← nuevo",
  ],
  al_final_centinela: [
    "función agregar_final(l, x):",
    "    nuevo ← Nodo(x)",
    "    l.cola.siguiente ← nuevo",
    "    l.cola ← nuevo",
  ],
  quitar: [
    "función quitar_inicio(l):",
    "    si l.cabeza = nada: devolver",
    "    viejo ← l.cabeza",
    "    l.cabeza ← viejo.siguiente",
    "    si l.cabeza = nada:",
    "        l.cola ← nada          # era el único nodo",
    "    liberar viejo",
  ],
  quitar_mal: [
    "función quitar_inicio(l):",
    "    si l.cabeza = nada: devolver",
    "    viejo ← l.cabeza",
    "    l.cabeza ← viejo.siguiente",
    "    # olvidado: si era el único, l.cola ← nada",
    "    liberar viejo",
  ],
  quitar_ultimo: [
    "función quitar_ultimo(l):",
    "    p ← l.cabeza",
    "    mientras p.siguiente ≠ l.cola:",
    "        p ← p.siguiente",
    "    p.siguiente ← nada",
    "    l.cola ← p",
  ],
  quitar_ultimo_doble: [
    "función quitar_ultimo(l):",
    "    viejo ← l.cola",
    "    l.cola ← viejo.anterior",
    "    l.cola.siguiente ← nada",
    "    liberar viejo",
  ],
  borrar_doble: [
    "función borrar(n):",
    "    n.anterior.siguiente ← n.siguiente",
    "    n.siguiente.anterior ← n.anterior",
  ],
  insertar_doble: [
    "función insertar_tras(n, x):",
    "    nuevo ← Nodo(x)",
    "    nuevo.anterior ← n",
    "    nuevo.siguiente ← n.siguiente",
    "    n.siguiente.anterior ← nuevo",
    "    n.siguiente ← nuevo",
  ],
  ciclo: [
    "función hay_ciclo(l):",
    "    tortuga ← l.cabeza",
    "    liebre ← l.cabeza",
    "    mientras liebre no sea nada",
    "          y liebre.siguiente no sea nada:",
    "        tortuga ← tortuga.siguiente",
    "        liebre ← liebre.siguiente.siguiente",
    "        si tortuga = liebre: devolver sí",
    "    devolver no",
  ],
} as const satisfies Record<string, readonly string[]>;

export type Bloque = keyof typeof CODIGO;

export interface Errores {
  primeroAnterior?: boolean;
  olvidarCola?: boolean;
  olvidarAvance?: boolean;
  olvidarEnganche?: boolean;
}

export interface Opciones {
  celdas?: readonly Dir[];
  orden?: readonly Dir[];
  cola?: boolean;
  doble?: boolean;
  errores?: Errores;
  palabra?: string;
}

const CELDAS: readonly Dir[] = [
  1200, 2000, 3000, 3600, 4400, 5000, 5800, 6400, 7200, 8000, 8800, 9600,
];
const ORDEN: readonly Dir[] = [
  5000, 1200, 8800, 3000, 6400, 2000, 9600, 4400, 7200, 3600, 5800, 8000,
];
const MAX_VUELTAS = 24;
const NUMERO = (n: number) => n.toLocaleString("es");

interface Marca {
  linea?: string;
  foco?: Dir;
  enlace?: { dir: Dir; campo: Campo };
  cuentas?: readonly Cuenta[];
  predice?: Pregunta;
  falla?: boolean;
}

export class Lista {
  refs: Record<string, Dir | null> = { cabeza: null };
  errores: Errores;
  arreglo: Arreglo | undefined;
  fijas: () => readonly Cuenta[] = () => [];
  private readonly mem = new Map<Dir, Nodo>();
  private readonly libres: Dir[];
  private readonly celdas: readonly Dir[];
  private readonly conCola: boolean;
  private doble: boolean;
  private readonly palabra: string;
  private readonly retenidos = new Set<Dir>();

  constructor(o: Opciones = {}) {
    this.celdas = o.celdas ?? CELDAS;
    this.libres = [...(o.orden ?? ORDEN)];
    this.conCola = o.cola ?? false;
    this.doble = o.doble ?? false;
    this.errores = { ...o.errores };
    this.palabra = o.palabra ?? "dirección";
    if (this.conCola) this.refs.cola = null;
  }

  static conCentinela() {
    const lista = new Lista();
    delete lista.refs.cabeza;
    const c = lista.crear("c")!;
    lista.nodo(c).centinela = true;
    lista.refs.centinela = c;
    lista.refs.cola = c;
    return lista;
  }

  static conCentinelas() {
    const lista = new Lista({ doble: true });
    delete lista.refs.cabeza;
    const ini = lista.crear("ini")!;
    const fin = lista.crear("fin")!;
    lista.nodo(ini).centinela = true;
    lista.nodo(fin).centinela = true;
    lista.nodo(ini).siguiente = fin;
    lista.nodo(fin).anterior = ini;
    lista.refs.ini = ini;
    lista.refs.fin = fin;
    return lista;
  }

  private nodo(dir: Dir) {
    return this.mem.get(dir)!;
  }

  private nombre(dir: Dir | null) {
    return dir === null ? "nada" : String(this.nodo(dir).valor);
  }

  private crear(valor: Valor): Dir | undefined {
    const k = this.libres.findIndex((d) => !this.mem.has(d));
    if (k < 0) return undefined;
    const [dir] = this.libres.splice(k, 1) as [Dir];
    this.mem.set(dir, {
      dir,
      valor,
      siguiente: null,
      ...(this.doble ? { anterior: null } : {}),
    });
    return dir;
  }

  private liberar(dir: Dir) {
    this.retenidos.delete(dir);
    this.libres.push(dir);
    if (Object.values(this.refs).includes(dir)) this.nodo(dir).borrado = true;
    else this.mem.delete(dir);
  }

  private alcanzables() {
    const vistos = new Set<Dir>();
    const pila = [
      ...this.retenidos,
      ...Object.entries(this.refs)
        .filter(([k, v]) => k !== "cola" && v !== null)
        .map(([, v]) => v!),
    ];
    while (pila.length) {
      const d = pila.pop()!;
      const n = this.mem.get(d);
      if (!n || vistos.has(d)) continue;
      vistos.add(d);
      if (n.siguiente !== null) pila.push(n.siguiente);
      if (n.anterior !== null && n.anterior !== undefined)
        pila.push(n.anterior);
    }
    return vistos;
  }

  foto(): Foto {
    const vivos = this.alcanzables();
    return {
      celdas: this.celdas,
      nodos: [...this.mem.values()].map((n) => ({
        ...n,
        ...(!vivos.has(n.dir) && !n.borrado ? { perdido: true } : {}),
        ...(this.retenidos.has(n.dir) ? { fuera: true } : {}),
      })),
      refs: { ...this.refs },
      doble: this.doble,
      ...(this.arreglo
        ? { arreglo: { ...this.arreglo, valores: [...this.arreglo.valores] } }
        : {}),
    };
  }

  paso(bloque: Bloque, texto: string, m: Marca = {}): Paso {
    const cuentas = [...this.fijas(), ...(m.cuentas ?? [])];
    return {
      ...m,
      texto,
      bloque,
      foto: this.foto(),
      ...(cuentas.length ? { cuentas } : {}),
    };
  }

  construir(valores: readonly Valor[]) {
    let ultimo: Dir | null = null;
    for (const v of valores) {
      const d = this.crear(v)!;
      if (ultimo === null) this.refs.cabeza = d;
      else {
        this.nodo(ultimo).siguiente = d;
        if (this.doble) this.nodo(d).anterior = ultimo;
      }
      ultimo = d;
    }
    if (this.conCola) this.refs.cola = ultimo;
  }

  valores() {
    const out: Valor[] = [];
    let d = this.refs.cabeza ?? null;
    for (let k = 0; d !== null && k < MAX_VUELTAS; k++) {
      out.push(this.nodo(d).valor);
      d = this.nodo(d).siguiente;
    }
    return out;
  }

  recorrida() {
    const v = this.valores();
    return v.length > 6 ? `${v.slice(0, 6).join(", ")}…` : v.join(", ");
  }

  valorEn(i: number) {
    return this.valores()[i];
  }

  dirEn(i: number) {
    let d = this.refs.cabeza ?? null;
    for (let k = 0; k < i && d !== null; k++) d = this.nodo(d).siguiente;
    return d;
  }

  dirDe(valor: Valor) {
    return [...this.mem.values()].find((n) => n.valor === valor)?.dir ?? null;
  }

  private soltar(...nombres: string[]) {
    for (const n of nombres) delete this.refs[n];
  }

  llena(bloque: Bloque): Paso[] {
    return [
      this.paso(
        bloque,
        "Esta memoria de 12 sitios está llena. Borra algo o reinicia.",
        { falla: true },
      ),
    ];
  }

  insertarTras(n: Dir, x: Valor, o: { preguntar?: boolean } = {}): Paso[] {
    const mal = this.errores.primeroAnterior ?? false;
    const bloque: Bloque = mal ? "insertar_mal" : "insertar";
    const d = this.crear(x);
    if (d === undefined) return this.llena(bloque);
    this.refs.n = n;
    this.refs.nuevo = d;
    const nv = this.nodo(n);
    const nu = this.nodo(d);
    const cola = nv.siguiente;
    const pasos: Paso[] = [
      this.paso(
        bloque,
        `Nodo nuevo con ${x} en la ${this.palabra} ${d}. Por ahora nadie apunta a él. n es el nodo ${nv.valor}.`,
        {
          linea: "nuevo ← Nodo(x)",
          foco: d,
          ...(o.preguntar
            ? {
                predice: mal
                  ? {
                      enunciado: `si el ${nv.valor} deja de apuntar al ${this.nombre(cola)}, ¿quién recuerda dónde está?`,
                      respuesta: "nadie",
                      opciones: [
                        { valor: "nuevo", etiqueta: "El nuevo" },
                        { valor: "nadie", etiqueta: "Nadie" },
                      ],
                      pista: "El nuevo todavía no apunta a nada.",
                    }
                  : {
                      enunciado: "¿qué enlace cambias primero?",
                      respuesta: "nuevo",
                      opciones: [
                        { valor: "nuevo", etiqueta: "El del nuevo" },
                        { valor: "n", etiqueta: `El del ${nv.valor}` },
                      ],
                      pista: `Si cambias el del ${nv.valor}, ¿quién sigue sabiendo dónde está el ${this.nombre(cola)}?`,
                    },
              }
            : {}),
        },
      ),
    ];
    const enlazarNuevo = () => {
      nu.siguiente = nv.siguiente;
      if (this.mem.has(d))
        pasos.push(
          this.paso(
            bloque,
            mal
              ? `Ahora n.siguiente vale ${d}, así que el nuevo se apunta a sí mismo. Recorrer la lista ya no termina nunca.`
              : `El nuevo copia el enlace de n: también apunta al ${this.nombre(nv.siguiente)}. La lista sigue igual, y al ${this.nombre(nv.siguiente)} ahora llegan dos flechas.`,
            {
              linea: "nuevo.siguiente ← n.siguiente",
              enlace: { dir: d, campo: "siguiente" },
              cuentas: [
                {
                  nombre: "asignación",
                  valor: `${d}.siguiente = ${nu.siguiente ?? "nada"}`,
                  activa: true,
                },
              ],
              ...(mal ? { falla: true } : {}),
            },
          ),
        );
    };
    const enlazarAnterior = () => {
      nv.siguiente = d;
      pasos.push(
        this.paso(
          bloque,
          mal
            ? `El ${nv.valor} ya apunta al nuevo, pero su enlace era la única referencia al ${this.nombre(cola)}. Ese nodo sigue en memoria y nadie puede llegar a él.`
            : `El ${nv.valor} apunta al nuevo. Fíjate en lo que no se movió: ningún nodo cambió de sitio.`,
          {
            linea: "n.siguiente ← nuevo",
            enlace: { dir: n, campo: "siguiente" },
            cuentas: [
              {
                nombre: "asignación",
                valor: `${n}.siguiente = ${d}`,
                activa: true,
              },
            ],
            ...(mal ? { falla: true } : {}),
          },
        ),
      );
    };
    if (mal) {
      enlazarAnterior();
      enlazarNuevo();
    } else {
      enlazarNuevo();
      enlazarAnterior();
    }
    if (this.conCola && this.refs.cola === n) {
      this.refs.cola = d;
      pasos.push(
        this.paso(bloque, "El nuevo es el último: la cola también pasa a él."),
      );
    }
    this.soltar("n", "nuevo");
    pasos.push(
      this.paso(
        bloque,
        `Dos enlaces cambiados, sea cual sea el largo de la lista. Recorrida desde la cabeza: ${this.recorrida()}${mal ? " y no termina" : ""}.`,
        { ...(mal ? { falla: true } : {}) },
      ),
    );
    return pasos;
  }

  alInicio(x: Valor, o: { predice?: Pregunta } = {}): Paso[] {
    const bloque: Bloque = this.conCola ? "inicio_cola" : "inicio";
    const d = this.crear(x);
    if (d === undefined) return this.llena(bloque);
    this.refs.nuevo = d;
    const cabeza = this.refs.cabeza ?? null;
    const pasos = [
      this.paso(bloque, `Nodo nuevo con ${x}. No hace falta recorrer nada.`, {
        linea: "nuevo ← Nodo(x)",
        foco: d,
        ...(o.predice ? { predice: o.predice } : {}),
      }),
    ];
    this.nodo(d).siguiente = cabeza;
    pasos.push(
      this.paso(
        bloque,
        cabeza === null
          ? "La lista está vacía: su cabeza es nada, y nuevo.siguiente queda en nada. No hizo falta ningún caso aparte."
          : `El nuevo apunta a la cabeza actual, el ${this.nombre(cabeza)}.`,
        {
          linea: "nuevo.siguiente ← l.cabeza",
          enlace: { dir: d, campo: "siguiente" },
        },
      ),
    );
    this.refs.cabeza = d;
    pasos.push(
      this.paso(bloque, `La cabeza pasa al ${x}: es el nuevo primero.`, {
        linea: "l.cabeza ← nuevo",
      }),
    );
    if (this.conCola && this.refs.cola === null) {
      this.refs.cola = d;
      pasos.push(
        this.paso(bloque, "La lista estaba vacía: es también el último.", {
          linea: "l.cola ← nuevo",
        }),
      );
    }
    this.soltar("nuevo");
    pasos.push(
      this.paso(bloque, `Lista: ${this.recorrida()}.`, {
        cuentas: [{ nombre: "enlaces cambiados", valor: "2" }],
      }),
    );
    return pasos;
  }

  alFinal(x: Valor, o: { predice?: Pregunta } = {}): Paso[] {
    const { olvidarAvance, olvidarEnganche } = this.errores;
    const bloque: Bloque = olvidarAvance
      ? "al_final_sin_avance"
      : olvidarEnganche
        ? "al_final_sin_enganche"
        : "al_final";
    const d = this.crear(x);
    if (d === undefined) return this.llena(bloque);
    this.refs.nuevo = d;
    const cola = this.refs.cola ?? null;
    const pasos = [
      this.paso(bloque, `Nodo nuevo con ${x}.`, {
        linea: "nuevo ← Nodo(x)",
        foco: d,
        ...(o.predice ? { predice: o.predice } : {}),
      }),
    ];
    if (cola === null) {
      this.refs.cabeza = d;
      pasos.push(
        this.paso(
          bloque,
          "La cola es nada: la lista está vacía y no hay último nodo que enganchar. El nuevo es también la cabeza.",
          { linea: "l.cabeza ← nuevo" },
        ),
      );
    } else if (olvidarEnganche) {
      pasos.push(
        this.paso(
          bloque,
          `Aquí está el fallo: el ${this.nombre(cola)} sigue sin apuntar al nuevo.`,
          { linea: "# olvidado", falla: true },
        ),
      );
    } else {
      const borrado = this.nodo(cola).borrado ?? false;
      this.nodo(cola).siguiente = d;
      pasos.push(
        this.paso(
          bloque,
          borrado
            ? `La cola sigue en un nodo que ya no está en la lista. El ${x} se engancha ahí, y desde la cabeza nadie llega a él.`
            : `Sin recorrer nada: la cola dice cuál es el último, y el ${this.nombre(cola)} apunta al nuevo.`,
          {
            linea: "l.cola.siguiente ← nuevo",
            enlace: { dir: cola, campo: "siguiente" },
            ...(borrado ? { falla: true } : {}),
          },
        ),
      );
    }
    if (olvidarAvance) {
      pasos.push(
        this.paso(
          bloque,
          `Aquí está el fallo: la cola se queda en el ${this.nombre(cola)}, que ya no es el último.`,
          { linea: "# olvidado", falla: true },
        ),
      );
    } else {
      this.refs.cola = d;
      pasos.push(
        this.paso(bloque, `La cola pasa al ${x}: el invariante se cumple.`, {
          linea: "l.cola ← nuevo",
        }),
      );
    }
    this.soltar("nuevo");
    const perdidos = this.foto().nodos.filter((n) => n.perdido);
    pasos.push(
      this.paso(
        bloque,
        perdidos.length
          ? `Recorrida desde la cabeza: ${this.recorrida() || "vacía"}. Se perdió el ${perdidos.map((n) => n.valor).join(" y el ")}.`
          : `Lista: ${this.recorrida()}.`,
        { ...(perdidos.length ? { falla: true } : {}) },
      ),
    );
    return pasos;
  }

  quitarInicio(o: { predice?: Pregunta } = {}): Paso[] {
    const mal = this.errores.olvidarCola ?? false;
    const bloque: Bloque = mal ? "quitar_mal" : "quitar";
    const viejo = this.refs.cabeza ?? null;
    if (viejo === null)
      return [
        this.paso(bloque, "La lista está vacía: no hay nada que quitar.", {
          linea: "si l.cabeza = nada: devolver",
        }),
      ];
    this.refs.viejo = viejo;
    const pasos = [
      this.paso(
        bloque,
        `viejo guarda el nodo que se va, el ${this.nombre(viejo)}.`,
        {
          linea: "viejo ← l.cabeza",
          foco: viejo,
          ...(o.predice ? { predice: o.predice } : {}),
        },
      ),
    ];
    this.refs.cabeza = this.nodo(viejo).siguiente;
    this.soltar("viejo");
    this.retenidos.add(viejo);
    pasos.push(
      this.paso(bloque, `La cabeza pasa a ${this.nombre(this.refs.cabeza)}.`, {
        linea: "l.cabeza ← viejo.siguiente",
      }),
    );
    if (this.refs.cabeza === null && !mal) {
      this.refs.cola = null;
      pasos.push(
        this.paso(
          bloque,
          "La cabeza quedó en nada: era el único nodo. Por eso se toca la cola, aunque estés quitando por el inicio.",
          { linea: "l.cola ← nada" },
        ),
      );
    }
    this.liberar(viejo);
    const colgada = this.refs.cola === viejo;
    pasos.push(
      this.paso(
        bloque,
        colgada
          ? "La memoria del nodo se liberó, y la cola sigue apuntando a él."
          : `Lista: ${this.recorrida() || "vacía"}.`,
        { linea: "liberar viejo", ...(colgada ? { falla: true } : {}) },
      ),
    );
    return pasos;
  }

  private salida(bloque: Bloque, dir: Dir, texto: string, pasos: Paso[]) {
    this.liberar(dir);
    pasos.push(this.paso(bloque, texto));
  }

  borrarValor(x: Valor, o: { predice?: Pregunta } = {}): Paso[] {
    const bloque: Bloque = this.conCola ? "borrar_cola" : "borrar";
    const cabeza = this.refs.cabeza ?? null;
    if (cabeza === null)
      return [
        this.paso(bloque, "La lista está vacía.", {
          linea: "si l.cabeza es nada: devolver",
        }),
      ];
    const pasos: Paso[] = [];
    if (this.nodo(cabeza).valor === x) {
      pasos.push(
        this.paso(
          bloque,
          `El primer nodo no tiene anterior. Es el caso aparte: lo que cambia es la cabeza.`,
          {
            linea: "si l.cabeza.valor = x:",
            foco: cabeza,
            ...(o.predice ? { predice: o.predice } : {}),
          },
        ),
      );
      this.refs.cabeza = this.nodo(cabeza).siguiente;
      this.retenidos.add(cabeza);
      pasos.push(
        this.paso(
          bloque,
          `La cabeza salta al ${this.nombre(this.refs.cabeza)}.`,
          {
            linea: "l.cabeza ← l.cabeza.siguiente",
          },
        ),
      );
      if (this.conCola && this.refs.cabeza === null) {
        if (!this.errores.olvidarCola) this.refs.cola = null;
        pasos.push(
          this.paso(
            bloque,
            this.errores.olvidarCola
              ? "Era el único nodo, y la cola se quedó apuntándole."
              : "Era el único nodo: la cola también queda en nada.",
            {
              linea: "si l.cabeza es nada: l.cola ← nada",
              ...(this.errores.olvidarCola ? { falla: true } : {}),
            },
          ),
        );
      }
      this.salida(
        bloque,
        cabeza,
        `Lista: ${this.recorrida() || "vacía"}.`,
        pasos,
      );
      return pasos;
    }
    this.refs.p = cabeza;
    pasos.push(
      this.paso(
        bloque,
        `Busca desde la cabeza. p no mira su propio valor: mira el del siguiente, para detenerse uno antes.`,
        { linea: "p ← l.cabeza", ...(o.predice ? { predice: o.predice } : {}) },
      ),
    );
    let vueltas = 0;
    for (;;) {
      const p = this.nodo(this.refs.p!);
      if (p.siguiente === null || this.nodo(p.siguiente).valor === x) break;
      if (++vueltas > MAX_VUELTAS) {
        this.soltar("p");
        pasos.push(
          this.paso(
            bloque,
            "Esto no termina: los enlaces forman un ciclo. El programa se quedaría aquí para siempre.",
            { falla: true },
          ),
        );
        return pasos;
      }
      this.refs.p = p.siguiente;
      pasos.push(
        this.paso(
          bloque,
          `${this.nombre(p.siguiente)}: su siguiente es ${this.nombre(this.nodo(p.siguiente).siguiente)}.`,
          { linea: "        p ← p.siguiente" },
        ),
      );
    }
    const p = this.nodo(this.refs.p!);
    if (p.siguiente === null) {
      this.soltar("p");
      pasos.push(
        this.paso(bloque, `Lista terminada: ${x} no está.`, {
          linea: "si p.siguiente no es nada:",
        }),
      );
      return pasos;
    }
    const ido = p.siguiente;
    pasos.push(
      this.paso(
        bloque,
        `p se detuvo en el ${p.valor}: el siguiente es el que hay que borrar.`,
        { linea: "si p.siguiente no es nada:", foco: ido },
      ),
    );
    p.siguiente = this.nodo(ido).siguiente;
    this.retenidos.add(ido);
    pasos.push(
      this.paso(
        bloque,
        `Una asignación: el ${p.valor} se salta al ${x}. Ya nadie apunta a él.`,
        {
          linea: "p.siguiente ← p.siguiente.siguiente",
          enlace: { dir: p.dir, campo: "siguiente" },
        },
      ),
    );
    if (this.conCola && this.refs.cola === ido && !this.errores.olvidarCola) {
      this.refs.cola = p.dir;
      pasos.push(
        this.paso(
          bloque,
          `Borraste el último: la cola retrocede al ${p.valor}.`,
          {
            linea: "si p.siguiente es nada: l.cola ← p",
          },
        ),
      );
    }
    this.soltar("p");
    this.salida(bloque, ido, `Lista: ${this.recorrida()}.`, pasos);
    return pasos;
  }

  llegar(
    i: number,
    o: { preguntar?: boolean; tocar?: boolean; cuenta?: boolean } = {},
  ): Paso[] {
    const bloque: Bloque = "llegar";
    const array = (k: number): Cuenta[] =>
      this.arreglo
        ? [
            {
              nombre: "array: una cuenta",
              valor: `${this.arreglo.base} + ${i} × 8 = ${this.arreglo.base + i * 8}`,
            },
            { nombre: "lista: saltos", valor: String(k), activa: true },
          ]
        : [{ nombre: "saltos", valor: String(k), activa: true }];
    const pasos: Paso[] = [];
    this.refs.actual = this.refs.cabeza ?? null;
    if (this.arreglo) this.arreglo.foco = i;
    const destino = this.dirEn(i);
    pasos.push(
      this.paso(
        bloque,
        this.arreglo
          ? `El array hace una cuenta y cae en la posición ${i}. La lista no puede: empieza en la cabeza.`
          : `Hay que llegar a la posición ${i}. Se empieza en la cabeza.`,
        {
          linea: "actual ← lista.cabeza",
          cuentas: array(0),
          ...(o.preguntar
            ? {
                predice: {
                  enunciado: `¿cuántos enlaces hay que seguir para llegar a la posición ${i}?`,
                  respuesta: i,
                  opciones: [i - 1, i, i + 1, i * 2]
                    .sort((a, b) => a - b)
                    .map((v) => ({ valor: v, etiqueta: String(v) })),
                  pista:
                    "Las posiciones empiezan en 0: la cabeza es la posición 0, y llegar a ella no cuesta saltos.",
                },
              }
            : {}),
          ...(o.tocar && destino !== null
            ? {
                predice: {
                  enunciado: `¿en qué nodo termina nodo_en(lista, ${i})? Sigue las flechas y tócalo.`,
                  respuesta: destino,
                  pista:
                    "Empieza en la cabeza, que es la posición 0, y cuenta.",
                },
              }
            : {}),
        },
      ),
    );
    for (let k = 1; k <= i; k++) {
      const a: Dir | null | undefined = this.refs.actual;
      if (a === null || a === undefined) break;
      const sig: Dir | null = this.nodo(a).siguiente;
      this.refs.actual = sig;
      pasos.push(
        this.paso(
          bloque,
          `Lee el enlace del ${this.nombre(a)}: ${sig ?? "nada"}. Salta ahí.`,
          {
            linea: "        actual ← actual.siguiente",
            cuentas: array(k),
          },
        ),
      );
    }
    const fin = this.refs.actual;
    pasos.push(
      fin === null || fin === undefined
        ? this.paso(bloque, `La lista se acabó antes de la posición ${i}.`, {
            cuentas: array(i),
            falla: true,
          })
        : this.paso(
            bloque,
            `Llegaste: posición ${i}, valor ${this.nombre(fin)}. ${i === 1 ? "Un salto" : `${i} saltos`}, siempre desde la cabeza.`,
            { linea: "devolver actual", foco: fin, cuentas: array(i) },
          ),
    );
    this.soltar("actual");
    if (this.arreglo) delete this.arreglo.foco;
    return pasos;
  }

  recorrer(o: { predice?: Pregunta } = {}): Paso[] {
    const bloque: Bloque = "recorrer";
    const pasos: Paso[] = [];
    let distancia = 0;
    let k = 0;
    const cuentas = () => [
      { nombre: "lista: saltos", valor: String(k) },
      {
        nombre: "lista: distancia",
        valor: `${NUMERO(distancia)} B`,
        activa: true,
      },
      { nombre: "array: distancia", valor: `${NUMERO(k * 8)} B` },
    ];
    this.refs.actual = this.refs.cabeza ?? null;
    if (this.arreglo) this.arreglo.foco = 0;
    pasos.push(
      this.paso(bloque, "Recorre las dos versiones de principio a fin.", {
        linea: "actual ← lista.cabeza",
        cuentas: cuentas(),
        ...(o.predice ? { predice: o.predice } : {}),
      }),
    );
    for (;;) {
      const a: Dir | null | undefined = this.refs.actual;
      if (a === null || a === undefined) break;
      const sig: Dir | null = this.nodo(a).siguiente;
      if (sig === null) break;
      distancia += Math.abs(sig - a);
      k++;
      this.refs.actual = sig;
      if (this.arreglo) this.arreglo.foco = k;
      pasos.push(
        this.paso(
          bloque,
          `De ${a} a ${sig}: ${NUMERO(Math.abs(sig - a))} bytes de distancia. El array avanzó 8.`,
          { linea: "        actual ← actual.siguiente", cuentas: cuentas() },
        ),
      );
    }
    this.refs.actual = null;
    pasos.push(
      this.paso(
        bloque,
        "Los dos dieron los mismos saltos: O(n) en la tabla. Pero la lista cruzó la memoria entera, y el array se quedó en un solo trozo.",
        { linea: "mientras actual no sea nada:", cuentas: cuentas() },
      ),
    );
    this.soltar("actual");
    return pasos;
  }

  recorrerMoviendoCabeza(o: { predice?: Pregunta } = {}): Paso[] {
    const bloque: Bloque = "mover_cabeza";
    let n = 0;
    const cuentas = () => [{ nombre: "n", valor: String(n), activa: true }];
    const pasos = [
      this.paso(
        bloque,
        "Quieres contar los nodos, y usas la propia cabeza para caminar.",
        {
          linea: "n ← 0",
          cuentas: cuentas(),
          ...(o.predice ? { predice: o.predice } : {}),
        },
      ),
    ];
    while (this.refs.cabeza !== null && this.refs.cabeza !== undefined) {
      const c = this.nodo(this.refs.cabeza);
      n++;
      this.refs.cabeza = c.siguiente;
      pasos.push(
        this.paso(
          bloque,
          `La cabeza avanzó. Nadie recuerda ya dónde estaba el ${c.valor}.`,
          {
            linea: "lista.cabeza ← lista.cabeza.siguiente",
            cuentas: cuentas(),
            falla: true,
          },
        ),
      );
    }
    pasos.push(
      this.paso(
        bloque,
        `La cuenta da ${n}, y es correcta. Pero la lista quedó vacía: los nodos siguen en memoria y ya nadie puede llegar a ellos. Por eso se camina con una variable aparte, actual.`,
        { linea: "devolver n", cuentas: cuentas(), falla: true },
      ),
    );
    return pasos;
  }

  invertir(o: { preguntar?: readonly number[] } = {}): Paso[] {
    const bloque: Bloque = this.conCola ? "invertir_cola" : "invertir";
    const pasos: Paso[] = [];
    let vuelta = 0;
    const cuentas = () => [{ nombre: "vuelta", valor: String(vuelta) }];
    if (this.conCola) this.refs.cola = this.refs.cabeza ?? null;
    this.refs.anterior = null;
    this.refs.actual = this.refs.cabeza ?? null;
    pasos.push(
      this.paso(
        bloque,
        "anterior empieza en nada: el primero será el último, y el último no enlaza a nada.",
        { linea: "actual ← l.cabeza", cuentas: cuentas() },
      ),
    );
    while (this.refs.actual !== null) {
      if (++vuelta > MAX_VUELTAS) {
        this.soltar("anterior", "actual", "siguiente");
        pasos.push(
          this.paso(bloque, "Esto no termina: hay un ciclo.", { falla: true }),
        );
        return pasos;
      }
      const a = this.nodo(this.refs.actual!);
      this.refs.siguiente = a.siguiente;
      pasos.push(
        this.paso(
          bloque,
          `Antes de tocar el enlace del ${a.valor}, siguiente guarda lo que apuntaba: ${this.nombre(a.siguiente)}. Sin esto perderías el resto.`,
          { linea: "siguiente ← actual.siguiente", cuentas: cuentas() },
        ),
      );
      const destino = this.refs.anterior ?? null;
      pasos.push(
        ...(o.preguntar?.includes(vuelta)
          ? [
              this.paso(
                bloque,
                `Correcto: el enlace del ${a.valor} pasa a ${this.nombre(destino)}.`,
                {
                  foco: a.dir,
                  cuentas: cuentas(),
                  predice:
                    destino === null
                      ? {
                          enunciado: `¿a qué pasa a apuntar el ${a.valor}?`,
                          respuesta: "nada",
                          opciones: [
                            { valor: "nada", etiqueta: "A nada" },
                            {
                              valor: "sig",
                              etiqueta: `Al ${this.nombre(a.siguiente)}`,
                            },
                          ],
                          pista: "Mira qué guarda anterior.",
                        }
                      : {
                          enunciado: `¿a qué nodo pasa a apuntar el ${a.valor}? Tócalo.`,
                          respuesta: destino,
                          pista: "Mira qué nodo guarda anterior.",
                        },
                },
              ),
            ]
          : []),
      );
      a.siguiente = destino;
      pasos.push(
        this.paso(
          bloque,
          `El enlace del ${a.valor} da la vuelta: ahora apunta a ${this.nombre(destino)}.`,
          {
            linea: "actual.siguiente ← anterior",
            enlace: { dir: a.dir, campo: "siguiente" },
            cuentas: cuentas(),
          },
        ),
      );
      this.refs.anterior = a.dir;
      pasos.push(
        this.paso(bloque, `anterior avanza al ${a.valor}.`, {
          linea: "        anterior ← actual",
          cuentas: cuentas(),
        }),
      );
      this.refs.actual = this.refs.siguiente ?? null;
      pasos.push(
        this.paso(bloque, `actual avanza a ${this.nombre(this.refs.actual)}.`, {
          linea: "        actual ← siguiente",
          cuentas: cuentas(),
        }),
      );
    }
    this.refs.cabeza = this.refs.anterior ?? null;
    this.soltar("anterior", "actual", "siguiente");
    pasos.push(
      this.paso(
        bloque,
        `actual es nada: se acabó. La cabeza pasa al último que tocaste. Lista: ${this.recorrida()}. Ningún nodo se movió de sitio.`,
        { linea: "l.cabeza ← anterior", cuentas: cuentas() },
      ),
    );
    return pasos;
  }

  quitarUltimoSimple(o: { predice?: Pregunta } = {}): Paso[] {
    const bloque: Bloque = "quitar_ultimo";
    let saltos = 0;
    const cuentas = () => [
      { nombre: "saltos", valor: String(saltos), activa: true },
    ];
    const cola = this.refs.cola!;
    this.refs.p = this.refs.cabeza ?? null;
    const pasos = [
      this.paso(
        bloque,
        "La cola te da el último. Pero al borrarlo, la cola debe pasar al penúltimo, y desde el último no se puede ir hacia atrás.",
        {
          linea: "p ← l.cabeza",
          cuentas: cuentas(),
          ...(o.predice ? { predice: o.predice } : {}),
        },
      ),
    ];
    while (this.nodo(this.refs.p!).siguiente !== cola) {
      this.refs.p = this.nodo(this.refs.p!).siguiente;
      saltos++;
      pasos.push(
        this.paso(bloque, "Toca recorrer desde la cabeza.", {
          linea: "        p ← p.siguiente",
          cuentas: cuentas(),
        }),
      );
    }
    const p = this.nodo(this.refs.p!);
    p.siguiente = null;
    this.retenidos.add(cola);
    pasos.push(
      this.paso(bloque, `El ${p.valor} pasa a ser el último.`, {
        linea: "p.siguiente ← nada",
        enlace: { dir: p.dir, campo: "siguiente" },
        cuentas: cuentas(),
      }),
    );
    this.refs.cola = p.dir;
    this.soltar("p");
    this.salida(
      bloque,
      cola,
      `Hizo falta recorrer: O(n), aun teniendo la cola.`,
      pasos,
    );
    return pasos;
  }

  volverDoble(): Paso[] {
    this.doble = true;
    let d = this.refs.cabeza ?? null;
    let antes: Dir | null = null;
    while (d !== null) {
      this.nodo(d).anterior = antes;
      antes = d;
      d = this.nodo(d).siguiente;
    }
    return [
      this.paso(
        "quitar_ultimo_doble",
        "Cada nodo guarda ahora un enlace más, hacia el anterior (flecha punteada). Eso es una lista doble. Cuesta memoria, y el doble de asignaciones que mantener bien.",
      ),
    ];
  }

  quitarUltimoDoble(o: { predice?: Pregunta } = {}): Paso[] {
    const bloque: Bloque = "quitar_ultimo_doble";
    const cuentas = [{ nombre: "saltos", valor: "0", activa: true }];
    const viejo = this.refs.cola!;
    this.refs.viejo = viejo;
    const pasos = [
      this.paso(bloque, "viejo es el último.", {
        linea: "viejo ← l.cola",
        foco: viejo,
        cuentas,
        ...(o.predice ? { predice: o.predice } : {}),
      }),
    ];
    const antes = this.nodo(viejo).anterior ?? null;
    this.refs.cola = antes;
    pasos.push(
      this.paso(bloque, "cola.anterior da el penúltimo directamente.", {
        linea: "l.cola ← viejo.anterior",
        cuentas,
      }),
    );
    this.nodo(antes!).siguiente = null;
    this.soltar("viejo");
    this.retenidos.add(viejo);
    pasos.push(
      this.paso(bloque, `El ${this.nombre(antes)} pasa a ser el último.`, {
        linea: "l.cola.siguiente ← nada",
        enlace: { dir: antes!, campo: "siguiente" },
        cuentas,
      }),
    );
    this.salida(bloque, viejo, "Cero saltos: O(1).", pasos);
    return pasos;
  }

  borrarDoble(n: Dir, o: { predice?: Pregunta } = {}): Paso[] {
    const bloque: Bloque = "borrar_doble";
    this.refs.n = n;
    const nd = this.nodo(n);
    const pasos = [
      this.paso(
        bloque,
        `Tienes el nodo ${nd.valor} en la mano: otra estructura te lo dio. No hace falta recorrer.`,
        {
          linea: "función borrar(n):",
          foco: n,
          ...(o.predice ? { predice: o.predice } : {}),
        },
      ),
    ];
    const antes = nd.anterior ?? null;
    const despues = nd.siguiente;
    if (antes === null || despues === null) {
      this.soltar("n");
      pasos.push(
        this.paso(
          bloque,
          `El ${nd.valor} es ${antes === null ? "el primero: n.anterior no existe" : "el último: n.siguiente no existe"}. Esa línea revienta, y harían falta casos especiales para cabeza y cola.`,
          {
            linea:
              antes === null
                ? "n.anterior.siguiente ← n.siguiente"
                : "n.siguiente.anterior ← n.anterior",
            falla: true,
          },
        ),
      );
      return pasos;
    }
    this.nodo(antes).siguiente = despues;
    pasos.push(
      this.paso(bloque, `El ${this.nombre(antes)} se salta al ${nd.valor}.`, {
        linea: "n.anterior.siguiente ← n.siguiente",
        enlace: { dir: antes, campo: "siguiente" },
      }),
    );
    this.nodo(despues).anterior = antes;
    this.soltar("n");
    this.retenidos.add(n);
    pasos.push(
      this.paso(
        bloque,
        `El ${this.nombre(despues)} mira atrás hacia el ${this.nombre(antes)}.`,
        {
          linea: "n.siguiente.anterior ← n.anterior",
          enlace: { dir: despues, campo: "anterior" },
        },
      ),
    );
    this.salida(bloque, n, "Dos asignaciones y cero saltos.", pasos);
    return pasos;
  }

  insertarTrasDoble(n: Dir, x: Valor, o: { predice?: Pregunta } = {}): Paso[] {
    const bloque: Bloque = "insertar_doble";
    const d = this.crear(x);
    if (d === undefined) return this.llena(bloque);
    const nv = this.nodo(n);
    const nu = this.nodo(d);
    const despues = nv.siguiente!;
    this.refs.n = n;
    this.refs.nuevo = d;
    const pasos = [
      this.paso(bloque, `Nodo nuevo con ${x}, tras el ${nv.valor}.`, {
        linea: "nuevo ← Nodo(x)",
        foco: d,
        ...(o.predice ? { predice: o.predice } : {}),
      }),
    ];
    nu.anterior = n;
    pasos.push(
      this.paso(bloque, `Mira atrás, al ${nv.valor}.`, {
        linea: "nuevo.anterior ← n",
        enlace: { dir: d, campo: "anterior" },
      }),
    );
    nu.siguiente = despues;
    pasos.push(
      this.paso(bloque, `Mira adelante, al ${this.nombre(despues)}.`, {
        linea: "nuevo.siguiente ← n.siguiente",
        enlace: { dir: d, campo: "siguiente" },
      }),
    );
    this.nodo(despues).anterior = d;
    pasos.push(
      this.paso(bloque, `El ${this.nombre(despues)} mira atrás, al nuevo.`, {
        linea: "n.siguiente.anterior ← nuevo",
        enlace: { dir: despues, campo: "anterior" },
      }),
    );
    nv.siguiente = d;
    this.soltar("n", "nuevo");
    pasos.push(
      this.paso(bloque, `El ${nv.valor} mira adelante, al nuevo.`, {
        linea: "    n.siguiente ← nuevo",
        enlace: { dir: n, campo: "siguiente" },
      }),
    );
    return pasos;
  }

  extremos() {
    return { ini: this.refs.ini!, fin: this.refs.fin! };
  }

  siguienteDe(d: Dir) {
    return this.nodo(d).siguiente!;
  }

  anteriorDe(d: Dir) {
    return this.nodo(d).anterior!;
  }

  valoresEntreCentinelas() {
    const { ini, fin } = this.extremos();
    const out: Valor[] = [];
    for (let d = this.siguienteDe(ini); d !== fin; d = this.siguienteDe(d))
      out.push(this.nodo(d).valor);
    return out;
  }

  alFinalCentinela(x: Valor, o: { predice?: Pregunta } = {}): Paso[] {
    const bloque: Bloque = "al_final_centinela";
    const d = this.crear(x)!;
    this.refs.nuevo = d;
    const cola = this.refs.cola!;
    const pasos = [
      this.paso(bloque, `Nodo nuevo con ${x}.`, {
        linea: "nuevo ← Nodo(x)",
        foco: d,
        ...(o.predice ? { predice: o.predice } : {}),
      }),
    ];
    this.nodo(cola).siguiente = d;
    pasos.push(
      this.paso(
        bloque,
        this.nodo(cola).centinela
          ? "La lista está vacía de valores, y la cola sigue teniendo un nodo: el centinela. Nada de preguntar."
          : `El ${this.nombre(cola)} apunta al nuevo: la misma línea de antes.`,
        {
          linea: "l.cola.siguiente ← nuevo",
          enlace: { dir: cola, campo: "siguiente" },
        },
      ),
    );
    this.refs.cola = d;
    this.soltar("nuevo");
    pasos.push(
      this.paso(bloque, `La cola pasa al ${x}.`, { linea: "l.cola ← nuevo" }),
    );
    return pasos;
  }

  cerrarCiclo(desde: Valor, hacia: Valor): Paso[] {
    const a = this.dirDe(desde)!;
    this.nodo(a).siguiente = this.dirDe(hacia);
    return [
      this.paso(
        "ciclo",
        `Un error de enlaces: el ${desde} apunta hacia atrás, al ${hacia}. Recorrer ya no termina nunca, y sin marcar nodos nadie lo nota.`,
        { enlace: { dir: a, campo: "siguiente" } },
      ),
    ];
  }

  encuentro() {
    let t = this.refs.cabeza ?? null;
    let l = t;
    while (l !== null && this.nodo(l).siguiente !== null) {
      t = this.nodo(t!).siguiente;
      l = this.nodo(this.nodo(l).siguiente!).siguiente;
      if (t === l) return t;
    }
    return null;
  }

  detectarCiclo(o: { predice?: Pregunta } = {}): Paso[] {
    const bloque: Bloque = "ciclo";
    let vuelta = 0;
    const cuentas = () => [{ nombre: "vuelta", valor: String(vuelta) }];
    this.refs.tortuga = this.refs.cabeza ?? null;
    this.refs.liebre = this.refs.cabeza ?? null;
    const pasos = [
      this.paso(
        bloque,
        "Dos punteros en la cabeza. La tortuga avanza de uno en uno, la liebre de dos en dos.",
        {
          linea: "liebre ← l.cabeza",
          cuentas: cuentas(),
          ...(o.predice ? { predice: o.predice } : {}),
        },
      ),
    ];
    for (;;) {
      const l: Dir | null = this.refs.liebre ?? null;
      if (l === null || this.nodo(l).siguiente === null) break;
      vuelta++;
      this.refs.tortuga = this.nodo(this.refs.tortuga!).siguiente;
      pasos.push(
        this.paso(
          bloque,
          `La tortuga da un salto, al ${this.nombre(this.refs.tortuga)}.`,
          {
            linea: "tortuga ← tortuga.siguiente",
            cuentas: cuentas(),
          },
        ),
      );
      this.refs.liebre = this.nodo(this.nodo(l).siguiente!).siguiente;
      pasos.push(
        this.paso(
          bloque,
          `La liebre da dos, a ${this.nombre(this.refs.liebre)}.`,
          {
            linea: "liebre ← liebre.siguiente.siguiente",
            cuentas: cuentas(),
          },
        ),
      );
      if (this.refs.liebre === this.refs.tortuga) {
        pasos.push(
          this.paso(
            bloque,
            `Se encontraron en el ${this.nombre(this.refs.tortuga)}: hay un ciclo. Dentro de él, la liebre gana un nodo en cada vuelta, así que no puede saltarse a la tortuga. Tiempo O(n), memoria O(1): dos variables, sin marcar nodos.`,
            {
              linea: "si tortuga = liebre",
              foco: this.refs.tortuga!,
              cuentas: cuentas(),
            },
          ),
        );
        return pasos;
      }
    }
    pasos.push(
      this.paso(
        bloque,
        "La liebre llegó al final: la lista termina, no hay ciclo.",
        {
          linea: "devolver no",
          cuentas: cuentas(),
        },
      ),
    );
    return pasos;
  }

  static intrusiva(): { lista: Lista; pasos: Paso[] } {
    const lista = new Lista({ doble: true });
    delete lista.refs.cabeza;
    const [a, b, c] = ["P1", "P2", "P3"].map((v) => lista.crear(v)!) as [
      Dir,
      Dir,
      Dir,
    ];
    lista.nodo(a).siguiente = b;
    lista.nodo(b).siguiente = c;
    lista.refs.listos = a;
    const pasos = [
      lista.paso(
        "procesos",
        "Tres procesos en la cola de listos (flecha continua). Cada objeto lleva dentro sus dos enlaces, a derecha e izquierda de su nombre.",
        { linea: "listos_sig" },
      ),
    ];
    lista.refs.relojes = c;
    pasos.push(
      lista.paso(
        "procesos",
        "Correcto: cero. El enlace ya estaba dentro del objeto.",
        {
          predice: {
            enunciado:
              "¿cuántos nodos nuevos pides a la memoria para meter P3 en una segunda lista?",
            respuesta: 0,
            opciones: [0, 1, 3].map((v) => ({ valor: v, etiqueta: String(v) })),
            pista: "Mira qué campo del objeto usa la segunda lista.",
          },
        },
      ),
    );
    lista.nodo(c).anterior = a;
    pasos.push(
      lista.paso(
        "procesos",
        "La lista de relojes (flecha punteada) pasa por los mismos objetos, en otro orden. P3 apunta a P1.",
        {
          linea: "relojes_sig",
          enlace: { dir: c, campo: "anterior" },
        },
      ),
    );
    lista.nodo(a).anterior = b;
    pasos.push(
      lista.paso(
        "procesos",
        "Una lista intrusiva: el mismo objeto está en dos listas, sin pedir memoria. Es lo que hace útil a la lista en sistemas de bajo nivel, como el núcleo de Linux.",
        {
          linea: "relojes_sig",
          enlace: { dir: a, campo: "anterior" },
          cuentas: [{ nombre: "nodos nuevos", valor: "0", activa: true }],
        },
      ),
    );
    return { lista, pasos };
  }
}

const numeros = (valores: readonly number[]) =>
  valores.map((v) => ({ valor: v, etiqueta: String(v) }));

export const CAPITULOS = [
  "problema",
  "nodos",
  "peso",
  "insertar",
  "inicio",
  "borrar",
  "llegar",
  "mover-cabeza",
  "invertir",
  "recorrer",
  "intrusiva",
  "indices",
  "cola",
  "traza",
  "doble",
  "centinela",
  "centinelas",
  "ciclo",
] as const;

export type Capitulo = (typeof CAPITULOS)[number];

type Guion = (errores: Errores) => { lista: Lista; pasos: Paso[] };

const GUIONES: Record<Capitulo, Guion> = {
  problema() {
    const lista = new Lista();
    lista.construir([12, 7, 31, 9]);
    const a: (Valor | null)[] = [12, 7, 31, 9, null];
    lista.arreglo = { base: 1000, valores: a };
    let movidos = 0;
    let enlaces = 0;
    lista.fijas = () => [
      { nombre: "array: valores movidos", valor: String(movidos) },
      { nombre: "lista: enlaces cambiados", valor: String(enlaces) },
    ];
    const pasos = [
      lista.paso(
        "array",
        "Los mismos cuatro valores, guardados de dos formas. Arriba, un array: seguidos. Abajo, sueltos por la memoria.",
      ),
      lista.paso(
        "array",
        "Eso es: los tres que van detrás. Para abrir sitio hay que correrlos, empezando por el último.",
        {
          linea: "para j desde n hasta i + 1:",
          predice: {
            enunciado:
              "quieres meter 20 en la posición 1 del array. ¿Cuántos valores hay que mover?",
            respuesta: 3,
            opciones: numeros([1, 2, 3, 4]),
            pista: "Cuenta los valores que quedan detrás de la posición 1.",
          },
        },
      ),
    ];
    for (let j = a.length - 1; j > 1; j--) {
      a[j] = a[j - 1]!;
      a[j - 1] = null;
      movidos++;
      lista.arreglo.foco = j;
      pasos.push(
        lista.paso("array", `El ${a[j]} se corre un sitio a la derecha.`, {
          linea: "a[j] ← a[j − 1]",
        }),
      );
    }
    a[1] = 20;
    lista.arreglo.foco = 1;
    pasos.push(
      lista.paso(
        "array",
        "Sitio abierto. Con cuatro valores fue poco. Con 200.000 líneas en un editor serían unas 100.000, en cada pegado.",
        { linea: "a[i] ← x" },
      ),
    );
    delete lista.arreglo.foco;
    pasos.push(
      lista.paso(
        "insertar",
        "Exacto: dos. Mira las flechas de abajo: ningún nodo cambia de sitio.",
        {
          predice: {
            enunciado:
              "abajo, cada valor apunta al siguiente. Para meter 20 tras el 12, ¿cuántas flechas hay que cambiar?",
            respuesta: 2,
            opciones: numeros([1, 2, 3, 4]),
            pista:
              "El nuevo necesita una flecha de salida, y el 12 debe apuntarle a él.",
          },
        },
      ),
    );
    const antes = lista.fijas;
    const inserta = lista.insertarTras(lista.refs.cabeza!, 20).map((p) => {
      if (p.enlace) enlaces++;
      return { ...p, cuentas: antes() };
    });
    pasos.push(...inserta);
    pasos.at(-1)!.texto =
      "Dos enlaces, tenga la lista cuatro valores o 200.000. Eso es lo que buscábamos: insertar en medio sin tocar lo demás.";
    return { lista, pasos };
  },

  nodos() {
    const lista = new Lista();
    lista.construir([12, 7, 31]);
    const [a, b, c] = [5000, 1200, 8800] as const;
    const pasos = [
      lista.paso(
        "estructura",
        "Tres nodos, cada uno en cualquier sitio de la memoria. A la izquierda de cada caja su valor, a la derecha su enlace: la dirección del siguiente. Arriba, la dirección donde vive.",
        { linea: "estructura Nodo:" },
      ),
      lista.paso(
        "estructura",
        "Ese es. La lista solo recuerda esto: dónde está su primer nodo, la cabeza.",
        {
          linea: "valor",
          predice: {
            enunciado:
              "la cabeza vale 5000. ¿Dónde está el primer valor? Tócalo.",
            respuesta: a,
            pista: "Busca la caja cuya dirección, arriba, dice 5000.",
            ciega: true,
          },
        },
      ),
    ];
    lista.refs.actual = a;
    pasos.push(
      lista.paso(
        "estructura",
        "Exacto. No hiciste ninguna cuenta: leíste un dato guardado y fuiste a esa dirección.",
        {
          linea: "siguiente     #",
          foco: a,
          predice: {
            enunciado:
              "el enlace del 12 dice 1200. ¿Dónde sigue la lista? Tócalo.",
            respuesta: b,
            pista: "Busca la caja que vive en la dirección 1200.",
            ciega: true,
          },
        },
      ),
    );
    lista.refs.actual = b;
    pasos.push(
      lista.paso(
        "estructura",
        "Las direcciones no siguen ningún orden, y da igual. Por eso no se puede saltar: la dirección del tercero solo se conoce tras leer el segundo.",
        {
          linea: "siguiente     #",
          foco: b,
          predice: {
            enunciado: "sigue tú. ¿Cuál es el tercer nodo? Tócalo.",
            respuesta: c,
            pista: "Lee el enlace del 7.",
            ciega: true,
          },
        },
      ),
    );
    lista.refs.actual = c;
    pasos.push(
      lista.paso("estructura", "Su enlace dice nada: es el último.", {
        linea: "siguiente     #",
        foco: c,
      }),
    );
    delete lista.refs.actual;
    pasos.push(
      lista.paso(
        "estructura",
        "El orden ya no lo da el sitio en memoria: lo dan los enlaces. Sigue las flechas y leerás 12, 7, 31.",
      ),
    );
    return { lista, pasos };
  },

  peso() {
    const lista = new Lista();
    lista.construir([12, 7, 31]);
    lista.arreglo = { base: 1000, valores: [12, 7, 31], ancho: 4 };
    const VALOR = 4;
    const ENLACE = 8;
    const RELLENO = 4;
    const CABECERA = 16;
    const nodo = VALOR + RELLENO + ENLACE + CABECERA;
    const array = { nombre: "array: 3 valores", valor: `${3 * VALOR} B` };
    let porNodo = "· B";
    lista.fijas = () => [
      array,
      { nombre: "un nodo", valor: porNodo, activa: true },
    ];
    const pasos = [
      lista.paso(
        "estructura",
        `Los mismos tres enteros, de ${VALOR} bytes cada uno. En el array no hay nada más: ${VALOR} bytes por valor, uno detrás de otro.`,
        { linea: "valor" },
      ),
    ];
    porNodo = `${VALOR + ENLACE} B`;
    pasos.push(
      lista.paso(
        "estructura",
        `${VALOR} del valor y ${ENLACE} del enlace: ${VALOR + ENLACE}. Es solo el principio.`,
        {
          linea: "siguiente     #",
          predice: {
            enunciado: `un nodo guarda un entero de ${VALOR} bytes y un enlace de ${ENLACE}. ¿Cuántos bytes suman?`,
            respuesta: VALOR + ENLACE,
            opciones: numeros([VALOR, ENLACE, VALOR + ENLACE]),
            pista: "Suma los dos campos de la caja.",
          },
        },
      ),
    );
    porNodo = `${VALOR + RELLENO + ENLACE} B`;
    pasos.push(
      lista.paso(
        "estructura",
        `Un enlace de ${ENLACE} bytes debe empezar en una dirección múltiplo de ${ENLACE}. Por eso quedan ${RELLENO} bytes de relleno tras el valor.`,
      ),
    );
    porNodo = `${nodo} B`;
    lista.fijas = () => [
      array,
      { nombre: "lista: 3 nodos", valor: `${3 * nodo} B` },
      { nombre: "un nodo", valor: porNodo, activa: true },
    ];
    pasos.push(
      lista.paso(
        "estructura",
        `Y quien reparte la memoria suele guardar su propia cabecera junto a cada trozo: unos ${CABECERA} bytes más. Un nodo llega a unos ${nodo} bytes, ${nodo / VALOR} veces lo que ocupa el valor en el array. Esa es la factura de poder estar en cualquier sitio.`,
      ),
    );
    return { lista, pasos };
  },

  insertar(errores) {
    const lista = new Lista({ errores });
    lista.construir([12, 7, 31]);
    const mal = errores.primeroAnterior ?? false;
    const pasos = [
      lista.paso(
        mal ? "insertar_mal" : "insertar",
        mal
          ? "Ahora con el error: las mismas dos líneas, en el otro orden."
          : "Tienes una referencia al nodo 7 y quieres meter 20 detrás de él. Son dos asignaciones. Importa cuál va primero.",
        { linea: "función insertar_tras" },
      ),
      ...lista.insertarTras(1200, 20, { preguntar: true }),
    ];
    if (!mal)
      pasos.at(-1)!.texto =
        "Dos enlaces, tenga la lista diez nodos o diez millones: O(1) en el peor caso. Regla: primero engancha lo nuevo a lo que sigue; luego, lo anterior a lo nuevo. Activa el error abajo y mira qué pasa si no.";
    return { lista, pasos };
  },

  inicio() {
    const lista = new Lista();
    const pasos = [
      lista.paso(
        "inicio",
        "El caso más simple. Empieza con una lista vacía: su cabeza es nada.",
        { linea: "función al_inicio" },
      ),
      ...lista.alInicio(31),
      ...lista.alInicio(7, {
        predice: {
          enunciado:
            "para poner el 7 delante, ¿cuántos nodos hay que recorrer?",
          respuesta: 0,
          opciones: numeros([0, 1, 2]),
          pista: "La cabeza ya te dice dónde está el primero.",
        },
      }),
      ...lista.alInicio(12),
    ];
    pasos.at(-1)!.texto =
      "Tres veces las mismas tres líneas, y nada recorrido: O(1). Sacar del mismo extremo también lo es, y por eso una pila se puede hacer con una lista.";
    return { lista, pasos };
  },

  borrar() {
    const lista = new Lista();
    lista.construir([12, 7, 31, 9]);
    const pasos = [
      lista.paso("borrar", "Lista 12, 7, 31, 9. Primero borra el 31.", {
        linea: "función borrar_valor",
      }),
      ...lista.borrarValor(31, {
        predice: {
          enunciado:
            "para que el 31 salga, ¿el enlace de qué nodo debe cambiar? Tócalo.",
          respuesta: lista.dirDe(7)!,
          pista: "¿Quién apunta al 31?",
        },
      }),
      ...lista.borrarValor(12, {
        predice: {
          enunciado: "ahora borra el 12. ¿Qué nodo cambia su enlace?",
          respuesta: "ninguno",
          opciones: [
            { valor: "ninguno", etiqueta: "Ninguno: cambia la cabeza" },
            { valor: "siete", etiqueta: "El 7" },
          ],
          pista: "¿Alguien apunta al 12, aparte de la cabeza?",
        },
      }),
    ];
    pasos.at(-1)!.texto =
      "Para borrar un nodo necesitas el anterior. Si solo tienes la referencia al nodo, en una lista simple no llegas al anterior sin recorrer desde la cabeza. Y el primero, que no tiene anterior, es un caso aparte. Más adelante ese caso desaparece.";
    return { lista, pasos };
  },

  llegar() {
    const lista = new Lista();
    lista.construir([12, 7, 31, 9, 25]);
    lista.arreglo = { base: 1000, valores: [12, 7, 31, 9, 25] };
    const pasos = [
      lista.paso(
        "llegar",
        "Los mismos valores en un array y en una lista. Quieres el valor de una posición. En el array, inicio + i × 8. En la lista esa cuenta no existe: los nodos están en cualquier sitio.",
        { linea: "función nodo_en" },
      ),
      ...lista.llegar(3, { preguntar: true }),
      ...lista.llegar(4, { tocar: true }),
    ];
    pasos.push(
      lista.paso(
        "llegar",
        "Llegar a la posición i cuesta O(i). Enlazar es barato si ya tienes el nodo; llegar a él no lo es.",
      ),
    );
    return { lista, pasos };
  },

  "mover-cabeza"() {
    const lista = new Lista();
    lista.construir([12, 7, 31]);
    return {
      lista,
      pasos: [
        lista.paso(
          "mover_cabeza",
          "Un error típico al recorrer. Fíjate en qué variable avanza.",
          { linea: "función largo" },
        ),
        ...lista.recorrerMoviendoCabeza({
          predice: {
            enunciado:
              "cuando este código termine, ¿cuántos nodos podrá alcanzar el programa?",
            respuesta: 0,
            opciones: numeros([0, 1, 3]),
            pista: "La cabeza es lo único que la lista recuerda. ¿Dónde acaba?",
          },
        }),
      ],
    };
  },

  invertir() {
    const lista = new Lista();
    lista.construir([1, 2, 3]);
    return {
      lista,
      pasos: [
        lista.paso(
          "invertir",
          "Lista 1, 2, 3 que debe quedar 3, 2, 1, sin mover ningún nodo: solo dando la vuelta a los enlaces. Usa tres variables, que se mueven juntas.",
          { linea: "función invertir" },
        ),
        ...lista.invertir({ preguntar: [1, 2] }),
      ],
    };
  },

  recorrer() {
    const lista = new Lista();
    lista.construir([12, 7, 31, 9, 25]);
    lista.arreglo = { base: 1000, valores: [12, 7, 31, 9, 25] };
    return {
      lista,
      pasos: [
        lista.paso(
          "recorrer",
          "En la tabla, recorrer es O(n) en los dos. Mide algo que la tabla no mira: qué tan lejos cae cada salto en la memoria.",
          { linea: "función recorrer" },
        ),
        ...lista.recorrer({
          predice: {
            enunciado:
              "para pasar por los cinco valores, ¿quién da más saltos?",
            respuesta: "igual",
            opciones: [
              { valor: "array", etiqueta: "El array" },
              { valor: "lista", etiqueta: "La lista" },
              { valor: "igual", etiqueta: "Igual" },
            ],
            pista: "Cuántos valores visita cada uno.",
          },
        }),
      ],
    };
  },

  intrusiva: () => Lista.intrusiva(),

  indices() {
    const lista = new Lista({
      celdas: [0, 1, 2, 3, 4, 5, 6, 7],
      orden: [2, 0, 3, 1, 5, 4, 7, 6],
      palabra: "posición",
    });
    lista.construir([12, 7, 31]);
    const pasos = [
      lista.paso(
        "vec",
        "Una lista doble es famosa por ser difícil en Rust: dos nodos se apuntan entre sí, y eso no encaja con «cada valor tiene un dueño». Por eso aquí los nodos viven en un Vec, y los enlaces son posiciones de ese Vec.",
        { linea: "nodos ← Vec de Nodo" },
      ),
      ...lista.insertarTras(lista.dirDe(7)!, 20, { preguntar: true }),
    ];
    pasos.at(-1)!.texto =
      "La misma idea: los enlaces siguen siendo datos, y ahora son números pequeños. Y de regalo, los nodos quedan cerca en memoria.";
    return { lista, pasos };
  },

  cola(errores) {
    const lista = new Lista({ cola: true, errores });
    const roto = errores.olvidarAvance || errores.olvidarEnganche;
    if (roto) lista.construir([12]);
    const engancha = (v: Valor) =>
      lista.alFinal(v, {
        predice: {
          enunciado: `¿a qué nodo se engancha el ${v}? Tócalo.`,
          respuesta: lista.refs.cola!,
          pista: "La cola te dice cuál es el último.",
        },
      });
    const pasos = [
      lista.paso(
        "al_final",
        roto
          ? "Ahora con el error, y un 12 ya en la lista. Sigue la cola y la cabeza."
          : "Con solo la cabeza, agregar al final obliga a recorrer. Se guarda un dato más: cola, el último nodo, o nada si la lista está vacía.",
        { linea: "función agregar_final" },
      ),
    ];
    if (roto) pasos.push(...engancha(7));
    else pasos.push(...lista.alFinal(12), ...engancha(7));
    pasos.push(...lista.alFinal(31), ...lista.alFinal(9));
    if (!roto)
      pasos.at(-1)!.texto =
        "Cuatro veces, y nada recorrido: O(1). Recorrer para llegar al final teniendo la cola guardada convertiría esto en O(n). Abajo puedes probar los dos fallos más comunes.";
    return { lista, pasos };
  },

  traza(errores) {
    const lista = new Lista({ cola: true, errores });
    let op = "inicio";
    lista.fijas = () => [{ nombre: "operación", valor: op, activa: true }];
    const con = (nombre: string, f: () => Paso[]) => {
      op = nombre;
      return f();
    };
    const pasos = [
      lista.paso(
        "al_final",
        "Lista vacía. Sigue las dos referencias, cabeza y cola, operación a operación.",
      ),
      ...con("al_final(1)", () => lista.alFinal(1)),
      ...con("al_final(2)", () => lista.alFinal(2)),
      ...con("al_inicio(0)", () => lista.alInicio(0)),
      ...con("quitar_inicio", () => lista.quitarInicio()),
      ...con("quitar_inicio", () => lista.quitarInicio()),
      ...con("quitar_inicio", () =>
        lista.quitarInicio({
          predice: {
            enunciado:
              "queda un solo nodo y lo quitas por el inicio. ¿Qué referencias deben cambiar?",
            respuesta: "dos",
            opciones: [
              { valor: "una", etiqueta: "Solo la cabeza" },
              { valor: "dos", etiqueta: "Cabeza y cola" },
            ],
            pista: "¿A qué apunta la cola ahora mismo?",
          },
        }),
      ),
      ...con("al_final(5)", () => lista.alFinal(5)),
    ];
    if (!errores.olvidarCola)
      pasos.push(
        lista.paso(
          "al_final",
          "Cualquier operación que pueda cambiar el último nodo debe revisar la cola. Activa el error abajo: olvida esa línea y mira qué le pasa al 5.",
        ),
      );
    return { lista, pasos };
  },

  doble() {
    const lista = new Lista({ cola: true });
    lista.construir([12, 7, 31, 9, 25]);
    const pasos = [
      lista.paso(
        "quitar_ultimo",
        "Lista simple con cola. ¿Cuánto cuesta borrar el último?",
        { linea: "función quitar_ultimo" },
      ),
      ...lista.quitarUltimoSimple({
        predice: {
          enunciado:
            "para borrar el 25 hay que encontrar al penúltimo. ¿Cuántos saltos das desde la cabeza?",
          respuesta: 3,
          opciones: numeros([0, 1, 3, 4]),
          pista: "El penúltimo es el 9, en la posición 3.",
        },
      }),
      ...lista.volverDoble(),
      ...lista.quitarUltimoDoble({
        predice: {
          enunciado:
            "con el enlace hacia atrás, ¿cuántos saltos das ahora para hallar al penúltimo?",
          respuesta: 0,
          opciones: numeros([0, 1, 3]),
          pista: "Mira qué guarda el último nodo a su izquierda.",
        },
      }),
      ...lista.borrarDoble(lista.dirDe(7)!),
    ];
    pasos.push(...lista.borrarDoble(lista.dirDe(12)!));
    return { lista, pasos };
  },

  centinela() {
    const sin = new Lista({ cola: true });
    let ramas = "2";
    const pasos = [
      sin.paso(
        "al_final",
        "Sin centinela, el código pregunta si la lista está vacía. Míralo tomar las dos ramas.",
        { linea: "si l.cola = nada:" },
      ),
      ...sin.alFinal(12),
      ...sin.alFinal(7),
    ];
    const con = Lista.conCentinela();
    con.fijas = () => [
      { nombre: "ramas por la lista vacía", valor: ramas, activa: true },
    ];
    ramas = "0";
    pasos.push(
      con.paso(
        "al_final_centinela",
        "Un centinela es un nodo falso que siempre existe, sin valor útil. La lista vacía tiene el centinela y nada más, y la cola empieza apuntándole.",
        {
          predice: {
            enunciado:
              "si siempre hay un último nodo, ¿cuántos «si» por lista vacía necesita agregar_final?",
            respuesta: 0,
            opciones: numeros([0, 1, 2]),
            pista:
              "La pregunta era «¿hay un último nodo?». Ahora siempre lo hay.",
          },
        },
      ),
      ...con.alFinalCentinela(12),
      ...con.alFinalCentinela(7),
      ...con.insertarTras(con.refs.centinela!, 5),
    );
    pasos.at(-1)!.texto =
      "Y poner al inicio es el insertar_tras de siempre, tras el centinela. Menos casos, menos errores. El primer valor de verdad es centinela.siguiente.";
    return { lista: con, pasos };
  },

  centinelas() {
    const lista = Lista.conCentinelas();
    const { ini, fin } = lista.extremos();
    let op = "lista vacía";
    let vale = "ini y fin se apuntan";
    lista.fijas = () => [
      { nombre: "operación", valor: op, activa: true },
      { nombre: "equivale a", valor: vale },
    ];
    const con = (nombre: string, igual: string, f: () => Paso[]) => {
      op = nombre;
      vale = igual;
      return f();
    };
    const pasos = [
      lista.paso(
        "borrar_doble",
        "Dos centinelas, ini y fin, que se apuntan entre sí: eso es la lista vacía. Ahora toda operación tiene un nodo a cada lado, y las líneas que reventaban valen siempre.",
      ),
      ...con("agregar al inicio", "insertar tras ini", () =>
        lista.insertarTrasDoble(ini, 12),
      ),
      ...con("agregar al final", "insertar tras fin.anterior", () =>
        lista.insertarTrasDoble(lista.anteriorDe(fin), 31),
      ),
      ...con("agregar al inicio", "insertar tras ini", () =>
        lista.insertarTrasDoble(ini, 7),
      ),
      ...con("quitar el primero", "borrar ini.siguiente", () =>
        lista.borrarDoble(lista.siguienteDe(ini), {
          predice: {
            enunciado:
              "quitar el primero: ¿qué nodo le pasas a borrar? Tócalo.",
            respuesta: lista.siguienteDe(ini),
            pista: "El primero de verdad es ini.siguiente.",
          },
        }),
      ),
      ...con("quitar el último", "borrar fin.anterior", () =>
        lista.borrarDoble(lista.anteriorDe(fin), {
          predice: {
            enunciado: "quitar el último: ¿qué nodo le pasas a borrar? Tócalo.",
            respuesta: lista.anteriorDe(fin),
            pista: "El último de verdad es fin.anterior.",
          },
        }),
      ),
      ...con("quitar el último", "borrar fin.anterior", () =>
        lista.borrarDoble(lista.anteriorDe(fin)),
      ),
    ];
    pasos.push(
      lista.paso(
        "borrar_doble",
        "De vuelta a la lista vacía, y sin un solo «si». Dos funciones para cuatro operaciones: un dato bien elegido elimina ramas del programa.",
      ),
    );
    return { lista, pasos };
  },

  ciclo() {
    const lista = new Lista();
    lista.construir([1, 2, 3, 4, 5, 6]);
    const pasos = [
      lista.paso(
        "ciclo",
        "Un error de enlaces puede dejar un ciclo: un nodo que apunta hacia atrás. ¿Cómo notarlo sin marcar nodos? Primero, una lista sana.",
        { linea: "función hay_ciclo" },
      ),
      ...lista.detectarCiclo({
        predice: {
          enunciado: "en una lista sin ciclo, ¿quién llega primero al final?",
          respuesta: "liebre",
          opciones: [
            { valor: "liebre", etiqueta: "La liebre" },
            { valor: "tortuga", etiqueta: "La tortuga" },
          ],
          pista: "Una avanza el doble que la otra.",
        },
      }),
    ];
    delete lista.refs.tortuga;
    delete lista.refs.liebre;
    pasos.push(...lista.cerrarCiclo(6, 3));
    const encuentro = lista.encuentro()!;
    pasos.push(
      ...lista.detectarCiclo({
        predice: {
          enunciado: "con el ciclo, ¿en qué nodo se encuentran? Tócalo.",
          respuesta: encuentro,
          pista:
            "Tras k vueltas, la tortuga va k saltos y la liebre 2k. Síguelos.",
        },
      }),
    );
    return { lista, pasos };
  },
};

export const guionDe = (capitulo: Capitulo, errores: Errores) =>
  GUIONES[capitulo](errores);

export function listaLibre(errores: Errores) {
  const lista = new Lista({ cola: true, errores });
  return {
    lista,
    pasos: [
      lista.paso(
        "al_final",
        "La lista es tuya: empieza vacía. Escribe un valor y agrégalo.",
      ),
    ],
  };
}

export function leerEntero(texto: string): number | undefined {
  const t = texto.trim();
  return /^-?\d{1,4}$/.test(t) ? Number(t) : undefined;
}
