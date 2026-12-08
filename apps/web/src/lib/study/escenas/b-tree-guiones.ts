import { ArbolB, type Evento, type Forma, type Id } from "./b-tree";
import {
  COMPARAR_NS,
  KB,
  MEDIOS,
  alcances,
  caminoBinario,
  compararEnPagina,
  duracion,
  niveles,
  nivelesBinario,
  parejas,
} from "./b-tree-disco";
import { opciones } from "./crecimiento-tipos";
import { fotoDe, lineas, mil, type PasoB, type Pagina } from "./b-tree-foto";

export const MIL_MILLONES = 1_000_000_000;
const BLOQUES_TIRA = 64;
const OBJETIVO = 123_456_790;

const BUSCAR_BINARIO = [
  "función buscar(n, x):",
  "    leer el bloque de n",
  "    si x = n.clave: devolver encontrado",
  "    si x < n.clave: devolver buscar(n.izq, x)",
  "    devolver buscar(n.der, x)",
];

export const BUSCAR = [
  "función buscar(n, x):",
  "    leer el bloque de n",
  "    i ← primera posición con clave ≥ x",
  "    si n.claves[i] = x: devolver encontrado",
  "    si n es hoja: devolver no está",
  "    devolver buscar(n.hijos[i], x)",
];

const tiempos = (lecturas: number) =>
  (["memoria", "ssd", "disco"] as const).map((m) => ({
    nombre: MEDIOS[m].rotulo,
    valor: lecturas * MEDIOS[m].lectura,
    rotulo: duracion(lecturas * MEDIOS[m].lectura),
    foco: m === "disco",
  }));

export function guionProblema(): PasoB[] {
  const camino = caminoBinario(MIL_MILLONES, OBJETIVO, BLOQUES_TIRA);
  const leidos = (k: number) => camino.slice(0, k).map((c) => c.bloque);
  const pasos: PasoB[] = [
    {
      texto:
        "Una base de datos guarda mil millones de filas en disco. Cada casilla de esta tira es un bloque del disco: el trozo más pequeño que el disco sabe entregar.",
      tira: { total: BLOQUES_TIRA, leidos: [] },
      lecturas: 0,
      codigo: lineas(BUSCAR_BINARIO),
    },
    {
      texto:
        "Pones las filas en un árbol binario balanceado. Cada nodo cae en un bloque cualquiera.",
      tira: { total: BLOQUES_TIRA, leidos: [] },
      lecturas: 0,
      predice: {
        enunciado:
          "cada salto descarta la mitad. ¿Cuántos saltos hacen falta para llegar a una fila entre mil millones?",
        respuesta: nivelesBinario(MIL_MILLONES),
        opciones: opciones([10, 30, 1000, 1_000_000]),
        pista:
          "Divide mil millones entre 2 hasta llegar a 1. 2 elevado a 30 ya pasa de mil millones.",
      },
      codigo: lineas(BUSCAR_BINARIO),
    },
  ];
  camino.slice(0, 3).forEach((c, k) =>
    pasos.push({
      texto:
        k === 0
          ? `La raíz está en el bloque ${c.bloque}. Mira la fila ${mil(c.posicion)} y sigue la búsqueda.`
          : `El siguiente nodo está en el bloque ${c.bloque}, lejos del anterior. Otra lectura.`,
      tira: {
        total: BLOQUES_TIRA,
        leidos: leidos(k + 1),
        actual: c.bloque,
      },
      lecturas: k + 1,
      codigo: lineas(BUSCAR_BINARIO, 1),
    }),
  );
  pasos.push({
    texto: `Y así hasta el final: ${camino.length} nodos, ${camino.length} bloques leídos.`,
    tira: {
      total: BLOQUES_TIRA,
      leidos: leidos(camino.length),
      actual: camino.at(-1)!.bloque,
    },
    lecturas: camino.length,
    codigo: lineas(BUSCAR_BINARIO, 2),
  });
  pasos.push({
    texto:
      "En memoria, 30 saltos no son nada. En disco, cada salto espera al dispositivo. Son tiempos supuestos, los órdenes de magnitud habituales, pero la barra de memoria ni se ve.",
    titulo: "30 lecturas, con tiempos supuestos por lectura",
    filas: tiempos(30),
    lecturas: 30,
    tabla: {
      columnas: ["Una lectura", "Tiempo supuesto"],
      filas: (["memoria", "ssd", "disco"] as const).map((m) => [
        MEDIOS[m].rotulo,
        duracion(MEDIOS[m].lectura),
      ]),
    },
    codigo: lineas(BUSCAR_BINARIO),
  });
  return pasos;
}

const celdasPagina = (kb: number) => (kb * KB) / 16;

export function guionCuenta(): PasoB[] {
  const celdas = celdasPagina(16);
  const objetivo = 417;
  const busca = compararEnPagina(celdas, objetivo);
  const lleno = (p: Partial<Pagina> & { pie: string }): Pagina => ({
    celdas,
    llenas: celdas,
    ...p,
  });
  const leer = duracion(MEDIOS.ssd.lectura);
  const comparar = (k: number) => duracion(k * COMPARAR_NS);
  const pasos: PasoB[] = [
    {
      texto:
        "Un disco no entrega bytes sueltos: lee por páginas, de unos 4 a 16 KB. Esta es una página de 16 KB, y cada puntito son 16 bytes.",
      pagina: { celdas, llenas: 0, pie: "página de 16 KB, sin leer" },
      lecturas: 0,
      codigo: lineas(["leer(bloque)  # siempre la página entera"]),
    },
    {
      texto:
        "Pides un solo byte. El disco trae la página entera. Leer un byte o la página completa cuesta lo mismo: una lectura.",
      pagina: lleno({ pie: "un byte pedido, 16 KB traídos" }),
      lecturas: 1,
      datos: [{ nombre: "SSD, supuesto", valor: leer, activa: true }],
      codigo: lineas(["leer(bloque)  # siempre la página entera"], 0),
    },
    {
      texto: "Ahora la página está en memoria, con sus claves ordenadas.",
      pagina: lleno({ pie: "ya en memoria" }),
      lecturas: 1,
      predice: {
        enunciado: `buscar una clave dentro pide unas ${busca.length} comparaciones, cada una de unos ${duracion(COMPARAR_NS)}. ¿Qué tarda más?`,
        respuesta: "leer",
        opciones: [
          { valor: "comparar", etiqueta: "las comparaciones" },
          { valor: "leer", etiqueta: "leer la página" },
          { valor: "igual", etiqueta: "tardan igual" },
        ],
        pista: `Multiplica: ${busca.length} × ${duracion(COMPARAR_NS)}, y compáralo con ${leer}.`,
      },
      codigo: lineas(["leer(bloque)  # siempre la página entera"]),
    },
  ];
  busca.forEach((p, k) => {
    if (k > 2 && k < busca.length - 1) return;
    pasos.push({
      texto:
        k === 0
          ? "Búsqueda binaria dentro de la página: mira el medio y descarta la mitad."
          : k === busca.length - 1
            ? `Clave hallada en ${busca.length} comparaciones. El contador de lecturas no se movió.`
            : "Otra comparación. Ningún dato nuevo llega del disco.",
      pagina: lleno({
        foco: [p.m],
        tramo: [p.a, p.b],
        pie: `quedan ${mil(p.b - p.a)} parejas por mirar`,
      }),
      lecturas: 1,
      datos: [
        { nombre: "comparaciones", valor: String(k + 1) },
        { nombre: "tiempo comparando", valor: comparar(k + 1), activa: true },
        { nombre: "leer la página", valor: leer },
      ],
      codigo: lineas(["i ← búsqueda binaria en la página  # no lee nada"], 0),
    });
  });
  pasos.push({
    texto: `Comparar costó ${comparar(busca.length)}. Leer, ${leer}: ${mil(MEDIOS.ssd.lectura / (busca.length * COMPARAR_NS))} veces más. Por eso aquí no se cuentan comparaciones, sino lecturas de bloque.`,
    titulo: "Una búsqueda en una página de SSD, con tiempos supuestos",
    filas: [
      {
        nombre: "comparar en la página",
        valor: busca.length * COMPARAR_NS,
        rotulo: comparar(busca.length),
      },
      {
        nombre: "leer la página",
        valor: MEDIOS.ssd.lectura,
        rotulo: leer,
        foco: true,
      },
    ],
    lecturas: 1,
    codigo: lineas(["leer(bloque)  # lo que se paga"], 0),
  });
  return pasos;
}

export const NODO_BINARIO = 24;

export function guionAnchos(): PasoB[] {
  const kb = 4;
  const celdas = celdasPagina(kb);
  const cabe = parejas(kb * KB, 8, 8);
  const codigo = [
    "# clave de 8 bytes, enlace de 8",
    "por página ← 4096 / (8 + 8)",
  ];
  return [
    {
      texto: `Un nodo binario guarda una clave y dos enlaces: ${NODO_BINARIO} bytes. Míralo en una página de ${kb} KB, en oro. El resto del bloque se lee y se tira.`,
      pagina: {
        celdas,
        llenas: 0,
        foco: [0, 1],
        pie: `${NODO_BINARIO} bytes usados de ${mil(kb * KB)}`,
      },
      lecturas: 1,
      codigo: lineas(codigo),
    },
    {
      texto: "Ya que pagas la página entera, úsala entera.",
      pagina: {
        celdas,
        llenas: 0,
        foco: [0, 1],
        pie: `${NODO_BINARIO} bytes usados de ${mil(kb * KB)}`,
      },
      lecturas: 1,
      predice: {
        enunciado:
          "con claves de 8 bytes y enlaces de 8, cada pareja ocupa 16. ¿Cuántas caben en 4 KB, que son 4096 bytes?",
        respuesta: cabe,
        opciones: opciones([16, 128, 256, 1024]),
        pista: "Divide 4096 entre 16.",
      },
      codigo: lineas(codigo, 1),
    },
    {
      texto: `Caben ${cabe}. Eso es un nodo ancho: la misma lectura trae ${cabe} claves en vez de una, y cada una puede llevar a un hijo distinto.`,
      pagina: { celdas, llenas: cabe, pie: `${cabe} parejas en un bloque` },
      lecturas: 1,
      codigo: lineas(codigo, 1),
    },
    {
      texto: `Un nodo binario abre 2 caminos por lectura. Este abre ${cabe}. Para mil millones de claves el árbol pasa de ${nivelesBinario(MIL_MILLONES)} niveles a ${niveles(cabe, MIL_MILLONES)}.`,
      torres: {
        binario: nivelesBinario(MIL_MILLONES),
        ancho: niveles(cabe, MIL_MILLONES),
        hijos: cabe,
      },
      lecturas: niveles(cabe, MIL_MILLONES),
      codigo: lineas(codigo),
    },
    {
      texto: `Con páginas de 16 KB caben ${mil(parejas(16 * KB, 8, 8))} parejas, y mil millones de claves se quedan en altura ${niveles(parejas(16 * KB, 8, 8), MIL_MILLONES)}. Elige el tamaño de página y mira las dos torres.`,
      torres: {
        binario: nivelesBinario(MIL_MILLONES),
        ancho: niveles(parejas(16 * KB, 8, 8), MIL_MILLONES),
        hijos: parejas(16 * KB, 8, 8),
      },
      lecturas: niveles(parejas(16 * KB, 8, 8), MIL_MILLONES),
      codigo: lineas(codigo),
    },
  ];
}

export const FORMA: Forma = {
  claves: [20, 40],
  hijos: [{ claves: [5, 10] }, { claves: [25, 30] }, { claves: [50, 60, 70] }],
};

export function rangoDeHijo(a: ArbolB, id: Id) {
  const padre = [...a.nodos.values()].find((n) => n.hijos.includes(id));
  if (!padre) return undefined;
  const i = padre.hijos.indexOf(id);
  return { desde: padre.claves[i - 1], hasta: padre.claves[i] };
}

const INVARIANTE = [
  "# un nodo con k claves tiene k + 1 hijos",
  "todo lo de hijos[i] va entre claves[i − 1] y claves[i]",
  "todas las hojas están al mismo nivel",
  "cada nodo, salvo la raíz, está al menos a la mitad",
  "las claves de cada nodo están ordenadas",
];

export function guionPartes(): PasoB[] {
  const a = ArbolB.con(3, FORMA);
  const t = a.foto();
  const raiz = t.raiz;
  const hijos = a.nodo(raiz).hijos;
  const hojas = new Map(hijos.map((h) => [h, "foco" as const]));
  return [
    {
      texto:
        "Esto es un B-tree con sitio para 3 claves por bloque. Las casillas punteadas son sitio libre dentro de la página.",
      foto: fotoDe(t),
      codigo: lineas(INVARIANTE),
    },
    {
      texto:
        "La raíz tiene 2 claves y 3 hijos. Las claves hacen de separadores, como los carteles de un pasillo de biblioteca: 20 y 40 parten todo en tres trozos.",
      foto: fotoDe(t, { actual: raiz }),
      codigo: lineas(INVARIANTE, 0),
    },
    {
      texto:
        "Todo lo del primer hijo es menor que 20, todo lo del medio va entre 20 y 40, y lo del último es mayor. Es la regla del árbol binario, repetida en cada hueco.",
      foto: fotoDe(t, {
        rotulos: new Map(
          hijos.map((h, i) => [
            h,
            ["menor que 20", "entre 20 y 40", "mayor que 40"][i]!,
          ]),
        ),
      }),
      codigo: lineas(INVARIANTE, 1),
    },
    {
      texto:
        "Todas las hojas, los bloques sin hijos, están al mismo nivel. Ninguna rama es más larga que otra.",
      foto: fotoDe(t, { bloques: hojas }),
      codigo: lineas(INVARIANTE, 2),
    },
    {
      texto:
        "Cada bloque, menos la raíz, está lleno al menos a la mitad, y sus claves están en orden. Toca un hijo para ver qué claves admite.",
      foto: fotoDe(t),
      codigo: lineas(INVARIANTE, 3, 4),
    },
  ];
}

const LINEA: Partial<Record<Evento["tipo"], number>> = {
  leer: 1,
  encontrar: 3,
  faltar: 4,
};

export function pasosBusqueda(
  a: ArbolB,
  x: number,
  preguntar: boolean,
): PasoB[] {
  const pasos: PasoB[] = [];
  const leidos = new Set<Id>();
  const inicio = a.lecturas;
  let previa: { nodo: Id; hijo: number } | undefined;
  a.buscar(x, (e, t) => {
    const lecturas = a.lecturas - inicio;
    if (e.tipo === "leer") {
      if (previa && preguntar) {
        const padre = t.nodos.get(previa.nodo)!;
        pasos.push({
          texto: `El bloque ${padre.claves.join(" | ")} ya está en memoria y no tiene el ${x}.`,
          foto: fotoDe(t, {
            leidos,
            actual: previa.nodo,
            elegirBloques: new Set(padre.hijos),
          }),
          lecturas: lecturas - 1,
          predice: {
            enunciado: `¿a qué hijo baja la búsqueda del ${x}? Toca el bloque.`,
            respuesta: padre.hijos[previa.hijo]!,
            pista: `Mira entre qué dos claves de ${padre.claves.join(" y ")} cae el ${x}.`,
          },
          codigo: lineas(BUSCAR, 5),
        });
      }
      leidos.add(e.nodo);
      const n = t.nodos.get(e.nodo)!;
      pasos.push({
        texto: `Lee un bloque: ${n.claves.join(" | ")}. Comparar dentro es gratis: ${
          n.claves[e.hijo] === x
            ? `ahí está el ${x}.`
            : n.hijos.length
              ? `el ${x} cae ${e.hijo === 0 ? "antes de la primera clave" : e.hijo === n.claves.length ? "después de la última clave" : `entre ${n.claves[e.hijo - 1]} y ${n.claves[e.hijo]}`}.`
              : `el ${x} no aparece.`
        }`,
        foto: fotoDe(t, { leidos, actual: e.nodo }),
        lecturas,
        codigo: lineas(BUSCAR, LINEA.leer!, 2),
      });
      previa = { nodo: e.nodo, hijo: e.hijo };
    } else if (e.tipo === "encontrar") {
      pasos.push({
        texto: `Encontrado: ${lecturas} ${lecturas === 1 ? "bloque leído" : "bloques leídos"}.`,
        foto: fotoDe(t, {
          leidos,
          actual: e.nodo,
          claves: new Map([[x, "foco"]]),
        }),
        lecturas,
        codigo: lineas(BUSCAR, 3),
      });
    } else if (e.tipo === "faltar") {
      pasos.push({
        texto: `Es una hoja y no tiene el ${x}: no está. Una búsqueda sin éxito también lee un bloque por nivel, ${lecturas} en este árbol.`,
        foto: fotoDe(t, { leidos, actual: e.nodo }),
        lecturas,
        codigo: lineas(BUSCAR, 4),
      });
    }
  });
  return pasos;
}

export function guionBuscar(): PasoB[] {
  const a = ArbolB.con(3, FORMA);
  const uno = pasosBusqueda(a, 30, true);
  a.ponerCero();
  const dos = pasosBusqueda(a, 45, true);
  return [
    {
      texto:
        "Vamos a buscar el 30. El contador grande es lo que se paga: empieza en 0.",
      foto: fotoDe(a.foto()),
      lecturas: 0,
      codigo: lineas(BUSCAR),
    },
    ...uno,
    {
      texto: "Ahora una clave que no está: el 45.",
      foto: fotoDe(a.foto()),
      lecturas: 0,
      codigo: lineas(BUSCAR),
    },
    ...dos,
  ];
}

const NIVELES_CODIGO = [
  "# cada nivel multiplica por los hijos m",
  "claves(h) ← m ^ h − 1",
  "h ← log base m de n",
];

export function alturaReal(hijos: number) {
  const n = 20_000;
  const orden = Array.from({ length: n }, (_, i) => (i * 7919) % n);
  return ArbolB.desde(Math.max(2, hijos - 1), orden).altura;
}

export function guionNiveles(hijos: number): PasoB[] {
  const n = MIL_MILLONES;
  const h = niveles(hijos, n);
  const filas = alcances(hijos, n).map((c, i) => [String(i + 1), mil(c)]);
  const tabla = { columnas: ["Niveles", "Claves, con nodos llenos"], filas };
  const medio = niveles(Math.floor(hijos / 2) || 2, n);
  const torres = { binario: nivelesBinario(n), ancho: h, hijos };
  return [
    {
      texto: `Con hasta ${mil(hijos)} hijos, cada nivel multiplica por ${mil(hijos)}: un nivel llega a ${mil(hijos - 1)} claves, dos a ${mil(hijos ** 2 - 1)}.`,
      tabla: { ...tabla, filas: filas.slice(0, 2) },
      torres: { ...torres, ancho: 2 },
      codigo: lineas(NIVELES_CODIGO, 0),
    },
    {
      texto: "Sigue multiplicando.",
      tabla: { ...tabla, filas: filas.slice(0, 2) },
      predice: {
        enunciado: `con nodos llenos, ¿cuántos niveles hacen falta para mil millones de claves?`,
        respuesta: h,
        opciones: opciones(
          [...new Set([Math.max(1, h - 1), h, h + 1, h + 2])].sort(
            (a, b) => a - b,
          ),
        ),
        pista: "Multiplica por los hijos hasta pasar de mil millones.",
      },
      codigo: lineas(NIVELES_CODIGO, 1),
    },
    {
      texto: `${h} niveles con nodos llenos. Si los nodos están a medias, como pasa de verdad, son unos ${medio}. Frente a los ${nivelesBinario(n)} del árbol binario.`,
      tabla,
      torres,
      lecturas: h,
      datos: [
        { nombre: "llenos", valor: String(h), activa: true },
        { nombre: "a medias", valor: String(medio) },
      ],
      codigo: lineas(NIVELES_CODIGO, 2),
    },
    {
      texto: `La raíz y el segundo nivel se consultan tanto que suelen quedarse en memoria. Entonces una consulta de ${medio} niveles lee ${Math.max(1, medio - 2)} o ${Math.max(1, medio - 1)} páginas de disco, las que están en oro.`,
      torres: { ...torres, ancho: medio, enCache: 2 },
      lecturas: Math.max(1, medio - 2),
      codigo: lineas(NIVELES_CODIGO),
    },
    {
      texto:
        "Es el mismo O(log n) de siempre, con otra base: log en base m en vez de base 2. Ahora elige tú los hijos por nodo: la altura real sale de un árbol de 20.000 claves construido aquí mismo.",
      tabla,
      torres,
      datos: [
        { nombre: "para mil millones", valor: `${h} niveles`, activa: true },
        {
          nombre: "árbol real, 20.000 claves",
          valor: `${alturaReal(hijos)} niveles`,
        },
      ],
      codigo: lineas(NIVELES_CODIGO, 2),
    },
  ];
}
