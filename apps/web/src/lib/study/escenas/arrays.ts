export interface Pregunta {
  enunciado: string;
  respuesta: string | number;
  opciones?: readonly { valor: string | number; etiqueta: string }[];
  pista: string;
}

const mil = (n: number) => n.toLocaleString("es");

const opciones = (valores: readonly (string | number)[]) =>
  valores.map((v) => ({
    valor: v,
    etiqueta: typeof v === "number" ? mil(v) : v,
  }));

export const TAMANOS = { i32: 4, f64: 8 } as const;
export type Tipo = keyof typeof TAMANOS;

export class Memoria {
  private readonly vista: DataView;

  constructor(readonly bytes: number) {
    this.vista = new DataView(new ArrayBuffer(bytes));
  }

  byte(dir: number) {
    return this.vista.getUint8(dir);
  }

  leer(dir: number, tipo: Tipo) {
    return tipo === "i32"
      ? this.vista.getInt32(dir, true)
      : this.vista.getFloat64(dir, true);
  }

  escribir(dir: number, tipo: Tipo, valor: number) {
    if (tipo === "i32") this.vista.setInt32(dir, valor, true);
    else this.vista.setFloat64(dir, valor, true);
  }

  escribirTexto(dir: number, texto: string) {
    [...texto].forEach((letra, k) =>
      this.vista.setUint8(dir + k, letra.charCodeAt(0)),
    );
  }

  ensuciar(desde: number, hasta: number) {
    let x = desde;
    for (let dir = desde; dir < hasta; dir++) {
      x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff;
      this.vista.setUint8(dir, x >> 16);
    }
  }
}

export class ArrayEnMemoria {
  constructor(
    readonly mem: Memoria,
    readonly base: number,
    readonly tipo: Tipo,
    readonly longitud: number,
  ) {}

  get tamano() {
    return TAMANOS[this.tipo];
  }

  direccion(i: number) {
    return this.base + i * this.tamano;
  }

  leer(i: number) {
    return this.mem.leer(this.direccion(i), this.tipo);
  }
}

export function arrayDeValores(
  base: number,
  tipo: Tipo,
  valores: readonly number[],
  bytes = base + (valores.length + 8) * TAMANOS[tipo],
) {
  const a = new ArrayEnMemoria(new Memoria(bytes), base, tipo, valores.length);
  valores.forEach((v, i) => a.mem.escribir(a.direccion(i), tipo, v));
  return a;
}

export const LECTURAS = 1_000_000;

const lectura = (i: number) =>
  Math.round((190 + 60 * Math.sin(i / 229)) * (1 + (i % 7) / 400)) / 10;

function llenar(a: ArrayEnMemoria) {
  const redondo = a.tipo === "i32";
  for (let i = 0; i < a.longitud; i++) {
    const v = lectura(i);
    a.mem.escribir(a.direccion(i), a.tipo, redondo ? Math.round(v) : v);
  }
  return a;
}

let grande: Memoria | undefined;
const memoriaGrande = () =>
  (grande ??= new Memoria(20_000 + LECTURAS * TAMANOS.f64));

let delSensor: ArrayEnMemoria | undefined;
export const sensor = () =>
  (delSensor ??= llenar(
    new ArrayEnMemoria(new Memoria(2000 + LECTURAS * 8), 2000, "f64", LECTURAS),
  ));

export const arrayDelEstudiante = (tipo: Tipo, base: number) =>
  llenar(new ArrayEnMemoria(memoriaGrande(), base, tipo, LECTURAS));

export interface Acceso {
  operaciones: number;
  producto?: number;
  direccion?: number;
  valor?: number;
  detenido?: boolean;
}

export function accesoC(a: ArrayEnMemoria, i: number): Acceso {
  const producto = i * a.tamano;
  const direccion = a.base + producto;
  return { operaciones: 3, producto, direccion, valor: a.leer(i) };
}

export function accesoRust(a: ArrayEnMemoria, i: number): Acceso {
  if (i >= a.longitud) return { operaciones: 2, detenido: true };
  const c = accesoC(a, i);
  return { ...c, operaciones: c.operaciones + 2 };
}

export type Tono = "normal" | "ajena" | "foco" | "error";

export interface Pieza {
  id: string;
  bytes: number;
  dir?: number;
  valor?: string;
  rotulo?: string;
  tono?: Tono;
  pliegue?: string;
  omitidos?: number;
  letras?: string;
  byteFoco?: number;
  mini?: boolean;
}

export interface Cinta {
  titulo?: string;
  piezas: Pieza[];
}

export interface Salto {
  id: string;
  desde: string;
  hasta: string;
  vivo?: boolean;
  tono?: "error";
}

export interface Estacion {
  nombre: string;
  valor?: string | undefined;
  activa?: boolean;
  error?: boolean;
}

export interface FilaAcceso {
  etiqueta: string;
  cuenta: string;
  direccion: number;
  operaciones: number;
  recorrer: number;
}

export interface Rejilla {
  filas: number;
  columnas: number;
  base: number;
  aplanada: boolean;
  foco?: { f: number; c: number };
  posicion?: number;
  libre?: boolean;
}

export interface Conteo {
  arrayLecturas: number;
  arraySaltos: number;
  listaLecturas: number;
  listaSaltos: number;
}

export type FaseMemoria =
  | "inicio"
  | "mira"
  | "multiplica"
  | "suma"
  | "lee"
  | "compara"
  | "detiene"
  | "fila"
  | "columna"
  | "bytes"
  | "direccion"
  | "aplana"
  | "cae-mal"
  | "sigue"
  | "salta";

export type Programa =
  "leer" | "rejilla" | "c" | "rust" | "lista" | "linea" | "referencias";

export interface PasoMemoria {
  fase: FaseMemoria;
  programa: Programa;
  texto: string;
  predice?: Pregunta | undefined;
  estaciones: Estacion[];
  cintas: Cinta[];
  saltos: Salto[];
  accesos: FilaAcceso[];
  rejilla?: Rejilla | undefined;
  leido?: string | undefined;
  conteo?: Conteo | undefined;
}

const textoDe = (a: ArrayEnMemoria, v: number) =>
  a.tipo === "f64"
    ? v.toLocaleString("es", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })
    : mil(v);

interface OpcionesTira {
  foco?: number | undefined;
  sinValor?: boolean;
  sinDirecciones?: boolean;
  sinRotulos?: boolean;
  soloArray?: boolean;
  leyenda?: (omitidos: number) => string;
  vecino?: (dir: number, i: number) => { rotulo?: string; valor?: string };
}

export function tiraDe(a: ArrayEnMemoria, o: OpcionesTira = {}): Cinta {
  const { foco } = o;
  const pieza = (i: number): Pieza => {
    const dentro = i >= 0 && i < a.longitud;
    const esFoco = i === foco;
    const vecino = dentro ? undefined : o.vecino?.(a.direccion(i), i);
    const oculto = esFoco && o.sinValor;
    const p: Pieza = {
      id: `c${i}`,
      bytes: a.tamano,
      tono: esFoco ? "foco" : dentro ? "normal" : "ajena",
    };
    if (!o.sinDirecciones || i === 0) p.dir = a.direccion(i);
    if (esFoco && o.sinValor) p.tono = dentro ? "normal" : "ajena";
    if (oculto) p.valor = "?";
    else if (dentro) p.valor = textoDe(a, a.leer(i));
    else if (vecino?.valor) p.valor = vecino.valor;
    if (vecino?.rotulo) p.rotulo = vecino.rotulo;
    else if (!o.sinRotulos && dentro) p.rotulo = `a[${mil(i)}]`;
    return p;
  };
  const cabeza = Math.min(a.longitud, 7);
  const cerca = foco === undefined || foco <= cabeza;
  const inicio = o.soloArray ? [] : [-1];
  if (cerca && a.longitud <= 8) {
    const fin = o.soloArray ? a.longitud : Math.max(cabeza, foco ?? 0) + 1;
    return {
      piezas: [...inicio, ...Array.from({ length: fin }, (_, i) => i)].map(
        pieza,
      ),
    };
  }
  const objetivo = foco ?? a.longitud - 1;
  const primeros = a.longitud <= 8 ? a.longitud + 1 : 2;
  const omitidos = objetivo - 1 - primeros;
  const antes = Array.from({ length: primeros }, (_, i) => i).map(pieza);
  const despues = [objetivo - 1, objetivo, objetivo + 1]
    .filter((i) => i >= primeros && (i < a.longitud || a.longitud <= 8))
    .map(pieza);
  return {
    piezas: [
      pieza(-1),
      ...antes,
      ...(omitidos > 0
        ? [
            {
              id: "pliegue",
              bytes: 0,
              omitidos,
              pliegue:
                o.leyenda?.(omitidos) ?? `${mil(omitidos)} valores sin mirar`,
            },
          ]
        : []),
      ...despues,
    ],
  };
}

const estacionesLectura = (
  a: ArrayEnMemoria,
  i: number,
  hasta: 0 | 1 | 2 | 3,
): Estacion[] => {
  const c = accesoC(a, i);
  return [
    {
      nombre: "i × tamaño",
      activa: hasta === 1,
      ...(hasta >= 1
        ? { valor: `${mil(i)} × ${a.tamano} = ${mil(c.producto!)}` }
        : {}),
    },
    {
      nombre: "base + eso",
      activa: hasta === 2,
      ...(hasta >= 2
        ? {
            valor: `${mil(a.base)} + ${mil(c.producto!)} = ${mil(c.direccion!)}`,
          }
        : {}),
    },
    {
      nombre: "valor leído",
      activa: hasta === 3,
      ...(hasta >= 3 ? { valor: textoDe(a, c.valor!) } : {}),
    },
  ];
};

interface OpcionesLectura {
  inicio?: string;
  fin?: string;
  predecir?: Pregunta;
}

export function pasosLectura(
  a: ArrayEnMemoria,
  i: number,
  accesos: readonly FilaAcceso[] = [],
  o: OpcionesLectura = {},
): PasoMemoria[] {
  const c = accesoC(a, i);
  const lejos = i > 7;
  const base = {
    programa: "leer" as const,
    saltos: [],
    accesos: [...accesos],
  };
  const sinLeer = tiraDe(a, { foco: i, sinValor: true });
  const leida = tiraDe(a, { foco: i });
  const nombre = `a[${mil(i)}]`;
  const mira: PasoMemoria = {
    ...base,
    fase: "mira",
    texto:
      o.inicio ??
      `Quieres ${nombre}. El procesador no recorre nada: hace una cuenta.`,
    estaciones: estacionesLectura(a, i, 0),
    cintas: [sinLeer],
  };
  const pregunta: PasoMemoria[] = o.predecir
    ? [
        {
          ...mira,
          predice: o.predecir,
          cintas: [
            tiraDe(a, { foco: i, sinValor: true, sinDirecciones: true }),
          ],
        },
      ]
    : [];
  return [
    ...pregunta,
    ...(o.predecir ? [] : [mira]),
    {
      ...base,
      fase: "multiplica",
      texto: `Cada valor mide ${a.tamano} bytes, así que la posición ${mil(i)} está a ${mil(c.producto!)} bytes de la base.`,
      estaciones: estacionesLectura(a, i, 1),
      cintas: [sinLeer],
    },
    {
      ...base,
      fase: "suma",
      texto: `Sumas la base y ya tienes la dirección: ${mil(c.direccion!)}.`,
      estaciones: estacionesLectura(a, i, 2),
      cintas: [sinLeer],
    },
    {
      ...base,
      fase: "lee",
      texto:
        o.fin ??
        `Una multiplicación, una suma y una lectura: 3 operaciones. No ${lejos ? "miró los valores de en medio" : "miró ninguna celda anterior"}.`,
      estaciones: estacionesLectura(a, i, 3),
      cintas: [leida],
      saltos: [{ id: "s0", desde: "c0", hasta: `c${i}`, vivo: true }],
      accesos: [
        ...accesos,
        {
          etiqueta: nombre,
          cuenta: `${mil(a.base)} + ${mil(i)} × ${a.tamano}`,
          direccion: c.direccion!,
          operaciones: c.operaciones,
          recorrer: i,
        },
      ],
      leido: textoDe(a, c.valor!),
    },
  ];
}

const VALORES = [10, 20, 30, 40, 50];

export function guionTira(): PasoMemoria[] {
  const a = arrayDeValores(1000, "i32", VALORES);
  const b = {
    programa: "leer" as const,
    saltos: [],
    accesos: [],
    estaciones: [
      { nombre: "base" },
      { nombre: "tamaño de cada valor" },
    ] as Estacion[],
  };
  const conDatos: Estacion[] = [
    { nombre: "base", valor: "1000", activa: true },
    { nombre: "tamaño de cada valor", valor: "4 bytes", activa: true },
  ];
  const sueltos = (desde: number, cuantos: number): Pieza[] =>
    Array.from({ length: cuantos }, (_, k) => ({
      id: `b${desde + k}`,
      bytes: 1,
      dir: desde + k,
      tono: "ajena" as const,
    }));
  const tira = tiraDe(a, { sinRotulos: true });
  const f = arrayDeValores(2000, "f64", [1.5, 2.5, 4, 8.5, 16]);
  return [
    {
      ...b,
      fase: "inicio",
      texto:
        "La memoria de la computadora es una fila enorme de casilleros numerados. Cada casillero guarda un byte, y su número es su dirección.",
      cintas: [{ piezas: sueltos(1000, 16) }],
    },
    {
      ...b,
      fase: "inicio",
      texto:
        "Un byte se queda corto para un número. Un entero i32 de Rust ocupa 4 bytes seguidos: este 10 abarca las direcciones de la 1000 a la 1003.",
      cintas: [
        {
          piezas: [
            {
              id: "c0",
              bytes: 4,
              dir: 1000,
              valor: "10",
              tono: "foco",
            },
            ...sueltos(1004, 12),
          ],
        },
      ],
    },
    {
      ...b,
      fase: "inicio",
      texto:
        "Un array es un tramo de esa fila, reservado de una vez. Sus valores van uno al lado del otro, sin huecos, y todos miden lo mismo.",
      cintas: [tira],
    },
    {
      ...b,
      fase: "inicio",
      estaciones: conDatos,
      texto:
        "Dos datos describen el array entero: dónde empieza, la base, y cuánto mide cada valor.",
      cintas: [tira],
    },
    {
      ...b,
      fase: "inicio",
      estaciones: conDatos,
      texto:
        "Si el array se llama a, a[2] significa «el valor de la posición 2». La posición es la distancia desde la base: el primero está a distancia 0, y por eso se cuenta desde 0.",
      cintas: [tiraDe(a, {})],
    },
    {
      ...b,
      fase: "mira",
      estaciones: conDatos,
      texto: "",
      predice: {
        enunciado: "¿en qué dirección empieza a[2]?",
        respuesta: 1008,
        opciones: opciones([1002, 1008, 1012]),
        pista:
          "Hay dos valores antes que él, y cada uno ocupa 4 bytes. Parte de la base.",
      },
      cintas: [tiraDe(a, { sinDirecciones: true })],
    },
    {
      ...b,
      fase: "lee",
      estaciones: conDatos,
      texto:
        "Dos valores de 4 bytes desde la base: 1000 + 2 × 4 = 1008. Nadie tuvo que mirar a[0] ni a[1].",
      cintas: [tiraDe(a, { foco: 2 })],
      saltos: [{ id: "s0", desde: "c0", hasta: "c2", vivo: true }],
    },
    {
      ...b,
      fase: "inicio",
      estaciones: [
        { nombre: "base", valor: "2000" },
        { nombre: "tamaño de cada valor", valor: "8 bytes", activa: true },
      ],
      texto:
        "Con otro tipo cambia el tamaño y nada más. Un f64, un número con decimales, ocupa 8 bytes: el mismo array, en celdas el doble de anchas.",
      cintas: [tiraDe(f, { soloArray: true })],
    },
  ];
}

export function guionLeer(): PasoMemoria[] {
  const a = arrayDeValores(1000, "i32", VALORES);
  const s = sensor();
  const i = 734_219;
  const primera = pasosLectura(a, 3);
  const segunda = pasosLectura(a, 4, primera.at(-1)!.accesos, {
    predecir: {
      enunciado: "con la misma cuenta, ¿en qué dirección está a[4]?",
      respuesta: 1016,
      opciones: opciones([1004, 1016, 1020]),
      pista: "base + i × tamaño, con base 1000, i = 4 y tamaño 4.",
    },
  });
  const tercera = pasosLectura(s, i, segunda.at(-1)!.accesos, {
    predecir: {
      enunciado:
        "este array tiene un millón de lecturas, de 8 bytes cada una. ¿Cuántas operaciones cuesta a[734219]?",
      respuesta: 3,
      opciones: opciones([3, 20, 734_219]),
      pista:
        "La cuenta tiene una multiplicación, una suma y una lectura, sea cual sea la posición.",
    },
    fin: `Las mismas 3 operaciones, y el salto tardó lo mismo que con a[3]. Quedaron ${mil(i - 3)} valores en medio que nadie miró.`,
  });
  const ultimo = tercera.at(-1)!;
  return [
    ...primera,
    ...segunda,
    ...tercera,
    {
      ...ultimo,
      saltos: ultimo.saltos.map((s) => ({ ...s, vivo: false })),
      texto:
        "Mira la tabla: cuesta lo mismo en cualquier posición, con mil o con mil millones de valores. Ese costo fijo se escribe O(1), y vale en el peor caso, porque no hay recorrido.",
    },
  ];
}

export function guionSinLongitud(): PasoMemoria[] {
  const usados = [5, 8, 13, 21, 34, 55];
  const a = new ArrayEnMemoria(new Memoria(2048), 1000, "i32", 8);
  usados.forEach((v, i) => a.mem.escribir(a.direccion(i), "i32", v));
  a.mem.escribir(a.direccion(6), "i32", 7);
  a.mem.escribir(a.direccion(7), "i32", 40);
  const sabe: Estacion[] = [
    { nombre: "base", valor: "1000", activa: true },
    { nombre: "tamaño de cada valor", valor: "4 bytes", activa: true },
  ];
  const b = {
    programa: "leer" as const,
    saltos: [],
    accesos: [],
    estaciones: sabe,
  };
  const tira = tiraDe(a, { soloArray: true });
  const conResto: Cinta = {
    piezas: tira.piezas.map((p, i) =>
      i < usados.length ? p : { ...p, tono: "ajena" as const },
    ),
  };
  return [
    {
      ...b,
      fase: "inicio",
      texto:
        "Ocho celdas reservadas. El programa guardó en ellas algunos valores, y las demás conservan los bytes que ya había.",
      cintas: [tira],
    },
    {
      ...b,
      fase: "mira",
      texto: "",
      cintas: [tira],
      predice: {
        enunciado: "mirando solo la memoria, ¿cuántos valores útiles hay?",
        respuesta: "nadie",
        opciones: [
          { valor: 6, etiqueta: "6" },
          { valor: 8, etiqueta: "8" },
          { valor: "nadie", etiqueta: "No se puede saber" },
        ],
        pista:
          "Todas las celdas tienen bytes. ¿Alguna marca dónde termina lo útil?",
      },
    },
    {
      ...b,
      fase: "inicio",
      texto:
        "No se puede saber: no hay marca de fin, y un 7 viejo se ve igual que un 7 nuevo. El array tampoco recuerda si está ordenado ni si tiene huecos. Solo sabe dónde empieza y cuánto mide cada celda.",
      cintas: [tira],
    },
    {
      ...b,
      fase: "inicio",
      estaciones: [
        ...sabe.map((e) => ({ ...e, activa: false })),
        { nombre: "longitud", valor: "6", activa: true },
      ],
      texto:
        "Todo lo demás lo mantiene el programa. Por eso un array casi siempre va con una variable aparte, la longitud: aquí dice que las dos últimas celdas son restos.",
      cintas: [conResto],
    },
  ];
}

export const PIXEL = { filas: 4, columnas: 6, base: 5000, bytes: 4 };

export function direccionPixel(
  base: number,
  columnas: number,
  bytes: number,
  f: number,
  c: number,
) {
  const saltadas = f * columnas;
  const posicion = saltadas + c;
  return {
    saltadas,
    posicion,
    bytes: posicion * bytes,
    direccion: base + posicion * bytes,
  };
}

const estacionesPixel = (
  columnas: number,
  base: number,
  f: number,
  c: number,
  hasta: 0 | 1 | 2 | 3 | 4,
): Estacion[] => {
  const d = direccionPixel(base, columnas, PIXEL.bytes, f, c);
  const nombres = ["fila × columnas", "+ columna", "× 4 bytes", "base + eso"];
  const valores = [
    `${f} × ${mil(columnas)} = ${mil(d.saltadas)}`,
    `${mil(d.saltadas)} + ${c} = ${mil(d.posicion)}`,
    `${mil(d.posicion)} × 4 = ${mil(d.bytes)}`,
    `${mil(base)} + ${mil(d.bytes)} = ${mil(d.direccion)}`,
  ];
  return nombres.map((nombre, k) => ({
    nombre,
    activa: hasta === k + 1,
    ...(hasta > k ? { valor: valores[k] } : {}),
  }));
};

const pasoRejilla = (
  fase: FaseMemoria,
  texto: string,
  estaciones: Estacion[],
  rejilla: Partial<Rejilla>,
): PasoMemoria => ({
  fase,
  programa: "rejilla",
  texto,
  estaciones,
  cintas: [],
  saltos: [],
  accesos: [],
  rejilla: { ...PIXEL, aplanada: true, ...rejilla },
});

export function pasosPixel(f: number, c: number, libre = false): PasoMemoria[] {
  const { columnas, base } = PIXEL;
  const d = direccionPixel(base, columnas, PIXEL.bytes, f, c);
  const foco = { f, c };
  const e = (h: 1 | 2 | 3 | 4) => estacionesPixel(columnas, base, f, c, h);
  return [
    pasoRejilla(
      "fila",
      `Antes de la fila ${f} hay ${f} ${f === 1 ? "fila entera" : "filas enteras"} de ${columnas} píxeles: ${d.saltadas} píxeles que saltar.`,
      e(1),
      { foco, libre },
    ),
    pasoRejilla(
      "columna",
      `Dentro de su fila, el píxel está en la columna ${c}: es el número ${d.posicion} de la tira, contando desde 0.`,
      e(2),
      { foco, posicion: d.posicion, libre },
    ),
    pasoRejilla(
      "bytes",
      `Cada píxel ocupa 4 bytes: está a ${d.bytes} bytes de la base.`,
      e(3),
      { foco, posicion: d.posicion, libre },
    ),
    pasoRejilla(
      "direccion",
      `Sumas la base: ${mil(d.direccion)}. Dos multiplicaciones y dos sumas, y ninguna fila recorrida.`,
      e(4),
      { foco, posicion: d.posicion, libre },
    ),
  ];
}

export function guionRejilla(): PasoMemoria[] {
  const { columnas, base } = PIXEL;
  const nada = estacionesPixel(columnas, base, 0, 0, 0);
  const grande = estacionesPixel(1920, 0, 2, 3, 4);
  const piezas: Pieza[] = [
    {
      id: "fila0",
      bytes: 0,
      pliegue: "fila 0: 1920 píxeles",
      omitidos: 1920,
    },
    {
      id: "fila1",
      bytes: 0,
      pliegue: "fila 1: 1920 píxeles",
      omitidos: 1920,
    },
    ...[0, 1, 2, 3].map((c): Pieza => ({
      id: `p${c}`,
      bytes: 4,
      rotulo: `2, ${c}`,
      tono: c === 3 ? "foco" : "normal",
      ...(c === 3 ? { dir: 15_372 } : {}),
    })),
    { id: "resto", bytes: 0, pliegue: "lo demás", omitidos: 0 },
  ];
  return [
    pasoRejilla(
      "inicio",
      "Una imagen pequeña: 4 filas de 6 píxeles, y cada píxel ocupa 4 bytes. Parece una tabla con dos dimensiones.",
      nada,
      { aplanada: false },
    ),
    pasoRejilla(
      "aplana",
      "Pero la memoria es una sola fila. La imagen se guarda en un bloque, fila tras fila: al terminar una fila empieza la siguiente.",
      nada,
      {},
    ),
    ...pasosPixel(2, 3),
    {
      ...pasoRejilla(
        "inicio",
        "",
        estacionesPixel(columnas, base, 0, 0, 0),
        {},
      ),
      predice: {
        enunciado:
          "el píxel de la fila 1, columna 2, ¿qué número tiene en la tira, contando desde 0?",
        respuesta: 8,
        opciones: opciones([3, 7, 8, 12]),
        pista: "Antes de él hay una fila entera de 6 píxeles y 2 de su fila.",
      },
    },
    ...pasosPixel(1, 2).slice(1),
    {
      fase: "direccion",
      programa: "rejilla",
      texto:
        "Una imagen real mide 1920 × 1080. Con la base en 0, el píxel 2, 3 está en (2 × 1920 + 3) × 4 = 15.372. El tamaño de la imagen no agrega operaciones.",
      estaciones: grande,
      cintas: [{ piezas }],
      saltos: [{ id: "s0", desde: "fila0", hasta: "p3", vivo: true }],
      accesos: [],
    },
    pasoRejilla(
      "inicio",
      "Ahora tú: toca un píxel de la imagen y mira dónde cae en la tira.",
      nada,
      { libre: true },
    ),
  ];
}

const SALDO = { dir: 1200, valor: 73_500 };
const CLAVE = { dir: 1400, valor: 4821 };
export const FUERA_MAXIMO = 150;

function arrayConVecinos() {
  const a = arrayDeValores(1000, "i32", VALORES, 2048);
  a.mem.ensuciar(1020, 2048);
  a.mem.escribir(SALDO.dir, "i32", SALDO.valor);
  a.mem.escribir(CLAVE.dir, "i32", CLAVE.valor);
  return a;
}

const vecino = (a: ArrayEnMemoria) => (dir: number) => {
  if (dir < a.base) return {};
  if (dir === SALDO.dir) return { rotulo: "saldo", valor: mil(SALDO.valor) };
  if (dir === CLAVE.dir) return { rotulo: "clave", valor: mil(CLAVE.valor) };
  return { rotulo: "otro dato" };
};

const fueraDeLaTira = (
  a: ArrayEnMemoria,
  i: number,
  o: { oculto?: boolean; foco?: boolean } = {},
) => {
  const tira = tiraDe(a, {
    foco: i,
    sinValor: !o.foco,
    sinRotulos: false,
    vecino: vecino(a),
    leyenda: (n) => `${mil(n)} valores más allá`,
  });
  return {
    piezas: tira.piezas.map((p) =>
      p.id === `c${i}` && o.oculto ? { ...p, rotulo: `a[${mil(i)}]` } : p,
    ),
  };
};

const estacionesFuera = (
  a: ArrayEnMemoria,
  i: number,
  lenguaje: "c" | "rust",
  hasta: 0 | 1 | 2 | 3 | 4,
): Estacion[] => {
  const dir = a.direccion(i);
  const dentro = i < a.longitud;
  const primera: Estacion =
    lenguaje === "rust"
      ? {
          nombre: "¿i < longitud?",
          activa: hasta === 1,
          ...(hasta >= 1
            ? {
                valor: `${mil(i)} ${dentro ? "<" : "≥"} ${a.longitud}`,
                error: !dentro,
              }
            : {}),
        }
      : { nombre: "¿i < longitud?", valor: "no lo mira" };
  const detenido = lenguaje === "rust" && !dentro;
  return [
    primera,
    {
      nombre: "base + i × tamaño",
      activa: hasta === 2,
      ...(hasta >= 2 && !detenido
        ? { valor: `1000 + ${mil(i)} × 4 = ${mil(dir)}` }
        : {}),
    },
    {
      nombre: "valor leído",
      activa: hasta === 3,
      ...(hasta >= 3 && !detenido ? { valor: mil(a.leer(i)) } : {}),
    },
  ];
};

export function pasosFuera(
  lenguaje: "c" | "rust",
  i: number,
  o: { predecir?: Pregunta; fin?: string; inicio?: string } = {},
): PasoMemoria[] {
  const a = arrayConVecinos();
  const programa = lenguaje;
  const dir = a.direccion(i);
  const dentro = i < a.longitud;
  const base = { programa, saltos: [], accesos: [] };
  const nombre = `a[${mil(i)}]`;
  const hallado = vecino(a)(dir).rotulo;
  const primero: PasoMemoria = {
    ...base,
    fase: "mira",
    texto:
      o.inicio ??
      `${nombre} en un array de ${a.longitud}. La cuenta da la dirección ${mil(dir)}, sea o no parte del array.`,
    estaciones: estacionesFuera(a, i, lenguaje, 0),
    cintas: [fueraDeLaTira(a, i, { oculto: true })],
    ...(o.predecir ? { predice: o.predecir } : {}),
  };
  if (lenguaje === "rust" && !dentro) {
    const tira = fueraDeLaTira(a, i, { oculto: true });
    return [
      primero,
      {
        ...base,
        fase: "detiene",
        texto:
          o.fin ??
          `Rust compara antes de hacer la cuenta: ${mil(i)} ≥ ${a.longitud}. Se detiene con «index out of bounds: the len is ${a.longitud} but the index is ${mil(i)}» y no toca esa memoria.`,
        estaciones: estacionesFuera(a, i, lenguaje, 1),
        cintas: [
          {
            piezas: tira.piezas.map((p) =>
              p.id === `c${a.longitud}` ? { ...p, tono: "error" as Tono } : p,
            ),
          },
        ],
      },
    ];
  }
  const leido = mil(a.leer(i));
  const ajeno = hallado
    ? `Devolvió ${leido}: es ${hallado === "otro dato" ? "un dato de otro" : `${hallado === "clave" ? "la clave" : "el saldo"} de otro`}, y C no avisa.`
    : `Devolvió ${leido}, el valor de la posición ${i}.`;
  return [
    primero,
    ...(lenguaje === "rust"
      ? [
          {
            ...base,
            fase: "compara" as const,
            texto: `Rust guarda la longitud junto a la referencia y compara: ${i} < ${a.longitud}. Puede seguir.`,
            estaciones: estacionesFuera(a, i, lenguaje, 1),
            cintas: [fueraDeLaTira(a, i, { oculto: true })],
          },
        ]
      : []),
    {
      ...base,
      fase: "suma",
      texto: `La cuenta: 1000 + ${mil(i)} × 4 = ${mil(dir)}.`,
      estaciones: estacionesFuera(a, i, lenguaje, 2),
      cintas: [fueraDeLaTira(a, i, { oculto: true })],
    },
    {
      ...base,
      fase: "lee",
      texto: o.fin ?? ajeno,
      estaciones: estacionesFuera(a, i, lenguaje, 3),
      cintas: [fueraDeLaTira(a, i, { foco: true })],
      saltos: [{ id: "s0", desde: "c0", hasta: `c${i}`, vivo: true }],
      leido,
    },
  ];
}

export function guionFuera(): PasoMemoria[] {
  const c = pasosFuera("c", 100, {
    predecir: {
      enunciado: "en C, a[100] en un array de 5. ¿Qué pasa?",
      respuesta: "lee",
      opciones: [
        { valor: "error", etiqueta: "El programa da un error" },
        { valor: "lee", etiqueta: "Lee lo que haya en esa dirección" },
        { valor: "cero", etiqueta: "Devuelve 0" },
      ],
      pista:
        "La cuenta se hace sin mirar nada. ¿Quién comprobaría que 100 está dentro?",
    },
    fin: "C devolvió 4821 sin quejarse: es la clave de otra parte del programa. Leer fuera del array sin que nadie avise es la raíz de muchísimos fallos de seguridad.",
  });
  const rust = pasosFuera("rust", 100, {
    predecir: {
      enunciado: "lo mismo en Rust. ¿Qué pasa?",
      respuesta: "para",
      opciones: [
        { valor: "lee", etiqueta: "Lee lo que haya en esa dirección" },
        { valor: "para", etiqueta: "Comprueba la longitud y se detiene" },
      ],
      pista: "Rust guarda la longitud junto a la referencia. ¿Para qué?",
    },
  });
  const ultimo = rust.at(-1)!;
  return [
    ...c.map((p) => (p.fase === "mira" ? { ...p, texto: "" } : p)),
    ...rust.map((p) => (p.fase === "mira" ? { ...p, texto: "" } : p)),
    {
      ...ultimo,
      texto:
        "Esa comprobación son dos pasos más: leer la longitud y comparar. Siguen siendo pasos fijos: leer en Rust también es O(1). Prueba tú con otras posiciones.",
    },
  ];
}

const NODOS = [3040, 1200, 4400, 2048, 5120, 1600, 3600, 2640];

export function listaEnMemoria(valores: readonly number[]) {
  const mem = new Memoria(8192);
  valores.forEach((v, k) => {
    mem.escribir(NODOS[k]!, "i32", v);
    mem.escribir(NODOS[k]! + 4, "i32", NODOS[k + 1] ?? 0);
  });
  return {
    leer(posicion: number) {
      let dir = NODOS[0]!;
      const ruta = [dir];
      for (let k = 0; k < posicion; k++) {
        dir = mem.leer(dir + 4, "i32");
        ruta.push(dir);
      }
      return { valor: mem.leer(dir, "i32"), saltos: posicion, ruta };
    },
  };
}

export function guionLista(): PasoMemoria[] {
  const valores = [10, 20, 30, 40, 50, 60, 70, 80];
  const a = arrayDeValores(1000, "i32", valores);
  const lista = listaEnMemoria(valores);
  const ordenados = NODOS.map((dir, k) => ({ dir, k })).sort(
    (x, y) => x.dir - y.dir,
  );
  const tiraArray = (foco?: number): Cinta => ({
    titulo: "Array: una cuenta y un salto directo",
    piezas: tiraDe(a, { foco, soloArray: true }).piezas,
  });
  const tiraLista = (foco?: number): Cinta => ({
    titulo: "Lista: cada nodo dice dónde está el siguiente",
    piezas: ordenados.flatMap(({ dir, k }, n): Pieza[] => [
      {
        id: `n${k}`,
        bytes: 4,
        dir,
        valor: String(valores[k]),
        tono: k === foco ? "foco" : "normal",
        rotulo: k === 0 ? "cabeza" : `nodo ${k}`,
      },
      ...(n < ordenados.length - 1
        ? [
            {
              id: `h${n}`,
              bytes: 0,
              pliegue: "…",
              mini: true,
            },
          ]
        : []),
    ]),
  });
  const conteo: Conteo = {
    arrayLecturas: 0,
    arraySaltos: 0,
    listaLecturas: 0,
    listaSaltos: 0,
  };
  const estaciones = (c: Conteo): Estacion[] => [
    { nombre: "array: lecturas", valor: String(c.arrayLecturas) },
    { nombre: "array: enlaces seguidos", valor: String(c.arraySaltos) },
    { nombre: "lista: lecturas", valor: String(c.listaLecturas) },
    {
      nombre: "lista: enlaces seguidos",
      valor: String(c.listaSaltos),
      activa: c.listaSaltos > 0,
    },
  ];
  const base = { programa: "lista" as const, accesos: [] };
  const inicio: PasoMemoria = {
    ...base,
    fase: "inicio",
    texto:
      "Mismos 8 valores, dos formas de guardarlos. Una lista enlazada deja cada valor en cualquier sitio, en un nodo que apunta al siguiente. El primero se llama cabeza.",
    estaciones: estaciones(conteo),
    cintas: [tiraArray(), tiraLista()],
    saltos: [],
  };
  const leer = (posicion: number, antes: Conteo) => {
    const { saltos } = lista.leer(posicion);
    const nuevo: Conteo = {
      arrayLecturas: antes.arrayLecturas + 1,
      arraySaltos: 0,
      listaLecturas: antes.listaLecturas + 1,
      listaSaltos: antes.listaSaltos + saltos,
    };
    const paso: PasoMemoria = {
      ...base,
      fase: "salta",
      texto:
        posicion === 0
          ? "Lees la posición 0. Los dos están ya ahí: una lectura, ningún enlace."
          : `Lees la posición ${posicion}. El array va directo. La lista parte de la cabeza y sigue ${posicion} enlaces: no hay otra forma de saber dónde está el nodo ${posicion}.`,
      estaciones: estaciones(nuevo),
      cintas: [tiraArray(posicion), tiraLista(posicion)],
      saltos: [
        ...(posicion
          ? [{ id: "a0", desde: "c0", hasta: `c${posicion}`, vivo: true }]
          : []),
        ...Array.from({ length: posicion }, (_, k) => ({
          id: `l${k}`,
          desde: `n${k}`,
          hasta: `n${k + 1}`,
          vivo: true,
        })),
      ],
      conteo: nuevo,
    };
    return { paso, nuevo };
  };
  const cero = leer(0, conteo);
  const tres = leer(3, cero.nuevo);
  const siete = leer(7, tres.nuevo);
  return [
    inicio,
    cero.paso,
    tres.paso,
    {
      ...tres.paso,
      saltos: [],
      cintas: [tiraArray(), tiraLista()],
      texto: "",
      predice: {
        enunciado:
          "ahora la posición 7. Siempre partiendo de la cabeza, ¿cuántos enlaces más sigue la lista?",
        respuesta: 7,
        opciones: opciones([1, 4, 7]),
        pista: "Cada lectura empieza otra vez en la cabeza, no donde quedó.",
      },
    },
    siete.paso,
    {
      ...siete.paso,
      saltos: [],
      texto:
        "Tres lecturas en los dos, y 0 + 3 + 7 = 10 enlaces en la lista frente a ninguno en el array. El error que debes evitar: imaginar que a[i] recorre el array. No lo hace.",
    },
  ];
}

const PALABRAS = ["sol", "gato", "elefante", "ala"];
const SITIOS = [5120, 3200, 6240, 4096];

function memoriaDeTexto() {
  const mem = new Memoria(8192);
  let dir = 1000;
  for (const palabra of PALABRAS) {
    mem.escribirTexto(dir, palabra);
    dir += palabra.length;
  }
  return mem;
}

function palabrasSeguidas(i?: number): Cinta {
  const destino = i === undefined ? undefined : 1000 + i * 4;
  let dir = 1000;
  return {
    piezas: PALABRAS.map((palabra, k): Pieza => {
      const desde = dir;
      dir += palabra.length;
      const dentro = destino !== undefined && destino >= desde && destino < dir;
      return {
        id: `w${k}`,
        bytes: palabra.length,
        dir: desde,
        letras: palabra,
        tono: "normal",
        ...(dentro ? { byteFoco: destino - desde } : {}),
      };
    }),
  };
}

function referenciasEnMemoria() {
  const mem = new Memoria(8192);
  PALABRAS.forEach((p, k) => {
    mem.escribir(1000 + k * 8, "f64", SITIOS[k]!);
    mem.escribirTexto(SITIOS[k]!, p);
  });
  return mem;
}

const tiraDeReferencias = (foco?: number): Cinta => ({
  titulo: "El array: referencias de 8 bytes",
  piezas: PALABRAS.map((_, k) => ({
    id: `r${k}`,
    bytes: 8,
    dir: 1000 + k * 8,
    valor: `→ ${SITIOS[k]}`,
    rotulo: `a[${k}]`,
    tono: k === foco ? "foco" : "normal",
  })),
});

const tiraDePalabras = (foco?: number): Cinta => {
  const orden = PALABRAS.map((p, k) => ({ p, k, dir: SITIOS[k]! })).sort(
    (x, y) => x.dir - y.dir,
  );
  return {
    titulo: "Las palabras, en otro sitio",
    piezas: orden.flatMap(({ p, k, dir }, n): Pieza[] => [
      {
        id: `t${k}`,
        bytes: p.length,
        dir,
        letras: p,
        tono: k === foco ? "foco" : "normal",
      },
      ...(n < orden.length - 1
        ? [{ id: `g${n}`, bytes: 0, pliegue: "…", mini: true }]
        : []),
    ]),
  };
};

export function pasosReferencia(
  modo: "linea" | "referencias",
  i: number,
): PasoMemoria[] {
  if (modo === "linea") {
    const mem = memoriaDeTexto();
    const dir = 1000 + i * 4;
    const letra = String.fromCharCode(mem.byte(dir));
    const estacion = (hecho: boolean): Estacion[] => [
      {
        nombre: "base + i × ¿tamaño?",
        ...(hecho ? { valor: `1000 + ${i} × 4 = ${dir}` } : {}),
      },
      { nombre: "byte leído", ...(hecho ? { valor: letra } : {}) },
    ];
    const palabra = PALABRAS[i]!;
    const acierta = letra === palabra[0];
    return [
      {
        programa: "linea",
        fase: "mira",
        texto: `Quieres a[${i}], la palabra «${palabra}». Las palabras miden distinto, ¿qué tamaño pones en la cuenta? Prueba con 4.`,
        estaciones: estacion(false),
        cintas: [palabrasSeguidas()],
        saltos: [],
        accesos: [],
      },
      {
        programa: "linea",
        fase: acierta ? "lee" : "cae-mal",
        texto: acierta
          ? `Aciertas solo porque a[0] empieza en la base. Con cualquier otra posición la cuenta se equivoca.`
          : `La cuenta cae en la letra «${letra}», en medio de otra palabra. No se sabe dónde empieza la palabra ${i} sin mirar las anteriores.`,
        estaciones: estacion(true),
        cintas: [palabrasSeguidas(i)],
        saltos: [
          {
            id: "s0",
            desde: "w0",
            hasta: PALABRAS.reduce(
              (hallada, _, k) =>
                palabrasSeguidas(i).piezas[k]!.byteFoco !== undefined
                  ? `w${k}`
                  : hallada,
              "w0",
            ),
            vivo: true,
            ...(acierta ? {} : { tono: "error" as const }),
          },
        ],
        accesos: [],
        leido: letra,
      },
    ];
  }
  const mem = referenciasEnMemoria();
  const dir = 1000 + i * 8;
  const ref = mem.leer(dir, "f64");
  const estaciones = (h: 0 | 1 | 2): Estacion[] => [
    {
      nombre: "base + i × 8",
      activa: h === 1,
      ...(h >= 1 ? { valor: `1000 + ${i} × 8 = ${dir}` } : {}),
    },
    {
      nombre: "referencia leída",
      activa: h === 2,
      ...(h >= 1 ? { valor: mil(ref) } : {}),
    },
    {
      nombre: "valor",
      activa: h === 2,
      ...(h >= 2 ? { valor: PALABRAS[i] } : {}),
    },
  ];
  const directo: Salto = { id: "s0", desde: "r0", hasta: `r${i}`, vivo: true };
  return [
    {
      programa: "referencias",
      fase: "mira",
      texto:
        "Cada celda guarda ahora una referencia: la dirección donde vive la palabra. Toda referencia mide 8 bytes, midan lo que midan las palabras.",
      estaciones: estaciones(0),
      cintas: [tiraDeReferencias(), tiraDePalabras()],
      saltos: [],
      accesos: [],
    },
    {
      programa: "referencias",
      fase: "suma",
      texto: `La cuenta vuelve a funcionar: 1000 + ${i} × 8 = ${dir}. En esa celda está la referencia ${mil(ref)}.`,
      estaciones: estaciones(1),
      cintas: [tiraDeReferencias(i), tiraDePalabras()],
      saltos: [directo],
      accesos: [],
    },
    {
      programa: "referencias",
      fase: "sigue",
      texto: `Un salto más y llegas a «${PALABRAS[i]}». Conservas la cuenta, O(1), y pierdes tener los datos seguidos: cada palabra vive en otro sitio.`,
      estaciones: estaciones(2),
      cintas: [tiraDeReferencias(i), tiraDePalabras(i)],
      saltos: [
        { ...directo, vivo: false },
        { id: "s1", desde: `r${i}`, hasta: `t${i}`, vivo: true },
      ],
      accesos: [],
      leido: PALABRAS[i],
    },
  ];
}

export function guionReferencias(): PasoMemoria[] {
  const linea = pasosReferencia("linea", 2);
  const cae = linea[1]!;
  return [
    {
      ...linea[0]!,
      fase: "inicio",
      programa: "linea",
      texto:
        "Quieres guardar cuatro palabras: sol, gato, elefante y ala. Puestas una tras otra, sin huecos, cada una mide lo que mide.",
      estaciones: linea[0]!.estaciones,
    },
    {
      ...linea[0]!,
      texto: "",
      predice: {
        enunciado:
          "quieres a[2], «elefante», y la cuenta con tamaño 4 da 1008. ¿Qué hay en esa dirección?",
        respuesta: "medio",
        opciones: [
          { valor: "inicio", etiqueta: "El inicio de «elefante»" },
          { valor: "medio", etiqueta: "Una letra en medio de una palabra" },
        ],
        pista:
          "Cuenta los bytes: sol ocupa 3, gato 4, y luego empieza elefante.",
      },
    },
    cae,
    ...pasosReferencia("referencias", 2),
  ];
}

export interface Copia {
  desde: number;
  hacia: number;
  pisado: number | null;
}

interface Ver {
  ver?: (c: Copia) => void;
}

export class Bloque {
  readonly celdas: (number | null)[];
  longitud: number;

  constructor(
    readonly capacidad: number,
    valores: readonly number[],
  ) {
    this.celdas = [
      ...valores,
      ...Array.from<null>({ length: capacidad - valores.length }).fill(null),
    ];
    this.longitud = valores.length;
  }

  valores() {
    return this.celdas.slice(0, this.longitud) as number[];
  }

  private copiar(desde: number, hacia: number, ver?: Ver["ver"]) {
    const pisado = this.celdas[hacia]!;
    this.celdas[hacia] = this.celdas[desde]!;
    ver?.({ desde, hacia, pisado });
  }

  insertar(i: number, x: number, o: Ver & { adelante?: boolean } = {}) {
    if (this.longitud >= this.capacidad) return undefined;
    const n = this.longitud;
    if (o.adelante) for (let j = i; j < n; j++) this.copiar(j, j + 1, o.ver);
    else for (let j = n - 1; j >= i; j--) this.copiar(j, j + 1, o.ver);
    this.celdas[i] = x;
    this.longitud = n + 1;
    return n - i;
  }

  borrar(i: number, o: Ver = {}) {
    const n = this.longitud;
    for (let j = i + 1; j < n; j++) this.copiar(j, j - 1, o.ver);
    this.longitud = n - 1;
    return n - i - 1;
  }

  swapRemove(i: number, o: Ver = {}) {
    const ultimo = this.longitud - 1;
    if (i !== ultimo) this.copiar(ultimo, i, o.ver);
    this.longitud = ultimo;
    return i === ultimo ? 0 : 1;
  }
}

export interface Ficha {
  id: string;
  valor: number;
  viejo?: boolean;
}

export interface FotoBloque {
  celdas: (Ficha | null)[];
  longitud: number;
  esperando?: { id: string; valor: number; pos: number } | undefined;
}

export interface FilaBitacora {
  op: string;
  mueve: number;
  array: string;
}

export type FaseBloque =
  "inicio" | "marca" | "copia" | "escribe" | "acorta" | "fin" | "lleno";

export type OpBloque = "insertar" | "borrar" | "swap";

export interface PasoBloque {
  fase: FaseBloque;
  op: OpBloque;
  adelante?: boolean;
  texto: string;
  predice?: Pregunta | undefined;
  foto: FotoBloque;
  movidos: number;
  i: number;
  quitado?: number;
  desde?: number;
  hacia?: number;
  pisado?: number;
  perdidos: number[];
  bitacora: FilaBitacora[];
}

export type Accion =
  | { op: "insertar"; i: number; x: number; adelante?: boolean }
  | { op: "borrar"; i: number }
  | { op: "swap"; i: number };

export interface OpcionesAccion {
  inicio?: string;
  fin?: string;
  predecir?: { cuantos?: boolean; primero?: boolean; pierde?: boolean };
  agrupar?: boolean;
}

const lista = (b: Bloque) =>
  b.longitud === 0 ? "vacío" : b.valores().join(", ");

const faltan = (
  antes: readonly number[],
  ahora: readonly (number | null)[],
) => {
  const quedan = [...ahora];
  return antes.filter((v) => {
    const k = quedan.indexOf(v);
    if (k < 0) return true;
    quedan.splice(k, 1);
    return false;
  });
};

const unidad = (m: number) => (m === 1 ? "1 valor" : `${m} valores`);

export class BloqueNarrado {
  readonly bloque: Bloque;
  private fichas: (Ficha | null)[];
  private contador = 0;
  bitacora: FilaBitacora[] = [];

  constructor(capacidad: number, valores: readonly number[]) {
    this.bloque = new Bloque(capacidad, valores);
    this.fichas = this.bloque.celdas.map((v, k) =>
      v === null ? null : { id: `f${k}`, valor: v },
    );
  }

  foto(esperando?: FotoBloque["esperando"]): FotoBloque {
    return {
      celdas: this.fichas.map((f) => f && { ...f }),
      longitud: this.bloque.longitud,
      ...(esperando ? { esperando } : {}),
    };
  }

  inicio(texto: string): PasoBloque {
    return {
      fase: "inicio",
      op: "insertar",
      texto,
      foto: this.foto(),
      movidos: 0,
      i: 0,
      perdidos: [],
      bitacora: [...this.bitacora],
    };
  }

  private mover(c: Copia) {
    const f = this.fichas[c.desde]!;
    this.fichas[c.hacia] = { id: f.id, valor: f.valor };
    this.fichas[c.desde] = {
      id: `v${this.contador++}`,
      valor: f.valor,
      viejo: true,
    };
  }

  private preguntas(
    a: Accion,
    m: number,
    base: PasoBloque,
    o: OpcionesAccion,
  ): PasoBloque[] {
    const n = this.bloque.longitud;
    const nombre =
      a.op === "insertar"
        ? `insertar ${a.x} en la posición ${a.i}`
        : `borrar la posición ${a.i}`;
    const out: PasoBloque[] = [];
    const preguntar = (predice: Pregunta) =>
      out.push({ ...base, texto: "", predice });
    if (o.predecir?.pierde) {
      const pisado = this.bloque.celdas[a.i + 1]!;
      const otros = this.bloque.valores().filter((v) => v !== pisado);
      preguntar({
        enunciado: `la primera copia es a[${a.i + 1}] ← a[${a.i}]. ¿Qué valor se pierde en esa copia?`,
        respuesta: pisado,
        opciones: opciones(
          [...otros.slice(1, 3), pisado].sort((x, y) => x - y),
        ),
        pista: `La copia escribe en la celda ${a.i + 1}. ¿Qué había ahí?`,
      });
    }
    if (o.predecir?.cuantos) {
      const valores = [...new Set([m - 1, m, m + 1, n])]
        .filter((v) => v >= 0)
        .sort((x, y) => x - y);
      preguntar({
        enunciado: `para ${nombre}, ¿cuántos valores se mueven?`,
        respuesta: m,
        opciones: opciones(valores),
        pista:
          a.op === "insertar"
            ? "Se corren todos los que están desde esa posición hasta el final."
            : a.op === "borrar"
              ? "Se corren los que están detrás; el borrado no se mueve."
              : "Solo hace falta tapar el hueco.",
      });
    }
    if (o.predecir?.primero) {
      preguntar({
        enunciado: "¿qué valor se mueve primero? Tócalo en el array.",
        respuesta: a.op === "insertar" ? n - 1 : a.i + 1,
        pista:
          a.op === "insertar"
            ? "Debe ir a una celda libre. ¿Cuál es el único valor con una libre al lado?"
            : "El hueco queda en la posición que borras. ¿Qué valor tiene justo al lado?",
      });
    }
    return out;
  }

  ejecutar(a: Accion, o: OpcionesAccion = {}): PasoBloque[] {
    const b = this.bloque;
    const n = b.longitud;
    const base = (extra: Partial<PasoBloque>): PasoBloque => ({
      fase: "copia",
      op: a.op,
      texto: "",
      foto: this.foto(),
      movidos: 0,
      i: a.i,
      perdidos: [],
      bitacora: [...this.bitacora],
      ...(a.op === "insertar" && a.adelante ? { adelante: true } : {}),
      ...extra,
    });

    if (a.op === "insertar" && n >= b.capacidad)
      return [
        base({
          fase: "lleno",
          texto: `No cabe: las ${b.capacidad} celdas reservadas están en uso. Un array no crece. El tema siguiente lo resuelve.`,
        }),
      ];

    const m =
      a.op === "insertar"
        ? n - a.i
        : a.op === "borrar"
          ? n - a.i - 1
          : a.i === n - 1
            ? 0
            : 1;
    const originales = b.valores();
    const esperando =
      a.op === "insertar"
        ? { id: `n${this.contador++}`, valor: a.x, pos: a.i }
        : undefined;
    const quitado = a.op === "insertar" ? {} : { quitado: a.i };

    const pasos: PasoBloque[] = [];
    const inicio =
      a.op === "insertar"
        ? (o.inicio ??
          (m === 0
            ? `Insertar ${a.x} al final: la celda ${a.i} está libre, no hay que correr nada.`
            : `Insertar ${a.x} en la posición ${a.i}. La celda está ocupada y entre dos celdas contiguas no cabe nada: hay que abrir un hueco.`))
        : (o.inicio ??
          (a.op === "borrar"
            ? `Borrar la posición ${a.i}. No puede quedar un hueco: la cuenta de direcciones solo funciona si todo está contiguo.`
            : `Borrar la posición ${a.i} sin mantener el orden: el último valor tapa el hueco.`));
    const primero = base({
      fase: a.op === "insertar" ? "inicio" : "marca",
      texto: inicio,
      foto: this.foto(esperando),
      ...quitado,
    });
    pasos.push(primero, ...this.preguntas(a, m, primero, o));

    let movidos = 0;
    let perdidos: number[] = [];
    const ver = (c: Copia) => {
      movidos += 1;
      this.mover(c);
      perdidos =
        a.op === "insertar" && a.adelante ? faltan(originales, b.celdas) : [];
      const valor = b.celdas[c.hacia]!;
      const nuevo = a.op === "insertar" && a.adelante && c.pisado !== null;
      pasos.push(
        base({
          texto: `a[${c.hacia}] ← a[${c.desde}]: el ${valor} pasa a la posición ${c.hacia}.${nuevo && perdidos.includes(c.pisado!) ? ` El ${c.pisado} se perdió.` : ""}`,
          foto: this.foto(esperando),
          movidos,
          desde: c.desde,
          hacia: c.hacia,
          ...(c.pisado !== null ? { pisado: c.pisado } : {}),
          perdidos,
          ...quitado,
        }),
      );
    };

    let etiqueta: string;
    if (a.op === "insertar") {
      b.insertar(a.i, a.x, { ver, adelante: a.adelante ?? false });
      this.fichas[a.i] = { id: esperando!.id, valor: a.x };
      this.fichas.forEach((f, k) => {
        if (f && k < b.longitud) delete f.viejo;
      });
      pasos.push(
        base({
          fase: "escribe",
          texto: `a[${a.i}] ← ${a.x}. La longitud sube a ${b.longitud}.`,
          foto: this.foto(),
          movidos,
          perdidos,
        }),
      );
      etiqueta = `insertar ${a.x} en ${a.i}`;
    } else {
      if (a.op === "borrar") b.borrar(a.i, { ver });
      else b.swapRemove(a.i, { ver });
      this.fichas.forEach((f, k) => {
        if (f && k >= b.longitud) f.viejo = true;
      });
      pasos.push(
        base({
          fase: "acorta",
          texto: `La longitud baja a ${b.longitud}. La última celda conserva su valor viejo, pero ya no cuenta.`,
          foto: this.foto(),
          movidos,
        }),
      );
      etiqueta = `${a.op === "swap" ? "swap_remove" : "borrar"} en ${a.i}`;
    }
    this.bitacora = [
      ...this.bitacora,
      { op: etiqueta, mueve: movidos, array: lista(b) },
    ];
    const regla =
      a.op === "insertar"
        ? `Se movieron ${unidad(movidos)}: n − i = ${n} − ${a.i}.`
        : a.op === "borrar"
          ? `Se movieron ${unidad(movidos)}: n − i − 1 = ${n} − ${a.i} − 1.`
          : `Se movió ${unidad(movidos)}, y el orden cambió.`;
    pasos.push(
      base({
        fase: "fin",
        texto: o.fin ?? regla,
        foto: this.foto(),
        movidos,
        perdidos,
      }),
    );
    if (!o.agrupar) return pasos;
    const preguntas = pasos.filter((p) => p.predice);
    return [
      ...preguntas,
      { ...pasos.at(-1)!, texto: o.fin ?? pasos.at(-1)!.texto },
    ];
  }
}

export function guionInsertar(): PasoBloque[] {
  const n = new BloqueNarrado(8, [5, 8, 13, 21, 34, 55]);
  return [
    n.inicio(
      "Este array tiene 8 celdas reservadas: esa es su capacidad. Usa 6: esa es su longitud, que llamamos n.",
    ),
    ...n.ejecutar(
      { op: "insertar", i: 2, x: 9 },
      { predecir: { cuantos: true, primero: true } },
    ),
  ];
}

export function guionError(adelante: boolean): PasoBloque[] {
  const n = new BloqueNarrado(5, [5, 8, 13, 21]);
  return n.ejecutar(
    { op: "insertar", i: 1, x: 9, adelante },
    adelante
      ? {
          inicio:
            "Insertar 9 en la posición 1, copiando de izquierda a derecha, que parece lo natural.",
          predecir: { pierde: true },
          fin: "El 8 se copió sobre todo lo demás, y el 13 y el 21 se perdieron. Cada copia pisó el valor que la siguiente necesitaba.",
        }
      : {
          inicio:
            "Lo mismo de atrás hacia adelante. El 21 tiene libre la celda de al lado: va primero.",
          fin: "Nada se perdió: cada valor cae en una celda que estaba libre o que ya se copió. Al borrar es al revés: el hueco está a la izquierda, y por eso se copia de izquierda a derecha.",
        },
  );
}

export function guionBorrar(): PasoBloque[] {
  const n = new BloqueNarrado(8, [5, 8, 13, 21, 34, 55]);
  return n.ejecutar(
    { op: "borrar", i: 2 },
    { predecir: { cuantos: true, primero: true } },
  );
}

export function guionSwap(): PasoBloque[] {
  const n = new BloqueNarrado(5, [5, 8, 13, 21, 34]);
  return n.ejecutar(
    { op: "swap", i: 1 },
    {
      predecir: { cuantos: true },
      fin: "Un solo movimiento: O(1). Queda 5, 34, 13, 21. El borrado normal habría movido 3 valores. Prometer menos, aquí el orden, abarata la operación.",
    },
  );
}

export function guionSecuencia(): PasoBloque[] {
  const n = new BloqueNarrado(6, [10, 20, 30]);
  const uno = (a: Accion, o: OpcionesAccion = {}) =>
    n.ejecutar(a, { agrupar: true, ...o });
  return [
    n.inicio(
      "Cinco operaciones seguidas sobre un array de capacidad 6. Cada una cambia n, así que el costo se suma paso a paso.",
    ),
    ...uno({ op: "insertar", i: 0, x: 5 }),
    ...uno({ op: "insertar", i: 3, x: 25 }),
    ...uno({ op: "borrar", i: 0 }, { predecir: { cuantos: true } }),
    ...uno({ op: "insertar", i: 4, x: 40 }),
    ...uno(
      { op: "borrar", i: 4 },
      {
        fin: "Total: 8 movimientos en 5 operaciones. Fíjate en las dos últimas: operar en el final no cuesta nada.",
      },
    ),
  ];
}

export function guionExtremo(): PasoBloque[] {
  const tareas = [1, 2, 3, 4, 5];
  const n = new BloqueNarrado(5, tareas);
  const pasos: PasoBloque[] = [
    n.inicio(
      "Cinco tareas ordenadas por urgencia, la más urgente en la posición 0. Sacar la siguiente es borrar(a, 0).",
    ),
  ];
  tareas.forEach(() =>
    pasos.push(...n.ejecutar({ op: "borrar", i: 0 }, { agrupar: true })),
  );
  pasos.at(-1)!.texto =
    "4 + 3 + 2 + 1 movimientos para cinco tareas. Un bucle que hace borrar(a, 0) en cada vuelta esconde un costo cuadrático en una línea corta.";
  const al = new BloqueNarrado(5, [...tareas].reverse());
  al.bitacora = n.bitacora;
  pasos.push(
    al.inicio(
      "Ahora las guardas al revés, con la más urgente al final, y quitas del final.",
    ),
  );
  for (let i = tareas.length - 1; i >= 0; i--)
    pasos.push(...al.ejecutar({ op: "borrar", i }, { agrupar: true }));
  pasos.at(-1)!.texto =
    "Mismas tareas, mismo orden de salida, ningún valor movido. Si puedes elegir el extremo, elige el final.";
  return pasos;
}

export type OpMedida = "insertar" | "borrar";

export function movidosPorPosicion(n: number, op: OpMedida): number[] {
  const valores = Array.from({ length: n }, (_, i) => i);
  const posiciones = op === "insertar" ? n + 1 : n;
  return Array.from({ length: posiciones }, (_, i) => {
    const b = new Bloque(n + 1, valores);
    return op === "insertar" ? b.insertar(i, -1)! : b.borrar(i);
  });
}

export type Plan = "inicio" | "azar" | "final";

function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function totalDeSecuencia(plan: Plan, total: number): number[] {
  const b = new Bloque(total, []);
  const dado = azar(20261031);
  let acumulado = 0;
  return Array.from({ length: total }, (_, k) => {
    const i =
      plan === "inicio"
        ? 0
        : plan === "final"
          ? k
          : Math.floor(dado() * (k + 1));
    acumulado += b.insertar(i, k)!;
    return acumulado;
  });
}

export interface PasoPosicion {
  texto: string;
  predice?: Pregunta | undefined;
  hasta: number;
  pos: number;
}

export const N_POSICION = 12;

export function guionPosicion(): PasoPosicion[] {
  const n = N_POSICION;
  const medidos = movidosPorPosicion(n, "insertar");
  const media = medidos.reduce((s, v) => s + v, 0) / medidos.length;
  return [
    {
      texto: `Un array de ${n} valores con sitio al final. Insertas en una posición, cuentas lo que se movió y vuelves a empezar con el array original.`,
      hasta: 0,
      pos: 0,
    },
    {
      texto: `Posición 0: se mueven los ${medidos[0]}. Es el peor caso: todos se corren.`,
      hasta: 1,
      pos: 0,
    },
    {
      texto: "",
      hasta: 1,
      pos: 6,
      predice: {
        enunciado: "en la posición 6, ¿cuántos se mueven?",
        respuesta: medidos[6]!,
        opciones: opciones([3, 6, 7, 12]),
        pista: "n − i: los que están de esa posición en adelante.",
      },
    },
    {
      texto: `Posición 6: ${medidos[6]} valores. Cada posición que avanzas ahorra uno: n − i.`,
      hasta: 7,
      pos: 6,
    },
    {
      texto: "",
      hasta: 7,
      pos: n,
      predice: {
        enunciado: `¿y en la posición ${n}, justo al final?`,
        respuesta: medidos[n]!,
        opciones: opciones([0, 1, n]),
        pista: "¿Hay algún valor detrás de esa celda?",
      },
    },
    {
      texto:
        "Al final no se mueve nada. Una misma operación, con un mismo nombre, cuesta todo o nada según dónde se haga.",
      hasta: n + 1,
      pos: n,
    },
    {
      texto: `Si todas las posiciones son igual de probables, de media se mueven ${mil(media)}: la mitad. Unos n/2 sigue creciendo con n, así que insertar sigue siendo O(n).`,
      hasta: n + 1,
      pos: Math.floor(n / 2),
    },
    {
      texto:
        "Ahora tú: mueve la posición, cambia n o pasa a borrar, y mira qué valores se corren.",
      hasta: n + 1,
      pos: 3,
    },
  ];
}

export const EJE_TOTAL = Array.from({ length: 21 }, (_, k) => k * 100);

export function serieTotal(plan: Plan): number[] {
  const medidos = totalDeSecuencia(plan, EJE_TOTAL.at(-1)!);
  return EJE_TOTAL.map((n) => (n === 0 ? 0 : medidos[n - 1]! / 1000));
}

export interface PasoTotal {
  texto: string;
  predice?: Pregunta | undefined;
  hasta: number;
}

export function guionTotal(): PasoTotal[] {
  const inicio = totalDeSecuencia("inicio", 2000);
  const al = (n: number) => mil(inicio[n - 1]!);
  const azarFinal = totalDeSecuencia("azar", 2000).at(-1)!;
  return [
    {
      texto:
        "Partes de un array vacío e insertas valores uno a uno. Con tres valores siempre en la posición 0 se mueven 0, 1 y 2: 3 en total. Siempre al final, 0.",
      hasta: 1,
    },
    {
      texto: `Con 500 valores siempre al inicio ya van ${al(500)} movimientos. Siempre al final, cero: los mismos valores con otro destino.`,
      hasta: 6,
    },
    {
      texto: "",
      hasta: 6,
      predice: {
        enunciado:
          "si insertas el doble, 1000 valores, ¿por cuánto se multiplica ese total?",
        respuesta: 4,
        opciones: [
          { valor: 2, etiqueta: "× 2" },
          { valor: 4, etiqueta: "× 4" },
          { valor: 8, etiqueta: "× 8" },
        ],
        pista:
          "Hay el doble de inserciones, y cada una mueve de media el doble de valores.",
      },
    },
    {
      texto: `De ${al(500)} a ${al(1000)}: el cuádruple. Doble de datos, cuatro veces el trabajo. Esa curva es la forma cuadrática, y por eso la prueba con 100 valores pasa y la de un millón no termina.`,
      hasta: 11,
    },
    {
      texto: `Al azar cae a la mitad: ${mil(azarFinal)} frente a ${al(2000)}. Sigue siendo la misma curva. Solo el final se queda en cero.`,
      hasta: 21,
    },
    {
      texto:
        "Ahora tú: elige un plan y un número de inserciones, y lee el total medido.",
      hasta: 21,
    },
  ];
}
