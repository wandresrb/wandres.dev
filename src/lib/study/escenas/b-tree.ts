export type Id = number;

export interface Nodo {
  id: Id;
  claves: number[];
  hijos: Id[];
  siguiente?: Id | null | undefined;
}

export interface Instantanea {
  raiz: Id;
  max: number;
  nodos: ReadonlyMap<Id, Nodo>;
}

export interface Forma {
  claves: readonly number[];
  hijos?: readonly Forma[];
}

export type Evento =
  | { tipo: "leer"; nodo: Id; hijo: number; clave: number }
  | { tipo: "encontrar"; nodo: Id; clave: number }
  | { tipo: "faltar"; nodo: Id; clave: number }
  | { tipo: "colocar"; nodo: Id; clave: number }
  | { tipo: "lleno"; nodo: Id; mediana: number }
  | {
      tipo: "partir";
      izq: Id;
      der: Id;
      padre: Id;
      mediana: number;
      nueva: boolean;
    }
  | { tipo: "reemplazar"; nodo: Id; clave: number; por: number }
  | { tipo: "quitar"; nodo: Id; clave: number }
  | { tipo: "pedir"; nodo: Id; hermano: Id; baja: number; sube: number }
  | { tipo: "fundir"; nodo: Id; hermano: Id; baja: number }
  | { tipo: "encoger"; raiz: Id };

export type Observador = (e: Evento, t: Instantanea) => void;

export interface Visita {
  nodo: Id;
  hijo: number;
}

export interface Busqueda {
  camino: Visita[];
  hallada: boolean;
}

function copiar(n: Nodo): Nodo {
  return { ...n, claves: [...n.claves], hijos: [...n.hijos] };
}

function posicion(claves: readonly number[], x: number, contar: () => void) {
  let a = 0;
  let b = claves.length;
  while (a < b) {
    const m = (a + b) >>> 1;
    contar();
    if (claves[m]! < x) a = m + 1;
    else b = m;
  }
  return a;
}

abstract class Base {
  readonly nodos = new Map<Id, Nodo>();
  raiz: Id;
  lecturas = 0;
  escrituras = 0;
  comparaciones = 0;
  protected proximo = 0;

  constructor(readonly max: number) {
    if (max < 2) throw new RangeError("Un nodo guarda al menos 2 claves.");
    this.raiz = this.nuevo([], []).id;
  }

  protected nuevo(claves: number[], hijos: Id[]) {
    const n: Nodo = { id: this.proximo++, claves, hijos };
    this.nodos.set(n.id, n);
    return n;
  }

  nodo(id: Id) {
    return this.nodos.get(id)!;
  }

  foto(): Instantanea {
    return {
      raiz: this.raiz,
      max: this.max,
      nodos: new Map([...this.nodos].map(([id, n]) => [id, copiar(n)])),
    };
  }

  get altura() {
    let h = 1;
    let n = this.nodo(this.raiz);
    while (n.hijos.length) {
      n = this.nodo(n.hijos[0]!);
      h++;
    }
    return h;
  }

  get tamano() {
    return [...this.nodos.values()].filter((n) => !n.hijos.length).length;
  }

  ponerCero() {
    this.lecturas = 0;
    this.escrituras = 0;
    this.comparaciones = 0;
  }

  protected comparar = () => {
    this.comparaciones++;
  };

  get minimo() {
    return Math.ceil((this.max + 1) / 2) - 1;
  }

  protected medio(n: Nodo) {
    return Math.floor(n.claves.length / 2);
  }

  protected repartir(n: Nodo, desde: number, hastaHijos: number) {
    const der = this.nuevo(n.claves.slice(desde), n.hijos.slice(hastaHijos));
    n.claves = n.claves.slice(0, this.medio(n));
    n.hijos = n.hijos.slice(0, hastaHijos);
    return der;
  }

  protected subir(
    n: Nodo,
    der: Nodo,
    mediana: number,
    arriba: Visita | undefined,
  ) {
    this.escrituras += 3;
    if (!arriba) {
      const r = this.nuevo([mediana], [n.id, der.id]);
      this.raiz = r.id;
      return { padre: r, nueva: true };
    }
    const padre = this.nodo(arriba.nodo);
    padre.claves.splice(arriba.hijo, 0, mediana);
    padre.hijos.splice(arriba.hijo + 1, 0, der.id);
    return { padre, nueva: false };
  }
}

export class ArbolB extends Base {
  sinPartir = false;

  static con(max: number, forma: Forma) {
    const a = new ArbolB(max);
    const armar = (f: Forma): Id =>
      a.nuevo([...f.claves], (f.hijos ?? []).map(armar)).id;
    a.nodos.clear();
    a.raiz = armar(forma);
    return a;
  }

  static desde(max: number, claves: readonly number[]) {
    const a = new ArbolB(max);
    for (const c of claves) a.insertar(c);
    a.ponerCero();
    return a;
  }

  private paginas(n: Nodo) {
    return Math.max(1, Math.ceil(n.claves.length / this.max));
  }

  buscar(x: number, ver?: Observador): Busqueda {
    const camino: Visita[] = [];
    let n = this.nodo(this.raiz);
    for (;;) {
      this.lecturas += this.paginas(n);
      const i = posicion(n.claves, x, this.comparar);
      camino.push({ nodo: n.id, hijo: i });
      ver?.({ tipo: "leer", nodo: n.id, hijo: i, clave: x }, this.foto());
      if (n.claves[i] === x) {
        ver?.({ tipo: "encontrar", nodo: n.id, clave: x }, this.foto());
        return { camino, hallada: true };
      }
      if (!n.hijos.length) {
        ver?.({ tipo: "faltar", nodo: n.id, clave: x }, this.foto());
        return { camino, hallada: false };
      }
      n = this.nodo(n.hijos[i]!);
    }
  }

  insertar(x: number, ver?: Observador) {
    const { camino, hallada } = this.buscar(x, ver);
    if (hallada) return false;
    const pila = [...camino];
    const { nodo, hijo } = pila.pop()!;
    let n = this.nodo(nodo);
    n.claves.splice(hijo, 0, x);
    this.escrituras++;
    ver?.({ tipo: "colocar", nodo, clave: x }, this.foto());
    while (n.claves.length > this.max && !this.sinPartir) {
      const m = this.medio(n);
      const mediana = n.claves[m]!;
      ver?.({ tipo: "lleno", nodo: n.id, mediana }, this.foto());
      const der = this.repartir(n, m + 1, n.hijos.length ? m + 1 : 0);
      const arriba = pila.pop();
      const { padre, nueva } = this.subir(n, der, mediana, arriba);
      ver?.(
        {
          tipo: "partir",
          izq: n.id,
          der: der.id,
          padre: padre.id,
          mediana,
          nueva,
        },
        this.foto(),
      );
      n = padre;
    }
    return true;
  }

  borrar(x: number, ver?: Observador) {
    const { camino, hallada } = this.buscar(x, ver);
    if (!hallada) return false;
    const pila = [...camino];
    let n = this.nodo(pila.at(-1)!.nodo);
    const i = pila.at(-1)!.hijo;
    if (n.hijos.length) {
      const interno = n;
      let h = this.nodo(n.hijos[i]!);
      this.lecturas++;
      while (h.hijos.length) {
        pila.push({ nodo: h.id, hijo: h.hijos.length - 1 });
        h = this.nodo(h.hijos.at(-1)!);
        this.lecturas++;
      }
      const por = h.claves.at(-1)!;
      interno.claves[i] = por;
      h.claves.pop();
      this.escrituras += 2;
      ver?.(
        { tipo: "reemplazar", nodo: interno.id, clave: x, por },
        this.foto(),
      );
      n = h;
    } else {
      n.claves.splice(i, 1);
      pila.pop();
      this.escrituras++;
      ver?.({ tipo: "quitar", nodo: n.id, clave: x }, this.foto());
    }
    while (n.id !== this.raiz && n.claves.length < this.minimo) {
      const arriba = pila.pop()!;
      n = this.rellenar(n, arriba, ver);
    }
    const r = this.nodo(this.raiz);
    if (!r.claves.length && r.hijos.length) {
      this.nodos.delete(r.id);
      this.raiz = r.hijos[0]!;
      ver?.({ tipo: "encoger", raiz: this.raiz }, this.foto());
    }
    return true;
  }

  private rellenar(n: Nodo, arriba: Visita, ver?: Observador) {
    const padre = this.nodo(arriba.nodo);
    const pos = padre.hijos.indexOf(n.id);
    const izq = pos > 0 ? this.nodo(padre.hijos[pos - 1]!) : undefined;
    const der =
      pos < padre.hijos.length - 1
        ? this.nodo(padre.hijos[pos + 1]!)
        : undefined;
    this.lecturas += Number(Boolean(izq)) + Number(Boolean(der));
    if (izq && izq.claves.length > this.minimo) {
      const baja = padre.claves[pos - 1]!;
      const sube = izq.claves.pop()!;
      n.claves.unshift(baja);
      padre.claves[pos - 1] = sube;
      if (izq.hijos.length) n.hijos.unshift(izq.hijos.pop()!);
      this.escrituras += 3;
      ver?.(
        { tipo: "pedir", nodo: n.id, hermano: izq.id, baja, sube },
        this.foto(),
      );
      return padre;
    }
    if (der && der.claves.length > this.minimo) {
      const baja = padre.claves[pos]!;
      const sube = der.claves.shift()!;
      n.claves.push(baja);
      padre.claves[pos] = sube;
      if (der.hijos.length) n.hijos.push(der.hijos.shift()!);
      this.escrituras += 3;
      ver?.(
        { tipo: "pedir", nodo: n.id, hermano: der.id, baja, sube },
        this.foto(),
      );
      return padre;
    }
    const [a, b, sep] = izq ? [izq, n, pos - 1] : [n, der!, pos];
    const baja = padre.claves[sep]!;
    a.claves.push(baja, ...b.claves);
    a.hijos.push(...b.hijos);
    padre.claves.splice(sep, 1);
    padre.hijos.splice(sep + 1, 1);
    this.nodos.delete(b.id);
    this.escrituras += 2;
    ver?.({ tipo: "fundir", nodo: a.id, hermano: b.id, baja }, this.foto());
    return padre;
  }

  enOrden() {
    const out: number[] = [];
    const ir = (id: Id) => {
      const n = this.nodo(id);
      n.claves.forEach((c, i) => {
        if (n.hijos.length) ir(n.hijos[i]!);
        out.push(c);
      });
      if (n.hijos.length) ir(n.hijos.at(-1)!);
    };
    ir(this.raiz);
    return out;
  }

  comprobar() {
    const fallos = new Set<string>();
    const hondos = new Set<number>();
    const ir = (id: Id, nivel: number, a: number, b: number) => {
      const n = this.nodo(id);
      if (n.claves.length > this.max) fallos.add("desborda");
      if (id !== this.raiz && n.claves.length < this.minimo)
        fallos.add("poco-lleno");
      if (n.hijos.length && n.hijos.length !== n.claves.length + 1)
        fallos.add("hijos");
      n.claves.forEach((c, i) => {
        if (i && n.claves[i - 1]! >= c) fallos.add("orden");
        if (c <= a || c >= b) fallos.add("separadores");
      });
      if (!n.hijos.length) hondos.add(nivel);
      n.hijos.forEach((h, i) =>
        ir(h, nivel + 1, n.claves[i - 1] ?? a, n.claves[i] ?? b),
      );
    };
    ir(this.raiz, 0, -Infinity, Infinity);
    if (hondos.size > 1) fallos.add("hojas-a-distinto-nivel");
    return [...fallos];
  }
}

export interface Rango {
  bajada: Id[];
  hojas: Id[];
  claves: number[];
}

export class ArbolBMas extends Base {
  constructor(max: number) {
    super(max);
    this.nodo(this.raiz).siguiente = null;
  }

  static desde(max: number, claves: readonly number[]) {
    const a = new ArbolBMas(max);
    for (const c of claves) a.insertar(c);
    a.ponerCero();
    return a;
  }

  private hijoDe(n: Nodo, x: number) {
    const i = posicion(n.claves, x + 0.5, this.comparar);
    return i;
  }

  bajar(x: number) {
    const camino: Visita[] = [];
    let n = this.nodo(this.raiz);
    this.lecturas++;
    while (n.hijos.length) {
      const i = this.hijoDe(n, x);
      camino.push({ nodo: n.id, hijo: i });
      n = this.nodo(n.hijos[i]!);
      this.lecturas++;
    }
    return { camino, hoja: n };
  }

  contiene(x: number) {
    return this.bajar(x).hoja.claves.includes(x);
  }

  insertar(x: number, ver?: Observador) {
    const { camino, hoja } = this.bajar(x);
    if (hoja.claves.includes(x)) return false;
    const pila = [...camino];
    hoja.claves.splice(posicion(hoja.claves, x, this.comparar), 0, x);
    this.escrituras++;
    ver?.({ tipo: "colocar", nodo: hoja.id, clave: x }, this.foto());
    let n = hoja;
    while (n.claves.length > this.max) {
      const m = this.medio(n);
      const mediana = n.claves[m]!;
      ver?.({ tipo: "lleno", nodo: n.id, mediana }, this.foto());
      const esHoja = !n.hijos.length;
      const der = this.repartir(n, esHoja ? m : m + 1, esHoja ? 0 : m + 1);
      if (esHoja) {
        der.siguiente = n.siguiente ?? null;
        n.siguiente = der.id;
      }
      const { padre, nueva } = this.subir(n, der, mediana, pila.pop());
      ver?.(
        {
          tipo: "partir",
          izq: n.id,
          der: der.id,
          padre: padre.id,
          mediana,
          nueva,
        },
        this.foto(),
      );
      n = padre;
    }
    return true;
  }

  rango(a: number, b: number): Rango {
    const { camino, hoja } = this.bajar(a);
    const bajada = [...camino.map((v) => v.nodo), hoja.id];
    const hojas = [hoja.id];
    const claves: number[] = [];
    let n: Nodo | undefined = hoja;
    while (n) {
      for (const c of n.claves) {
        if (c >= a && c <= b) claves.push(c);
      }
      const ultima: number | undefined = n.claves.at(-1);
      if (ultima === undefined || ultima >= b || n.siguiente == null) break;
      n = this.nodo(n.siguiente);
      hojas.push(n.id);
      this.lecturas++;
    }
    return { bajada, hojas, claves };
  }

  hojas() {
    let n = this.nodo(this.raiz);
    while (n.hijos.length) n = this.nodo(n.hijos[0]!);
    const out = [n];
    while (n.siguiente != null) {
      n = this.nodo(n.siguiente);
      out.push(n);
    }
    return out;
  }
}

export function rangoEnB(a: ArbolB, desde: number, hasta: number) {
  const lecturas: Id[] = [];
  const claves: number[] = [];
  const ir = (id: Id) => {
    const n = a.nodo(id);
    lecturas.push(id);
    n.claves.forEach((c, i) => {
      if (n.hijos.length && c >= desde) ir(n.hijos[i]!);
      if (c >= desde && c <= hasta) claves.push(c);
    });
    if (n.hijos.length && (n.claves.at(-1) ?? -Infinity) <= hasta)
      ir(n.hijos.at(-1)!);
  };
  ir(a.raiz);
  return { lecturas, claves };
}
