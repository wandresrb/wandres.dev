export const MEMORIA = 32;
const PRIMERA = 100;

export type Valor = number | string;

export const direccion = (celda: number) => PRIMERA + celda;

export interface Celda {
  valor: Valor | null;
  bloque: number | null;
}

export type TipoBloque = "vector" | "nuevo" | "otro" | "liberado";

export interface Bloque {
  id: number;
  base: number;
  tam: number;
  nombre: string;
  tipo: TipoBloque;
}

export interface Referencia {
  nombre: string;
  celda: number;
  colgando: boolean;
}

export interface FilaTraza {
  valor: Valor;
  lleno: boolean;
  capacidad: number;
  copias: number;
  longitud: number;
}

export interface Foto {
  celdas: Celda[];
  bloques: Bloque[];
  base: number | null;
  longitud: number;
  capacidad: number;
  copias: number;
  realocaciones: number;
  ilegales: number;
  referencias: Referencia[];
  registro: FilaTraza[];
}

export interface Pregunta {
  enunciado: string;
  respuesta: string | number;
  opciones?: readonly { valor: string | number; etiqueta: string }[];
  pista: string;
}

export type Fase =
  | "inicio"
  | "mira"
  | "escribe"
  | "bloqueado"
  | "extiende"
  | "reserva"
  | "copia"
  | "referencia"
  | "libera"
  | "sin-memoria"
  | "quita"
  | "toma"
  | "lee"
  | "otro";

export interface Vuelo {
  de: number;
  a: number;
  valor: Valor | null;
}

export interface Paso {
  fase: Fase;
  op?: Operacion["op"];
  texto: string;
  foto: Foto;
  foco?: number[];
  peligro?: number[];
  vuelos?: Vuelo[];
  lectura?: { referencia?: Valor | null; indice?: Valor | null };
  predice?: Pregunta | undefined;
}

export type Operacion =
  | {
      op: "agregar";
      valor: Valor;
      pregunta?: "celda" | "copia" | "reserva";
    }
  | { op: "quitar" }
  | { op: "referencia"; i: number }
  | { op: "mirar-referencia" }
  | {
      op: "leer-referencia";
      opciones?: readonly { valor: string | number; etiqueta: string }[];
    }
  | { op: "leer-indice"; i: number }
  | { op: "otro"; valor: Valor };

export interface Opciones {
  capacidad: number;
  valores?: readonly Valor[];
  otros?: readonly { base: number; valores: readonly Valor[] }[];
  crece?: (capacidad: number) => number;
  compacto?: boolean;
  extender?: boolean;
  fija?: boolean;
  sinCopiar?: boolean;
  orden?: "seguro" | "liberar-primero" | "pisar-referencia";
}

const alineacion = (tam: number) =>
  tam >= 8 ? 8 : tam >= 4 ? 4 : tam >= 2 ? 2 : 1;

export class Vector {
  private celdas: Celda[] = Array.from({ length: MEMORIA }, () => ({
    valor: null,
    bloque: null,
  }));
  private bloques: Bloque[] = [];
  private proximo = 0;
  private letra = 0;
  private bloque: Bloque | undefined;
  private base: number | null = 0;
  private longitud = 0;
  private capacidad: number;
  private copias = 0;
  private realocaciones = 0;
  private ilegales = 0;
  private referencia: { nombre: string; celda: number } | undefined;
  private registro: FilaTraza[] = [];

  constructor(private readonly o: Opciones) {
    for (const { base, valores } of o.otros ?? []) {
      const b = this.marcar(base, valores.length, "otros datos", "otro");
      valores.forEach((valor, i) => {
        this.celdas[b.base + i]!.valor = valor;
      });
    }
    this.capacidad = o.capacidad;
    const nombre = this.nombreDeBloque();
    this.bloque = this.reservar(o.capacidad, nombre, "vector");
    if (!this.bloque) throw new Error("La memoria no alcanza para el vector");
    this.base = this.bloque.base;
    for (const valor of o.valores ?? []) {
      this.celdas[this.base + this.longitud]!.valor = valor;
      this.longitud++;
    }
  }

  private nombreDeBloque() {
    return `bloque ${String.fromCharCode(65 + this.letra++)}`;
  }

  private marcar(base: number, tam: number, nombre: string, tipo: TipoBloque) {
    const b: Bloque = { id: this.proximo++, base, tam, nombre, tipo };
    this.bloques = this.bloques.filter(
      (x) =>
        x.tipo !== "liberado" || x.base >= base + tam || x.base + x.tam <= base,
    );
    this.bloques.push(b);
    for (let c = base; c < base + tam; c++) this.celdas[c]!.bloque = b.id;
    return b;
  }

  private reservar(tam: number, nombre: string, tipo: TipoBloque) {
    const salto = alineacion(tam);
    for (let b = 0; b + tam <= MEMORIA; b += salto) {
      const libre = this.celdas
        .slice(b, b + tam)
        .every((c) => c.bloque === null);
      if (!libre) continue;
      const nuevo = this.marcar(b, tam, nombre, tipo);
      if (tipo !== "otro")
        for (let c = b; c < b + tam; c++) this.celdas[c]!.valor = null;
      return nuevo;
    }
    return undefined;
  }

  private liberar(b: Bloque) {
    b.tipo = "liberado";
    for (let c = b.base; c < b.base + b.tam; c++) this.celdas[c]!.bloque = null;
  }

  private celdaViva(c: number) {
    return (
      this.base !== null && c >= this.base && c < this.base + this.longitud
    );
  }

  foto(): Foto {
    return {
      celdas: this.celdas.map((c) => ({ ...c })),
      bloques: this.bloques.map((b) => ({ ...b })),
      base: this.base,
      longitud: this.longitud,
      capacidad: this.capacidad,
      copias: this.copias,
      realocaciones: this.realocaciones,
      ilegales: this.ilegales,
      referencias: this.referencia
        ? [
            {
              ...this.referencia,
              colgando: !this.celdaViva(this.referencia.celda),
            },
          ]
        : [],
      registro: this.registro.map((f) => ({ ...f })),
    };
  }

  inicio(texto: string): Paso {
    return { fase: "inicio", texto, foto: this.foto() };
  }

  private realocar(
    pasos: Paso[],
    pregunta: boolean,
    viejo: Bloque,
    base: number,
  ) {
    const anterior = this.capacidad;
    if (this.o.fija) {
      pasos.push({
        fase: "sin-memoria",
        texto: `Las ${anterior} celdas se acabaron y este array no puede crecer. El valor nuevo no entra: el programa falla.`,
        foto: this.foto(),
      });
      return false;
    }
    const nueva = (this.o.crece ?? ((c) => c * 2))(anterior);
    const detras = Array.from(
      { length: nueva - anterior },
      (_, i) => base + anterior + i,
    );
    const ocupadas = detras.filter(
      (c) => c >= MEMORIA || this.celdas[c]!.bloque !== null,
    );
    if (this.o.extender && ocupadas.length === 0) {
      viejo.tam = nueva;
      for (const c of detras) this.celdas[c]!.bloque = viejo.id;
      this.capacidad = nueva;
      pasos.push({
        fase: "extiende",
        texto: `Detrás del bloque hay ${nueva - anterior} celdas libres: el bloque se extiende donde está. Cero copias.`,
        foto: this.foto(),
        foco: detras,
      });
      return true;
    }
    if (!this.o.compacto)
      pasos.push({
        fase: "bloqueado",
        texto: ocupadas.length
          ? `El bloque no puede crecer donde está: la celda ${direccion(ocupadas[0]!)}, justo detrás, es de otro dato.`
          : `Detrás hay sitio por ahora, pero no se puede contar con eso. El vector se muda.`,
        foto: this.foto(),
        ...(ocupadas.length ? { peligro: ocupadas } : {}),
      });
    const nuevo = this.reservar(nueva, this.nombreDeBloque(), "nuevo");
    if (!nuevo && this.o.orden === "pisar-referencia") {
      this.base = null;
      this.bloque = undefined;
      pasos.push({
        fase: "sin-memoria",
        texto: `La reserva falló y su resultado, «nada», ya pisó v.datos. Nadie sabe dónde están los ${this.longitud} valores: el vector se perdió.`,
        foto: this.foto(),
        peligro: Array.from({ length: anterior }, (_, i) => base + i),
      });
      return false;
    }
    if (!nuevo) {
      pasos.push({
        fase: "sin-memoria",
        texto: `No hay ${nueva} celdas seguidas libres: la reserva falla. El vector sigue en su bloque, entero, porque aún no se tocó nada.`,
        foto: this.foto(),
        foco: Array.from({ length: anterior }, (_, i) => base + i),
      });
      return false;
    }
    pasos.push({
      fase: "reserva",
      texto: `Se reserva un bloque de ${nueva} celdas en otra parte. Ahora el vector ocupa dos bloques a la vez.`,
      foto: this.foto(),
      foco: Array.from({ length: nueva }, (_, i) => nuevo.base + i),
      ...(pregunta
        ? {
            predice: {
              enunciado: `el bloque viejo tiene ${anterior} celdas. ¿Cuántas pide el nuevo?`,
              respuesta: nueva,
              opciones: [anterior + 1, nueva, nueva * 2].map((v) => ({
                valor: v,
                etiqueta: String(v),
              })),
              pista: `Este vector duplica: ${anterior} por 2.`,
            },
          }
        : {}),
    });
    return this.mudar(pasos, viejo, nuevo, base, anterior, nueva);
  }

  private mudar(
    pasos: Paso[],
    viejo: Bloque,
    nuevo: Bloque,
    base: number,
    anterior: number,
    nueva: number,
  ) {
    const primero = this.o.orden === "liberar-primero";
    if (primero) {
      this.liberar(viejo);
      pasos.push({
        fase: "libera",
        texto: `Aquí está el error: el bloque viejo se libera antes de copiar. Sus valores aún no están a salvo.`,
        foto: this.foto(),
        peligro: Array.from({ length: anterior }, (_, i) => base + i),
      });
    }
    this.copiar(pasos, base, nuevo.base, primero);
    this.base = nuevo.base;
    this.capacidad = nueva;
    this.bloque = nuevo;
    nuevo.tipo = "vector";
    this.realocaciones++;
    const ajeno = this.foto().referencias[0]?.colgando;
    if (primero || this.o.compacto) {
      if (!primero) this.liberar(viejo);
      pasos.push({
        fase: "referencia",
        texto: primero
          ? `El vector apunta al bloque nuevo. Funcionó por suerte: ${anterior} lecturas tocaron memoria que ya no era suya.`
          : `El vector apunta al bloque nuevo y el viejo se libera.${ajeno ? " r sigue apuntando al bloque viejo." : ""}`,
        foto: this.foto(),
      });
      return true;
    }
    pasos.push({
      fase: "referencia",
      texto: `El vector cambia de dirección y ahora apunta al bloque nuevo. Su capacidad es ${nueva}.`,
      foto: this.foto(),
      foco: [nuevo.base],
    });
    this.liberar(viejo);
    pasos.push({
      fase: "libera",
      texto: `El bloque viejo se libera: esa memoria vuelve al sistema y sirve para cualquier otra cosa.${ajeno ? " r no se enteró." : ""}`,
      foto: this.foto(),
      foco: Array.from({ length: anterior }, (_, i) => base + i),
    });
    return true;
  }

  private copiar(pasos: Paso[], de: number, a: number, ilegal: boolean) {
    if (this.o.sinCopiar) {
      pasos.push({
        fase: "copia",
        texto: `Aquí está el error: se saltó la copia. El bloque nuevo no tiene los valores.`,
        foto: this.foto(),
        foco: Array.from({ length: this.longitud }, (_, i) => a + i),
      });
      return;
    }
    const vuelos: Vuelo[] = [];
    for (let i = 0; i < this.longitud; i++) {
      const valor = this.celdas[de + i]!.valor;
      this.celdas[a + i]!.valor = valor;
      this.copias++;
      if (ilegal) this.ilegales++;
      const vuelo = { de: de + i, a: a + i, valor };
      vuelos.push(vuelo);
      if (!this.o.compacto)
        pasos.push({
          fase: "copia",
          texto: ilegal
            ? `Copia v[${i}] leyendo una celda que ya no es del vector.`
            : `Copia v[${i}] = ${valor} a la misma posición del bloque nuevo.`,
          foto: this.foto(),
          vuelos: [vuelo],
          foco: [a + i],
          ...(ilegal ? { peligro: [de + i] } : {}),
        });
    }
    if (this.o.compacto)
      pasos.push({
        fase: "copia",
        texto:
          this.longitud === 1
            ? `Copia su único valor a la misma posición.`
            : `Copia los ${this.longitud} valores, uno por uno, a las mismas posiciones.`,
        foto: this.foto(),
        vuelos,
      });
  }

  private agregar(o: Extract<Operacion, { op: "agregar" }>): Paso[] {
    if (this.base === null || !this.bloque)
      return [
        {
          fase: "sin-memoria",
          texto: `El vector perdió su bloque: ya no hay dónde escribir.`,
          foto: this.foto(),
        },
      ];
    const pasos: Paso[] = [];
    const lleno = this.longitud === this.capacidad;
    const destino = this.base + this.longitud;
    const copiasAntes = this.copias;
    pasos.push({
      fase: "mira",
      texto: lleno
        ? `longitud = capacidad = ${this.capacidad}: no queda ninguna celda reservada libre.`
        : `longitud ${this.longitud} es menor que capacidad ${this.capacidad}: la celda ${direccion(destino)} está reservada y libre.`,
      foto: this.foto(),
      ...(lleno ? {} : { foco: [destino] }),
      ...(o.pregunta === "celda"
        ? {
            predice: {
              enunciado: `¿en qué celda se escribe ${o.valor}? Tócala.`,
              respuesta: destino,
              pista: `Los valores van seguidos: mira dónde termina la longitud.`,
            },
          }
        : {}),
      ...(o.pregunta === "copia"
        ? {
            predice: {
              enunciado: `¿agregar ${o.valor} copia valores?`,
              respuesta: lleno ? "copia" : "no",
              opciones: [
                { valor: "copia", etiqueta: "Sí, copia" },
                { valor: "no", etiqueta: "No, hay sitio" },
              ],
              pista: `Compara la longitud con la capacidad.`,
            },
          }
        : {}),
    });
    if (lleno) {
      const ok = this.realocar(
        pasos,
        o.pregunta === "reserva",
        this.bloque,
        this.base,
      );
      if (!ok) return pasos;
    }
    const celda = this.base + this.longitud;
    this.celdas[celda]!.valor = o.valor;
    this.longitud++;
    this.registro.push({
      valor: o.valor,
      lleno,
      capacidad: this.capacidad,
      copias: this.copias - copiasAntes,
      longitud: this.longitud,
    });
    pasos.push({
      fase: "escribe",
      texto: lleno
        ? `Ya hay sitio: ${o.valor} se escribe en la celda ${direccion(celda)} y la longitud sube a ${this.longitud}.`
        : `${o.valor} se escribe en la celda ${direccion(celda)} y la longitud sube a ${this.longitud}. Cero copias.`,
      foto: this.foto(),
      foco: [celda],
    });
    return pasos;
  }

  private quitar(): Paso[] {
    if (this.base === null || this.longitud === 0)
      return [
        {
          fase: "quita",
          texto: `El vector está vacío: no hay nada que quitar.`,
          foto: this.foto(),
        },
      ];
    this.longitud--;
    const celda = this.base + this.longitud;
    this.celdas[celda]!.valor = null;
    return [
      {
        fase: "quita",
        texto: `La longitud baja a ${this.longitud}. La capacidad sigue en ${this.capacidad}: el bloque no encoge solo.`,
        foto: this.foto(),
        foco: [celda],
      },
    ];
  }

  private tomar(i: number): Paso[] {
    if (this.base === null || i >= this.longitud)
      return [
        {
          fase: "toma",
          texto: `v[${i}] no existe: agrega un valor primero.`,
          foto: this.foto(),
        },
      ];
    const celda = this.base + i;
    this.referencia = { nombre: "r", celda };
    return [
      {
        fase: "toma",
        texto: `r guarda la dirección de v[${i}]: la celda ${direccion(celda)}. Es un número, y no cambia solo.`,
        foto: this.foto(),
        foco: [celda],
      },
    ];
  }

  private mirarReferencia(): Paso[] {
    const celda = this.referencia?.celda ?? 0;
    return [
      {
        fase: "toma",
        texto: `r sigue guardando la dirección ${direccion(celda)}. Esa celda ya no es del vector: r quedó colgando.`,
        foto: this.foto(),
        peligro: [celda],
        predice: {
          enunciado: `el vector se mudó. ¿A qué celda apunta r ahora? Tócala.`,
          respuesta: celda,
          pista: `r es una dirección guardada. Nadie la cambió.`,
        },
      },
    ];
  }

  private leerReferencia(
    opciones?: readonly { valor: string | number; etiqueta: string }[],
  ): Paso[] {
    if (!this.referencia)
      return [
        {
          fase: "lee",
          texto: `Aún no hay referencia: toma una primero.`,
          foto: this.foto(),
        },
      ];
    const { celda } = this.referencia;
    const valor = this.celdas[celda]!.valor;
    const colgando = this.foto().referencias[0]!.colgando;
    const ajena = this.celdas[celda]!.bloque !== null;
    return [
      {
        fase: "lee",
        texto: !colgando
          ? `r lee ${valor}, y es correcto: el vector sigue en ese bloque.`
          : ajena
            ? `r lee ${valor ?? "basura"}: un dato de otra parte del programa. Nadie avisó del error.`
            : `r lee ${valor ?? "basura"}, pero por casualidad: nadie ha pisado esa celda todavía. Ya no es tuya.`,
        foto: this.foto(),
        ...(colgando ? { peligro: [celda] } : { foco: [celda] }),
        lectura: { referencia: valor },
        ...(opciones
          ? {
              predice: {
                enunciado: `¿qué lee r?`,
                respuesta: String(valor),
                opciones,
                pista: `Mira qué hay escrito ahora en la celda a la que apunta r.`,
              },
            }
          : {}),
      },
    ];
  }

  private leerIndice(i: number): Paso[] {
    if (this.base === null)
      return [
        {
          fase: "lee",
          texto: `El vector perdió su bloque: ya no sabe dónde está v[${i}].`,
          foto: this.foto(),
        },
      ];
    if (i >= this.longitud)
      return [
        {
          fase: "lee",
          texto: `v[${i}] no existe: la longitud es ${this.longitud}.`,
          foto: this.foto(),
        },
      ];
    const celda = this.base + i;
    const valor = this.celdas[celda]!.valor;
    return [
      {
        fase: "lee",
        texto:
          valor === null
            ? `v[${i}] lee basura: el valor nunca se copió a este bloque.`
            : `v[${i}] se calcula con la base de hoy: ${direccion(this.base)} + ${i} = ${direccion(celda)}. Lee ${valor}, el valor correcto.`,
        foto: this.foto(),
        ...(valor === null ? { peligro: [celda] } : { foco: [celda] }),
        lectura: { indice: valor },
      },
    ];
  }

  private otro(valor: Valor): Paso[] {
    const b = this.reservar(1, "otro", "otro");
    if (!b)
      return [
        {
          fase: "sin-memoria",
          texto: `No queda ni una celda libre.`,
          foto: this.foto(),
        },
      ];
    this.celdas[b.base]!.valor = valor;
    return [
      {
        fase: "otro",
        texto: `Otra parte del programa pide una celda. El sistema le da la primera libre, la ${direccion(b.base)}, y escribe ${valor}.`,
        foto: this.foto(),
        foco: [b.base],
      },
    ];
  }

  ejecutar(o: Operacion): Paso[] {
    const pasos = (() => {
      switch (o.op) {
        case "agregar":
          return this.agregar(o);
        case "quitar":
          return this.quitar();
        case "referencia":
          return this.tomar(o.i);
        case "mirar-referencia":
          return this.mirarReferencia();
        case "leer-referencia":
          return this.leerReferencia(o.opciones);
        case "leer-indice":
          return this.leerIndice(o.i);
        case "otro":
          return this.otro(o.valor);
      }
    })();
    return pasos.map((p) => ({ ...p, op: o.op }));
  }
}

export function guion(
  opciones: Opciones,
  operaciones: readonly Operacion[],
  apertura: string,
) {
  const vector = new Vector(opciones);
  return {
    vector,
    pasos: [
      vector.inicio(apertura),
      ...operaciones.flatMap((o) => vector.ejecutar(o)),
    ],
  };
}

export function leerValor(texto: string): number | undefined {
  const t = texto.trim();
  return /^-?\d{1,3}$/.test(t) ? Number(t) : undefined;
}
