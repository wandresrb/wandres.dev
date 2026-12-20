import { mil } from "./b-tree-foto";
import type { Medida } from "./crecimiento-tipos";
import { lineas, type PasoLsm } from "./lsm-foto";
import {
  MODELO_CARGA,
  medirAtasco,
  medirCarga,
  medirPolitica,
  medirVolumen,
  type Carga,
  type Politica,
} from "./lsm-medidas";

const COMPACTAR = [
  "cada vez que se vuelca un archivo:",
  "    si hay demasiados: fundir",
  "    # fundir reescribe datos que ya estaban",
];

export const AJUSTE_VOLUMEN = {
  politica: "niveles",
  razon: 4,
  memtable: 64,
} as const;

export function guionVolumen(): PasoLsm[] {
  const tomas = 16;
  const v = medirVolumen(tomas, AJUSTE_VOLUMEN, 500);
  const eje = v.usuario;
  const medida = (hasta: number): Medida => ({
    forma: "linea",
    eje,
    ejeNombre: "entradas que escribió el usuario",
    hasta,
    series: [
      { nombre: "escritas a disco", valores: v.disco, foco: true },
      { nombre: "del usuario", valores: v.usuario },
    ],
  });
  const dato = (k: number) => [
    { nombre: "usuario", valor: mil(v.usuario[k]!) },
    { nombre: "disco", valor: mil(v.disco[k]!), activa: true },
    { nombre: "veces", valor: mil(v.disco[k]! / v.usuario[k]!) },
  ];
  return [
    {
      texto:
        "Compactar no sale gratis: cada mezcla reescribe en disco datos que ya estaban allí. Aquí corre un LSM real con una memtable de 64 entradas, un tamaño supuesto, y cuenta cada entrada que llega a un archivo.",
      titulo: "Volumen escrito, LSM real con compactación por niveles",
      medida: medida(3),
      datos: dato(2),
      codigo: lineas(COMPACTAR),
    },
    {
      texto:
        "El usuario escribe a ritmo constante. El disco escribe mucho más, porque los mismos datos vuelven a mezclarse.",
      titulo: "Volumen escrito, LSM real con compactación por niveles",
      medida: medida(8),
      datos: dato(7),
      codigo: lineas(COMPACTAR, 1),
    },
    {
      texto: `Al final, ${mil(v.disco.at(-1)! / v.usuario.at(-1)!)} bytes en disco por cada byte del usuario. Ese número se llama amplificación de escritura.`,
      titulo: "Volumen escrito, LSM real con compactación por niveles",
      medida: medida(tomas),
      datos: dato(tomas - 1),
      codigo: lineas(COMPACTAR, 2),
    },
  ];
}

export const NOMBRE_POLITICA: Record<Politica, string> = {
  nunca: "Nunca compactar",
  tandas: "Por tandas",
  niveles: "Por niveles",
};

const costos = (politica: Politica, razon: number) => ({
  ...medirPolitica({ politica, razon }),
  politica,
  razon,
});

const POLITICA = [
  "# escritura: bytes en disco por byte del usuario",
  "# lectura: archivos abiertos por consulta",
  "# espacio: disco ocupado frente a datos vivos",
];

export function pasoCostos(politica: Politica, razon: number): PasoLsm {
  return {
    texto:
      politica === "nunca"
        ? "Sin compactar, escribir es barato. Pero leer y ocupar, carísimo."
        : politica === "tandas"
          ? `Por tandas: espera ${razon} archivos del mismo tamaño y los funde. Baja la razón y mira qué sube.`
          : `Por niveles: cada nivel es un solo archivo, ${razon} veces mayor que el anterior. Mira el precio de esa limpieza.`,
    costos: costos(politica, razon),
    codigo: lineas(POLITICA),
  };
}

export function guionCostos(): PasoLsm[] {
  return [
    {
      texto:
        "12.000 escrituras sobre 3.000 claves y 600 lecturas, con una memtable de 64 entradas: tamaños supuestos. Primero sin compactar nunca. Toda estructura de disco reparte tres costos, y aquí se ven los tres.",
      costos: costos("nunca", 4),
      codigo: lineas(POLITICA),
    },
    {
      texto: "Ahora compacta un poco.",
      costos: costos("nunca", 4),
      predice: {
        enunciado:
          "compactar deja menos archivos. De los tres costos, ¿cuál tiene que subir?",
        respuesta: "escritura",
        opciones: [
          { valor: "escritura", etiqueta: "escritura" },
          { valor: "lectura", etiqueta: "lectura" },
          { valor: "espacio", etiqueta: "espacio" },
        ],
        pista: "Para fundir archivos hay que volver a escribirlos.",
      },
      codigo: lineas(POLITICA, 0),
    },
    {
      texto:
        "Por tandas: leer y ocupar bajan mucho, escribir sube. Es la política clásica para cargas de escritura.",
      costos: costos("tandas", 4),
      codigo: lineas(POLITICA, 0, 1),
    },
    {
      texto:
        "Por niveles: casi un archivo por nivel. Lectura y espacio quedan muy bajos, y escritura se dispara. Bajar una suele subir otra: no hay política que gane en las tres.",
      costos: costos("niveles", 4),
      codigo: lineas(POLITICA),
    },
    pasoCostos("niveles", 4),
  ];
}

export const ESCRITURAS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

export interface AjustesCarga {
  ausentes: boolean;
  filtro: boolean;
  politica: "tandas" | "niveles";
}

const carga = (a: AjustesCarga, escrituras: number): Carga => ({
  escrituras: escrituras / 100,
  politica: a.politica,
  ...(a.ausentes ? { ausentes: 0.9 } : {}),
  ...(a.filtro ? { filtro: true } : {}),
});

export function curvasCarga(a: AjustesCarga): Medida {
  const m = ESCRITURAS.map((e) => medirCarga(carga(a, e)));
  return {
    forma: "linea",
    eje: ESCRITURAS.map((e) => `${e} %`),
    ejeNombre: "escrituras en la mezcla",
    series: [
      {
        nombre: "B-tree",
        valores: m.map((x) => Number(x.arbol.total.toFixed(2))),
      },
      {
        nombre: "LSM",
        valores: m.map((x) => Number(x.lsm.total.toFixed(2))),
        foco: true,
      },
    ],
  };
}

export const SUPUESTOS_CARGA = `${mil(MODELO_CARGA.claves)} claves, ${mil(MODELO_CARGA.operaciones)} operaciones, ${MODELO_CARGA.porPagina} claves por página y la raíz del B-tree en memoria: supuestos del modelo.`;

const CARGA = [
  "para cada operación de la mezcla:",
  "    córrela en los dos",
  "    cuenta las páginas que tocó cada uno",
];

const BASE: AjustesCarga = {
  ausentes: false,
  filtro: false,
  politica: "tandas",
};

const barrasDe = (escrituras: number, a: AjustesCarga = BASE) => {
  const m = medirCarga(carga(a, escrituras));
  return {
    m,
    filas: [
      {
        nombre: "B-tree",
        valor: m.arbol.total,
        rotulo: mil(m.arbol.total),
        foco: m.arbol.total < m.lsm.total,
      },
      {
        nombre: "LSM",
        valor: m.lsm.total,
        rotulo: mil(m.lsm.total),
        foco: m.lsm.total <= m.arbol.total,
      },
    ],
  };
};

export function guionCarga(): PasoLsm[] {
  const leer = barrasDe(0);
  const escribir = barrasDe(100);
  const titulo = "Operaciones de disco por operación del usuario, medidas";
  return [
    {
      texto: `El cierre: la misma lista de operaciones corre en un B-tree real y en un LSM real, y se cuentan las páginas tocadas. ${SUPUESTOS_CARGA}`,
      titulo,
      filas: leer.filas.map((f) => ({ ...f, valor: 0, rotulo: "?" })),
      predice: {
        enunciado: "con solo lecturas, ¿quién toca menos páginas?",
        respuesta: "arbol",
        opciones: [
          { valor: "arbol", etiqueta: "B-tree" },
          { valor: "lsm", etiqueta: "LSM" },
        ],
        pista: "El LSM debe mirar varios archivos. El B-tree, un camino fijo.",
      },
      codigo: lineas(CARGA),
    },
    {
      texto: `Solo lecturas: el B-tree toca ${mil(leer.m.arbol.total)} páginas y el LSM ${mil(leer.m.lsm.total)}, porque pregunta archivo por archivo.`,
      titulo,
      filas: leer.filas,
      codigo: lineas(CARGA, 2),
    },
    {
      texto: `Solo escrituras se da la vuelta: ${mil(escribir.m.arbol.total)} contra ${mil(escribir.m.lsm.total)}. El LSM no busca nada al escribir, y escribe por lotes, de varias claves por página.`,
      titulo,
      filas: escribir.filas,
      codigo: lineas(CARGA, 2),
    },
    {
      texto:
        "En medio se cruzan. Mueve la mezcla y prueba: si cambias la política de compactación, el cruce se mueve. Si casi todas las lecturas piden claves que no existen, un filtro de Bloom por SSTable evita abrir la mayoría de los archivos: lo verás más adelante.",
      titulo,
      medida: curvasCarga(BASE),
      codigo: lineas(CARGA),
    },
  ];
}

export function datosCarga(escrituras: number, a: AjustesCarga) {
  const { m, filas } = barrasDe(escrituras, a);
  return {
    filas,
    datos: [
      { nombre: "B-tree, dispersas", valor: mil(m.arbol.dispersas) },
      { nombre: "LSM, dispersas", valor: mil(m.lsm.dispersas) },
      { nombre: "LSM, seguidas", valor: mil(m.lsm.secuenciales) },
    ],
  };
}

const USOS = [
  {
    uso: "Lecturas y rangos, con escrituras moderadas",
    escrituras: 10,
    ajustes: BASE,
    gana: "arbol",
    porque:
      "Pocas páginas por consulta, y un rendimiento estable. Además, sus hojas enlazadas recorren rangos.",
  },
  {
    uso: "Escrituras masivas, como registros y métricas",
    escrituras: 90,
    ajustes: BASE,
    gana: "lsm",
    porque: "Escribe en lotes seguidos, sin buscar nada antes.",
  },
  {
    uso: "Lecturas de claves que casi nunca existen",
    escrituras: 10,
    ajustes: { ...BASE, ausentes: true, filtro: true },
    gana: "lsm",
    porque: "Con filtros por archivo, casi ninguna consulta abre nada.",
  },
] as const;

const ELEGIR = ["si leer manda: B-tree", "si escribir manda: LSM"];

export function guionElegir(): PasoLsm[] {
  const pasos: PasoLsm[] = [];
  USOS.forEach((u) => {
    const b = barrasDe(u.escrituras, u.ajustes);
    pasos.push({
      texto: `${u.uso}.`,
      titulo: "Operaciones de disco por operación del usuario, medidas",
      filas: b.filas.map((f) => ({ ...f, valor: 0, rotulo: "?", foco: false })),
      predice: {
        enunciado: "¿qué eliges para esta carga?",
        respuesta: u.gana,
        opciones: [
          { valor: "arbol", etiqueta: "B-tree" },
          { valor: "lsm", etiqueta: "LSM" },
        ],
        pista: "Mira qué operación domina en esta carga.",
      },
      codigo: lineas(ELEGIR),
    });
    pasos.push({
      texto: `${u.gana === "arbol" ? "B-tree" : "LSM"}. ${u.porque}`,
      titulo: "Operaciones de disco por operación del usuario, medidas",
      filas: b.filas,
      codigo: lineas(ELEGIR, u.gana === "arbol" ? 0 : 1),
    });
  });
  pasos.push({
    texto:
      "Y si necesitas latencia sin picos, B-tree: la compactación consume disco en segundo plano. El equilibrio completo, en una tabla.",
    tabla: {
      columnas: ["Cuánto", "B-tree", "LSM"],
      filas: [
        ["escribir", "toca páginas dispersas", "seguido y en lotes"],
        ["leer", "3 o 4 páginas", "puede mirar varias SSTable"],
        ["espacio", "páginas a medias", "versiones viejas hasta compactar"],
      ],
    },
    codigo: lineas(ELEGIR),
  });
  return pasos;
}

export const COMPACTADOR = 4;
export const LIMITE = 24;

const ATASCO = [
  "si llegan archivos más rápido de lo que se funden:",
  "    se acumulan y cada lectura mira más",
  "    pasado el límite, frenar las escrituras",
];

export function pasoAtasco(ritmo: number): PasoLsm {
  const ticks = medirAtasco({
    ritmo,
    compactador: COMPACTADOR,
    limite: LIMITE,
    ticks: 40,
  });
  const frenadas = ticks.reduce((s, t) => s + t.frenadas, 0);
  const pico = Math.max(...ticks.map((t) => t.archivos));
  return {
    texto:
      ritmo <= COMPACTADOR
        ? `Entran ${ritmo} archivos por tick y el compactador funde ${COMPACTADOR}: todo en orden.`
        : `Entran ${ritmo} y el compactador funde ${COMPACTADOR}. Se acumulan, las lecturas empeoran, y al llegar a ${LIMITE} archivos el sistema frena las escrituras. Se ve como picos de latencia sin motivo aparente.`,
    titulo: `Archivos en disco. Compactador y límite son supuestos: ${COMPACTADOR} por tick, ${LIMITE} archivos`,
    medida: {
      forma: "linea",
      eje: ticks.map((_, i) => i + 1),
      ejeNombre: "tiempo",
      series: [
        {
          nombre: "archivos",
          valores: ticks.map((t) => t.archivos),
          foco: true,
        },
        {
          nombre: "escrituras frenadas",
          valores: ticks.map((t) => t.frenadas),
        },
      ],
    },
    datos: [
      { nombre: "archivos, pico", valor: String(pico), activa: pico >= LIMITE },
      { nombre: "frenadas", valor: mil(frenadas) },
    ],
    codigo: lineas(ATASCO, ritmo <= COMPACTADOR ? 0 : 2),
  };
}

export function guionAtasco(): PasoLsm[] {
  return [
    pasoAtasco(3),
    {
      ...pasoAtasco(3),
      texto: "Ahora las escrituras suben a 6 archivos por tick.",
      predice: {
        enunciado:
          "el compactador sigue fundiendo 4 por tick. ¿Qué pasa con los archivos?",
        respuesta: "suben",
        opciones: [
          { valor: "igual", etiqueta: "se quedan igual" },
          { valor: "suben", etiqueta: "se acumulan" },
        ],
        pista: "Entran 6 y salen 4.",
      },
    },
    pasoAtasco(6),
    {
      ...pasoAtasco(5),
      texto:
        "Una compactación mal ajustada es la causa más común de problemas de rendimiento en un LSM. Mueve el ritmo y busca dónde empieza a frenar.",
    },
  ];
}

export function guionUsos(): PasoLsm[] {
  const c = lineas(["# lo retomarás en la ruta de bases de datos"]);
  return [
    {
      texto:
        "SQLite, PostgreSQL, MySQL y casi todos los sistemas de archivos modernos usan B-trees o variantes. RocksDB, LevelDB, Cassandra y muchos sistemas de métricas usan LSM. Es uno de los debates de diseño más importantes de las bases de datos.",
      tarjetas: [
        {
          titulo: "B-tree y variantes",
          activa: true,
          filas: [
            ["bases relacionales", "SQLite, PostgreSQL, MySQL"],
            ["sistemas de archivos", "casi todos"],
            ["lo que cuida", "leer"],
          ],
        },
        {
          titulo: "LSM",
          filas: [
            ["clave-valor", "RocksDB, LevelDB"],
            ["distribuidas", "Cassandra"],
            ["lo que cuida", "escribir"],
          ],
        },
      ],
      codigo: c,
    },
  ];
}

export function guionLlevar(): PasoLsm[] {
  const c = lineas(["en disco se mide en bloques, no en comparaciones"], 0);
  const niveles = medirPolitica({ politica: "niveles", razon: 4 });
  const leer = medirCarga({ escrituras: 0 });
  const escribir = medirCarga({ escrituras: 1 });
  return [
    {
      texto: "En disco se mide en bloques, no en comparaciones.",
      tarjetas: [
        {
          titulo: "Solo lecturas",
          activa: true,
          filas: [
            ["B-tree", mil(leer.arbol.total)],
            ["LSM", mil(leer.lsm.total)],
          ],
        },
        {
          titulo: "Solo escrituras",
          filas: [
            ["B-tree", mil(escribir.arbol.total)],
            ["LSM", mil(escribir.lsm.total)],
          ],
        },
      ],
      codigo: c,
    },
    {
      texto:
        "Un B-tree mete cientos de claves en una página, y con mil millones de claves le bastan unos pocos niveles. Crece partiendo nodos y subiendo la clave del medio. Optimiza leer.",
      tarjetas: [
        {
          titulo: "B-tree",
          activa: true,
          filas: [
            ["niveles para mil millones", "3 a 5"],
            ["crece", "por arriba"],
            ["optimiza", "leer"],
          ],
        },
      ],
      codigo: c,
    },
    {
      texto:
        "Un LSM escribe en memoria y vuelca archivos ordenados e inmutables, lee de lo más nuevo a lo más viejo, y compacta. Optimiza escribir, y lo paga repartido en tres costos.",
      tarjetas: [
        {
          titulo: "LSM, por niveles",
          activa: true,
          filas: [
            ["escritura", `${mil(niveles.escritura)} veces`],
            ["lectura", `${mil(niveles.lectura)} archivos`],
            ["espacio", `${mil(niveles.espacio)} veces`],
          ],
        },
      ],
      codigo: c,
    },
  ];
}
