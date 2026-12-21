import {
  BYTES_LINEA,
  Cache,
  cuentaDe,
  fallosRecorriendo,
  lineasDe,
  type Config,
  type Cuenta,
  type FotoCache,
  type Lectura,
} from "./localidad";
import { opciones } from "./crecimiento-tipos";
import type { Base, Linea, Pregunta } from "./crecimiento-tipos";

export const CAPITULOS_LINEAS = [
  "linea",
  "localidad",
  "recorrido",
  "contar",
] as const;
export type CapituloLineas = (typeof CAPITULOS_LINEAS)[number];

export interface Vista extends Config {
  bytesElemento: number;
  filas: number;
}

export interface PasoLineas extends Base {
  vista: Vista;
  config: Config;
  foto: FotoCache;
  lectura?: Lectura;
  nombre?: string;
  aciertos: number;
  fallos: number;
  codigo: readonly Linea[];
  especial?: { direccion: number; texto: string };
  elegirLinea?: boolean;
}

const LEER = (bytes: number) => [
  "función leer(dir):",
  `    línea ← dir / ${bytes}`,
  "    si línea está en la caché:",
  "        marcarla como la más reciente",
  "        devolver",
  "    si la caché está llena:",
  "        sacar la menos reciente",
  "    traer la línea entera",
];

function codigoLeer(bytes: number, l?: Lectura): Linea[] {
  const activas = !l
    ? []
    : l.acierto
      ? [1, 2, 3]
      : l.expulsada === undefined
        ? [1, 2, 7]
        : [1, 2, 5, 6, 7];
  return LEER(bytes).map((texto, k) => ({
    texto,
    activa: activas.includes(k),
  }));
}

interface Extra {
  predice?: Pregunta;
  elegirLinea?: boolean;
}

class Libreto {
  readonly pasos: PasoLineas[] = [];
  readonly cache: Cache;

  constructor(
    readonly vista: Vista,
    readonly especial?: { direccion: number; texto: string },
    readonly bucle?: (l?: Lectura) => Linea[],
  ) {
    this.cache = new Cache(vista);
  }

  private anotar(texto: string, lectura: Lectura | undefined, extra: Extra) {
    const { bytesLinea, lineas } = this.vista;
    this.pasos.push({
      texto,
      vista: this.vista,
      config: { bytesLinea, lineas },
      foto: this.cache.foto(),
      aciertos: this.cache.aciertos,
      fallos: this.cache.fallos,
      codigo: this.bucle?.(lectura) ?? codigoLeer(bytesLinea, lectura),
      ...(lectura ? { lectura, nombre: this.nombre(lectura.direccion) } : {}),
      ...(this.especial ? { especial: this.especial } : {}),
      ...(extra.predice ? { predice: extra.predice } : {}),
      ...(extra.elegirLinea ? { elegirLinea: true } : {}),
    });
  }

  nombre(direccion: number) {
    return this.especial?.direccion === direccion
      ? this.especial.texto
      : `a[${direccion / this.vista.bytesElemento}]`;
  }

  nota(texto: string, extra: Extra = {}) {
    this.anotar(texto, undefined, extra);
    return this;
  }

  leer(direccion: number, texto: string, extra: Extra = {}) {
    this.anotar(texto, this.cache.leer(direccion), extra);
    return this;
  }

  pasar(direcciones: Iterable<number>) {
    for (const d of direcciones) this.cache.leer(d);
    return this;
  }
}

const enteros = (desde: number, hasta: number) =>
  Array.from({ length: hasta - desde + 1 }, (_, k) => (desde + k) * 4);

const VISTA: Vista = {
  bytesLinea: BYTES_LINEA,
  lineas: 4,
  bytesElemento: 4,
  filas: 6,
};

function guionLinea() {
  return new Libreto(VISTA)
    .nota(
      "Abajo, la memoria: enteros de 4 bytes en fila, de a[0] en adelante. Cada franja guarda 16 y mide 64 bytes. Arriba, la caché: cuatro sitios vacíos.",
    )
    .leer(
      20,
      "Pides a[5], que vive en la dirección 20. La caché no lo tiene: es un fallo. Mira qué sube: la franja entera, con 15 vecinos que no pediste.",
    )
    .nota(
      "Esa franja de 64 bytes que viaja completa se llama línea de caché. La memoria siempre se trae así, de línea en línea, porque el viaje ya está pagado.",
    )
    .leer(36, "a[9] ya subió con a[5]. Acierto: 1 ns en vez de 100.", {
      predice: {
        enunciado: "acabas de leer a[5]. ¿Cuánto cuesta ahora leer a[9]?",
        respuesta: "cerca",
        opciones: [
          { valor: "lejos", etiqueta: "Otro viaje a la memoria" },
          { valor: "cerca", etiqueta: "Casi nada: ya subió" },
        ],
        pista: "Mira qué fila de la memoria subió a la caché.",
      },
    })
    .leer(
      160,
      "160 / 64 = 2, y sobran 32. La línea 2 sube entera: la regla es dividir la dirección entre 64 y quedarse con la parte entera.",
      {
        elegirLinea: true,
        predice: {
          enunciado:
            "a[40] vive en la dirección 160. Cada línea mide 64 bytes. ¿En qué línea cae? Tócala.",
          respuesta: 2,
          pista: "Divide 160 entre 64 y quédate con la parte entera.",
        },
      },
    )
    .leer(
      12,
      "a[3] sigue arriba desde la primera lectura. La apuesta es que pronto vas a necesitar lo que está cerca de lo que usaste, y aquí salió bien.",
    ).pasos;
}

const DIR_S = 5 * BYTES_LINEA;

const BUCLE = (l?: Lectura): Linea[] => {
  const textos = [
    "s ← 0",
    "para i de 0 a 47:",
    "    leer(a[i])",
    "    leer(s)",
  ];
  const activa = !l ? -1 : l.direccion === DIR_S ? 3 : 2;
  return textos.map((texto, k) => ({ texto, activa: k === activa }));
};

function guionCostumbres() {
  const g = new Libreto(
    { ...VISTA, lineas: 3 },
    { direccion: DIR_S, texto: "s" },
    BUCLE,
  );
  return g
    .nota(
      "Un bucle suma 48 enteros en s. La variable s vive lejos, en la línea 5, y la caché tiene solo tres sitios.",
    )
    .leer(0, "Primera vuelta: a[0] no está. Fallo, y sube su línea.")
    .leer(DIR_S, "Ahora s, que tampoco está. Otro fallo.")
    .leer(
      4,
      "Segunda vuelta: a[1] acierta porque está al lado de a[0]. Lo que está cerca de lo que usaste es lo próximo que usarás: eso es la localidad espacial.",
    )
    .leer(
      DIR_S,
      "s acierta por otra razón: la usaste hace un instante. Lo que usaste se vuelve a usar pronto: eso es la localidad temporal.",
    )
    .pasar(enteros(2, 15).flatMap((d) => [d, DIR_S]))
    .leer(
      64,
      "Las vueltas siguen acertando hasta a[16], que abre la línea 1. La caché ya tiene sus tres sitios ocupados.",
    )
    .pasar([DIR_S, ...enteros(17, 31).flatMap((d) => [d, DIR_S])])
    .leer(
      128,
      "Sale la línea 0: lleva 16 vueltas sin usarse. La línea de s llegó casi al mismo tiempo, pero se usa en cada vuelta, así que no sale. La regla «sale la menos usada hace poco» aprovecha la costumbre temporal.",
      {
        predice: {
          enunciado:
            "llega a[32], de la línea 2, y no hay sitio. ¿Qué línea sale?",
          respuesta: "cero",
          opciones: [
            { valor: "cero", etiqueta: "La línea 0" },
            { valor: "uno", etiqueta: "La línea 1" },
            { valor: "s", etiqueta: "La línea de s" },
          ],
          pista:
            "Sale la que lleva más tiempo sin usarse. ¿Cuál dejó de leerse hace más?",
        },
      },
    )
    .pasar([DIR_S, ...enteros(33, 47).flatMap((d) => [d, DIR_S])])
    .nota(
      "96 lecturas y solo 4 fallos. La caché funciona porque los programas no leen al azar: tienen esas dos costumbres. Una estructura es rápida cuando sus operaciones las respetan.",
    ).pasos;
}

function guionRecorrido() {
  const enteros4 = new Libreto(VISTA)
    .nota(
      "Un array de enteros de 4 bytes desde la dirección 0. Una línea de 64 bytes guarda 16. Mira cada lectura.",
    )
    .leer(0, "a[0], dirección 0, línea 0. No está: fallo, y se trae la línea.")
    .leer(4, "a[1], dirección 4, línea 0. Ya está: acierto.")
    .pasar(enteros(2, 14))
    .leer(60, "a[15] es el último de la línea 0, y acierta. Van 15 aciertos.", {
      predice: {
        enunciado: "a[2] … a[14] acertaron. ¿Y a[15]?",
        respuesta: "acierto",
        opciones: [
          { valor: "acierto", etiqueta: "Acierto" },
          { valor: "fallo", etiqueta: "Fallo" },
        ],
        pista: "a[15] está en la dirección 60. ¿Cuánto da 60 / 64?",
      },
    })
    .leer(64, "a[16] abre la línea 1: fallo. Un fallo cada 16 lecturas.", {
      predice: {
        enunciado: "¿y a[16], en la dirección 64?",
        respuesta: "fallo",
        opciones: [
          { valor: "acierto", etiqueta: "Acierto" },
          { valor: "fallo", etiqueta: "Fallo" },
        ],
        pista: "64 / 64 = 1. ¿La línea 1 ya subió?",
      },
    })
    .nota(
      "De cada 16 lecturas aciertan 15: la tasa de aciertos es 15/16, un 94 %. La regla de la línea sigue siendo dirección / 64.",
    ).pasos;

  const objetos = new Libreto({ ...VISTA, bytesElemento: 64 });
  objetos.nota(
    "Mismo recorrido, pero ahora cada elemento es un objeto de 64 bytes: llena una línea él solo. Importa el tamaño del elemento, no solo la cantidad.",
  );
  objetos.leer(0, "Primer objeto: fallo.");
  objetos.leer(
    64,
    "El siguiente está en otra línea: fallo. Ningún vecino sube gratis.",
    {
      predice: {
        enunciado: "¿qué pasa al leer el segundo objeto?",
        respuesta: "fallo",
        opciones: [
          { valor: "acierto", etiqueta: "Acierto" },
          { valor: "fallo", etiqueta: "Fallo" },
        ],
        pista: "Un objeto ocupa la línea entera. ¿Subió con el anterior?",
      },
    },
  );
  [2, 3, 4, 5].forEach((k) =>
    objetos.leer(
      k * 64,
      k === 5
        ? "Seis lecturas, seis fallos. Y la caché, ya llena, empieza a soltar las primeras líneas."
        : `Objeto ${k}: fallo.`,
    ),
  );
  return [...enteros4, ...objetos.pasos];
}

function guionContar() {
  const g = new Libreto(VISTA);
  g.nota(
    "Recorres 80 enteros, uno tras otro. En vez de contar 80 pasos, cuenta cuántas líneas tocas.",
    {
      predice: {
        enunciado:
          "80 enteros de 4 bytes, líneas de 64 bytes. ¿Cuántos fallos habrá?",
        respuesta: 5,
        opciones: opciones([5, 16, 80]),
        pista: "Una línea trae 16 enteros. ¿Cuántas líneas ocupan 80?",
      },
    },
  );
  for (let l = 0; l < 5; l++) {
    g.leer(
      l * BYTES_LINEA,
      l === 0
        ? "Línea 0: un fallo la trae entera."
        : `Línea ${l}: un fallo, tras 15 aciertos en la anterior.`,
    );
    if (l < 4) g.pasar(enteros(l * 16 + 1, l * 16 + 15));
  }
  g.pasar(enteros(65, 78));
  g.leer(
    79 * 4,
    "Cinco fallos y 75 aciertos. Cada línea falla una vez, en su primer valor.",
  );
  g.nota(
    `En números grandes: 1000 enteros ocupan 4000 bytes, y 4000 / 64 da ${lineasDe(1000, 4)} líneas. El recorrido cuesta unos ${fallosRecorriendo(1000, 4)} fallos, por grande que sea el array comparado con la caché.`,
    {
      predice: {
        enunciado: "¿cuántos fallos cuestan 1000 enteros?",
        respuesta: lineasDe(1000, 4),
        opciones: opciones([lineasDe(1000, 4), 250, 1000]),
        pista: "4000 bytes entre 64 bytes por línea, hacia arriba.",
      },
    },
  );
  return g.pasos;
}

export function guionLineas(capitulo: CapituloLineas): PasoLineas[] {
  return {
    linea: guionLinea,
    localidad: guionCostumbres,
    recorrido: guionRecorrido,
    contar: guionContar,
  }[capitulo]();
}

export interface OpcionesLibre {
  salto: number;
  bytesLinea: number;
  lineas: number;
  enteros: number;
}

export const inicioLibre = (o: OpcionesLibre) =>
  new Libreto({ ...o, bytesElemento: 4, filas: 6 }).nota(
    "La caché y el recorrido son tuyos. Elige, pulsa Recorrer y mira las dos pasadas sobre el mismo array.",
  ).pasos;

export function guionLibre(o: OpcionesLibre) {
  const g = new Libreto({ ...o, bytesElemento: 4, filas: 6 });
  const direcciones: number[] = [];
  for (let i = 0; i < o.enteros; i += o.salto) direcciones.push(i * 4);
  const pasada = (numero: number): Cuenta => {
    const a = g.cache.aciertos;
    const f = g.cache.fallos;
    let racha = 0;
    direcciones.forEach((d, k) => {
      const siguiente = direcciones[k + 1];
      const misma =
        siguiente !== undefined &&
        Math.floor(siguiente / o.bytesLinea) === Math.floor(d / o.bytesLinea);
      const sera = g.cache.foto().huecos.includes(Math.floor(d / o.bytesLinea));
      racha = sera ? racha + 1 : 0;
      if (sera && racha > 1 && misma) return void g.pasar([d]);
      g.leer(
        d,
        `Pasada ${numero}: ${g.nombre(d)}, dirección ${d}, línea ${Math.floor(d / o.bytesLinea)}.`,
      );
    });
    return cuentaDe(g.cache.aciertos - a, g.cache.fallos - f);
  };
  const primera = pasada(1);
  const segunda = pasada(2);
  return { pasos: g.pasos, primera, segunda };
}

export interface PasoDistancia extends Base {
  vistos: readonly number[];
  viaje?: number;
  codigo: readonly Linea[];
  acierto?: boolean;
}

const CODIGO_DISTANCIA = (activa: number | undefined): Linea[] =>
  [
    "función leer(dir):",
    "    si dir está en la caché:",
    "        devolver el valor  # acierto",
    "    ir a la memoria principal  # fallo",
  ].map((texto, k) => ({ texto, activa: k === activa }));

export function guionDistancias(): PasoDistancia[] {
  const paso = (
    vistos: readonly number[],
    texto: string,
    extra: {
      viaje?: number;
      linea?: number;
      acierto?: boolean;
      predice?: Pregunta;
    } = {},
  ): PasoDistancia => ({
    vistos,
    texto,
    codigo: CODIGO_DISTANCIA(extra.linea),
    ...(extra.viaje === undefined ? {} : { viaje: extra.viaje }),
    ...(extra.acierto === undefined ? {} : { acierto: extra.acierto }),
    ...(extra.predice ? { predice: extra.predice } : {}),
  });
  return [
    paso(
      [3],
      "En esta regla, la distancia es tiempo. Leer de la memoria principal, la RAM, tarda unos 100 nanosegundos. Es muy poco para ti y muchísimo para el procesador, que entretanto podría hacer cientos de operaciones.",
      { viaje: 3 },
    ),
    paso(
      [0, 3],
      "Por eso el procesador tiene cachés: memorias pequeñas y muy rápidas que guardan copias de lo usado hace poco. La L1 está pegada a él: 1 ns.",
      { viaje: 0 },
    ),
    paso([0, 1, 3], "La L2 es mayor y algo más lejana: 4 ns.", { viaje: 1 }),
    paso([0, 1, 2, 3], "La L3 es la mayor de las tres: 15 ns.", { viaje: 2 }),
    paso(
      [0, 1, 2, 3],
      "Cien. La memoria no es plana: según dónde esté el dato, la misma lectura cuesta 1 o 100.",
      {
        viaje: 3,
        predice: {
          enunciado: "¿cuántas lecturas de L1 caben en una lectura de RAM?",
          respuesta: 100,
          opciones: opciones([4, 15, 100]),
          pista: "Mira la regla: 100 ns entre 1 ns.",
        },
      },
    ),
    paso(
      [0, 1, 2, 3],
      "Una lectura que encuentra el dato en la caché es un acierto: 1 ns.",
      { viaje: 0, linea: 2, acierto: true },
    ),
    paso(
      [0, 1, 2, 3],
      "Una que no lo encuentra y tiene que ir a la RAM es un fallo de caché: cuesta unas cien veces más.",
      { viaje: 3, linea: 3, acierto: false },
    ),
    paso(
      [0, 1, 2, 3],
      "Estos tiempos son un modelo didáctico: redondos y orientativos, y cambian de una máquina a otra. Desde aquí contaremos 1 ns por acierto y 100 ns por fallo. Lo que no cambia es la proporción: muy cerca o muy lejos.",
    ),
  ];
}
