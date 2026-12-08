interface NodoContado {
  valor: number;
  siguiente: NodoContado | null;
  anterior: NodoContado | null;
}

export class ArrayContado {
  valores: number[];
  ops = 0;

  constructor(n: number) {
    this.valores = Array.from({ length: n }, (_, i) => i);
  }

  leer(i: number) {
    this.ops++;
    return this.valores[i]!;
  }

  insertar(i: number, x: number) {
    this.valores.push(0);
    for (let j = this.valores.length - 1; j > i; j--) {
      this.valores[j] = this.valores[j - 1]!;
      this.ops++;
    }
    this.valores[i] = x;
    this.ops++;
  }
}

export class ListaContada {
  cabeza: NodoContado | null = null;
  cola: NodoContado | null = null;
  ops = 0;

  constructor(n: number) {
    for (let i = n - 1; i >= 0; i--) {
      const nodo: NodoContado = {
        valor: i,
        siguiente: this.cabeza,
        anterior: null,
      };
      if (this.cabeza) this.cabeza.anterior = nodo;
      else this.cola = nodo;
      this.cabeza = nodo;
    }
  }

  valores() {
    const out: number[] = [];
    for (let n = this.cabeza; n; n = n.siguiente) out.push(n.valor);
    return out;
  }

  nodoEn(i: number) {
    let n = this.cabeza!;
    for (let k = 0; k < i; k++) {
      n = n.siguiente!;
      this.ops++;
    }
    return n;
  }

  leer(i: number) {
    return this.nodoEn(i).valor;
  }

  insertarTras(n: NodoContado, x: number) {
    const nuevo: NodoContado = {
      valor: x,
      siguiente: n.siguiente,
      anterior: n,
    };
    this.ops++;
    if (n.siguiente) n.siguiente.anterior = nuevo;
    n.siguiente = nuevo;
    this.ops++;
    if (this.cola === n) this.cola = nuevo;
    return nuevo;
  }

  alInicio(x: number) {
    const nuevo: NodoContado = {
      valor: x,
      siguiente: this.cabeza,
      anterior: null,
    };
    this.ops++;
    if (this.cabeza) this.cabeza.anterior = nuevo;
    this.cabeza = nuevo;
    this.ops++;
  }

  insertar(i: number, x: number) {
    if (i === 0) this.alInicio(x);
    else this.insertarTras(this.nodoEn(i - 1), x);
  }

  alFinal(x: number) {
    this.insertarTras(this.cola!, x);
  }

  quitarInicio() {
    this.cabeza = this.cabeza!.siguiente;
    if (this.cabeza) this.cabeza.anterior = null;
    this.ops++;
  }

  quitarUltimoSimple() {
    let p = this.cabeza!;
    while (p.siguiente !== this.cola) {
      p = p.siguiente!;
      this.ops++;
    }
    p.siguiente = null;
    this.cola = p;
    this.ops += 2;
  }

  quitarUltimoDoble() {
    const p = this.cola!.anterior!;
    this.ops++;
    p.siguiente = null;
    this.cola = p;
    this.ops += 2;
  }

  borrarSimple(n: NodoContado) {
    let p = this.cabeza!;
    while (p.siguiente !== n) {
      p = p.siguiente!;
      this.ops++;
    }
    p.siguiente = n.siguiente;
    this.ops++;
  }

  borrarDoble(n: NodoContado) {
    n.anterior!.siguiente = n.siguiente;
    n.siguiente!.anterior = n.anterior;
    this.ops += 2;
  }
}

const contar = <T extends { ops: number }>(
  estructura: T,
  f: (e: T) => void,
) => {
  estructura.ops = 0;
  f(estructura);
  return estructura.ops;
};

export function medirPosiciones(n: number, cada: number) {
  const posiciones = Array.from(
    { length: Math.floor(n / cada) },
    (_, k) => k * cada,
  );
  const fila = (f: (i: number) => number) => posiciones.map(f);
  return {
    posiciones,
    leerArray: fila((i) => contar(new ArrayContado(n), (a) => a.leer(i))),
    leerLista: fila((i) => contar(new ListaContada(n), (l) => l.leer(i))),
    insertarArray: fila((i) =>
      contar(new ArrayContado(n), (a) => a.insertar(i, -1)),
    ),
    insertarLista: fila((i) =>
      contar(new ListaContada(n), (l) => l.insertar(i, -1)),
    ),
    conNodo: fila((i) => {
      const l = new ListaContada(n);
      const nodo = l.nodoEn(i);
      return contar(l, (e) => e.insertarTras(nodo, -1));
    }),
  };
}

const MAS_DE_N = (n: number, f: (l: ListaContada) => void) =>
  contar(new ListaContada(n), f);

export function medirTamanos(tamanos: readonly number[]) {
  return {
    inicioArray: tamanos.map((n) =>
      contar(new ArrayContado(n), (a) => a.insertar(0, -1)),
    ),
    inicioLista: tamanos.map((n) => MAS_DE_N(n, (l) => l.alInicio(-1))),
  };
}

export function medirBinaria(tamanos: readonly number[]) {
  const busca = <T extends { ops: number; leer: (i: number) => number }>(
    e: T,
    n: number,
  ) => {
    const buscado = n - 1;
    let lo = 0;
    let hi = n;
    while (lo < hi) {
      const medio = Math.floor((lo + hi) / 2);
      if (e.leer(medio) < buscado) lo = medio + 1;
      else hi = medio;
    }
    return e.ops;
  };
  return {
    array: tamanos.map((n) => busca(new ArrayContado(n), n)),
    lista: tamanos.map((n) => busca(new ListaContada(n), n)),
  };
}

export function medirExtremos(tamanos: readonly number[]) {
  const dos = (f: (l: ListaContada) => void) =>
    tamanos.map((n) => MAS_DE_N(n, f));
  return {
    finalSimple: dos((l) => l.alFinal(-1)),
    finalDoble: dos((l) => l.alFinal(-1)),
    primeroSimple: dos((l) => l.quitarInicio()),
    primeroDoble: dos((l) => l.quitarInicio()),
    borrarUltimoSimple: dos((l) => l.quitarUltimoSimple()),
    borrarUltimoDoble: dos((l) => l.quitarUltimoDoble()),
    borrarNodoSimple: tamanos.map((n) => {
      const l = new ListaContada(n);
      const nodo = l.nodoEn(n - 2);
      return contar(l, (e) => e.borrarSimple(nodo));
    }),
    borrarNodoDoble: tamanos.map((n) => {
      const l = new ListaContada(n);
      const nodo = l.nodoEn(n - 2);
      return contar(l, (e) => e.borrarDoble(nodo));
    }),
  };
}

function posicionesFijas(n: number, cuantas: number) {
  let x = 12345;
  return Array.from({ length: cuantas }, () => {
    x = (x * 1103515245 + 12345) % 2147483648;
    return x % n;
  });
}

export function medirUsos(n: number, cuantas: number) {
  const posiciones = posicionesFijas(n, cuantas);
  const lista = new ListaContada(n);
  const nodos = posiciones.map((i) => lista.nodoEn(i));
  return {
    lecturas: {
      array: contar(new ArrayContado(n), (a) =>
        posiciones.forEach((i) => a.leer(i)),
      ),
      lista: contar(new ListaContada(n), (l) =>
        posiciones.forEach((i) => l.leer(i)),
      ),
    },
    insercionesConNodo: {
      array: contar(new ArrayContado(n), (a) =>
        posiciones.forEach((i) => a.insertar(i, -1)),
      ),
      lista: contar(lista, (l) =>
        nodos.forEach((nodo) => l.insertarTras(nodo, -1)),
      ),
    },
    recorrer: {
      array: contar(new ArrayContado(n), (a) => {
        for (let i = 0; i < n; i++) a.leer(i);
      }),
      lista: contar(new ListaContada(n), (l) => l.nodoEn(n - 1)) + 1,
    },
  };
}

export interface MedidaLista {
  forma: "barras" | "linea";
  eje: readonly (string | number)[];
  ejeNombre: string;
  series: readonly {
    nombre: string;
    valores: readonly (number | null)[];
    foco?: boolean;
  }[];
}

export interface PasoCosto {
  texto: string;
  predice?: {
    enunciado: string;
    respuesta: string | number;
    opciones: readonly { valor: string | number; etiqueta: string }[];
    pista: string;
  };
  medida: MedidaLista;
  fila?: number;
  codigo: readonly string[];
}

export interface TablaCosto {
  columnas: readonly string[];
  filas: readonly (readonly string[])[];
}

export const TABLAS: Record<"array" | "doble" | "elegir", TablaCosto> = {
  array: {
    columnas: ["Operación", "Array", "Lista enlazada"],
    filas: [
      ["leer la posición i", "O(1)", "O(i)"],
      ["insertar al inicio", "O(n)", "O(1)"],
      ["insertar tras un nodo que ya tienes", "no aplica", "O(1)"],
      ["insertar en la posición i, sin tener el nodo", "O(n − i)", "O(i)"],
    ],
  },
  doble: {
    columnas: ["Operación", "Lista simple con cola", "Lista doble"],
    filas: [
      ["agregar al final", "O(1)", "O(1)"],
      ["borrar el primero", "O(1)", "O(1)"],
      ["borrar el último", "O(n)", "O(1)"],
      ["borrar un nodo que ya tienes", "O(n), para hallar el anterior", "O(1)"],
    ],
  },
  elegir: {
    columnas: ["Uso", "Conviene", "Por qué"],
    filas: [
      ["lecturas por posición, muchas", "array", "O(1) frente a O(i)"],
      [
        "inserciones en medio, con el nodo ya en la mano",
        "lista",
        "no se mueve nada",
      ],
      [
        "recorrer de principio a fin",
        "array",
        "el mismo O(n), mucho más rápido en la práctica",
      ],
    ],
  },
};

const OPCIONES = (valores: readonly (readonly [string | number, string])[]) =>
  valores.map(([valor, etiqueta]) => ({ valor, etiqueta }));

const N = 100;
const CADA = 5;
const TAMANOS = [100, 200, 400, 800, 1600] as const;

function pasosArray(): PasoCosto[] {
  const m = medirPosiciones(N, CADA);
  const t = medirTamanos(TAMANOS);
  const b = medirBinaria(TAMANOS);
  const cruce =
    m.posiciones[
      m.posiciones.findIndex(
        (_, k) => m.insertarArray[k]! < m.insertarLista[k]!,
      )
    ]!;
  const posicion = {
    forma: "linea" as const,
    eje: m.posiciones,
    ejeNombre: `posición i, en una lista de ${N}`,
  };
  const tamano = {
    forma: "linea" as const,
    eje: TAMANOS,
    ejeNombre: "n, el largo de la lista",
  };
  return [
    {
      texto: `Medido con ${N} valores: en el array, una cuenta, sea cual sea i. En la lista, tantos saltos como posiciones.`,
      fila: 0,
      medida: {
        ...posicion,
        series: [
          { nombre: "Array", valores: m.leerArray },
          { nombre: "Lista", valores: m.leerLista, foco: true },
        ],
      },
      codigo: [
        "a[i]                 # una cuenta",
        "nodo_en(lista, i)    # i saltos",
      ],
    },
    {
      texto: `Insertar en la posición i sin tener el nodo: la lista paga por llegar, y el array por correr lo que queda detrás. Por eso se cruzan cerca de la mitad, y desde la posición ${cruce} gana el array. Decir «insertar en una lista es O(1)» sin esa condición es la confusión más frecuente del tema.`,
      fila: 3,
      predice: {
        enunciado: `con ${N} valores, ¿en qué zona de la lista empieza a ganar el array al insertar?`,
        respuesta: "mitad",
        opciones: OPCIONES([
          ["inicio", "Cerca del inicio"],
          ["mitad", "Pasada la mitad"],
          ["nunca", "Nunca gana"],
        ]),
        pista:
          "El array corre lo que queda detrás de i; la lista recorre lo que queda delante.",
      },
      medida: {
        ...posicion,
        series: [
          { nombre: "Array", valores: m.insertarArray },
          { nombre: "Lista", valores: m.insertarLista, foco: true },
        ],
      },
      codigo: [
        "# lista: O(i) en llegar + O(1) en enlazar",
        "n ← nodo_en(lista, i − 1)",
        "insertar_tras(n, x)",
      ],
    },
    {
      texto:
        "Insertar al inicio, en una posición fija, con listas cada vez más largas: el array corre todo, y la lista cambia dos enlaces.",
      fila: 1,
      medida: {
        ...tamano,
        series: [
          { nombre: "Array", valores: t.inicioArray },
          { nombre: "Lista", valores: t.inicioLista, foco: true },
        ],
      },
      codigo: ["al_inicio(l, x)      # dos enlaces"],
    },
    {
      texto:
        "Con el nodo en la mano la posición deja de importar: dos enlaces, siempre. Enlazar es barato si ya tienes el nodo; llegar a él no lo es. Un array no tiene nodos, por eso esa fila no aplica.",
      fila: 2,
      medida: {
        ...posicion,
        series: [
          { nombre: "Lista, sin tener el nodo", valores: m.insertarLista },
          { nombre: "Lista, con el nodo", valores: m.conNodo, foco: true },
        ],
      },
      codigo: ["insertar_tras(n, x)  # sin llegar"],
    },
    {
      texto:
        "De ahí sale algo más: la búsqueda binaria no sirve en una lista. Necesita saltar al medio en O(1), y aquí llegar al medio cuesta n/2 saltos. Con 1.600 valores, el array mira 11 posiciones. Esa es la cuenta real de cada búsqueda.",
      medida: {
        ...tamano,
        series: [
          { nombre: "Array", valores: b.array },
          { nombre: "Lista", valores: b.lista, foco: true },
        ],
      },
      codigo: [
        "medio ← (lo + hi) / 2",
        "mirar la posición medio   # O(1) o O(i)",
      ],
    },
  ];
}

function pasosDoble(): PasoCosto[] {
  const m = medirExtremos(TAMANOS);
  const base = {
    forma: "linea" as const,
    eje: TAMANOS,
    ejeNombre: "n, el largo de la lista",
  };
  const serie = (simple: readonly number[], doble: readonly number[]) => ({
    ...base,
    series: [
      { nombre: "Simple con cola", valores: simple, foco: true },
      { nombre: "Doble", valores: doble },
    ],
  });
  return [
    {
      texto: "Agregar al final: la cola basta. No hace falta el enlace doble.",
      fila: 0,
      medida: serie(m.finalSimple, m.finalDoble),
      codigo: ["l.cola.siguiente ← nuevo", "l.cola ← nuevo"],
    },
    {
      texto: "Borrar el primero: la cabeza basta.",
      fila: 1,
      medida: serie(m.primeroSimple, m.primeroDoble),
      codigo: ["l.cabeza ← l.cabeza.siguiente"],
    },
    {
      texto:
        "Borrar el último: la lista simple recorre todo para hallar al penúltimo. La cola te da el último, no el penúltimo.",
      fila: 2,
      predice: {
        enunciado:
          "si la lista crece al doble, ¿cuánto cuesta borrar el último en la lista simple?",
        respuesta: "doble",
        opciones: OPCIONES([
          ["igual", "Lo mismo"],
          ["doble", "El doble"],
        ]),
        pista: "Hay que caminar hasta el penúltimo desde la cabeza.",
      },
      medida: serie(m.borrarUltimoSimple, m.borrarUltimoDoble),
      codigo: ["mientras p.siguiente ≠ l.cola:", "    p ← p.siguiente"],
    },
    {
      texto:
        "Borrar un nodo que ya tienes: dos asignaciones en la doble, sin recorrer nada. Es la pieza de una caché LRU. El precio es un enlace más en cada nodo.",
      fila: 3,
      medida: serie(m.borrarNodoSimple, m.borrarNodoDoble),
      codigo: [
        "n.anterior.siguiente ← n.siguiente",
        "n.siguiente.anterior ← n.anterior",
      ],
    },
  ];
}

function pasosElegir(): PasoCosto[] {
  const n = 1000;
  const m = medirUsos(n, 200);
  const duelo = (u: { array: number; lista: number }, foco: "a" | "l") => ({
    forma: "barras" as const,
    eje: ["Array", "Lista"],
    ejeNombre: "operaciones en total",
    series: [
      {
        nombre: "Operaciones",
        valores: [u.array, u.lista],
        foco: foco === "a" || foco === "l",
      },
    ],
  });
  const eleccion = OPCIONES([
    ["array", "Array"],
    ["lista", "Lista"],
    ["igual", "Empatan"],
  ]);
  return [
    {
      texto: `200 lecturas en posiciones al azar de ${n} valores. Array: ${m.lecturas.array} operaciones. Lista: ${m.lecturas.lista.toLocaleString("es")} saltos.`,
      fila: 0,
      predice: {
        enunciado: "200 lecturas por posición: ¿quién hace menos operaciones?",
        respuesta: "array",
        opciones: eleccion,
        pista: "Cada lectura en la lista parte de la cabeza.",
      },
      medida: duelo(m.lecturas, "a"),
      codigo: ["repetir 200 veces:", "    leer la posición i"],
    },
    {
      texto: `200 inserciones en sitios al azar, con cada nodo ya en la mano. Array: ${m.insercionesConNodo.array.toLocaleString("es")} valores corridos. Lista: ${m.insercionesConNodo.lista} enlaces.`,
      fila: 1,
      predice: {
        enunciado:
          "200 inserciones en medio, con el nodo ya en la mano: ¿quién hace menos?",
        respuesta: "lista",
        opciones: eleccion,
        pista: "Con el nodo en la mano, la lista no recorre.",
      },
      medida: duelo(m.insercionesConNodo, "l"),
      codigo: ["repetir 200 veces:", "    insertar_tras(n, x)"],
    },
    {
      texto: `Recorrer ${n} valores: ${m.recorrer.array} operaciones en cada uno. La tabla dice empate, y aun así el array es mucho más rápido en la práctica. El siguiente paso muestra por qué.`,
      fila: 2,
      predice: {
        enunciado:
          "recorrer todo de principio a fin: ¿quién hace menos operaciones?",
        respuesta: "igual",
        opciones: eleccion,
        pista: "Los dos visitan cada valor una vez.",
      },
      medida: duelo(m.recorrer, "a"),
      codigo: ["para cada valor:", "    visitar"],
    },
  ];
}

export type CapituloCosto = "array" | "doble" | "elegir";

export const guionCosto = (capitulo: CapituloCosto): PasoCosto[] =>
  ({ array: pasosArray, doble: pasosDoble, elegir: pasosElegir })[capitulo]();
