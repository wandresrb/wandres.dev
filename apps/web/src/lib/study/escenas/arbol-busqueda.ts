export type Id = number;
export type Lado = "izq" | "der";

interface Nodo {
  id: Id;
  clave: number;
  izq: Nodo | null;
  der: Nodo | null;
  fantasma?: boolean;
}

export interface NodoFoto {
  id: Id;
  clave: number;
  izq: Id | null;
  der: Id | null;
  prof: number;
  fantasma?: boolean;
  perdido?: boolean;
}

export interface Foto {
  raiz: Id | null;
  nodos: NodoFoto[];
}

export interface Banda {
  min: number | null;
  max: number | null;
  desde?: Id | null | undefined;
  incluye?: boolean;
  neutra?: boolean;
}

export interface Hueco {
  padre: Id;
  lado: Lado;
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
  sobre?: "nodo" | "hueco";
}

export interface Paso {
  texto: string;
  predice?: Pregunta | undefined;
  foto: Foto;
  bloque: Bloque;
  linea?: string | undefined;
  foco?: Id | undefined;
  camino?: readonly Id[] | undefined;
  fuera?: readonly Id[] | undefined;
  bandas?: readonly Banda[] | undefined;
  quedan?: number | undefined;
  hueco?: Hueco | undefined;
  viajero?: number | undefined;
  salida?: readonly number[] | undefined;
  elegidas?: readonly number[] | undefined;
  tour?: number | undefined;
  cuentas?: readonly Cuenta[] | undefined;
  recuerdo?: { titulo: string; foto: Foto } | undefined;
  subir?: boolean | undefined;
  falla?: boolean | undefined;
  malo?: Id | undefined;
  sinAviso?: boolean | undefined;
  caso?: 0 | 1 | 2 | undefined;
  perdida?: boolean | undefined;
}

export interface Errores {
  hijoDerecho?: boolean;
  olvidarHijo?: boolean;
}

export const CODIGO = {
  nodo: [
    "estructura Nodo:",
    "    clave",
    "    izquierdo    # Nodo o nada",
    "    derecho      # Nodo o nada",
  ],
  binaria: [
    "mientras queden claves:",
    "    m ← la clave del medio",
    "    si x = m: devolver",
    "    si x < m: quedarse con la mitad izquierda",
    "    si no:    quedarse con la mitad derecha",
  ],
  buscar: [
    "función buscar(n, x):",
    "    mientras n no sea nada:",
    "        si x = n.clave: devolver n",
    "        si x < n.clave: n ← n.izquierdo",
    "        si no:          n ← n.derecho",
    "    devolver nada",
  ],
  minimo: [
    "función mínimo(n):",
    "    mientras n.izquierdo no sea nada:",
    "        n ← n.izquierdo",
    "    devolver n",
  ],
  maximo: [
    "función máximo(n):",
    "    mientras n.derecho no sea nada:",
    "        n ← n.derecho",
    "    devolver n",
  ],
  insertar: [
    "función insertar(n, x):",
    "    si n es nada: devolver Nodo(x)",
    "    si x < n.clave:      n.izquierdo ← insertar(n.izquierdo, x)",
    "    si no, si x > n.clave: n.derecho ← insertar(n.derecho, x)",
    "    devolver n                     # si x = n.clave, ya estaba",
  ],
  enOrden: [
    "función en_orden(n):",
    "    si n es nada: devolver",
    "    en_orden(n.izquierdo)",
    "    visitar n",
    "    en_orden(n.derecho)",
  ],
  preorden: [
    "función preorden(n):",
    "    si n es nada: devolver",
    "    visitar n",
    "    preorden(n.izquierdo)",
    "    preorden(n.derecho)",
  ],
  rango: [
    "función rango(n, a, b):",
    "    si n es nada: devolver",
    "    si a < n.clave: rango(n.izquierdo, a, b)",
    "    si a ≤ n.clave ≤ b: visitar n",
    "    si n.clave < b: rango(n.derecho, a, b)",
  ],
  sucesor: [
    "función sucesor(x):",
    "    n ← el nodo de x",
    "    si n tiene derecho: devolver mínimo(n.derecho)",
    "    r ← nada; m ← raíz",
    "    mientras m no sea n:",
    "        si x < m.clave: r ← m; m ← m.izquierdo",
    "        si no:          m ← m.derecho",
    "    devolver r",
  ],
  borrar: [
    "función borrar(n, x):",
    "    si n es nada: devolver nada",
    "    si x < n.clave: n.izquierdo ← borrar(n.izquierdo, x)",
    "    si x > n.clave: n.derecho ← borrar(n.derecho, x)",
    "    si x = n.clave:",
    "        si n no tiene izquierdo: devolver n.derecho",
    "        si n no tiene derecho:   devolver n.izquierdo",
    "        s ← mínimo de n.derecho",
    "        n.clave ← s.clave",
    "        n.derecho ← borrar(n.derecho, s.clave)",
    "    devolver n",
  ],
} as const;

export type Bloque = keyof typeof CODIGO;

export const claves = (f: Foto) =>
  f.nodos
    .filter((n) => !n.perdido && !n.fantasma)
    .map((n) => n.clave)
    .sort((a, b) => a - b);

export const alturaDe = (f: Foto) =>
  f.nodos
    .filter((n) => !n.perdido)
    .reduce((alto, n) => Math.max(alto, n.prof), -1);

export function enOrdenDe(f: Foto): NodoFoto[] {
  const out: NodoFoto[] = [];
  const ir = (id: Id | null) => {
    const n = f.nodos.find((m) => m.id === id);
    if (!n) return;
    ir(n.izq);
    out.push(n);
    ir(n.der);
  };
  ir(f.raiz);
  return out;
}

export interface Parada {
  id: Id;
  lado: "izq" | "abajo" | "der";
}

export function contorno(f: Foto): Parada[] {
  const out: Parada[] = [];
  const ir = (id: Id | null) => {
    const n = f.nodos.find((m) => m.id === id);
    if (!n) return;
    out.push({ id: n.id, lado: "izq" });
    ir(n.izq);
    out.push({ id: n.id, lado: "abajo" });
    ir(n.der);
    out.push({ id: n.id, lado: "der" });
  };
  ir(f.raiz);
  return out;
}

const veces = (c: number, una: string, varias: string) =>
  `${c} ${c === 1 ? una : varias}`;

const lista = (v: readonly number[]) => v.join(", ");

function intervalo(min: number | null, max: number | null) {
  if (min !== null && max !== null) return `entre ${min} y ${max}`;
  if (max !== null) return `menor que ${max}`;
  if (min !== null) return `mayor que ${min}`;
  return "cualquiera";
}

const SINO = [
  { valor: "si", etiqueta: "Sí" },
  { valor: "no", etiqueta: "No" },
] as const;

const LADOS = [
  { valor: "izq", etiqueta: "Izquierda" },
  { valor: "der", etiqueta: "Derecha" },
] as const;

type Extra = Omit<Paso, "texto" | "foto" | "bloque">;

export class Bst {
  private raiz: Nodo | null = null;
  errores: Errores;
  private perdidos: { nodo: Nodo; prof: number }[] = [];
  private fresco = 1000;
  private bloque: Bloque = "buscar";

  constructor(iniciales: readonly number[] = [], errores: Errores = {}) {
    this.errores = errores;
    for (const c of iniciales) this.agregar(c);
  }

  private todos(n = this.raiz): Nodo[] {
    return n ? [...this.todos(n.izq), n, ...this.todos(n.der)] : [];
  }

  get n() {
    return this.todos().length;
  }

  raizClave() {
    return this.raiz?.clave;
  }

  enOrdenClaves() {
    return this.todos().map((n) => n.clave);
  }

  ordenada() {
    const v = this.enOrdenClaves();
    return v.every((c, i) => i === 0 || v[i - 1]! < c);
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

  altura() {
    return alturaDe(this.foto());
  }

  foto(): Foto {
    const nodos: NodoFoto[] = [];
    const ir = (n: Nodo | null, prof: number, perdido: boolean) => {
      if (!n) return;
      nodos.push({
        id: n.id,
        clave: n.clave,
        izq: n.izq?.id ?? null,
        der: n.der?.id ?? null,
        prof,
        ...(n.fantasma ? { fantasma: true } : {}),
        ...(perdido ? { perdido: true } : {}),
      });
      ir(n.izq, prof + 1, perdido);
      ir(n.der, prof + 1, perdido);
    };
    ir(this.raiz, 0, false);
    for (const p of this.perdidos) ir(p.nodo, p.prof, true);
    return { raiz: this.raiz?.id ?? null, nodos };
  }

  paso(texto: string, extra: Extra = {}, bloque = this.bloque): Paso {
    return { texto, foto: this.foto(), bloque, ...extra };
  }

  private nuevo(clave: number): Nodo {
    const usado = (id: Id) => this.foto().nodos.some((n) => n.id === id);
    const id = usado(clave) ? this.fresco++ : clave;
    return { id, clave, izq: null, der: null };
  }

  private buscarNodo(x: number) {
    let padre: Nodo | null = null;
    let lado: Lado = "izq";
    let n = this.raiz;
    while (n && n.clave !== x) {
      padre = n;
      lado = x < n.clave ? "izq" : "der";
      n = n[lado];
    }
    return { n, padre, lado };
  }

  private enlazar(padre: Nodo | null, lado: Lado, hijo: Nodo | null) {
    if (padre) padre[lado] = hijo;
    else this.raiz = hijo;
  }

  agregar(x: number) {
    const { n, padre, lado } = this.buscarNodo(x);
    if (n) return false;
    this.enlazar(padre, lado, this.nuevo(x));
    return true;
  }

  colgar(de: number, lado: Lado, clave: number) {
    this.buscarNodo(de).n![lado] = this.nuevo(clave);
  }

  cambiarClave(de: number, a: number) {
    const n = this.todos().find((m) => m.clave === de)!;
    n.clave = a;
  }

  quitar(x: number) {
    this.borrar(x);
  }

  idDe(clave: number) {
    return this.todos().find((n) => n.clave === clave)?.id;
  }

  private cuentasBusqueda(
    x: number,
    c: number,
    quedan: number,
    min: number | null,
    max: number | null,
  ): Cuenta[] {
    return [
      { nombre: "buscas", valor: String(x) },
      { nombre: "comparaciones", valor: String(c), activa: true },
      { nombre: "quedan", valor: String(quedan) },
      { nombre: "debe ser", valor: intervalo(min, max) },
    ];
  }

  buscar(x: number, preguntarEn?: number): Paso[] {
    this.bloque = "buscar";
    const total = this.todos();
    const pasos = [
      this.paso(
        `Buscas el ${x}. Todavía puede ser cualquiera de las ${total.length} claves.`,
        {
          foco: this.raiz?.id,
          viajero: x,
          camino: [],
          quedan: total.length,
          bandas: [{ min: null, max: null, desde: this.raiz?.id }],
          cuentas: this.cuentasBusqueda(x, 0, total.length, null, null),
        },
      ),
    ];
    let n = this.raiz;
    let min: number | null = null;
    let max: number | null = null;
    let c = 0;
    let padre: Nodo | null = null;
    let lado: Lado = "izq";
    const camino: Id[] = [];
    while (n) {
      c++;
      camino.push(n.id);
      const k = n.clave;
      if (x === k) {
        const vivos = new Set(this.todos(n).map((m) => m.id));
        pasos.push(
          this.paso(
            `${k} es la clave. La encuentras tras ${veces(c, "comparación", "comparaciones")}, de ${total.length} claves.`,
            {
              foco: n.id,
              viajero: x,
              camino: [...camino],
              linea: "devolver n",
              quedan: 1,
              elegidas: [k],
              fuera: total.filter((m) => !vivos.has(m.id)).map((m) => m.id),
              bandas: [{ min, max, desde: n.id }],
              cuentas: this.cuentasBusqueda(x, c, 1, min, max),
            },
          ),
        );
        return pasos;
      }
      padre = n;
      lado = x < k ? "izq" : "der";
      if (lado === "izq") max = k;
      else min = k;
      const sigue: Nodo | null = n[lado];
      const vivos = new Set(this.todos(sigue).map((m) => m.id));
      const quedan = vivos.size;
      pasos.push(
        this.paso(
          lado === "izq"
            ? `${x} es menor que ${k}: todo lo que está a su derecha sobra. ${quedan === 1 ? "Queda 1 clave" : `Quedan ${quedan} claves`}.`
            : `${x} es mayor que ${k}: todo lo que está a su izquierda sobra. ${quedan === 1 ? "Queda 1 clave" : `Quedan ${quedan} claves`}.`,
          {
            foco: n.id,
            viajero: x,
            camino: [...camino],
            linea: lado === "izq" ? "n ← n.izquierdo" : "n ← n.derecho",
            quedan,
            fuera: total.filter((m) => !vivos.has(m.id)).map((m) => m.id),
            bandas: [{ min, max, desde: sigue?.id ?? n.id }],
            cuentas: this.cuentasBusqueda(x, c, quedan, min, max),
            ...(preguntarEn === k
              ? {
                  predice: {
                    enunciado: `comparas ${x} con ${k}. ¿Por qué lado sigues?`,
                    respuesta: lado,
                    opciones: LADOS,
                    pista: `Lo menor que ${k} siempre está a su izquierda.`,
                  },
                }
              : {}),
          },
        ),
      );
      n = sigue;
    }
    const fotoFinal = this.foto().nodos.find((m) => m.clave === x);
    const esta = Boolean(fotoFinal);
    pasos.push(
      this.paso(
        fotoFinal?.perdido
          ? `El enlace está vacío y la búsqueda termina: «no está». El ${x} sigue en la memoria, pero ningún enlace llega a él.`
          : esta
            ? `El enlace está vacío y la búsqueda termina: «no está». Pero el ${x} sí está en el árbol, en la rama equivocada. Para quien busca, se perdió.`
            : `El enlace está vacío: ${x} no está, tras ${c} de ${total.length} claves. Ese enlace vacío es justo donde iría.`,
        {
          ...(padre
            ? { hueco: { padre: padre.id, lado }, foco: padre.id }
            : {}),
          viajero: x,
          camino: [...camino],
          linea: "devolver nada",
          quedan: 0,
          fuera: total.map((m) => m.id).filter((id) => id !== padre?.id),
          bandas: [{ min, max, desde: padre?.id }],
          cuentas: this.cuentasBusqueda(x, c, 0, min, max),
          ...(esta
            ? {
                falla: true,
                perdida: true,
                elegidas: [x],
                malo: fotoFinal?.id,
              }
            : {}),
        },
      ),
    );
    return pasos;
  }

  extremo(lado: Lado, preguntar = false): Paso[] {
    this.bloque = lado === "izq" ? "minimo" : "maximo";
    const pasos: Paso[] = [];
    const nombre = lado === "izq" ? "mínimo" : "máximo";
    const campo = lado === "izq" ? "n.izquierdo" : "n.derecho";
    const camino: Id[] = [];
    let n = this.raiz;
    while (n?.[lado]) {
      camino.push(n.id);
      pasos.push(
        this.paso(
          `Hay algo a la ${lado === "izq" ? "izquierda" : "derecha"} del ${n.clave}: sigue por ahí.`,
          {
            foco: n.id,
            camino: [...camino],
            linea: `n ← ${campo}`,
          },
        ),
      );
      n = n[lado];
    }
    if (!n) return pasos;
    camino.push(n.id);
    pasos.push(
      this.paso(
        `El enlace del ${n.clave} está vacío: es el ${nombre}, el extremo de la recta. Cuesta la altura.`,
        {
          foco: n.id,
          camino: [...camino],
          elegidas: [n.clave],
          linea: "devolver n",
          ...(preguntar
            ? {
                predice: {
                  enunciado: `¿qué nodo es el ${nombre}? Tócalo.`,
                  respuesta: n.id,
                  sobre: "nodo" as const,
                  pista: `Sigue un solo lado, sin comparar con nadie.`,
                },
              }
            : {}),
        },
      ),
    );
    return pasos;
  }

  insertar(x: number, preguntar = false): Paso[] {
    this.bloque = "insertar";
    const pasos: Paso[] = [];
    const destino = this.buscarNodo(x);
    const cuentas = (c: number): Cuenta[] => [
      { nombre: "insertas", valor: String(x) },
      { nombre: "nodos visitados", valor: String(c), activa: true },
      { nombre: "de", valor: String(this.n) },
    ];
    pasos.push(
      this.paso(
        `Inserta ${x}: es la misma búsqueda, y baja por un solo camino.`,
        {
          foco: this.raiz?.id,
          viajero: x,
          camino: [],
          cuentas: cuentas(0),
          ...(preguntar && !destino.n && destino.padre
            ? {
                predice: {
                  enunciado: `¿dónde cae el ${x}? Toca el enlace vacío.`,
                  respuesta: `${destino.padre.id}:${destino.lado}`,
                  sobre: "hueco" as const,
                  pista: `Compara ${x} desde la raíz y baja: menor a la izquierda, mayor a la derecha.`,
                },
              }
            : {}),
        },
      ),
    );
    let n = this.raiz;
    let c = 0;
    const camino: Id[] = [];
    while (n && n.clave !== x) {
      c++;
      camino.push(n.id);
      const lado: Lado = x < n.clave ? "izq" : "der";
      const vacio = !n[lado];
      pasos.push(
        this.paso(
          `${x} es ${lado === "izq" ? "menor" : "mayor"} que ${n.clave}: ${lado === "izq" ? "izquierda" : "derecha"}${vacio ? ", y ese enlace está vacío" : ""}.`,
          {
            foco: n.id,
            viajero: x,
            camino: [...camino],
            linea:
              lado === "izq"
                ? "n.izquierdo ← insertar"
                : "n.derecho ← insertar",
            cuentas: cuentas(c),
            ...(vacio ? { hueco: { padre: n.id, lado } } : {}),
          },
        ),
      );
      n = n[lado];
    }
    if (n) {
      pasos.push(
        this.paso(
          `El ${x} ya estaba. La búsqueda lo encontró, así que no se añade nada.`,
          {
            foco: n.id,
            camino: [...camino, n.id],
            linea: "si x = n.clave, ya estaba",
            cuentas: cuentas(c + 1),
            elegidas: [x],
          },
        ),
      );
      return pasos;
    }
    this.enlazar(destino.padre, destino.lado, this.nuevo(x));
    pasos.push(
      this.paso(
        `El ${x} queda como hoja. No se movió ningún otro nodo: solo cambió un enlace vacío.`,
        {
          foco: this.idDe(x),
          camino: [...camino],
          linea: "devolver Nodo(x)",
          cuentas: cuentas(c),
          elegidas: [x],
        },
      ),
    );
    return pasos;
  }

  private recorrido(preguntarEn: readonly number[], pre: boolean): Paso[] {
    this.bloque = pre ? "preorden" : "enOrden";
    const nombre = pre ? "preorden" : "en_orden";
    const f = this.foto();
    const paradas = contorno(f);
    const indice = (id: Id, lado: Parada["lado"]) =>
      paradas.findIndex((p) => p.id === id && p.lado === lado);
    const salida: number[] = [];
    const pila: number[] = [];
    const pasos: Paso[] = [];
    const anotar = (
      texto: string,
      n: Nodo,
      lado: Parada["lado"],
      linea: string,
      visita: boolean,
    ) => {
      pasos.push(
        this.paso(texto, {
          foco: n.id,
          tour: indice(n.id, lado),
          salida: [...salida],
          linea,
          cuentas: [
            {
              nombre: "llamadas abiertas",
              valor: pila.join(" › "),
              activa: true,
            },
          ],
          ...(visita ? { elegidas: [n.clave] } : {}),
          ...(visita && preguntarEn.includes(n.clave)
            ? {
                predice: {
                  enunciado: "¿qué clave se escribe ahora? Toca su nodo.",
                  respuesta: n.id,
                  sobre: "nodo" as const,
                  pista:
                    "Se escribe un nodo cuando ya terminó todo lo de su izquierda.",
                },
              }
            : {}),
        }),
      );
    };
    const ir = (n: Nodo | null) => {
      if (!n) return;
      pila.push(n.clave);
      if (pre) {
        salida.push(n.clave);
        anotar(
          `Llega al ${n.clave} y lo escribe antes de mirar a sus hijos.`,
          n,
          "izq",
          "visitar n",
          true,
        );
        ir(n.izq);
      } else {
        anotar(
          n.izq
            ? `${nombre}(${n.clave}): antes de escribirlo, todo lo de su izquierda.`
            : `${nombre}(${n.clave}): no tiene nada a la izquierda.`,
          n,
          "izq",
          "en_orden(n.izquierdo)",
          false,
        );
        ir(n.izq);
        salida.push(n.clave);
        anotar(
          `Terminó su izquierda: escribe el ${n.clave}.`,
          n,
          "abajo",
          "visitar n",
          true,
        );
      }
      ir(n.der);
      pila.pop();
    };
    ir(this.raiz);
    return pasos;
  }

  enOrden(preguntarEn: readonly number[] = []) {
    return this.recorrido(preguntarEn, false);
  }

  preorden(preguntarEn: readonly number[] = []) {
    return this.recorrido(preguntarEn, true);
  }

  rango(
    a: number,
    b: number,
    preguntar: { izq?: number; der?: number } = {},
  ): Paso[] {
    this.bloque = "rango";
    const salida: number[] = [];
    const fuera: Id[] = [];
    const camino: Id[] = [];
    const banda = [{ min: a, max: b, incluye: true }];
    const total = this.n;
    const anotar = (
      texto: string,
      n: Nodo,
      linea: string,
      extra: Extra = {},
    ) => {
      pasos.push(
        this.paso(texto, {
          foco: n.id,
          camino: [...camino],
          linea,
          salida: [...salida],
          fuera: [...fuera],
          bandas: banda,
          elegidas: [...salida],
          cuentas: [
            { nombre: "rango", valor: `${a} a ${b}` },
            {
              nombre: "nodos mirados",
              valor: `${camino.length} de ${total}`,
              activa: true,
            },
          ],
          ...extra,
        }),
      );
    };
    const pasos: Paso[] = [
      this.paso(
        `Quieres las claves entre ${a} y ${b}, en orden, sin mirar todo el árbol.`,
        {
          bandas: banda,
          salida: [],
          fuera: [],
          camino: [],
          cuentas: [
            { nombre: "rango", valor: `${a} a ${b}` },
            { nombre: "nodos mirados", valor: `0 de ${total}`, activa: true },
          ],
        },
      ),
    ];
    const pregunta = (enunciado: string, respuesta: string, pista: string) => ({
      predice: { enunciado, respuesta, opciones: SINO, pista },
    });
    const ir = (n: Nodo | null) => {
      if (!n) return;
      const k = n.clave;
      camino.push(n.id);
      const conIzq =
        preguntar.izq === k
          ? pregunta(
              `¿hace falta bajar a la izquierda del ${k}?`,
              a < k ? "si" : "no",
              `Lo de su izquierda es menor que ${k}. ¿Puede llegar a ${a}?`,
            )
          : {};
      if (a < k) {
        if (n.izq)
          anotar(
            `${a} es menor que ${k}: a su izquierda puede haber claves del rango. Baja.`,
            n,
            "si a < n.clave",
            conIzq,
          );
        ir(n.izq);
      } else if (n.izq) {
        fuera.push(...this.todos(n.izq).map((m) => m.id));
        anotar(
          `${k} no es mayor que ${a}: todo lo de su izquierda es aún menor. Ese subárbol ni se mira.`,
          n,
          "si a < n.clave",
          conIzq,
        );
      }
      if (a <= k && k <= b) {
        salida.push(k);
        anotar(`${k} está en el rango: se escribe.`, n, "visitar n");
      } else if (!n.der || k < b)
        anotar(
          `${k} no está en el rango: no se escribe.`,
          n,
          "si a ≤ n.clave ≤ b",
        );
      const conDer =
        preguntar.der === k
          ? pregunta(
              `¿hace falta mirar a la derecha del ${k}?`,
              k < b ? "si" : "no",
              `Lo de su derecha es mayor que ${k}. ¿Puede seguir dentro de ${b}?`,
            )
          : {};
      if (k < b) {
        if (n.der)
          anotar(
            `${k} es menor que ${b}: a su derecha aún puede haber claves del rango.`,
            n,
            "si n.clave < b",
            conDer,
          );
        ir(n.der);
      } else if (n.der) {
        fuera.push(...this.todos(n.der).map((m) => m.id));
        anotar(
          `${k} ya pasa de ${b}: todo lo de su derecha también. Se poda.`,
          n,
          "si n.clave < b",
          conDer,
        );
      }
    };
    ir(this.raiz);
    const ultimo = pasos.at(-1)!;
    pasos.push({
      ...this.paso(
        `Resultado: ${lista(salida)}. Miró ${camino.length} de ${total} nodos: bajar cuesta la altura h, y cada una de las k claves devueltas suma una. Eso es O(h + k).`,
      ),
      camino: [...camino],
      salida: [...salida],
      fuera: [...fuera],
      bandas: banda,
      elegidas: [...salida],
      ...(ultimo.cuentas ? { cuentas: ultimo.cuentas } : {}),
    });
    return pasos;
  }

  sucesor(x: number, preguntar = false): Paso[] {
    this.bloque = "sucesor";
    const { n } = this.buscarNodo(x);
    if (!n) return [];
    const pasos: Paso[] = [];
    const cuentas = (r: number | null): Cuenta[] => [
      { nombre: "de", valor: String(x) },
      {
        nombre: "candidato",
        valor: r === null ? "nada" : String(r),
        activa: true,
      },
    ];
    const cerrar = (s: Nodo, camino: readonly Id[]) =>
      this.paso(
        `El sucesor de ${x} es ${s.clave}: la clave que le sigue en la recta.`,
        {
          foco: s.id,
          camino,
          elegidas: [s.clave],
          linea: "devolver",
          cuentas: cuentas(s.clave),
          ...(preguntar
            ? {
                predice: {
                  enunciado: `¿cuál es el sucesor de ${x}? Toca su nodo.`,
                  respuesta: s.id,
                  sobre: "nodo" as const,
                  pista: "Es la clave que está justo a su derecha en la recta.",
                },
              }
            : {}),
        },
      );
    if (n.der) {
      const camino = [n.id];
      pasos.push(
        this.paso(
          `${x} tiene hijo derecho: lo que le sigue está dentro de ese subárbol.`,
          {
            foco: n.id,
            camino: [...camino],
            linea: "si n tiene derecho",
            bandas: [{ min: x, max: null, desde: n.der.id }],
            cuentas: cuentas(null),
          },
        ),
      );
      let s = n.der;
      camino.push(s.id);
      while (s.izq) {
        pasos.push(
          this.paso(
            `Busca el mínimo de ese subárbol: a la izquierda hasta el final.`,
            {
              foco: s.id,
              camino: [...camino],
              linea: "si n tiene derecho",
              cuentas: cuentas(null),
            },
          ),
        );
        s = s.izq;
        camino.push(s.id);
      }
      pasos.push(cerrar(s, camino));
      return pasos;
    }
    pasos.push(
      this.paso(
        `${x} no tiene hijo derecho. Lo que le sigue está arriba: el último nodo donde, al bajar hacia él, fuiste a la izquierda.`,
        {
          foco: this.raiz?.id,
          camino: [],
          linea: "r ← nada",
          cuentas: cuentas(null),
        },
      ),
    );
    let r: Nodo | null = null;
    let m = this.raiz;
    const camino: Id[] = [];
    while (m && m !== n) {
      camino.push(m.id);
      const izquierda = x < m.clave;
      if (izquierda) r = m;
      pasos.push(
        this.paso(
          izquierda
            ? `En ${m.clave} vas a la izquierda: se recuerda, porque ${x} cuelga de él por ese lado.`
            : `En ${m.clave} vas a la derecha: ${m.clave} es menor, no se recuerda.`,
          {
            foco: m.id,
            camino: [...camino],
            linea: izquierda ? "si x < m.clave" : "m ← m.derecho",
            cuentas: cuentas(r?.clave ?? null),
          },
        ),
      );
      m = izquierda ? m.izq : m.der;
    }
    if (r) pasos.push(cerrar(r, camino));
    else
      pasos.push(
        this.paso(
          `Nunca fuiste a la izquierda: ${x} es la mayor clave y no tiene sucesor.`,
          {
            foco: n.id,
            camino,
            elegidas: [],
            linea: "devolver r",
            cuentas: cuentas(null),
          },
        ),
      );
    return pasos;
  }

  private comprobar(x: number): Paso {
    const v = this.enOrdenClaves();
    const bien = this.ordenada();
    const lost = this.perdidos.flatMap((p) =>
      this.todos(p.nodo).map((n) => n.clave),
    );
    return this.paso(
      !bien
        ? `Comprueba en la recta: ${lista(v)}. Ya no está ordenada. Las claves siguen ahí, pero la búsqueda se equivoca de rama.`
        : lost.length
          ? `Comprueba en la recta: ${lista(v)}. Sigue ordenada, pero falta el ${lista(lost)}, que nadie borró: se perdió.`
          : `Comprueba en la recta: ${lista(v)}. Ordenada, sin el ${x} y sin ninguna perdida.`,
      {
        linea: "devolver n",
        falla: !bien || lost.length > 0,
        cuentas: [
          { nombre: "borrada", valor: String(x) },
          { nombre: "claves", valor: String(v.length), activa: true },
        ],
      },
    );
  }

  borrar(x: number, o: { caso?: boolean; sucesor?: boolean } = {}): Paso[] {
    this.bloque = "borrar";
    const { n, padre, lado } = this.buscarNodo(x);
    if (!n)
      return [
        this.paso(`El ${x} no está: no hay nada que borrar.`, {
          linea: "si n es nada",
        }),
      ];
    const pasos: Paso[] = [];
    const hijos = (n.izq ? 1 : 0) + (n.der ? 1 : 0);
    const caso = hijos as 0 | 1 | 2;
    const cuentas = [{ nombre: "borrada", valor: String(x) }];
    const preguntaCaso = o.caso
      ? {
          predice: {
            enunciado: `¿qué caso es borrar el ${x}?`,
            respuesta: caso,
            opciones: [
              { valor: 0, etiqueta: "Hoja" },
              { valor: 1, etiqueta: "Un hijo" },
              { valor: 2, etiqueta: "Dos hijos" },
            ],
            pista: "Cuenta los enlaces que salen de ese nodo.",
          },
        }
      : {};
    if (caso < 2) {
      const hijo = n.izq ?? n.der;
      pasos.push(
        this.paso(
          hijo
            ? `El ${x} tiene un solo hijo, el ${hijo.clave}. Todo ese subárbol sigue en el mismo lado de su padre, así que puede subir entero.`
            : `El ${x} es una hoja: no hay nadie debajo que cuidar.`,
          {
            foco: n.id,
            caso,
            linea: hijo ? "si n no tiene" : "si x = n.clave",
            cuentas,
            ...preguntaCaso,
          },
        ),
      );
      this.enlazar(padre, lado, hijo);
      pasos.push(
        this.paso(
          hijo
            ? `Su padre enlaza directo al ${hijo.clave}.`
            : `El enlace de su padre pasa a nada.`,
          {
            ...(hijo ? { foco: hijo.id } : {}),
            linea: "si n no tiene",
            cuentas,
          },
        ),
      );
      pasos.push(this.comprobar(x));
      return pasos;
    }
    pasos.push(
      this.paso(
        `El ${x} tiene dos hijos: si sube uno, el otro se queda sin sitio. Hace falta una clave que quepa justo ahí.`,
        {
          foco: n.id,
          caso,
          linea: "si x = n.clave",
          cuentas,
          ...preguntaCaso,
        },
      ),
    );
    const r = n.der!;
    if (this.errores.hijoDerecho) {
      const sobra = r.izq;
      r.izq = n.izq;
      this.enlazar(padre, lado, r);
      if (sobra) {
        if (r.der) {
          let m = r.der;
          while (m.izq) m = m.izq;
          m.izq = sobra;
        } else r.der = sobra;
      }
      pasos.push(
        this.paso(
          sobra
            ? `El error: sube el hijo derecho, ${r.clave}, como si fuera el sucesor. Su izquierdo, el ${sobra.clave}, se queda sin sitio y lo engancha en el primer hueco que encuentra.`
            : `El error: sube el hijo derecho, ${r.clave}. Aquí no tenía hijo izquierdo y sale bien, por suerte.`,
          {
            foco: r.id,
            falla: Boolean(sobra),
            ...(sobra ? { malo: sobra.id } : {}),
            linea: "s ← mínimo de n.derecho",
            cuentas,
          },
        ),
      );
      pasos.push(this.comprobar(x));
      return pasos;
    }
    let sp: Nodo = n;
    let sl: Lado = "der";
    let s = r;
    const camino = [n.id, r.id];
    pasos.push(
      this.paso(`Busca el sucesor: un paso a la derecha, al ${r.clave}...`, {
        foco: r.id,
        camino: [...camino],
        linea: "s ← mínimo de n.derecho",
        bandas: [{ min: x, max: null, desde: r.id }],
        cuentas,
      }),
    );
    while (s.izq) {
      sp = s;
      sl = "izq";
      s = s.izq;
      camino.push(s.id);
    }
    pasos.push(
      this.paso(
        s === r
          ? `... y no hay nada a su izquierda: el sucesor es ${s.clave}.`
          : `... y a la izquierda hasta el final: el sucesor es ${s.clave}, no el hijo derecho.`,
        {
          foco: s.id,
          camino: [...camino],
          linea: "s ← mínimo de n.derecho",
          elegidas: [x, s.clave],
          cuentas,
          ...(o.sucesor
            ? {
                predice: {
                  enunciado: `¿cuál es el sucesor del ${x}? Toca su nodo.`,
                  respuesta: s.id,
                  sobre: "nodo" as const,
                  pista: "Es la clave que está justo a su derecha en la recta.",
                },
              }
            : {}),
        },
      ),
    );
    const circulo = s.id;
    s.id = this.fresco++;
    s.fantasma = true;
    n.id = circulo;
    n.clave = s.clave;
    pasos.push(
      this.paso(
        `Se copia ${s.clave} en el sitio del ${x}. Sube recto: en la recta eran vecinos, y entre ellos no hay ninguna clave.`,
        {
          foco: n.id,
          linea: "n.clave ← s.clave",
          elegidas: [s.clave],
          cuentas,
        },
      ),
    );
    const hijo = s.der;
    if (this.errores.olvidarHijo && hijo) {
      this.perdidos.push({ nodo: hijo, prof: camino.length });
      this.enlazar(sp, sl, null);
      pasos.push(
        this.paso(
          `El error: quita la copia vieja y olvida enganchar a su hijo, el ${hijo.clave}. Nada apunta ya a él.`,
          {
            falla: true,
            malo: hijo.id,
            linea: "n.derecho ← borrar",
            cuentas,
          },
        ),
      );
    } else {
      this.enlazar(sp, sl, hijo);
      pasos.push(
        this.paso(
          hijo
            ? `Se borra la copia vieja. No tiene hijo izquierdo, así que es el caso de un hijo: el ${hijo.clave} ocupa su lugar.`
            : `Se borra la copia vieja. Era una hoja: nada más cambia.`,
          {
            ...(hijo ? { foco: hijo.id } : {}),
            linea: "n.derecho ← borrar",
            cuentas,
          },
        ),
      );
    }
    pasos.push(this.comprobar(x));
    return pasos;
  }
}

const BASE = [8, 3, 10, 1, 6, 14];
const TRES_CASOS = [50, 30, 70, 20, 40, 60, 80];
const CON_SUCESOR = [8, 3, 12, 1, 6, 10, 14, 11];

export const CAPITULOS = [
  "decision",
  "nodo",
  "invariante",
  "buscar",
  "extremos",
  "insertar",
  "forma",
  "en-orden",
  "preorden",
  "rango",
  "sucesor",
  "sustituto",
  "casos",
  "resuelto",
  "por-que",
  "error",
  "rompe",
] as const;

export type Capitulo = (typeof CAPITULOS)[number];

interface Guion {
  bst: Bst;
  pasos: Paso[];
}

function decision(): Guion {
  const bst = new Bst();
  const recta = [1, 3, 6, 8, 10, 12, 14];
  const pasos: Paso[] = [];
  const nota = (texto: string, extra: Extra = {}) =>
    pasos.push(bst.paso(texto, { salida: recta, ...extra }, "binaria"));
  nota(
    "Siete claves ordenadas. Buscas el 10 con búsqueda binaria: siempre miras la del medio.",
    {
      bandas: [{ min: null, max: null }],
    },
  );
  nota("El medio es 8. 10 es mayor: descartas toda la izquierda.", {
    elegidas: [8],
    linea: "si no:",
    bandas: [{ min: 8, max: null }],
  });
  nota(
    "Entre lo que queda, el medio es 12. 10 es menor: descartas la derecha.",
    {
      elegidas: [12],
      linea: "si x < m",
      bandas: [{ min: 8, max: 12 }],
    },
  );
  nota("Queda el 10. Tres preguntas para siete claves.", {
    elegidas: [10],
    linea: "si x = m",
    bandas: [{ min: 8, max: 12 }],
  });
  bst.agregar(8);
  nota(
    "La primera pregunta siempre es «¿es menor o mayor que 8?». Deja esa pregunta escrita arriba, fuera del array.",
    {
      foco: 8,
      subir: true,
    },
  );
  bst.agregar(3);
  nota(
    "A su izquierda queda 1, 3, 6: la siguiente pregunta es por su medio, el 3.",
    {
      foco: 3,
      subir: true,
      predice: {
        enunciado:
          "si lo que buscas es menor que 8, ¿qué clave preguntas después?",
        respuesta: 3,
        opciones: [
          { valor: 1, etiqueta: "1" },
          { valor: 3, etiqueta: "3" },
          { valor: 6, etiqueta: "6" },
        ],
        pista: "Quedan 1, 3 y 6. Búsqueda binaria: la del medio.",
      },
    },
  );
  bst.agregar(12);
  nota("A su derecha, igual: 12.", { foco: 12, subir: true });
  for (const c of [1, 6, 10, 14]) bst.agregar(c);
  nota(
    "Cuando cada pregunta guarda dónde está la siguiente, ya no hace falta un array. Los nodos pueden vivir en cualquier sitio, e insertar no mueve a nadie.",
    {
      subir: true,
      camino: [],
    },
  );
  return { bst, pasos };
}

function nodo(): Guion {
  const bst = new Bst(BASE);
  const campos = (c: number): Extra => {
    const f = bst.foto();
    const n = f.nodos.find((m) => m.clave === c)!;
    const clave = (id: Id | null) =>
      f.nodos.find((m) => m.id === id)?.clave ?? null;
    return {
      foco: n.id,
      cuentas: [
        { nombre: "clave", valor: String(c) },
        { nombre: "izquierdo", valor: String(clave(n.izq) ?? "nada") },
        { nombre: "derecho", valor: String(clave(n.der) ?? "nada") },
      ],
    };
  };
  const base = bst.idDe(3);
  return {
    bst,
    pasos: [
      bst.paso(
        "Cada nodo es un bloque pequeño con tres campos: su clave y dos enlaces. El árbol se recuerda por su raíz, el 8.",
        { ...campos(8), linea: "clave" },
        "nodo",
      ),
      bst.paso(
        "Los enlaces son direcciones, como en una lista: el 3 puede estar en cualquier sitio de la memoria.",
        { ...campos(3), linea: "izquierdo" },
        "nodo",
      ),
      bst.paso(
        "El 10 solo tiene derecho. Su otro enlace guarda nada.",
        { ...campos(10), linea: "derecho" },
        "nodo",
      ),
      bst.paso(
        "El 1 no tiene hijos: es una hoja.",
        { ...campos(1), linea: "derecho" },
        "nodo",
      ),
      bst.paso(
        "Un subárbol es un nodo con todo lo que cuelga de él. El del 3 tiene tres claves, y en la recta ocupan un solo tramo.",
        {
          ...campos(3),
          bandas: [{ min: null, max: 8, desde: base }],
          linea: "estructura Nodo",
        },
        "nodo",
      ),
      bst.paso(
        "La altura es el camino más largo desde la raíz, contado en enlaces. Aquí es 2: de 8 a 3 y de 3 a 6.",
        {
          camino: [8, 3, 6],
          foco: 6,
          cuentas: campos(6).cuentas,
          linea: "estructura Nodo",
        },
        "nodo",
      ),
    ],
  };
}

function invariante(): Guion {
  const bien = new Bst(BASE);
  const mal = new Bst([8, 3, 10, 1]);
  mal.colgar(3, "der", 9);
  const nueve = mal.idDe(9)!;
  const pasos: Paso[] = [
    bien.paso(
      "Todo lo que cuelga a la izquierda del 8 es menor que 8. Todo lo de su derecha, mayor. Cada línea punteada baja a su clave en la recta.",
      {
        foco: 8,
        bandas: [
          { min: null, max: 8, desde: 3 },
          { min: 8, max: null, desde: 10, neutra: true },
        ],
      },
      "nodo",
    ),
    bien.paso(
      "La misma regla vale en cada nodo. El 3 parte su tramo en dos: lo menor que 3 y lo que hay entre 3 y 8.",
      {
        foco: 3,
        bandas: [
          { min: null, max: 3, desde: 1 },
          { min: 3, max: 8, desde: 6, neutra: true },
        ],
      },
      "nodo",
    ),
    bien.paso(
      "El 6 obedece a dos antepasados: es mayor que 3 y menor que 8. La regla no mira solo al padre: mira a todo el subárbol.",
      {
        foco: 6,
        bandas: [{ min: 3, max: 8, desde: 6 }],
      },
      "nodo",
    ),
    mal.paso(
      "Otro árbol. El 9 es mayor que su padre, el 3, y cada padre parece bien con sus hijos.",
      {
        sinAviso: true,
      },
      "nodo",
    ),
    mal.paso(
      "Es el 9. Es mayor que 3, pero está en el subárbol izquierdo del 8, donde todo debe ser menor que 8. La recta lo delata: ya no está ordenada.",
      {
        malo: nueve,
        falla: true,
        bandas: [{ min: null, max: 8, desde: 3 }],
        predice: {
          enunciado: "un nodo rompe la regla. Tócalo.",
          respuesta: nueve,
          sobre: "nodo",
          pista:
            "Mira cada nodo contra todos sus antepasados, no solo su padre.",
        },
      },
      "nodo",
    ),
    ...mal.buscar(9),
  ];
  return { bst: mal, pasos };
}

function buscar(): Guion {
  const bst = new Bst(BASE);
  return {
    bst,
    pasos: [...bst.buscar(6, 3), ...bst.buscar(7, 6)],
  };
}

function extremos(): Guion {
  const bst = new Bst(BASE);
  return {
    bst,
    pasos: [
      bst.paso(
        "Una tabla hash no te puede dar la menor clave sin mirarlas todas. Aquí la menor es el extremo izquierdo de la recta.",
        { elegidas: [] },
        "minimo",
      ),
      ...bst.extremo("izq", true),
      ...bst.extremo("der", true),
    ],
  };
}

function insertar(): Guion {
  const bst = new Bst(BASE);
  return {
    bst,
    pasos: [
      bst.paso(
        "Insertar es buscar: sigues el camino, y si caes en un enlace vacío, ahí va el nodo nuevo.",
        {},
        "insertar",
      ),
      ...bst.insertar(7, true),
      ...bst.insertar(9, true),
      ...bst.insertar(6),
      bst.paso(
        `Visitaste 3 o 4 nodos de ${bst.n}. Insertar no recorre el árbol, baja por un camino, y una sola pasada busca e inserta a la vez. La raíz sigue siendo el 8: el nodo nuevo siempre es una hoja, y solo en un árbol vacío pasa a ser la raíz.`,
        { foco: 8 },
        "insertar",
      ),
    ],
  };
}

function forma(): Guion {
  const pasos: Paso[] = [];
  const construir = (orden: readonly number[], extra: Extra) => {
    const bst = new Bst();
    for (const c of orden) {
      const hay = bst.n;
      const ruta: number[] = [];
      const foto = bst.foto();
      let m = foto.nodos.find((n) => n.id === foto.raiz);
      while (m) {
        ruta.push(m.clave);
        const sigue: Id | null = c < m.clave ? m.izq : m.der;
        m = foto.nodos.find((n) => n.id === sigue);
      }
      bst.agregar(c);
      const padreDe = ruta.at(-1);
      pasos.push(
        bst.paso(
          hay === 0
            ? `Inserta ${c}: el árbol está vacío, así que es la raíz.`
            : `Inserta ${c}: compara con ${lista(ruta)} y queda como hijo ${c < padreDe! ? "izquierdo" : "derecho"} de ${padreDe}.`,
          {
            ...extra,
            foco: bst.idDe(c),
            cuentas: [
              { nombre: "inserta", valor: String(c) },
              { nombre: "altura", valor: String(bst.altura()), activa: true },
            ],
          },
          "insertar",
        ),
      );
    }
    return bst;
  };
  const primero = construir(BASE, {});
  const orden = [1, 3, 6, 8, 10, 14];
  const antes = primero.foto();
  pasos.push(
    primero.paso(
      "Altura 2 para seis claves. Cada clave comparó solo con las de su camino. Ahora las mismas claves, de menor a mayor.",
      {
        cuentas: pasos.at(-1)!.cuentas,
      },
      "insertar",
    ),
  );
  const recuerdo = { titulo: "El árbol de antes", foto: antes };
  const vacio = new Bst();
  pasos.push(
    vacio.paso(
      "Se empieza de cero. La recta será la misma: mismas claves, en el mismo orden.",
      {
        recuerdo,
        cuentas: [
          { nombre: "inserta", valor: "·" },
          { nombre: "altura", valor: "·", activa: true },
        ],
        predice: {
          enunciado: `si insertas ${lista(orden)}, en ese orden, ¿qué altura tendrá?`,
          respuesta: 5,
          opciones: [
            { valor: 2, etiqueta: "2" },
            { valor: 3, etiqueta: "3" },
            { valor: 5, etiqueta: "5" },
          ],
          pista:
            "Cada clave nueva es mayor que todas las anteriores. ¿Hacia qué lado va siempre?",
        },
      },
      "insertar",
    ),
  );
  const segundo = construir(orden, { recuerdo });
  pasos.push(
    segundo.paso(
      "Altura 5: es una lista con forma de árbol. Las primeras claves se quedan arriba para siempre, y buscar el 14 mira todas. Las claves son las mismas: lo que cambia es el orden en que llegaron.",
      {
        recuerdo,
        foco: segundo.idDe(14),
        cuentas: pasos.at(-1)!.cuentas,
      },
      "insertar",
    ),
  );
  return { bst: segundo, pasos };
}

function enOrden(): Guion {
  const bst = new Bst(BASE);
  return {
    bst,
    pasos: [
      bst.paso(
        "Un punto da la vuelta al árbol por fuera. Cada nodo se escribe cuando el punto pasa por debajo: ya terminó todo lo de su izquierda.",
        { tour: 0, salida: [] },
        "enOrden",
      ),
      ...bst.enOrden([3, 10]),
      bst.paso(
        "La recta se llenó ordenada, sin ordenar nada: todo lo de la izquierda es menor, luego el nodo, luego lo mayor. Cada nodo se visita una vez: O(n).",
        {
          tour: contorno(bst.foto()).length - 1,
          salida: bst.enOrdenClaves(),
        },
        "enOrden",
      ),
    ],
  };
}

function preorden(): Guion {
  const bst = new Bst(BASE);
  return {
    bst,
    pasos: [
      bst.paso(
        "El mismo punto y la misma vuelta. Solo cambia cuándo se escribe: ahora al llegar, antes que sus hijos.",
        { tour: 0, salida: [] },
        "preorden",
      ),
      ...bst.preorden(),
      bst.paso(
        "Salió 8, 3, 1, 6, 10, 14: no está ordenada. Se llama preorden. Sirve para copiar un árbol: insertar las claves en este orden lo reconstruye igual.",
        {
          tour: contorno(bst.foto()).length - 1,
          salida: [8, 3, 1, 6, 10, 14],
          falla: false,
        },
        "preorden",
      ),
    ],
  };
}

function rango(): Guion {
  const bst = new Bst(BASE);
  return { bst, pasos: bst.rango(4, 9, { izq: 3, der: 10 }) };
}

function sucesor(): Guion {
  const bst = new Bst(BASE);
  return {
    bst,
    pasos: [
      bst.paso(
        "El sucesor de una clave es la siguiente en la recta. En la recta se ve de un vistazo; en el árbol hay que saber llegar.",
        { elegidas: [3, 6] },
        "sucesor",
      ),
      ...bst.sucesor(3, true),
      ...bst.sucesor(6, true),
      ...bst.sucesor(14),
    ],
  };
}

function sustituto(): Guion {
  const base = new Bst(BASE);
  const conClave = (c: number) => {
    const a = new Bst(BASE);
    a.quitar(c);
    a.cambiarClave(8, c);
    return a;
  };
  const prueba = (c: number, texto: string, extra: Extra = {}) =>
    conClave(c).paso(
      texto,
      { foco: c, falla: !conClave(c).ordenada(), ...extra },
      "borrar",
    );
  return {
    bst: base,
    pasos: [
      base.paso(
        "Insertar es fácil porque el nodo nuevo es una hoja. Borrar el 3 deja dos subárboles sueltos, el del 1 y el del 6, y un solo enlace en su padre.",
        {
          foco: 3,
          bandas: [
            { min: null, max: 3, desde: 1 },
            { min: 3, max: 8, desde: 6, neutra: true },
          ],
        },
        "borrar",
      ),
      base.paso(
        "Algo debe ocupar el sitio. Piensa en el 8: quien lo sustituya debe ser mayor que todo su izquierdo y menor que todo su derecho.",
        {
          foco: 8,
          bandas: [{ min: 6, max: 10, desde: 8 }],
        },
        "borrar",
      ),
      prueba(
        3,
        "Prueba con el 3 en la raíz: el 6 queda a su izquierda y es mayor. La recta se desordena.",
      ),
      prueba(
        14,
        "Prueba con el 14: el 10 queda a su derecha y es menor. También se desordena.",
      ),
      prueba(
        10,
        "Prueba con el 10, la clave que sigue al 8 en la recta: todo sigue en orden.",
      ),
      prueba(
        6,
        "El 6, la clave anterior. Solo sirven los dos vecinos de la recta: el anterior, o predecesor, y el siguiente, o sucesor. Aquí usamos el sucesor.",
        {
          predice: {
            enunciado: "otra clave también serviría. Toca su nodo.",
            respuesta: 6,
            sobre: "nodo",
            pista:
              "El 10 era el vecino de la derecha en la recta. ¿Quién es el de la izquierda?",
          },
        },
      ),
    ],
  };
}

function casos(): Guion {
  const bst = new Bst(TRES_CASOS);
  return {
    bst,
    pasos: [
      bst.paso(
        "Tres borrados seguidos. Cuántos hijos tiene el nodo decide todo, y tras cada uno la recta dice si algo salió mal.",
        {},
        "borrar",
      ),
      ...bst.borrar(20, { caso: true }),
      ...bst.borrar(30, { caso: true }),
      ...bst.borrar(50, { caso: true, sucesor: true }),
    ],
  };
}

function resuelto(): Guion {
  const bst = new Bst(CON_SUCESOR);
  return {
    bst,
    pasos: [
      bst.paso(
        "Borrar el 8, la raíz, con dos hijos. Su hijo derecho es el 12, y su sucesor es otro: fíjate en la recta.",
        { foco: 8, elegidas: [8] },
        "borrar",
      ),
      ...bst.borrar(8, { sucesor: true }),
    ],
  };
}

function porQue(): Guion {
  const bst = new Bst(CON_SUCESOR);
  return {
    bst,
    pasos: [
      bst.paso(
        "El sucesor es 10. Todo el subárbol izquierdo es menor que 8, así que también es menor que 10.",
        {
          foco: 10,
          elegidas: [10],
          bandas: [{ min: null, max: 8, desde: 3 }],
        },
        "borrar",
      ),
      bst.paso(
        "El 10 es el mínimo del subárbol derecho: todo lo que queda ahí es mayor que él.",
        {
          foco: 10,
          elegidas: [10],
          bandas: [{ min: 10, max: null, desde: 12 }],
        },
        "borrar",
      ),
      bst.paso(
        "Puesto en el sitio del 8, cumple la regla con los dos lados. En la recta se ve solo: era su vecino.",
        {
          foco: 8,
          elegidas: [8, 10],
          bandas: [
            { min: null, max: 8, desde: 3 },
            { min: 10, max: null, desde: 12, neutra: true },
          ],
        },
        "borrar",
      ),
      bst.paso(
        "Tampoco tiene hijo izquierdo: una clave ahí estaría entre 8 y 10, y el 10 no sería el mínimo. Por eso quitarlo siempre es una hoja o un solo hijo.",
        {
          foco: 10,
          hueco: { padre: 10, lado: "izq" },
          bandas: [{ min: 8, max: 10, desde: 10 }],
          predice: {
            enunciado: "¿puede tener el sucesor un hijo izquierdo?",
            respuesta: "no",
            opciones: SINO,
            pista:
              "Ese hijo sería menor que el 10 y estaría en el subárbol derecho del 8.",
          },
        },
        "borrar",
      ),
    ],
  };
}

function error(errores: Errores): Guion {
  const bst = new Bst(CON_SUCESOR, errores);
  return {
    bst,
    pasos: [
      bst.paso(
        "El mismo borrado, y luego se busca una clave que debe seguir ahí. Mira qué dice la recta.",
        { foco: 8 },
        "borrar",
      ),
      ...bst.borrar(8),
      ...bst.buscar(bst.ordenada() ? 11 : 10),
    ],
  };
}

function rompe(): Guion {
  const bst = new Bst(BASE);
  const pasos: Paso[] = [
    bst.paso(
      "Cambiar una clave parece inofensivo. El nodo del 6 pasa a valer 12, sin moverlo.",
      { foco: 6 },
      "buscar",
    ),
  ];
  bst.cambiarClave(6, 12);
  pasos.push(
    bst.paso(
      "El nodo sigue en la rama de los menores que 8, y ahora vale 12: la recta se desordena.",
      {
        malo: 6,
        falla: true,
        foco: 6,
        bandas: [{ min: 3, max: 8, desde: 6 }],
      },
      "buscar",
    ),
    ...bst.buscar(12),
  );
  const arreglada = new Bst(BASE);
  arreglada.quitar(6);
  arreglada.agregar(12);
  pasos.push(
    arreglada.paso(
      "Lo correcto es borrar la clave vieja e insertar la nueva: cada una en su camino.",
      { foco: arreglada.idDe(12) },
      "insertar",
    ),
  );
  return { bst: arreglada, pasos };
}

export function guionDe(capitulo: Capitulo, errores: Errores = {}): Guion {
  switch (capitulo) {
    case "decision":
      return decision();
    case "nodo":
      return nodo();
    case "invariante":
      return invariante();
    case "buscar":
      return buscar();
    case "extremos":
      return extremos();
    case "insertar":
      return insertar();
    case "forma":
      return forma();
    case "en-orden":
      return enOrden();
    case "preorden":
      return preorden();
    case "rango":
      return rango();
    case "sucesor":
      return sucesor();
    case "sustituto":
      return sustituto();
    case "casos":
      return casos();
    case "resuelto":
      return resuelto();
    case "por-que":
      return porQue();
    case "error":
      return error(errores);
    case "rompe":
      return rompe();
  }
}

export function arbolLibre(errores: Errores = {}): Guion {
  const bst = new Bst([], errores);
  return {
    bst,
    pasos: [
      bst.paso(
        "El árbol está vacío y es tuyo. Escribe una clave de 0 a 99 e insértala.",
        {},
        "insertar",
      ),
    ],
  };
}

export function leerClave(texto: string) {
  const t = texto.trim();
  return /^\d{1,2}$/.test(t) ? Number(t) : undefined;
}

function alturaTras(orden: readonly number[]) {
  const izq = new Int32Array(orden.length).fill(-1);
  const der = new Int32Array(orden.length).fill(-1);
  let alto = 0;
  for (let i = 1; i < orden.length; i++) {
    let n = 0;
    let prof = 1;
    for (;;) {
      const hijos = orden[i]! < orden[n]! ? izq : der;
      const sigue = hijos[n]!;
      if (sigue < 0) {
        hijos[n] = i;
        break;
      }
      n = sigue;
      prof++;
    }
    if (prof > alto) alto = prof;
  }
  return alto;
}

function mezclar(v: number[], semilla: number) {
  let s = semilla;
  for (let i = v.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [v[i], v[j]] = [v[j]!, v[i]!];
  }
  return v;
}

const MEZCLAS = 20;

export function medirAltura(tamanos: readonly number[]) {
  const serie = (n: number) => Array.from({ length: n }, (_, i) => i);
  return {
    ordenadas: tamanos.map((n) => alturaTras(serie(n))),
    azar: tamanos.map((n) => {
      let suma = 0;
      for (let k = 0; k < MEZCLAS; k++)
        suma += alturaTras(mezclar(serie(n), k + 1));
      return Math.round((suma / MEZCLAS) * 10) / 10;
    }),
  };
}

export interface PasoAltura {
  texto: string;
  predice?:
    | {
        enunciado: string;
        respuesta: number;
        opciones: readonly { valor: number; etiqueta: string }[];
        pista: string;
      }
    | undefined;
  medida: {
    forma: "linea" | "barras";
    eje: readonly (number | string)[];
    ejeNombre: string;
    series: readonly {
      nombre: string;
      valores: readonly number[];
      foco?: boolean;
    }[];
    hasta?: number;
  };
}

export function guionAltura(): PasoAltura[] {
  const eje = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
  const { ordenadas, azar } = medirAltura(eje);
  const log = eje.map((n) => Math.round(2 * Math.log2(n) * 10) / 10);
  const medida = (hasta: number): PasoAltura["medida"] => ({
    forma: "linea",
    eje,
    ejeNombre: "claves insertadas",
    hasta,
    series: [
      { nombre: "de menor a mayor", valores: ordenadas },
      {
        nombre: `en orden aleatorio (media de ${MEZCLAS})`,
        valores: azar,
        foco: true,
      },
      { nombre: "2 log₂ n", valores: log },
    ],
  });
  const al = (n: number) => eje.indexOf(n);
  return [
    {
      texto: `Se construyen árboles de verdad con las mismas claves. Con ${eje[0]} claves de menor a mayor, la altura es ${ordenadas[0]}. Con esas ${eje[0]} mezcladas, ${azar[0]}.`,
      medida: medida(1),
    },
    {
      texto: `Con ${eje[4]}: ${ordenadas[4]} frente a ${azar[4]}. Una línea sube sin parar; la otra casi no se mueve.`,
      medida: medida(5),
    },
    {
      texto: `Con 1.000 claves: ${ordenadas[al(1000)]} frente a ${azar[al(1000)]}, muy cerca de 2 log₂ n, que da ${log[al(1000)]}. Buscar cuesta la altura, así que el orden de llegada decide el costo.`,
      medida: medida(eje.length),
      predice: {
        enunciado:
          "con 1.000 claves que llegan de menor a mayor, ¿cuál es la altura?",
        respuesta: 999,
        opciones: [
          { valor: 10, etiqueta: "10" },
          { valor: 500, etiqueta: "500" },
          { valor: 999, etiqueta: "999" },
        ],
        pista: "Cada clave nueva cae a la derecha de la anterior: una lista.",
      },
    },
  ];
}

export interface CostoEstructura {
  buscar: number;
  insertar: number;
}

const media = (v: number) => Math.round(v * 10) / 10;

export function medirEstructuras(n: number, veces = 200) {
  const todas = mezclar(
    Array.from({ length: n + veces }, (_, i) => i),
    7,
  );
  const iniciales = todas.slice(0, n);
  const nuevas = todas.slice(n);
  const consultas = mezclar([...iniciales], 11).slice(0, veces);

  const orden = [...iniciales].sort((a, b) => a - b);
  let ops = 0;
  const posicion = (x: number) => {
    let [lo, hi] = [0, orden.length];
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      ops++;
      if (orden[m]! < x) lo = m + 1;
      else hi = m;
    }
    return lo;
  };
  for (const x of consultas) posicion(x);
  const arrayBuscar = ops / veces;
  ops = 0;
  for (const x of nuevas) {
    const p = posicion(x);
    ops += orden.length - p;
    orden.splice(p, 0, x);
  }
  const array = { buscar: media(arrayBuscar), insertar: media(ops / veces) };

  const izq = new Map<number, number>();
  const der = new Map<number, number>();
  const raiz = iniciales[0]!;
  const bajar = (x: number) => {
    let c = raiz;
    for (;;) {
      ops++;
      if (x === c) return;
      const hijos = x < c ? izq : der;
      const sigue = hijos.get(c);
      if (sigue === undefined) return void hijos.set(c, x);
      c = sigue;
    }
  };
  for (const x of iniciales) bajar(x);
  ops = 0;
  for (const x of consultas) bajar(x);
  const arbolBuscar = ops / veces;
  ops = 0;
  for (const x of nuevas) bajar(x);
  const arbol = { buscar: media(arbolBuscar), insertar: media(ops / veces) };

  const m = 2 * (n + veces);
  const cubetas: number[][] = Array.from({ length: m }, () => []);
  const cubeta = (x: number) => cubetas[(x * 2654435761) % m]!;
  const hallar = (x: number) => {
    for (const c of cubeta(x)) {
      ops++;
      if (c === x) return true;
    }
    return false;
  };
  for (const x of iniciales) cubeta(x).push(x);
  ops = 0;
  for (const x of consultas) {
    ops++;
    hallar(x);
  }
  const hashBuscar = ops / veces;
  ops = 0;
  for (const x of nuevas) {
    ops++;
    if (!hallar(x)) cubeta(x).push(x);
  }
  const hash = { buscar: media(hashBuscar), insertar: media(ops / veces) };

  return { array, arbol, hash };
}

export function guionEstructuras(): PasoAltura[] {
  const { array, arbol, hash } = medirEstructuras(1000);
  const serie = (nombre: string, c: CostoEstructura, foco = false) => ({
    nombre,
    valores: [c.buscar, c.insertar],
    ...(foco ? { foco } : {}),
  });
  const medida = (
    series: PasoAltura["medida"]["series"],
  ): PasoAltura["medida"] => ({
    forma: "barras",
    eje: ["buscar", "insertar"],
    ejeNombre: "operaciones contadas de media, con 1.000 claves mezcladas",
    series,
  });
  const a = serie("array ordenado", array);
  const b = serie("BST", arbol, true);
  const h = serie("tabla hash", hash);
  return [
    {
      texto: `Las mismas 1.000 claves en un array ordenado. Buscar son ${array.buscar} comparaciones. Insertar son ${array.insertar} operaciones, casi todas por correr valores.`,
      medida: medida([a]),
    },
    {
      texto: `En un BST, buscar visita ${arbol.buscar} nodos: un poco más que el array, porque el árbol no está perfectamente repartido. Insertar visita ${arbol.insertar} y no mueve a nadie.`,
      medida: medida([a, b]),
      predice: {
        enunciado:
          "¿qué cuesta más en un BST con estas claves: buscar o insertar?",
        respuesta: 0,
        opciones: [
          { valor: 1, etiqueta: "Insertar, mucho más" },
          { valor: 0, etiqueta: "Casi lo mismo" },
        ],
        pista: "Insertar es buscar y colgar una hoja.",
      },
    },
    {
      texto: `La tabla hash gana en las dos: ${hash.buscar} y ${hash.insertar}. Pero repartió las claves a propósito: no sabe cuál es la siguiente en orden. Eso es lo que el BST conserva, y la tabla resume lo que cuesta cada cosa.`,
      medida: medida([a, b, h]),
    },
  ];
}
