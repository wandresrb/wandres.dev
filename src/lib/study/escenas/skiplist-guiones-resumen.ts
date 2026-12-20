import type { Tarjeta } from "./segment-trees-foto";
import { Skiplist } from "./skiplist";
import { BUSCAR, metro } from "./skiplist-guiones";
import { INSERTAR } from "./skiplist-guiones-moneda";
import {
  fotoDe,
  idEnlace,
  lineas,
  lugar,
  num,
  rutaEntera,
  trenFinal,
  type PasoSkip,
  type TonoEnlace,
} from "./skiplist-foto";
import {
  listaDe,
  medirChoques,
  medirForma,
  medirInsercion,
  medirNodosTocados,
} from "./skiplist-medidas";

const enlacesTocados = (
  escrituras: readonly { nivel: number; de: number | null }[],
): Record<string, TonoEnlace> =>
  Object.fromEntries(escrituras.map((e) => [idEnlace(e), "foco"]));

export function guionConcurrencia(): PasoSkip[] {
  const dos = metro();
  const e25 = dos.insertar(25, 1).escrituras;
  const e55 = dos.insertar(55, 1).escrituras;
  const m = medirChoques(1024, 300, 5);
  const s = metro();
  const pasos: PasoSkip[] = [
    {
      texto:
        "Muchos programas tienen varios hilos: flujos de ejecución que corren a la vez sobre los mismos datos. Si dos escriben el mismo sitio al mismo tiempo, algo se pierde, y hay que hacerlos esperar. Cuanto menos toque cada escritura, menos se estorban.",
      tarjetas: [
        {
          titulo: "Árbol balanceado",
          filas: [
            ["una rotación toca", "varios nodos seguidos"],
            ["dónde", "a veces cerca de la raíz"],
          ],
        },
        {
          titulo: "Skiplist",
          activa: true,
          filas: [
            ["una inserción toca", "los enlaces vecinos"],
            ["dónde", "alrededor de la clave"],
          ],
        },
      ],
      codigo: lineas(INSERTAR, [6, 7]),
    },
    {
      texto:
        "Dos hilos insertan a la vez: uno 25 y otro 55. En oro, todos los enlaces que escriben.",
      foto: fotoDe(dos, { tonos: enlacesTocados([...e25, ...e55]) }),
      codigo: lineas(INSERTAR, [6, 7]),
      datos: [
        { nombre: "hilo A", valor: "25" },
        { nombre: "hilo B", valor: "55" },
        { nombre: "enlaces", valor: String(e25.length + e55.length) },
      ],
      predice: {
        enunciado: "¿escriben los dos hilos algún enlace en común?",
        respuesta: "no",
        opciones: [
          { valor: "si", etiqueta: "Sí, deben esperarse" },
          { valor: "no", etiqueta: "No, van por sitios distintos" },
        ],
        pista: "Mira qué nodos cambian cerca de 25 y cerca de 55.",
      },
    },
    {
      texto: `No se tocan. Medido con 1.024 claves y 300 parejas de inserciones al azar: solo el ${num(Math.round(m.choques * 1000) / 10)} % escribiría un mismo enlace, y cada inserción hace unas ${num(Math.round(m.escrituras * 10) / 10)} escrituras, sin rotaciones. Un paso breve, en un solo sitio.`,
      foto: fotoDe(dos, { tonos: enlacesTocados([...e25, ...e55]) }),
      codigo: lineas(INSERTAR, [6, 7]),
      datos: [
        {
          nombre: "choques",
          valor: `${num(Math.round(m.choques * 1000) / 10)} %`,
          activa: true,
        },
        {
          nombre: "escrituras",
          valor: num(Math.round(m.escrituras * 10) / 10),
        },
      ],
    },
  ];
  pasos.push({
    texto:
      "Mira una inserción por dentro, escritura por escritura, mientras otro hilo busca en la misma lista.",
    foto: fotoDe(s, { nueva: { clave: 25, altura: 1 } }),
    codigo: lineas(INSERTAR, 5),
    predice: {
      enunciado:
        "otro hilo busca 40 mientras la inserción va por la mitad. ¿Qué encuentra?",
      respuesta: "esta",
      opciones: [
        { valor: "esta", etiqueta: "40 está, como siempre" },
        { valor: "falla", etiqueta: "Puede perderse" },
      ],
      pista:
        "El nivel 0 siempre forma una lista completa: los niveles de arriba solo son atajos.",
    },
  });
  const leer = (x: number) => (s.buscar(x).encontrada ? "está" : "no está");
  const TEXTOS = [
    "Escritura 1: 25 apunta a 30, pero nadie apunta aún a 25. Para quien lee, la lista no ha cambiado.",
    "Escritura 2: 20 apunta a 25. Es la escritura que cuenta: desde este instante 25 está en la lista.",
    "Escritura 3: en el nivel 1, 25 apunta a 30. Todavía es invisible en esta vía.",
    "Escritura 4: 10 apunta a 25, y el atajo queda listo. Antes de esto, quien leía solo iba algo más lento.",
  ];
  let k = 0;
  s.insertar(25, 1, (e) => {
    pasos.push({
      texto: TEXTOS[k]!,
      foto: fotoDe(s, {
        nueva: { clave: 25, altura: 1 },
        sueltos: e.de === 25 ? [{ ...e, tono: "foco" }] : [],
        tonos: { [idEnlace(e)]: "foco" },
      }),
      codigo: lineas(INSERTAR, e.de === 25 ? 6 : 7),
      datos: [
        { nombre: "escritura", valor: `${k + 1} de 4`, activa: true },
        { nombre: "otro hilo busca 25", valor: leer(25) },
        { nombre: "busca 40", valor: leer(40) },
      ],
    });
    k++;
  });
  pasos.push({
    texto:
      "Una búsqueda que vea un estado a medias sigue acertando, solo algo más lenta: primero el nivel 0, que da la corrección; después los atajos. Por eso Java trae ConcurrentSkipListMap y no un árbol concurrente equivalente, y por eso muchas bases de datos la usan para la tabla en memoria que acumula las escrituras recientes, la memtable.",
    foto: fotoDe(s),
    codigo: lineas(INSERTAR),
    datos: [
      { nombre: "reparaciones", valor: "0", activa: true },
      { nombre: "escrituras", valor: "4" },
    ],
  });
  return pasos;
}

const ELEGIR = [
  { valor: "hash", etiqueta: "Tabla hash" },
  { valor: "arbol", etiqueta: "Árbol balanceado" },
  { valor: "skip", etiqueta: "Skiplist" },
];

const COMPARAR = {
  columnas: ["", "Tabla hash", "Árbol balanceado", "Skiplist"],
  filas: [
    [
      "clave exacta",
      "O(1) esperado",
      "O(log n) peor caso",
      "O(log n) esperado",
    ],
    ["rango y orden", "no", "sí", "sí"],
    ["garantía", "depende del hash", "peor caso", "depende de tu azar"],
    ["dificultad", "media", "alta", "baja"],
    ["enlaces por clave", "depende", "2", "unos 2"],
    ["localidad", "buena con sondeo", "mala", "mala"],
  ],
};

export function guionComparacion(): PasoSkip[] {
  const n = 100_000;
  const t = medirNodosTocados(n, 5);
  const pide = (enunciado: string, respuesta: string, pista: string) => ({
    enunciado,
    respuesta,
    opciones: ELEGIR,
    pista,
  });
  return [
    {
      texto:
        "Tres maneras de guardar claves. Ninguna gana en todo: mira cada fila y luego elige para tres casos.",
      comparativa: COMPARAR,
      codigo: lineas(BUSCAR),
    },
    {
      texto:
        "Sin orden ni rangos, la tabla hash va directa a la casilla. Pagar orden que no usas es gastar de más.",
      comparativa: { ...COMPARAR, fila: 0, columna: 1 },
      codigo: lineas(BUSCAR),
      predice: pide(
        "solo preguntas «¿existe esta clave exacta?» y quieres lo más rápido. ¿Qué eliges?",
        "hash",
        "Mira la fila de clave exacta.",
      ),
    },
    {
      texto:
        "Orden, rangos y muchos hilos a la vez: sencillez y pocas escrituras. Es el caso de una memtable.",
      comparativa: { ...COMPARAR, fila: 3, columna: 3 },
      codigo: lineas(BUSCAR),
      predice: pide(
        "necesitas rangos, y varios hilos insertan a la vez. Quieres un código sencillo. ¿Qué eliges?",
        "skip",
        "Busca la opción con rangos y dificultad baja.",
      ),
    },
    {
      texto:
        "Ni una búsqueda puede pasarse de cierto tiempo: hace falta una promesa de peor caso.",
      comparativa: { ...COMPARAR, fila: 2, columna: 2 },
      codigo: lineas(BUSCAR),
      predice: pide(
        "un sistema no tolera ningún pico: cada búsqueda tiene un límite estricto. ¿Qué eliges?",
        "arbol",
        "Mira la fila de garantía.",
      ),
    },
    {
      texto: `La última fila merece atención. Cada nodo visitado puede ser un fallo de caché, un viaje lento a la memoria. Con ${num(n)} claves, la skiplist visita ${num(Math.round(t.lista * 10) / 10)} nodos y un árbol B, que guarda 16 claves en cada nodo, ${num(Math.round(t.b * 10) / 10)}. En una sola hebra, en memoria, suele ganar el árbol B. La skiplist gana por sencillez y concurrencia, no por velocidad bruta.`,
      titulo: `Nodos visitados por búsqueda, ${num(n)} claves`,
      filas: [
        {
          nombre: "skiplist",
          valor: t.lista,
          rotulo: num(Math.round(t.lista * 10) / 10),
          foco: true,
        },
        {
          nombre: "árbol B, 16 por nodo",
          valor: t.b,
          rotulo: num(Math.round(t.b * 10) / 10),
        },
      ],
      codigo: lineas(BUSCAR),
    },
  ];
}

const ceros = (v: number) => {
  let k = 0;
  while (v > 0 && v % 2 === 0 && k < 5) {
    v /= 2;
    k++;
  }
  return k;
};

export function listaAtacada(porClave: boolean) {
  const claves = Array.from({ length: 16 }, (_, k) => 2 * k + 1);
  if (porClave) return Skiplist.conAlturas(claves.map((c) => [c, ceros(c)]));
  const s = new Skiplist({ semilla: 7 });
  for (const c of claves) s.insertar(c);
  return s;
}

export function guionRompe(): PasoSkip[] {
  const forma = medirForma(1024, 7);
  const bytesEnlaces = forma.enlaces * 8;
  return [
    {
      texto:
        "Primer caso: necesitas un peor caso garantizado. La moneda no lo da, por rara que sea la mala suerte. Usa un árbol balanceado.",
      tarjetas: [
        {
          titulo: "Peor caso garantizado",
          activa: true,
          mal: true,
          filas: [["skiplist", "solo esperado"]],
        },
        { titulo: "Mejor opción", filas: [["usa", "árbol balanceado"]] },
      ],
      codigo: lineas(BUSCAR),
    },
    {
      texto: `Segundo caso: claves pequeñas. Con enteros de 8 bytes, cada clave arrastra ${num(Math.round(forma.enlaces * 100) / 100)} enlaces de 8 bytes: ${num(Math.round(bytesEnlaces * 10) / 10)} bytes de enlaces por 8 de datos. Los enlaces pesan más que lo que guardas.`,
      titulo: "Bytes por clave, 1.024 claves medidas",
      filas: [
        { nombre: "la clave", valor: 8 },
        {
          nombre: "sus enlaces",
          valor: bytesEnlaces,
          rotulo: num(Math.round(bytesEnlaces * 10) / 10),
          foco: true,
        },
      ],
      codigo: lineas(INSERTAR, 4),
    },
  ];
}

export function guionAzar(porClave: boolean): PasoSkip[] {
  const s = listaAtacada(porClave);
  const b = s.buscar(31);
  return [
    {
      texto: porClave
        ? `Con el error, la altura sale de la clave: de cuántas veces se divide entre 2. Quien lo sepa envía solo claves impares, todas de altura 0, y buscar 31 cuesta ${b.saltos} saltos. Una lista.`
        : `Tercer caso: azar mal elegido. Con moneda de verdad, estas 16 claves impares dan torres normales y buscar 31 cuesta ${b.saltos} saltos. Activa el error: que la altura salga de la clave.`,
      foto: fotoDe(s, {
        niveles: 5,
        tren: trenFinal(b),
        ruta: rutaEntera(b),
      }),
      codigo: lineas(INSERTAR, 3),
      datos: [
        {
          nombre: "altura sale de",
          valor: porClave ? "la clave" : "la moneda",
        },
        { nombre: "saltos", valor: String(b.saltos), activa: true },
      ],
    },
    {
      texto:
        "Lo mismo pasa si el generador siempre empieza igual: con una semilla conocida, otro puede calcular cada altura de antemano. La moneda debe ser impredecible y no depender de las claves. Así nadie que conozca las claves puede fabricar el peor caso, algo que con una tabla hash mal elegida sí se puede.",
      foto: fotoDe(s, { niveles: 5 }),
      codigo: lineas(INSERTAR, 3),
    },
  ];
}

export function guionUsos(): PasoSkip[] {
  const tarjeta = (activa: number): Tarjeta[] => [
    {
      titulo: "Redis",
      activa: activa === 0,
      filas: [
        ["guarda", "conjuntos ordenados"],
        ["usa", "rangos y puesto"],
      ],
    },
    {
      titulo: "RocksDB y LevelDB",
      activa: activa === 1,
      filas: [
        ["guarda", "la memtable"],
        ["usa", "escribir mientras otros leen"],
      ],
    },
    {
      titulo: "Java",
      activa: activa === 2,
      filas: [
        ["guarda", "ConcurrentSkipListMap"],
        ["usa", "mapa ordenado entre hilos"],
      ],
    },
  ];
  return [
    {
      texto:
        "Redis la usa para sus conjuntos ordenados: una tabla de puntuaciones que responde rangos y puestos.",
      tarjetas: tarjeta(0),
      codigo: lineas(BUSCAR),
    },
    {
      texto:
        "RocksDB y LevelDB, para la memtable, donde caen las escrituras antes de ir a disco.",
      tarjetas: tarjeta(1),
      codigo: lineas(INSERTAR),
    },
    {
      texto:
        "Java, en su mapa concurrente. En todos los casos por la misma razón: un mapa ordenado sencillo, fácil de hacer concurrente.",
      tarjetas: tarjeta(2),
      codigo: lineas(INSERTAR, [6, 7]),
    },
  ];
}

export function guionContada(): PasoSkip[] {
  const s = metro();
  const antes = s.lecturas;
  const ins = s.insertar(25, 1);
  const previos = ins.previos;
  const lecturas = s.lecturas - antes;
  const m = medirInsercion(1000, 5);
  const forma = medirForma(1024, 7);
  const tamanos = forma.conteo.map((v, k) => v - (forma.conteo[k + 1] ?? 0));
  return [
    {
      texto: `¿Cuánto cuesta insertar 25? La misma búsqueda, guardando el nodo previo de cada nivel en un pequeño array: ${previos.map(lugar).reverse().join(", ")}.`,
      foto: fotoDe(metro(), {
        paradas: Object.fromEntries(
          previos.map((p, nivel) => [`${lugar(p)}:${nivel}`, "foco" as const]),
        ),
      }),
      codigo: lineas(INSERTAR, 1),
      datos: [
        { nombre: "lecturas", valor: String(lecturas), activa: true },
        { nombre: "escrituras", valor: "0" },
      ],
    },
    {
      texto: `Por cada nivel de la torre, dos enlaces. Altura 1 son 2 niveles: ${ins.escrituras.length} escrituras. Y una torre vive en 2 niveles de media.`,
      foto: fotoDe(s, {
        tonos: enlacesTocados(ins.escrituras),
      }),
      codigo: lineas(INSERTAR, [6, 7]),
      datos: [
        { nombre: "lecturas", valor: String(lecturas) },
        {
          nombre: "escrituras",
          valor: String(ins.escrituras.length),
          activa: true,
        },
      ],
    },
    {
      texto: `En 1.000 inserciones al azar: ${num(Math.round(m.lecturas))} lecturas y ${num(Math.round(m.escrituras * 10) / 10)} escrituras de media. Un árbol AVL de las mismas claves, tras insertar, revisa la altura de cada nodo del camino, unos ${m.alturaAvl}, y rota ${num(Math.round(m.rotaciones * 100) / 100)} veces por clave. La skiplist solo toca lo que rodea al nodo nuevo.`,
      titulo: "Trabajo tras encontrar el sitio, por inserción",
      filas: [
        {
          nombre: "skiplist: escrituras",
          valor: m.escrituras,
          rotulo: num(Math.round(m.escrituras * 10) / 10),
          foco: true,
        },
        { nombre: "AVL: alturas del camino", valor: m.alturaAvl },
      ],
      codigo: lineas(INSERTAR),
    },
    {
      texto:
        "Esas pocas escrituras son el motivo de su sencillez: una skiplist correcta cabe en unas 60 líneas, frente a varios cientos de un árbol rojinegro completo.",
      tarjetas: [
        {
          titulo: "Skiplist",
          activa: true,
          filas: [
            ["líneas", "unas 60"],
            ["al insertar", "enlaza y termina"],
          ],
        },
        {
          titulo: "Árbol rojinegro",
          filas: [
            ["líneas", "varios cientos"],
            ["al insertar", "colores y rotaciones"],
          ],
        },
      ],
      codigo: lineas(INSERTAR),
    },
    {
      texto: `Cuenta también lo que no se ve: cada nodo es una reserva de memoria distinta, con un array de enlaces de tamaño variable. En 1.024 claves hay ${tamanos[0]} nodos de 1 enlace, ${tamanos[1]} de 2, ${tamanos[2]} de 3… Por eso las implementaciones serias reservan sus nodos en bloques grandes.`,
      titulo: "Nodos según cuántos enlaces guardan, 1.024 claves",
      filas: tamanos.slice(0, 6).map((v, k) => ({
        nombre: `${k + 1} ${k === 0 ? "enlace" : "enlaces"}`,
        valor: v,
        foco: k === 0,
      })),
      codigo: lineas(INSERTAR, 4),
    },
  ];
}

export function guionLlevar(): PasoSkip[] {
  const s = metro();
  const b = s.buscar(40);
  const moneda = metro();
  moneda.insertar(25, 1);
  const a = listaDe(7, 1);
  return [
    {
      texto: "Una skiplist es una lista ordenada con niveles de atajos.",
      foto: fotoDe(s),
      codigo: lineas(BUSCAR),
    },
    {
      texto: "Se busca de arriba abajo, avanzando sin pasarse y bajando.",
      foto: fotoDe(s, { tren: trenFinal(b), ruta: rutaEntera(b) }),
      codigo: lineas(BUSCAR, [3, 4]),
    },
    {
      texto:
        "La altura de cada nodo la decide una moneda, y por eso no hay rebalanceo.",
      foto: fotoDe(moneda),
      codigo: lineas(INSERTAR, 3),
    },
    {
      texto:
        "El azar decide el tiempo, jamás el resultado, y ese O(log n) es esperado, no garantizado.",
      foto: fotoDe(a, { niveles: 3 }),
      codigo: lineas(BUSCAR),
    },
  ];
}
