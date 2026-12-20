export interface Pregunta {
  enunciado: string;
  respuesta: string | number;
  opciones?: readonly { valor: string | number; etiqueta: string }[];
  pista: string;
}

export interface Item {
  id: number;
  precio: number;
}

export interface Foto {
  items: readonly Item[];
  total: number;
}

export type ReglaId = "orden" | "total";

export interface Regla {
  id: ReglaId;
  cumple: boolean;
  detalle: string;
  par?: readonly [number, number] | undefined;
}

export const REGLAS: Readonly<Record<ReglaId, string>> = {
  orden: "cada precio ≤ el siguiente",
  total: "total = suma de precios",
};

export const suma = (items: readonly Item[]) =>
  items.reduce((s, x) => s + x.precio, 0);

export function comprobar(f: Foto): Regla[] {
  const k = f.items.findIndex(
    (x, i) => i > 0 && f.items[i - 1]!.precio > x.precio,
  );
  const a = f.items[k - 1];
  const b = f.items[k];
  const real = suma(f.items);
  return [
    a && b
      ? {
          id: "orden",
          cumple: false,
          detalle: `${a.precio} > ${b.precio}, en las posiciones ${k - 1} y ${k}`,
          par: [a.id, b.id],
        }
      : {
          id: "orden",
          cumple: true,
          detalle: f.items.map((x) => x.precio).join(" ≤ ") || "no hay precios",
        },
    {
      id: "total",
      cumple: f.total === real,
      detalle: `${f.total} ${f.total === real ? "=" : "≠"} ${real}`,
    },
  ];
}

export const todoBien = (f: Foto) => comprobar(f).every((r) => r.cumple);

export type Operacion =
  | { op: "agregar"; precio: number }
  | { op: "importar"; precio: number }
  | { op: "quitar"; pos: number }
  | { op: "rebajar"; pos: number; cuanto: number }
  | { op: "vaciar" }
  | { op: "buscar"; precio: number }
  | { op: "leer" }
  | { op: "sumar" };

export function nombreOp(o: Operacion): string {
  if (o.op === "agregar" || o.op === "importar" || o.op === "buscar")
    return `${o.op}(${o.precio})`;
  if (o.op === "quitar") return `quitar(${o.pos})`;
  if (o.op === "rebajar") return `rebajar(${o.pos}, ${o.cuanto})`;
  if (o.op === "leer") return "leer_total()";
  if (o.op === "sumar") return "sumar_todo()";
  return "vaciar()";
}

export interface Fallos {
  quitarSinRestar?: boolean;
  agregarAlFinal?: boolean;
  rebajarSinMover?: boolean;
  agregarLargo?: boolean;
}

export type Fase =
  | "inicio"
  | "mira"
  | "para"
  | "coloca"
  | "borra"
  | "mueve"
  | "suma"
  | "olvida"
  | "lee"
  | "encuentra"
  | "no-esta"
  | "rechaza"
  | "comprueba";

export interface Crudo {
  fase: Fase;
  texto: string;
  foto: Foto;
  foco?: readonly number[] | undefined;
  mirados?: number | undefined;
  acumulado?: number | undefined;
}

export const CAPACIDAD = 8;

export class Carrito {
  items: Item[] = [];
  total = 0;
  fallos: Fallos;
  private siguiente = 1;
  conteo = { miradas: 0, escriturasTotal: 0 };

  constructor(fallos: Fallos = {}) {
    this.fallos = fallos;
  }

  static desde(precios: readonly number[], fallos: Fallos = {}) {
    const c = new Carrito(fallos);
    c.items = precios.map((precio) => ({ id: c.siguiente++, precio }));
    c.total = precios.reduce((s, p) => s + p, 0);
    return c;
  }

  get precios() {
    return this.items.map((x) => x.precio);
  }

  foto(): Foto {
    return { items: this.items.map((x) => ({ ...x })), total: this.total };
  }

  private escribirTotal(valor: number) {
    this.total = valor;
    this.conteo.escriturasTotal++;
  }

  sumarTodo() {
    let s = 0;
    for (const x of this.items) {
      s += x.precio;
      this.conteo.miradas++;
    }
    return s;
  }

  ejecutar(o: Operacion, detalle = false, sinRegla = false): Crudo[] {
    switch (o.op) {
      case "agregar":
        return this.agregar(o.precio);
      case "importar":
        return this.importar(o.precio);
      case "quitar":
        return this.quitar(o.pos);
      case "rebajar":
        return this.rebajar(o.pos, o.cuanto);
      case "vaciar":
        return this.vaciar();
      case "buscar":
        return this.buscar(o.precio, detalle, sinRegla);
      case "leer":
        return [
          {
            fase: "lee",
            texto: `Lee total, ya guardado: ${this.total}. Un solo paso.`,
            foto: this.foto(),
            mirados: 1,
          },
        ];
      case "sumar":
        return this.sumar();
    }
  }

  private lleno(): Crudo[] | undefined {
    if (this.items.length < CAPACIDAD) return undefined;
    return [
      {
        fase: "rechaza",
        texto: `En este carrito caben ${CAPACIDAD} precios: no se agrega nada.`,
        foto: this.foto(),
      },
    ];
  }

  private alFinal(precio: number, texto: string): Crudo[] {
    const nuevo = { id: this.siguiente++, precio };
    this.items.push(nuevo);
    return [{ fase: "coloca", texto, foto: this.foto(), foco: [nuevo.id] }];
  }

  private sumarAlTotal(precio: number): Crudo {
    const antes = this.total;
    this.escribirTotal(antes + precio);
    return {
      fase: "suma",
      texto: `Ahora el otro dato: total pasa de ${antes} a ${this.total}.`,
      foto: this.foto(),
    };
  }

  agregar(precio: number): Crudo[] {
    const lleno = this.lleno();
    if (lleno) return lleno;
    const sinMirar =
      this.fallos.agregarAlFinal ||
      (this.fallos.agregarLargo && this.items.length >= 4);
    if (sinMirar)
      return [
        ...this.alFinal(precio, `Pone ${precio} al final, sin mirar a nadie.`),
        this.sumarAlTotal(precio),
      ];
    const p = this.items.findIndex((x) => x.precio > precio);
    const lugar = p < 0 ? this.items.length : p;
    const vecino = this.items[lugar];
    const pasos: Crudo[] = [
      {
        fase: "mira",
        texto: vecino
          ? `Busca su lugar: ${vecino.precio} es el primer precio mayor que ${precio}.`
          : `Busca su lugar: ningún precio es mayor que ${precio}, así que va al final.`,
        foto: this.foto(),
        foco: vecino ? [vecino.id] : [],
      },
    ];
    const nuevo = { id: this.siguiente++, precio };
    this.items.splice(lugar, 0, nuevo);
    pasos.push({
      fase: "coloca",
      texto: `Mete ${precio} en la posición ${lugar}. Los mayores se corren uno a la derecha.`,
      foto: this.foto(),
      foco: [nuevo.id],
    });
    pasos.push(this.sumarAlTotal(precio));
    return pasos;
  }

  importar(precio: number): Crudo[] {
    const lleno = this.lleno();
    if (lleno) return lleno;
    return [
      ...this.alFinal(precio, `Pone ${precio} al final, sin mirar.`),
      this.sumarAlTotal(precio),
    ];
  }

  private fuera(pos: number): Crudo[] {
    return [
      {
        fase: "rechaza",
        texto: `No hay posición ${pos} en este carrito: no se hace nada.`,
        foto: this.foto(),
      },
    ];
  }

  quitar(pos: number): Crudo[] {
    const x = this.items[pos];
    if (!x) return this.fuera(pos);
    if (this.fallos.quitarSinRestar) {
      this.items.splice(pos, 1);
      return [
        {
          fase: "borra",
          texto: `Borra el ${x.precio} de la lista.`,
          foto: this.foto(),
        },
        {
          fase: "olvida",
          texto: `Y termina. Nadie tocó total: sigue en ${this.total}.`,
          foto: this.foto(),
        },
      ];
    }
    const antes = this.total;
    this.escribirTotal(antes - x.precio);
    const pasos: Crudo[] = [
      {
        fase: "suma",
        texto: `Primero resta: total pasa de ${antes} a ${this.total}. El ${x.precio} aún está, por eso se puede leer.`,
        foto: this.foto(),
        foco: [x.id],
      },
    ];
    this.items.splice(pos, 1);
    pasos.push({
      fase: "borra",
      texto: `Ahora borra el ${x.precio}. Los dos datos vuelven a coincidir.`,
      foto: this.foto(),
    });
    return pasos;
  }

  rebajar(pos: number, cuanto: number): Crudo[] {
    const x = this.items[pos];
    if (!x) return this.fuera(pos);
    if (cuanto <= 0 || cuanto >= x.precio)
      return [
        {
          fase: "rechaza",
          texto: `Un precio de ${x.precio} no se puede rebajar en ${cuanto}: no se hace nada.`,
          foto: this.foto(),
        },
      ];
    x.precio -= cuanto;
    if (this.fallos.rebajarSinMover) {
      return [
        {
          fase: "mueve",
          texto: `Baja el precio a ${x.precio} y lo deja en su sitio, sin mirar a los vecinos.`,
          foto: this.foto(),
          foco: [x.id],
        },
        this.sumarAlTotal(-cuanto),
      ];
    }
    this.items.splice(pos, 1);
    const p = this.items.findIndex((y) => y.precio > x.precio);
    this.items.splice(p < 0 ? this.items.length : p, 0, x);
    return [
      {
        fase: "mueve",
        texto: `Baja el precio a ${x.precio} y lo lleva a su lugar.`,
        foto: this.foto(),
        foco: [x.id],
      },
      this.sumarAlTotal(-cuanto),
    ];
  }

  vaciar(): Crudo[] {
    this.items = [];
    const pasos: Crudo[] = [
      { fase: "borra", texto: "Borra todos los precios.", foto: this.foto() },
    ];
    this.escribirTotal(0);
    pasos.push({
      fase: "suma",
      texto: "Y pone total en 0. Sin esta línea, total mentiría.",
      foto: this.foto(),
    });
    return pasos;
  }

  buscar(precio: number, detalle: boolean, sinRegla: boolean): Crudo[] {
    const pasos: Crudo[] = [];
    let mirados = 0;
    for (const x of this.items) {
      mirados++;
      this.conteo.miradas++;
      if (x.precio === precio)
        return [
          ...pasos,
          {
            fase: "encuentra",
            texto: `Ahí está: ${precio}, tras mirar ${mirados} ${mirados === 1 ? "casilla" : "casillas"}.`,
            foto: this.foto(),
            foco: [x.id],
            mirados,
          },
        ];
      if (!sinRegla && x.precio > precio)
        return [
          ...pasos,
          {
            fase: "para",
            texto: `${x.precio} ya es mayor que ${precio}. Como todo lo que sigue es mayor, para aquí: «no está».`,
            foto: this.foto(),
            foco: [x.id],
            mirados,
          },
        ];
      if (detalle)
        pasos.push({
          fase: "mira",
          texto: `Mira ${x.precio}: no es ${precio}. Sigue.`,
          foto: this.foto(),
          foco: [x.id],
          mirados,
        });
    }
    pasos.push({
      fase: "no-esta",
      texto: `Miró ${mirados} ${mirados === 1 ? "casilla" : "casillas"} y no está.`,
      foto: this.foto(),
      mirados,
    });
    return pasos;
  }

  private sumar(): Crudo[] {
    const pasos: Crudo[] = [];
    let s = 0;
    this.items.forEach((x, k) => {
      s += x.precio;
      this.conteo.miradas++;
      pasos.push({
        fase: "mira",
        texto: `Suma ${x.precio}: van ${s}.`,
        foto: this.foto(),
        foco: [x.id],
        mirados: k + 1,
        acumulado: s,
      });
    });
    return pasos;
  }
}

export function leerPrecio(texto: string): number | undefined {
  const t = texto.trim();
  if (!/^\d{1,2}$/.test(t)) return undefined;
  const n = Number(t);
  return n >= 1 ? n : undefined;
}
