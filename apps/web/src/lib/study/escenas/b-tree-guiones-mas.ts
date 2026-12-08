import {
  ArbolB,
  ArbolBMas,
  rangoEnB,
  type Id,
  type Instantanea,
} from "./b-tree";
import {
  KB,
  MEDIOS,
  duracion,
  niveles,
  nivelesBinario,
  parejas,
} from "./b-tree-disco";
import {
  fotoDe,
  fotoMas,
  lineas,
  mil,
  type PasoB,
  type Tono,
} from "./b-tree-foto";
import { MIL_MILLONES } from "./b-tree-guiones";

export const ORDEN_MAS = [10, 20, 30, 70, 60, 50, 40];
export const CLAVES_RANGO = [10, 20, 30, 40, 50, 60, 70, 80, 90];

const FILA = 100;

const MAS = [
  "# nodos internos: solo guías",
  "# hojas: las claves con sus valores",
  "función buscar(x):",
  "    baja por las guías hasta una hoja",
  "    mira en la hoja",
];

export function guionMas(): PasoB[] {
  const a = ArbolBMas.desde(3, ORDEN_MAS);
  const pagina = 16 * KB;
  const conValor = parejas(pagina, 8, 8 + FILA);
  const sinValor = parejas(pagina, 8, 8);
  const hojas = new Map(a.hojas().map((h) => [h.id, "foco" as Tono] as const));
  const insertar = ArbolBMas.desde(3, ORDEN_MAS);
  const eventos: { t: Instantanea; id: Id; mediana: number }[] = [];
  insertar.insertar(55, (e, t) => {
    if (e.tipo === "partir")
      eventos.push({ t, id: e.padre, mediana: e.mediana });
  });
  const partido = eventos[0]!;
  return [
    {
      texto: `Casi todas las bases de datos usan una variante. En un B-tree, cada clave lleva su fila al lado. Con filas de ${FILA} bytes, supuesto, una página de 16 KB da para ${conValor} hijos.`,
      tarjetas: [
        {
          titulo: "Clave con su fila",
          activa: true,
          filas: [
            ["una pareja", `${8 + 8 + FILA} bytes`],
            ["hijos por nodo", mil(conValor)],
          ],
        },
        {
          titulo: "Solo la clave",
          filas: [
            ["una pareja", "16 bytes"],
            ["hijos por nodo", "?"],
          ],
        },
      ],
      codigo: lineas(MAS),
    },
    {
      texto: "Saca las filas de los nodos internos.",
      tarjetas: [
        {
          titulo: "Clave con su fila",
          filas: [
            ["una pareja", `${8 + 8 + FILA} bytes`],
            ["hijos por nodo", mil(conValor)],
            ["niveles", String(niveles(conValor, MIL_MILLONES))],
          ],
        },
        {
          titulo: "Solo la clave",
          activa: true,
          filas: [
            ["una pareja", "16 bytes"],
            ["hijos por nodo", "?"],
            ["niveles", "?"],
          ],
        },
      ],
      predice: {
        enunciado:
          "si cada nodo interno guarda solo claves, ¿qué le pasa a la altura para mil millones de filas?",
        respuesta: "baja",
        opciones: [
          { valor: "baja", etiqueta: "baja" },
          { valor: "igual", etiqueta: "se queda igual" },
          { valor: "sube", etiqueta: "sube" },
        ],
        pista: "Más hijos por nodo: cada nivel multiplica por más.",
      },
      codigo: lineas(MAS, 0),
    },
    {
      texto: `De ${niveles(conValor, MIL_MILLONES)} niveles a ${niveles(sinValor, MIL_MILLONES)}. Esa es la primera idea del B+tree: los valores van solo en las hojas, y los nodos internos guardan claves de guía.`,
      tarjetas: [
        {
          titulo: "Clave con su fila",
          filas: [
            ["hijos por nodo", mil(conValor)],
            ["niveles", String(niveles(conValor, MIL_MILLONES))],
          ],
        },
        {
          titulo: "Solo la clave",
          activa: true,
          filas: [
            ["hijos por nodo", mil(sinValor)],
            ["niveles", String(niveles(sinValor, MIL_MILLONES))],
          ],
        },
      ],
      codigo: lineas(MAS, 0, 1),
    },
    {
      texto:
        "Así queda. Arriba, solo guías. Abajo, todas las claves: el 30 y el 60 aparecen dos veces, una como guía y otra con su valor en la hoja.",
      foto: fotoMas(a.foto(), {
        claves: new Map([
          [30, "foco"],
          [60, "foco"],
        ]),
      }),
      codigo: lineas(MAS, 1),
    },
    {
      texto:
        "Segunda idea: cada hoja conoce a la siguiente. Con esas flechas se recorren las hojas en orden sin volver a subir.",
      foto: fotoMas(a.foto(), { bloques: hojas }),
      codigo: lineas(MAS, 1),
    },
    {
      texto: `Partir una hoja cambia un detalle. Insertamos 55: al partir, el ${partido.mediana} sube como guía pero también se queda en la hoja, porque las hojas lo guardan todo.`,
      foto: fotoMas(partido.t, {
        actual: partido.id,
        claves: new Map([[partido.mediana, "foco"]]),
      }),
      codigo: lineas(MAS),
    },
  ];
}

const RANGO = [
  "función rango(a, b):",
  "    baja una vez hasta la hoja de a",
  "    mientras la hoja tenga claves ≤ b:",
  "        toma sus claves de [a, b]",
  "        hoja ← hoja.siguiente",
];

export const arbolRango = () => ArbolBMas.desde(3, CLAVES_RANGO);

export function guionRango(a: number, b: number): PasoB[] {
  const arbol = arbolRango();
  const t = arbol.foto();
  const r = arbol.rango(a, b);
  const lecturasMas = arbol.lecturas;
  const plano = ArbolB.desde(3, CLAVES_RANGO);
  const planos = rangoEnB(plano, a, b).lecturas.length;
  const dentro = new Map<number, Tono>(
    CLAVES_RANGO.filter((c) => c >= a && c <= b).map((c) => [c, "foco"]),
  );
  const pasos: PasoB[] = [
    {
      texto: `Una consulta como WHERE fecha BETWEEN ${a} AND ${b} pide todo un tramo. Hay ${mil(dentro.size)} claves dentro.`,
      foto: fotoMas(t),
      lecturas: 0,
      codigo: lineas(RANGO),
    },
    {
      texto: "Primero se baja por las guías, como en cualquier búsqueda.",
      foto: fotoMas(t),
      lecturas: 0,
      predice: {
        enunciado: `¿cuántas hojas se leen para traer de ${a} a ${b}?`,
        respuesta: r.hojas.length,
        opciones: [1, 2, 3, 4, 5].map((v) => ({
          valor: v,
          etiqueta: String(v),
        })),
        pista:
          "Cuenta las hojas que tienen alguna clave del tramo, y sigue hasta una clave mayor que el final.",
      },
      codigo: lineas(RANGO, 1),
    },
  ];
  const leidos = new Set<Id>();
  let lecturas = 0;
  r.bajada.slice(0, -1).forEach((id) => {
    leidos.add(id);
    lecturas++;
    pasos.push({
      texto: "Lee un nodo de guías.",
      foto: fotoMas(t, { leidos, actual: id }),
      lecturas,
      codigo: lineas(RANGO, 1),
    });
  });
  r.hojas.forEach((id, k) => {
    leidos.add(id);
    lecturas++;
    pasos.push({
      texto:
        k === 0
          ? "Llega a la primera hoja del tramo."
          : "Sigue la flecha a la hoja de al lado. No sube, no baja: una lectura más.",
      foto: fotoMas(t, { leidos, actual: id, claves: dentro }),
      lecturas,
      codigo: lineas(RANGO, 3, 4),
    });
  });
  pasos.push({
    texto: `${lecturasMas} lecturas. En un B-tree sin flechas, el mismo tramo sube y baja entre hojas: ${planos} lecturas. Cambia el tramo con los controles.`,
    foto: fotoMas(t, { leidos, claves: dentro }),
    lecturas: lecturasMas,
    datos: [
      { nombre: "B+tree", valor: `${lecturasMas} bloques`, activa: true },
      { nombre: "B-tree", valor: `${planos} bloques` },
    ],
    codigo: lineas(RANGO),
  });
  return pasos;
}

const REGISTRO = [
  "función escribir_seguro(cambio):",
  "    añade cambio al registro y confírmalo",
  "    escribe cada página en su sitio",
  "",
  "# tras un apagón:",
  "repite lo que el registro anotó",
];

const SIN_PARTIR = {
  claves: [20],
  hijos: [{ claves: [5, 10, 15] }, { claves: [30, 40] }],
};

const MEDIO_ESCRIBIR = {
  claves: [20],
  hijos: [{ claves: [5, 7] }, { claves: [30, 40] }],
};

export function guionApagon(conRegistro: boolean): PasoB[] {
  const antes = ArbolB.con(3, SIN_PARTIR);
  const despues = ArbolB.con(3, SIN_PARTIR);
  despues.insertar(7);
  const roto = ArbolB.con(3, MEDIO_ESCRIBIR);
  const tenia = [...antes.enOrden(), 7];
  const perdidas = tenia.filter((c) => !roto.enOrden().includes(c));
  const anota = conRegistro
    ? [{ nombre: "registro", valor: "insertar 7", activa: true }]
    : [{ nombre: "registro", valor: "vacío" }];
  const pasos: PasoB[] = [
    {
      texto:
        "Partir un nodo no es una escritura: son tres páginas, la mitad izquierda, la derecha y el padre. El disco las escribe una a una.",
      foto: fotoDe(antes.foto()),
      datos: [{ nombre: "páginas por escribir", valor: "3" }],
      codigo: lineas(REGISTRO),
    },
  ];
  if (conRegistro)
    pasos.push({
      texto:
        "Antes de tocar nada, anota lo que va a hacer al final de un archivo aparte: el registro de escrituras, o WAL. Añadir al final es barato y queda en disco.",
      foto: fotoDe(antes.foto()),
      datos: anota,
      codigo: lineas(REGISTRO, 1),
    });
  const primera = roto.nodo(roto.nodo(roto.raiz).hijos[0]!).id;
  pasos.push(
    {
      texto:
        "Primera página escrita: la mitad izquierda. Las claves que iban a la otra mitad y al padre siguen solo en memoria.",
      foto: fotoDe(roto.foto(), { actual: primera }),
      datos: [{ nombre: "páginas por escribir", valor: "2" }, ...anota],
      codigo: lineas(REGISTRO, 2),
    },
    {
      texto: "Justo aquí se va la luz. La memoria se borra.",
      foto: fotoDe(roto.foto(), {
        bloques: new Map([[primera, "mal"]]),
      }),
      predice: {
        enunciado: "¿cuántas claves ya no existen en ningún lado del disco?",
        respuesta: perdidas.length,
        opciones: [0, 1, 2, 3].map((v) => ({ valor: v, etiqueta: String(v) })),
        pista: `Antes había ${tenia.join(", ")}, contando el 7. Mira cuáles siguen en el dibujo.`,
      },
      datos: anota,
      codigo: lineas(REGISTRO, 2),
    },
  );
  if (!conRegistro) {
    const b = roto.buscar(15);
    pasos.push({
      texto: `Al volver, ${perdidas.join(" y ")} ya no están, y el árbol parece sano: buscar(15) responde «${b.hallada ? "encontrado" : "no está"}» sin ningún error. Activa el registro arriba y repite.`,
      foto: fotoDe(roto.foto(), {
        bloques: new Map([[primera, "mal"]]),
      }),
      datos: [
        {
          nombre: "claves perdidas",
          valor: String(perdidas.length),
          activa: true,
        },
        { nombre: "errores que da", valor: String(roto.comprobar().length) },
      ],
      codigo: lineas(REGISTRO),
    });
    return pasos;
  }
  pasos.push({
    texto:
      "Al volver, el arranque lee el registro y encuentra «insertar 7» sin terminar. Lo repite entero, y el árbol queda completo.",
    foto: fotoDe(despues.foto(), {
      claves: new Map([
        [7, "foco"],
        [10, "foco"],
        [15, "foco"],
      ]),
    }),
    datos: [{ nombre: "claves perdidas", valor: "0", activa: true }, ...anota],
    codigo: lineas(REGISTRO, 5),
  });
  return pasos;
}

export function medirCache(cacheados: number) {
  const n = 20_000;
  const orden = Array.from({ length: n }, (_, i) => (i * 7919) % n);
  const a = ArbolB.desde(15, orden);
  let total = 0;
  const muestras = 400;
  for (let i = 0; i < muestras; i++)
    total += Math.max(0, a.buscar((i * 4099) % n).camino.length - cacheados);
  return { altura: a.altura, lecturas: total / muestras };
}

export function guionRompe(): PasoB[] {
  const codigo = lineas(["hijos ← página / (clave + enlace)"], 0);
  const anchas = parejas(16 * KB, 8, 8);
  const cache = [0, 1, 2].map(medirCache);
  const tamanos = [8, 64, 512, 2048];
  return [
    {
      texto: `Un nodo binario por página: gastas el bloque entero en una clave, y los ${nivelesBinario(MIL_MILLONES)} niveles vuelven. Es el error que dio pie a todo esto.`,
      torres: {
        binario: nivelesBinario(MIL_MILLONES),
        ancho: niveles(anchas, MIL_MILLONES),
        hijos: anchas,
      },
      lecturas: nivelesBinario(MIL_MILLONES),
      codigo,
    },
    {
      texto: `Olvidar la caché de páginas. Los niveles altos suelen estar en memoria. Este árbol real de ${cache[0]!.altura} niveles lee de disco según cuántos tengas ahí: medir en frío exagera el costo, y medir con todo en caché lo esconde.`,
      titulo: "Bloques leídos de disco por consulta, árbol real",
      filas: cache.map((c, k) => ({
        nombre:
          k === 0
            ? "nada en memoria"
            : `${k} ${k === 1 ? "nivel" : "niveles"} en memoria`,
        valor: c.lecturas,
        rotulo: mil(c.lecturas),
        foco: k === 2,
      })),
      codigo,
    },
    {
      texto:
        "Claves enormes. Pocas caben por página y el árbol se hace alto. Por eso se guardan claves truncadas o se comparte el prefijo común.",
      tabla: {
        columnas: ["Clave", "Hijos en 16 KB", "Niveles para mil millones"],
        filas: tamanos.map((t) => {
          const h = parejas(16 * KB, t, 8);
          return [`${mil(t)} bytes`, mil(h), String(niveles(h, MIL_MILLONES))];
        }),
      },
      codigo,
    },
    {
      texto: `Y el costo, con los tiempos supuestos del principio: ${duracion(niveles(anchas, MIL_MILLONES) * MEDIOS.disco.lectura)} en disco mecánico con ${niveles(anchas, MIL_MILLONES)} niveles, contra ${duracion(nivelesBinario(MIL_MILLONES) * MEDIOS.disco.lectura)} con ${nivelesBinario(MIL_MILLONES)}.`,
      titulo: "Una consulta en disco mecánico, con tiempos supuestos",
      filas: [
        {
          nombre: "árbol binario",
          valor: nivelesBinario(MIL_MILLONES) * MEDIOS.disco.lectura,
          rotulo: duracion(nivelesBinario(MIL_MILLONES) * MEDIOS.disco.lectura),
        },
        {
          nombre: "B-tree",
          valor: niveles(anchas, MIL_MILLONES) * MEDIOS.disco.lectura,
          rotulo: duracion(
            niveles(anchas, MIL_MILLONES) * MEDIOS.disco.lectura,
          ),
          foco: true,
        },
      ],
      codigo,
    },
  ];
}
