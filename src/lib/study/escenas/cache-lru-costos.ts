import {
  CAPACIDAD_RECORRIDO,
  CLAVES_BUCLE,
  CLAVES_TAMANO,
  TANDA_FRIO,
  costoHeap,
  costoJuntas,
  costoSoloLista,
  costoSoloTabla,
  enBucle,
  medirArranque,
  medirBucle,
  medirPoliticas,
  medirRecorrido,
  medirTamano,
  politicaMru,
  ponerPorBytes,
  tasa,
  type Bloque,
} from "./cache-lru-medidas";
import { trazaBucle, type PasoClase } from "./cache-lru-guiones";
import { mil, opciones, type Linea, type Medida } from "./crecimiento-tipos";

const marcar = (textos: readonly string[], activa?: number): Linea[] =>
  textos.map((texto, i) => ({ texto, activa: i === activa }));

export const DISCO = 10;
export const MEMORIA = 0.1;

export const tiempoMedio = (t: number) => t * MEMORIA + (1 - t) * DISCO;

const ms = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 2 });
const pct = (v: number) => `${Math.round(v * 100)} %`;
const coma = (v: number) => String(v).replace(".", ",");

export const cuentaMedia = (porcentaje: number) => {
  const t = porcentaje / 100;
  return `${coma(t)} × ${coma(MEMORIA)} + ${coma(Number((1 - t).toFixed(2)))} × ${DISCO} = ${ms(tiempoMedio(t))} ms`;
};

const conTasa = (tasa: number) => ({
  tasa,
  codigo: marcar(
    [
      "media ← tasa × memoria + (1 − tasa) × base",
      `# memoria = ${coma(MEMORIA)} ms, base = ${DISCO} ms`,
    ],
    tasa ? 0 : 1,
  ),
  datos: [
    { nombre: "tasa de aciertos", valor: `${tasa} %` },
    {
      nombre: "tiempo medio",
      valor: `${ms(tiempoMedio(tasa / 100))} ms`,
      activa: true,
    },
  ],
});

export function guionProblema(): PasoClase[] {
  const ejeTasa = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const curva: Medida = {
    forma: "linea",
    eje: ejeTasa.map((t) => `${t} %`),
    ejeNombre: "tasa de aciertos",
    series: [
      {
        nombre: "tiempo medio en ms",
        valores: ejeTasa.map((t) => Number(tiempoMedio(t / 100).toFixed(3))),
        foco: true,
      },
    ],
  };
  return [
    {
      ...conTasa(0),
      texto: `Tu servidor pregunta a una base de datos que tarda ${DISCO} ms. Con cifras redondas, 100 lecturas son 1000 ms.`,
    },
    {
      ...conTasa(0),
      texto: `Leer de memoria tarda ${coma(MEMORIA)} ms, cien veces menos. Una caché es eso: una copia rápida y pequeña de algo lento y grande.`,
    },
    {
      ...conTasa(90),
      texto: `Si 9 de cada 10 lecturas encuentran el dato en la caché, la media es ${cuentaMedia(90)}. La fracción que lo encuentra se llama tasa de aciertos.`,
    },
    {
      ...conTasa(90),
      texto:
        "Mira la barra: casi todo el tiempo lo aportan los fallos, aunque solo sean el 10 %.",
    },
    {
      ...conTasa(99),
      predice: {
        enunciado: "Sube la tasa del 90 % al 99 %. ¿Cuánto vale la media?",
        respuesta: "0,2",
        opciones: [
          { valor: "0,9", etiqueta: "0,9 ms" },
          { valor: "0,2", etiqueta: "0,2 ms" },
          { valor: "1", etiqueta: "1 ms" },
        ],
        pista: `Haz la cuenta: 0,99 × ${coma(MEMORIA)} + 0,01 × ${DISCO}.`,
      },
      texto: `${cuentaMedia(99)}: cinco veces menos, por 9 puntos de tasa. Por eso importa tanto elegir qué expulsar.`,
    },
    {
      ...conTasa(99),
      titulo: "Tiempo medio de una lectura, en ms",
      medida: curva,
      texto:
        "Una recta: cada punto de tasa ahorra lo mismo. Pero al final de la recta queda tan poco que unos pocos puntos dividen el tiempo entre cinco.",
    },
    {
      ...conTasa(90),
      deslizar: true,
      texto:
        "Ahora tú: arrastra la tasa. La memoria es limitada, así que cuando se llena hay que expulsar algo. De esa decisión depende todo este número.",
    },
  ];
}

const SECUENCIA = ["A", "B", "A", "C", "A", "B"];

interface Traza {
  dentro: string[];
  entra?: string;
  sale?: string;
  acierto: boolean;
}

function correr(lru: boolean, capacidad: number): Traza[] {
  let dentro: string[] = [];
  return SECUENCIA.map((k) => {
    const acierto = dentro.includes(k);
    let sale: string | undefined;
    if (acierto) {
      if (lru) dentro = [...dentro.filter((c) => c !== k), k];
    } else {
      if (dentro.length === capacidad) sale = dentro[0]!;
      dentro = [...dentro.slice(sale ? 1 : 0), k];
    }
    return {
      dentro,
      acierto,
      ...(acierto ? {} : { entra: k }),
      ...(sale ? { sale } : {}),
    };
  });
}

export function guionApuesta(): PasoClase[] {
  const fifo = correr(false, 2);
  const lru = correr(true, 2);
  const carrera = (i: number): PasoClase["carrera"] => {
    const carril = (nombre: string, t: Traza[]) => {
      const hechas = t.slice(0, i + 1);
      const ahora = hechas.at(-1);
      return {
        nombre,
        dentro: [...(ahora?.dentro ?? [])].reverse(),
        entra: ahora?.entra,
        sale: ahora?.sale,
        marcas: hechas.map((h) => h.acierto),
        aciertos: hechas.filter((h) => h.acierto).length,
      };
    };
    return {
      lecturas: SECUENCIA,
      i,
      carriles: [
        carril("FIFO: sale quien entró antes", fifo),
        carril("LRU: sale quien lleva más sin usarse", lru),
      ],
    };
  };
  const CODIGO = [
    "si clave está dentro:",
    "    acierto; solo LRU la marca como reciente",
    "si no, y no cabe:",
    "    FIFO saca la que entró antes",
    "    LRU saca la que lleva más sin usarse",
  ];
  const linea = [2, 2, 1, 4, 1, 4];
  const textos = [
    "A entra en las dos: la caché estaba vacía.",
    "B también. Ya están llenas: caben 2.",
    "A: acierto en las dos. LRU anota que A se acaba de usar; FIFO no anota nada.",
    "C no cabe. FIFO saca a A, que entró primero, aunque se acababa de usar. LRU saca a B.",
    "Vuelve A. FIFO la expulsó hace un momento y falla. LRU acierta.",
    "B: fallan las dos.",
  ];
  const base: PasoClase[] = [
    {
      codigo: marcar(CODIGO),
      texto:
        "Ninguna política conoce el futuro. LRU apuesta a que lo usado hace poco se volverá a usar pronto: eso se llama localidad temporal. Míralo con capacidad 2.",
      carrera: carrera(-1),
    },
    ...SECUENCIA.map((_, i) => ({
      texto: textos[i]!,
      carrera: carrera(i),
      codigo: marcar(CODIGO, linea[i]),
    })),
    {
      carrera: carrera(5),
      codigo: marcar(CODIGO),
      texto:
        "LRU acierta 2 y FIFO 1. No es el menos frecuente (eso sería LFU) ni el que entró primero (FIFO): una clave vieja pero leída hace un segundo es de las últimas en salir.",
    },
  ];
  const k = 4;
  base[k] = {
    ...base[k]!,
    predice: {
      enunciado: "C no cabe. ¿A quién expulsa LRU?",
      respuesta: "B",
      opciones: opciones(["A", "B"]),
      pista: "Mira cuál de las dos lleva más tiempo sin leerse.",
    },
  };
  return base;
}

const CODIGO_TABLA = [
  "función expulsar(tabla):",
  "    para cada entrada en tabla:",
  "        si entrada.hora < vieja.hora: vieja ← entrada",
  "    borrar vieja",
];
const CODIGO_LISTA = [
  "función leer(lista, clave):",
  "    para cada nodo desde la cabeza:",
  "        si nodo.clave = clave:",
  "            devolver nodo.valor",
  "    devolver nada",
];

export function guionSoloTabla(): PasoClase[] {
  const horas = [7, 2, 9, 5, 8, 3];
  const celdas = horas.map((h, i) => ({
    rotulo: "abcdef"[i]!,
    detalle: `hora ${h}`,
  }));
  const barrido = (miradas: number, foco?: number) => ({
    titulo: "Tabla hash con la hora del último uso",
    celdas,
    miradas,
    ...(foco === undefined ? {} : { foco }),
  });
  const pasos: PasoClase[] = [
    {
      barrido: barrido(0),
      codigo: marcar(CODIGO_TABLA),
      datos: [{ nombre: "comparaciones", valor: "0" }],
      texto:
        "Primera idea: solo una tabla, con clave, valor y la hora del último uso. Leer es O(1), porque la tabla va directa. ¿Y expulsar?",
    },
  ];
  let peor = 0;
  horas.forEach((h, i) => {
    if (h < horas[peor]!) peor = i;
    pasos.push({
      barrido: barrido(i + 1, peor),
      codigo: marcar(CODIGO_TABLA, 2),
      datos: [{ nombre: "comparaciones", valor: String(i + 1), activa: true }],
      texto:
        i === 0
          ? "La tabla no sabe cuál es la más vieja. Hay que mirar la primera…"
          : `Hora ${h}. La más vieja hasta ahora: ${celdas[peor]!.rotulo}, con hora ${horas[peor]}.`,
    });
  });
  pasos.push({
    barrido: barrido(6, peor),
    codigo: marcar(CODIGO_TABLA, 3),
    datos: [{ nombre: "comparaciones", valor: "6", activa: true }],
    texto:
      "6 claves, 6 comparaciones: O(n). Con la caché llena, cada escritura nueva expulsa, así que cada escritura es O(n).",
  });
  return pasos;
}

export function guionSoloLista(): PasoClase[] {
  const claves = ["c", "a", "f", "b", "e", "d"];
  const barrido = (miradas: number) => ({
    titulo: "Lista doble, de lo más reciente a lo más viejo",
    celdas: claves.map((rotulo) => ({ rotulo })),
    miradas,
    ...(miradas ? { foco: miradas - 1 } : {}),
  });
  const pasos: PasoClase[] = [
    {
      barrido: barrido(0),
      codigo: marcar(CODIGO_LISTA),
      datos: [{ nombre: "comparaciones", valor: "0" }],
      texto:
        "Segunda idea: solo una lista doble. Sabe cuál es la más vieja, y mover un nodo que ya tienes es barato. Pero hay que tenerlo: leer(d).",
    },
  ];
  claves.forEach((k, i) =>
    pasos.push({
      barrido: barrido(i + 1),
      codigo: marcar(CODIGO_LISTA, k === "d" ? 3 : 2),
      datos: [{ nombre: "comparaciones", valor: String(i + 1), activa: true }],
      texto:
        k === "d"
          ? "Por fin: 6 comparaciones para encontrar una clave. O(n) en cada lectura."
          : `${k} no es. El nodo solo sabe cuál es el siguiente, así que hay que seguir.`,
    }),
  );
  return pasos;
}

const CODIGO_HEAP = [
  "función leer(heap, clave):",
  "    n ← localizar clave en el heap",
  "    n.hora ← ahora",
  "    reubicar n bajando por el heap",
];

export function guionOtrasIdeas(): PasoClase[] {
  const eje = [100, 10_000, 100_000];
  const COSTOS = [
    { nombre: "Solo tabla: expulsar", costo: costoSoloTabla },
    { nombre: "Solo lista: leer", costo: costoSoloLista },
    { nombre: "Heap: reubicar", costo: costoHeap },
    { nombre: "Tabla + lista: leer", costo: costoJuntas },
  ];
  const n = eje.at(-1)!;
  return [
    {
      codigo: marcar(CODIGO_HEAP, 3),
      tabla: {
        columnas: ["Idea", "Leer", "Expulsar"],
        filas: [
          ["Tabla con hora", "O(1)", "O(n): busca la hora más vieja"],
          ["Lista doble", "O(n): busca la clave", "O(1): la cola"],
          ["Heap por hora", "O(log n): reubica", "O(log n)"],
          ["Tabla + lista", "O(1)", "O(1)"],
        ],
      },
      texto:
        "Tercera idea: un heap ordenado por hora da el más viejo en O(log n). Pero cada lectura cambia una hora y obliga a reubicar la clave, y además hay que localizarla.",
    },
    {
      titulo: `Pasos de una operación con ${mil(n)} claves`,
      filas: COSTOS.map((c, i) => ({
        nombre: c.nombre,
        valor: c.costo(n),
        foco: i === COSTOS.length - 1,
      })),
      tabla: {
        columnas: ["Claves", ...eje.map(mil)],
        filas: COSTOS.map((c) => [
          c.nombre,
          ...eje.map((v) => mil(c.costo(v))),
        ]),
      },
      codigo: marcar(CODIGO_HEAP, 3),
      texto: `Contado en estructuras reales, con ${mil(n)} claves: la tabla sola compara ${mil(costoSoloTabla(n))} veces para expulsar, la lista sola ${mil(costoSoloLista(n))} para leer, el heap hace ${costoHeap(n)} intercambios y las dos juntas escriben ${costoJuntas(n)} punteros.`,
    },
  ];
}

const CODIGO_COSTO = [
  "leer:  c.tabla[clave]      # hash: O(1) esperado",
  "       mover n             # 6 punteros: O(1)",
  "poner: c.tabla[clave]      # hash: O(1) esperado",
  "       expulsar y añadir   # punteros: O(1)",
];

export function guionCosto(): PasoClase[] {
  return [
    {
      codigo: marcar(CODIGO_COSTO, 0),
      tabla: {
        columnas: ["Operación", "Costo", "Condición"],
        filas: [
          ["leer", "O(1)", "esperado, por la tabla hash"],
          ["poner", "O(1)", "esperado, y la capacidad está fija"],
          [
            "espacio",
            "O(capacidad)",
            "dos enlaces y una entrada de tabla por clave",
          ],
        ],
      },
      texto:
        "«Esperado» viene de la tabla hash: con mala suerte en las colisiones, un paso puede costar más. La lista no añade nada de eso.",
    },
    {
      codigo: marcar(CODIGO_COSTO, 1),
      tabla: {
        columnas: ["Costo escondido", "De dónde sale"],
        filas: [
          [
            "Más memoria por entrada",
            "cada clave lleva un nodo, dos enlaces y su entrada",
          ],
          [
            "Fallos de caché del procesador",
            "cada salto va a un nodo en otro sitio de la memoria",
          ],
          ["Cada lectura escribe", "si varios hilos leen, deben coordinarse"],
        ],
      },
      texto:
        "O(1) no dice que sea gratis. Una tabla simple gasta menos memoria y salta menos, pero no sabe qué expulsar.",
    },
  ];
}

export function guionBucle(): PasoClase[] {
  const eje = [20, 40, 60, 80, 90, 99, 100, 110];
  const m = medirBucle(eje);
  const traza = trazaBucle();
  const lecturas = enBucle(4, 4000);
  const mru = tasa(politicaMru(3), lecturas);
  const antes = eje.indexOf(99);
  const fin = traza.at(-1)!;
  return [
    ...traza,
    {
      ...fin,
      texto: `Ocho lecturas, ocho fallos. Curiosamente, expulsar la más reciente acertaría aquí: en una ejecución larga del mismo bucle llega al ${pct(mru)}. LRU es una apuesta, y este patrón le gana.`,
    },
    {
      titulo: "% de lecturas que aciertan",
      medida: {
        forma: "linea",
        eje,
        ejeNombre: `capacidad, con ${CLAVES_BUCLE} claves en bucle`,
        series: [
          {
            nombre: "LRU",
            valores: m.lru.map((v) => Math.round(v * 100)),
            foco: true,
          },
          {
            nombre: "expulsar la más reciente",
            valores: m.mru.map((v) => Math.round(v * 100)),
          },
        ],
      },
      texto: `Medido con ${CLAVES_BUCLE} claves. Con ${eje[antes]} de capacidad, LRU acierta el ${pct(m.lru[antes]!)}: una sola clave de menos y no sirve de nada. Con ${CLAVES_BUCLE}, salta al ${pct(m.lru[antes + 1]!)}.`,
    },
  ];
}

export function guionRecorrido(): PasoClase[] {
  const m = medirRecorrido();
  const eje = Array.from({ length: m.tandas }, (_, i) => i + 1);
  const serie = (nombre: string, v: readonly number[], foco: boolean) => ({
    nombre,
    valores: v.map((x) => Math.round(x * 100)),
    foco,
  });
  const antes = m.informe[0] - 1;
  const durante = m.informe[0] + 1;
  const hasta = m.informe[0];
  const lru: Medida = {
    forma: "linea",
    eje,
    ejeNombre: "tanda de lecturas",
    series: [serie("LRU", m.lru, true)],
  };
  return [
    {
      titulo: "% de lecturas normales que aciertan",
      medida: { ...lru, hasta },
      texto: `Caché de ${CAPACIDAD_RECORRIDO} entradas con tráfico normal: acierta el ${pct(m.lru[antes]!)} de las lecturas. Va muy bien.`,
    },
    {
      titulo: "% de lecturas normales que aciertan",
      medida: { ...lru, hasta },
      predice: {
        enunciado:
          "Un informe lee muchas filas una sola vez, junto al tráfico normal. ¿Qué pasa con los aciertos del tráfico normal?",
        respuesta: "caen",
        opciones: [
          { valor: "igual", etiqueta: "Siguen igual" },
          { valor: "caen", etiqueta: "Caen" },
          { valor: "suben", etiqueta: "Suben" },
        ],
        pista: "Cada fila del informe entra en la caché y expulsa a otra.",
      },
      texto: "Cada fila entra y expulsa a otra.",
    },
    {
      titulo: "% de lecturas normales que aciertan",
      medida: { ...lru, hasta: m.informe[1] },
      texto: `Cae al ${pct(m.lru[durante]!)}. La caché se llena de filas que nunca volverán, y aun así cada una pasó por lo más reciente.`,
    },
    {
      titulo: "% de lecturas normales que aciertan",
      medida: lru,
      texto:
        "Cuando acaba el informe, se recupera. Mientras tanto, cada lectura normal que falló fue a la base de datos, que es justo lo que la caché debía evitar.",
    },
  ];
}

export function guionBytes(): PasoClase[] {
  const LIMITE = 16;
  const dentro: Bloque[] = [
    { clave: "a", mb: 1 },
    { clave: "b", mb: 2 },
    { clave: "c", mb: 3 },
    { clave: "d", mb: 2 },
    { clave: "e", mb: 4 },
    { clave: "f", mb: 3 },
  ];
  const nuevo = { clave: "vídeo", mb: 10 };
  const r = ponerPorBytes(dentro, nuevo, LIMITE);
  const salen = new Set(r.salen.map((b) => b.clave));
  const CODIGO = [
    "función poner(c, clave, valor):",
    "    mientras c.ocupado + tamaño(valor) > límite:",
    "        expulsar la más vieja",
    "    añadir el nodo en la cabeza",
  ];
  return [
    {
      codigo: marcar(CODIGO, 1),
      regla: { limite: LIMITE, bloques: dentro },
      texto: `LRU cuenta claves: trata igual un valor de 10 bytes y uno de 10 MB. Una caché real suele limitar por bytes. Aquí caben ${LIMITE} MB.`,
    },
    {
      codigo: marcar(CODIGO, 1),
      regla: { limite: LIMITE, bloques: dentro },
      predice: {
        enunciado: `Entra un valor de ${nuevo.mb} MB. ¿Cuántas claves deben salir?`,
        respuesta: r.salen.length,
        opciones: opciones([1, 2, 3, 4]),
        pista: "Saca desde la derecha, la más vieja, hasta que quepan 10 MB.",
      },
      texto: "Salen desde la cola, una a una.",
    },
    {
      codigo: marcar(CODIGO, 2),
      regla: {
        limite: LIMITE,
        bloques: dentro.map((b) => ({ ...b, sale: salen.has(b.clave) })),
      },
      texto: `Salen ${r.salen.length} claves para que quepa una. Expulsar ya no es un solo paso, aunque sí es un trabajo que se paga una vez por cada clave que entró.`,
    },
    {
      codigo: marcar(CODIGO, 3),
      regla: {
        limite: LIMITE,
        bloques: r.dentro.map((b) => ({ ...b, entra: b === nuevo })),
      },
      texto: `El vídeo manda ahora en la caché. Si solo se pide una vez, costó ${r.salen.length} claves útiles.`,
    },
  ];
}

export function guionVariantes(): PasoClase[] {
  const politicas = medirPoliticas();
  const fila = (nombre: string, foco: boolean) => {
    const v = politicas.find((p) => p.nombre === nombre)!.tasa;
    return { nombre, valor: v, foco, rotulo: pct(v) };
  };
  const titulo = "Aciertos del tráfico normal mientras corre el informe";
  const r = medirRecorrido();
  const eje = Array.from({ length: r.tandas }, (_, i) => i + 1);
  return [
    {
      titulo,
      filas: [fila("FIFO", false), fila("LRU exacto", true)],
      texto:
        "Mismo informe, mismo tráfico. LRU exacto gana a FIFO, pero se hunde. Mira tres variantes.",
    },
    {
      titulo,
      filas: [
        fila("FIFO", false),
        fila("LRU exacto", false),
        fila("LRU por segmentos", true),
      ],
      texto:
        "LRU por segmentos: las claves entran en una zona de prueba y solo pasan a la principal si se usan otra vez. El informe se queda en la zona de prueba. Linux lo hace parecido con sus páginas, y MySQL con su caché interna.",
    },
    {
      titulo: "% de lecturas normales que aciertan",
      medida: {
        forma: "linea",
        eje,
        ejeNombre: "tanda de lecturas",
        series: [
          {
            nombre: "por segmentos",
            valores: r.segmentos.map((v) => Math.round(v * 100)),
            foco: true,
          },
          { nombre: "LRU", valores: r.lru.map((v) => Math.round(v * 100)) },
        ],
      },
      texto: "Tanda a tanda: el informe casi no toca a la de segmentos.",
    },
    {
      titulo,
      filas: [
        fila("LRU exacto", false),
        fila("LRU por segmentos", false),
        fila("LRU aproximado", true),
      ],
      texto:
        "LRU aproximado: mantener la lista exacta cuesta. Redis no lo hace: toma unas pocas claves al azar y expulsa la más vieja de la muestra. Con 5 claves se parece mucho a LRU real, con menos memoria.",
    },
    {
      titulo,
      filas: [
        fila("LRU exacto", false),
        fila("LRU por segmentos", false),
        fila("LRU aproximado", false),
        fila("Reloj", true),
      ],
      texto:
        "Reloj: las páginas forman un círculo, con un bit de «usada», y un puntero da vueltas buscando una sin usar. Es lo que suelen usar los sistemas operativos: no pueden actualizar una lista en cada acceso a memoria.",
    },
  ];
}

export function guionTamano(): PasoClase[] {
  const eje = [25, 50, 100, 200, 400, 800];
  const m = medirTamano(eje);
  const serie = (nombre: string, v: readonly number[], foco = false) => ({
    nombre,
    valores: v.map((x) => Math.round(x * 100)),
    foco,
  });
  const desigual = serie("popularidad desigual", m.desigual, true);
  const pareja = serie("todas por igual", m.uniforme);
  const base = {
    forma: "linea" as const,
    eje,
    ejeNombre: `capacidad, con ${mil(CLAVES_TAMANO)} claves`,
  };
  const puntos = (a: number, b: number) =>
    Math.round((m.desigual[b]! - m.desigual[a]!) * 100);
  return [
    {
      titulo: "% de lecturas que aciertan",
      medida: { ...base, series: [desigual], hasta: 1 },
      texto: `Muchas cargas reales son muy desiguales. Aquí, el 10 % de las claves recibe el ${pct(m.arriba)} de las lecturas. Con capacidad ${eje[0]}, un 2,5 % de las claves, ya acierta el ${pct(m.desigual[0]!)}.`,
    },
    {
      titulo: "% de lecturas que aciertan",
      medida: { ...base, series: [desigual], hasta: 1 },
      predice: {
        enunciado: `Si duplicas la caché de ${eje[2]} a ${eje[3]}, ¿cuántos puntos de tasa ganas?`,
        respuesta: puntos(2, 3),
        opciones: opciones([puntos(2, 3), 25, 50]),
        pista:
          "Una caché pequeña ya tiene lo más popular: lo que entra ahora se pide mucho menos.",
      },
      texto: "Sigue la curva.",
    },
    {
      titulo: "% de lecturas que aciertan",
      medida: { ...base, series: [desigual] },
      texto: `Gana ${puntos(2, 3)} puntos. De ${eje[0]} a ${eje[1]}, 25 claves más dieron ${puntos(0, 1)} puntos; de ${eje[4]} a ${eje[5]}, 400 claves más dieron ${puntos(4, 5)}. Cada clave nueva aporta menos.`,
    },
    {
      titulo: "% de lecturas que aciertan",
      medida: { ...base, series: [desigual, pareja] },
      texto: `Si todas las claves se piden por igual no hay truco: con capacidad ${eje[2]} acierta el ${pct(m.uniforme[2]!)}, una décima parte, lo que cabe. Antes de comprar memoria, mide esta curva con tu carga.`,
    },
  ];
}

export function guionFrio(): PasoClase[] {
  const reinicio = 8;
  const tandas = medirArranque(16, reinicio);
  const eje = tandas.map((_, i) => i + 1);
  const normal = tandas[reinicio - 1]!;
  const medida: Medida = {
    forma: "barras",
    eje,
    ejeNombre: `tanda de ${TANDA_FRIO} lecturas`,
    series: [
      { nombre: "lecturas que llegan a la base", valores: tandas, foco: true },
    ],
  };
  return [
    {
      titulo: "Lecturas que llegan a la base, por tanda",
      medida: { ...medida, hasta: reinicio },
      texto: `Una caché añade un estado que hay que razonar. Al empezar, vacía, la mayoría va a la base. Luego se estabiliza: unas ${normal} de cada ${TANDA_FRIO}.`,
    },
    {
      titulo: "Lecturas que llegan a la base, por tanda",
      medida,
      texto: `Tras un reinicio está vacía otra vez: ${tandas[reinicio]} de ${TANDA_FRIO} llegan a la base de golpe. Si el sistema solo aguantaba gracias a la caché, ese arranque en frío puede tumbarlo. Hay que dimensionar pensando también en ese momento.`,
    },
  ];
}

export function guionUsos(): PasoClase[] {
  const PYTHON = [
    "from functools import lru_cache",
    "",
    "@lru_cache(maxsize=128)",
    "def perfil(id):",
    "    return consultar_la_base(id)",
  ];
  return [
    {
      codigo: marcar(PYTHON, 2),
      tabla: {
        columnas: ["Dónde", "Qué guarda"],
        filas: [
          ["Python, functools.lru_cache", "resultados de una función"],
          ["Navegadores", "recursos, con políticas parecidas"],
          ["Bases de datos", "sus páginas más usadas en memoria"],
          ["Procesadores", "aproximaciones de LRU en hardware"],
        ],
      },
      texto:
        "La combinación de tabla y lista también es muy frecuente en entrevistas, porque obliga a usar dos estructuras a la vez.",
    },
    {
      codigo: marcar(PYTHON, 2),
      tabla: {
        columnas: ["Un patrón general", ""],
        filas: [
          ["Una estructura guarda el orden", "la lista"],
          ["Otra da acceso directo a sus piezas", "la tabla"],
        ],
      },
      texto:
        "Esta combinación, una tabla que da acceso directo a los nodos de otra estructura, la verás en cualquier parte donde hagan falta dos formas de llegar a lo mismo.",
    },
  ];
}
