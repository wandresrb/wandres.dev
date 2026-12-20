import { opciones, type Dato } from "./crecimiento-tipos";
import {
  Csr,
  crearRed,
  claveArista,
  luzDeArista,
  type Foto,
  type Luz,
  type Par,
} from "./grafos";
import { medirEscala } from "./grafos-medidas";
import {
  CIUDADES,
  VUELOS,
  marcar,
  type Banda,
  type Bandas,
  type CeldaBanda,
  type Guion,
  type PasoGrafo,
  type Vista,
} from "./grafos-guiones";

const celda = (
  id: string,
  valor: number | string,
  tono?: CeldaBanda["tono"],
): CeldaBanda => ({ id, valor: String(valor), tono });

export function bandasCsr(
  f: Foto,
  luz: Luz = {},
  rastro: Luz = {},
  ids?: readonly string[],
): Bandas {
  const tono = (p: number, campo: "inicio" | "destinos"): CeldaBanda["tono"] =>
    luz[campo]?.includes(p)
      ? "foco"
      : rastro[campo]?.includes(p)
        ? "rastro"
        : undefined;
  const uno = luz.vertices?.length === 1 ? luz.vertices[0] : undefined;
  return {
    filas: [
      {
        nombre: "inicio",
        indices: true,
        celdas: f.inicio.map((v, k) => celda(`i${k}`, v, tono(k, "inicio"))),
      },
      {
        nombre: "destinos",
        indices: true,
        celdas: f.destinos.map((v, k) =>
          celda(ids?.[k] ?? `d${k}`, v, tono(k, "destinos")),
        ),
      },
    ],
    ...(uno !== undefined && luz.inicio?.length === 2
      ? {
          rango: {
            banda: 1,
            desde: f.inicio[uno]!,
            hasta: f.inicio[uno + 1]!,
            texto: `vecinos de ${uno}`,
          },
        }
      : {}),
  };
}

const CONSTRUIR = [
  "función construir(V, aristas):",
  "    para cada u → v: salidas[u] ← salidas[u] + 1",
  "    inicio[0] ← 0",
  "    para cada u: inicio[u + 1] ← inicio[u] + salidas[u]",
  "    libre ← copia de inicio",
  "    para cada u → v:",
  "        destinos[libre[u]] ← v",
  "        libre[u] ← libre[u] + 1",
];
const LEER = [
  "función vecinos(u):",
  "    desde ← inicio[u]",
  "    hasta ← inicio[u + 1]",
  "    devolver destinos[desde .. hasta)",
];
const ANADIR = [
  "función añadir(u, v):",
  "    pos ← inicio[u + 1]",
  "    mover destinos[pos ..] un lugar a la derecha",
  "    destinos[pos] ← v",
  "    para k de u + 1 a V:",
  "        inicio[k] ← inicio[k] + 1",
];

function guionCsr(): PasoGrafo[] {
  const f = crearRed(4, true, VUELOS).foto();
  const ids = f.lista.flatMap((l, u) => l.map((_, k) => `e${u}${k}`));
  const memoria = [
    "destinos ← todas las listas, una tras otra",
    "inicio[v] ← dónde empiezan los vecinos de v",
    "vecinos de v: destinos[inicio[v] .. inicio[v + 1])",
  ];
  const separadas: Bandas = {
    filas: f.lista.map((l, u) => ({
      nombre: `lista de ${u}`,
      celdas: l.map((w, k) => celda(`e${u}${k}`, w)),
    })),
  };
  const destinos: Banda = {
    nombre: "destinos",
    indices: true,
    celdas: f.destinos.map((v, k) => celda(ids[k]!, v)),
  };
  const base = { foto: f, rotulos: CIUDADES };
  return [
    {
      ...base,
      bandas: separadas,
      codigo: marcar(memoria),
      datos: [
        { nombre: "listas", valor: "4" },
        { nombre: "bloques en memoria", valor: "4", activa: true },
      ],
      texto:
        "Las listas tienen un costo escondido: V listas separadas en memoria, cada una con su puntero, es decir, una dirección que hay que seguir.",
    },
    {
      ...base,
      bandas: { filas: [destinos] },
      codigo: marcar(memoria, 0),
      datos: [{ nombre: "bloques en memoria", valor: "1", activa: true }],
      texto:
        "Si el grafo se construye una vez y luego solo se lee, puedes pegar todas las listas en un solo array: destinos.",
    },
    {
      ...base,
      bandas: { filas: [destinos] },
      codigo: marcar(memoria, 0),
      predice: {
        enunciado:
          "En 1, 2, 0, 3 ya no se ve algo que las listas sí decían. ¿Qué?",
        respuesta: "Dónde empieza cada vértice",
        opciones: opciones(["Los destinos", "Dónde empieza cada vértice"]),
        pista:
          "Los cuatro números siguen ahí. ¿Puedes decir cuáles son del vértice 2?",
      },
      texto:
        "Falta saber dónde empieza cada vértice. Eso lo guarda un segundo array.",
    },
    {
      ...base,
      bandas: bandasCsr(f, { inicio: [0, 1, 2, 3, 4] }, {}, ids),
      codigo: marcar(memoria, 1),
      datos: [{ nombre: "posiciones de inicio", valor: "V + 1 = 5" }],
      texto:
        "inicio[v] dice dónde empiezan los vecinos de v. Tiene V + 1 posiciones, y la última vale E: 4.",
    },
    {
      ...base,
      toca: "destinos",
      bandas: bandasCsr(f, { inicio: [2], destinos: [2] }, {}, ids),
      codigo: marcar(memoria, 1),
      predice: {
        enunciado:
          "inicio[2] vale 2. ¿En qué casilla de destinos empiezan los vuelos de Quito (2)? Tócala.",
        respuesta: 2,
        pista: "El valor de inicio[2] es una posición de destinos.",
      },
      texto:
        "En la posición 2. El valor de inicio es una posición de destinos.",
    },
    {
      ...base,
      bandas: bandasCsr(f, {}, {}, ids),
      codigo: marcar(memoria, 2),
      datos: [
        { nombre: "inicio", valor: "5" },
        { nombre: "destinos", valor: "4" },
        { nombre: "números", valor: "9", activa: true },
      ],
      texto:
        "Dos arrays contiguos y ningún puntero: V + 1 + E números. Este formato se llama CSR (compressed sparse row).",
    },
  ];
}

function guionConstruir(): PasoGrafo[] {
  const aristas: readonly Par[] = [
    [2, 0],
    [0, 2],
    [2, 3],
    [0, 1],
  ];
  const { traza, csr } = Csr.construir(4, aristas);
  const f = crearRed(4, true, aristas).foto();
  const fila = (
    nombre: string,
    n: number,
    valor: (k: number) => number | undefined,
    foco?: number,
  ): Banda => ({
    nombre,
    indices: true,
    celdas: Array.from({ length: n }, (_, k) => {
      const v = valor(k);
      if (v === undefined) return null;
      return celda(`${nombre}${k}`, v, k === foco ? "foco" : undefined);
    }),
  });
  const chips = (foco?: number): Banda => ({
    nombre: "aristas en desorden",
    celdas: aristas.map(([u, v], k) =>
      celda(`a${k}`, `${u}→${v}`, k === foco ? "foco" : undefined),
    ),
  });
  const pasos: PasoGrafo[] = [];
  const conteo = [0, 0, 0, 0];
  const comun = { foto: f, rotulos: CIUDADES };
  pasos.push({
    ...comun,
    bandas: { filas: [chips(), fila("salidas", 4, (k) => conteo[k])] },
    codigo: marcar(CONSTRUIR, 0),
    texto:
      "Las aristas casi nunca llegan en orden. Construirlo tiene tres fases: contar, sumar y colocar. Sin ordenar nada.",
  });
  for (const [n, [u, v]] of aristas.entries()) {
    conteo[u]!++;
    const copia = [...conteo];
    pasos.push({
      ...comun,
      luz: luzDeArista(f, u, v),
      bandas: {
        filas: [chips(n), fila("salidas", 4, (k) => copia[k], u)],
      },
      codigo: marcar(CONSTRUIR, 1),
      texto: `Contar: ${u} → ${v} es una salida más del ${u}.`,
    });
  }
  traza.sumas.forEach((suma, k) => {
    if (k === 0) return;
    const u = k - 1;
    pasos.push({
      ...comun,
      bandas: {
        filas: [
          chips(),
          fila("salidas", 4, (j) => traza.conteo[j], u),
          fila("inicio", 5, (j) => suma[j], k),
        ],
      },
      codigo: marcar(CONSTRUIR, 3),
      ...(k === 2
        ? {
            predice: {
              enunciado:
                "inicio[1] vale 2 y el vértice 1 tiene 0 salidas. ¿Cuánto vale inicio[2]?",
              respuesta: 2,
              opciones: opciones([0, 2, 3]),
              pista: "inicio[2] = inicio[1] + salidas[1].",
            },
          }
        : {}),
      texto:
        k === 2
          ? "También 2: el vértice 1 no tiene aristas, así que su rango queda vacío. Aquí es donde más se confunde el índice."
          : `Sumar: el vértice ${k} empieza donde termina el ${u}: ${suma[k - 1]} + ${traza.conteo[u]} = ${suma[k]}.`,
    });
  });
  const libreInicial = csr.inicio.slice(0, 4);
  const destinos: (number | undefined)[] = [
    undefined,
    undefined,
    undefined,
    undefined,
  ];
  const sumas = fila("inicio", 5, (j) => csr.inicio[j]);
  pasos.push({
    ...comun,
    bandas: {
      filas: [
        chips(),
        sumas,
        fila("libre", 4, (k) => libreInicial[k]),
        fila("destinos", 4, (k) => destinos[k]),
      ],
    },
    codigo: marcar(CONSTRUIR, 4),
    texto:
      "Colocar: libre es una copia de inicio, y dice dónde va la siguiente arista de cada vértice.",
  });
  traza.colocados.forEach(({ u, v, pos, libre }, n) => {
    destinos[pos] = v;
    const copia = [...destinos];
    pasos.push({
      ...comun,
      luz: luzDeArista(f, u, v),
      toca: n === 2 ? "destinos" : undefined,
      bandas: {
        filas: [
          chips(n),
          sumas,
          fila("libre", 4, (k) => libre[k], u),
          fila("destinos", 4, (k) => copia[k], pos),
        ],
      },
      codigo: marcar(CONSTRUIR, 6, 7),
      datos: [
        { nombre: `libre[${u}]`, valor: String(pos), activa: true },
        { nombre: "arista", valor: `${u}→${v}` },
      ],
      ...(n === 2
        ? {
            predice: {
              enunciado: `Toca ${u} → ${v}, y libre[2] vale 3. ¿En qué casilla de destinos cae? Tócala.`,
              respuesta: pos,
              pista: "El número de libre[2] es la posición.",
            },
          }
        : {}),
      texto:
        n === traza.colocados.length - 1
          ? "Listo en O(V + E), sin ordenar: es la misma técnica del ordenamiento por conteo."
          : `${u} → ${v} va a la posición ${pos}, y libre[${u}] avanza una casilla.`,
    });
  });
  return pasos;
}

function guionLeer(): PasoGrafo[] {
  const f = crearRed(4, true, VUELOS).foto();
  const comun = { foto: f, verCsr: true, rotulos: CIUDADES };
  const pasos: PasoGrafo[] = [
    {
      ...comun,
      codigo: marcar(LEER, 0),
      texto:
        "Vecinos del 2 sin ningún puntero: solo dos lecturas de inicio y un rango.",
    },
    {
      ...comun,
      luz: { inicio: [2] },
      codigo: marcar(LEER, 1),
      datos: [
        { nombre: "desde", valor: "2", activa: true },
        { nombre: "hasta", valor: "·" },
      ],
      texto: "inicio[2] = 2: ahí empiezan.",
    },
    {
      ...comun,
      luz: { inicio: [3] },
      rastro: { inicio: [2] },
      codigo: marcar(LEER, 2),
      datos: [
        { nombre: "desde", valor: "2" },
        { nombre: "hasta", valor: "4", activa: true },
      ],
      texto:
        "inicio[3] = 4: donde empieza el siguiente vértice, terminan los del 2.",
    },
    {
      ...comun,
      luz: {
        vertices: [2],
        inicio: [2, 3],
        destinos: [2, 3],
        aristas: [claveArista(2, 0), claveArista(2, 3)],
      },
      codigo: marcar(LEER, 3),
      datos: [{ nombre: "vecinos", valor: "0, 3", activa: true }],
      texto:
        "destinos[2 .. 4) son 0 y 3. El corchete incluye el 2 y deja fuera el 4. Es O(grado), igual que la lista, y en memoria contigua.",
    },
    {
      ...comun,
      luz: { vertices: [1], inicio: [1, 2] },
      codigo: marcar(LEER, 3),
      datos: [
        { nombre: "desde", valor: "2" },
        { nombre: "hasta", valor: "2" },
        { nombre: "vecinos", valor: "ninguno", activa: true },
      ],
      predice: {
        enunciado:
          "inicio[1] = 2 e inicio[2] = 2. ¿Cuántos vecinos tiene el 1?",
        respuesta: 0,
        opciones: opciones([0, 1, 2]),
        pista: "Cuenta las posiciones entre el 2 incluido y el 2 excluido.",
      },
      texto:
        "Ninguno: rango vacío, [2, 2). Lima no tiene vuelos, y no hace falta ningún caso especial.",
    },
    {
      ...comun,
      luz: { vertices: [3], inicio: [3, 4] },
      codigo: marcar(LEER, 2),
      datos: [{ nombre: "inicio[3 + 1]", valor: "4", activa: true }],
      texto:
        "Por esto inicio tiene V + 1 posiciones: el último vértice también necesita un inicio[u + 1].",
    },
    {
      ...comun,
      codigo: marcar(LEER),
      texto:
        "Te toca: toca un vértice o una arista del dibujo y mira qué rango lee.",
    },
  ];
  return pasos;
}

function guionPrecio(error: boolean): PasoGrafo[] {
  const f = crearRed(4, true, VUELOS).foto();
  const base = { rotulos: CIUDADES };
  const movidos = (n: number, c: number): Dato[] => [
    { nombre: "destinos movidos", valor: String(n), activa: n > 0 && c === 0 },
    { nombre: "inicios cambiados", valor: String(c), activa: c > 0 },
  ];
  const fila = (slots: readonly (CeldaBanda | null)[]): Banda => ({
    nombre: "destinos",
    indices: true,
    celdas: slots,
  });
  const inicio = (
    valores: readonly number[],
    foco?: number,
    tono: CeldaBanda["tono"] = "foco",
  ): Banda => ({
    nombre: "inicio",
    indices: true,
    celdas: valores.map((v, k) =>
      celda(`i${k}`, v, k === foco ? tono : undefined),
    ),
  });
  const [a, b, c, d] = ["d0", "d1", "d2", "d3"].map((id, k) =>
    celda(id, f.destinos[k]!),
  ) as [CeldaBanda, CeldaBanda, CeldaBanda, CeldaBanda];
  const nueva = celda("nueva", 3, "foco");
  const pasos: PasoGrafo[] = [
    {
      ...base,
      foto: f,
      luz: { vertices: [1, 3] },
      bandas: {
        filas: [inicio(f.inicio, 2), fila([a, b, c, d])],
        rango: { banda: 1, desde: 2, hasta: 2, texto: "aquí va" },
      },
      codigo: marcar(ANADIR, 1),
      datos: movidos(0, 0),
      texto:
        "Abren un vuelo nuevo: Lima → Cali, 1 → 3. Va al final de los vecinos del 1, en inicio[2] = 2. Pero esa casilla está ocupada.",
    },
    {
      ...base,
      foto: f,
      bandas: {
        filas: [
          inicio(f.inicio),
          fila([a, b, c, null, { ...d, tono: "foco" }]),
        ],
      },
      codigo: marcar(ANADIR, 2),
      datos: movidos(1, 0),
      predice: {
        enunciado:
          "¿Cuántos destinos tienen que moverse para abrir un hueco en la posición 2?",
        respuesta: 2,
        opciones: opciones([0, 1, 2, 4]),
        pista: "Se mueve todo lo que está de la posición 2 en adelante.",
      },
      texto:
        "Son 2: todo lo que hay de la posición 2 en adelante. Empieza por el último, para no pisar nada.",
    },
    {
      ...base,
      foto: f,
      bandas: {
        filas: [
          inicio(f.inicio),
          fila([a, b, null, { ...c, tono: "foco" }, d]),
        ],
      },
      codigo: marcar(ANADIR, 2),
      datos: movidos(2, 0),
      texto:
        "Luego el otro. En un grafo con millones de aristas, este bucle mueve millones de casillas.",
    },
  ];
  const final = crearRed(4, true, VUELOS);
  final.opciones.sinInicio = error;
  final.agregar(1, 3);
  const g = final.foto();
  pasos.push({
    ...base,
    foto: { ...g, inicio: f.inicio },
    luz: luzDeArista(g, 1, 3),
    bandas: { filas: [inicio(f.inicio), fila([a, b, nueva, c, d])] },
    codigo: marcar(ANADIR, 3),
    datos: movidos(2, 0),
    texto: "El hueco queda libre y escribes el 3. Todavía no terminas.",
  });
  const limpia = fila([a, b, celda("nueva", 3), c, d]);
  if (error) {
    pasos.push({
      ...base,
      foto: g,
      luz: { vertices: [1], inicio: [1, 2], aristas: [claveArista(1, 3)] },
      bandas: {
        filas: [inicio(g.inicio, 2, "mal"), limpia],
        rango: { banda: 1, desde: 2, hasta: 2, texto: "vecinos de 1: nada" },
      },
      codigo: marcar(ANADIR, 4),
      datos: [
        { nombre: "inicios cambiados", valor: "0" },
        { nombre: "vecinos(1)", valor: "nada", activa: true },
      ],
      texto:
        "El error: nadie actualizó inicio. La arista 1 → 3 está en destinos, pero vecinos(1) sigue leyendo [2, 2): vacío. La acabas de añadir y no existe.",
    });
    pasos.push({
      ...base,
      foto: g,
      luz: { vertices: [2], inicio: [2, 3], destinos: [2, 3] },
      bandas: {
        filas: [inicio(g.inicio), limpia],
        rango: { banda: 1, desde: 2, hasta: 4, texto: "vecinos de 2" },
      },
      codigo: marcar(LEER, 3),
      datos: [
        { nombre: "E", valor: "5" },
        { nombre: `inicio[4]`, valor: String(g.inicio[4]), activa: true },
      ],
      texto:
        "Y el 2 lee casillas que ya no son suyas: la primera es la del vuelo de Lima. La posición 4 queda sin dueño. Debería cumplirse inicio[V] = E, y 4 no es 5.",
    });
    return pasos;
  }
  const paso = [...f.inicio];
  let cambiados = 0;
  for (let k = 2; k <= 4; k++) {
    paso[k]!++;
    cambiados++;
    const copia = [...paso];
    pasos.push({
      ...base,
      foto: { ...g, inicio: copia },
      bandas: { filas: [inicio(copia, k), limpia] },
      codigo: marcar(ANADIR, 5),
      datos: movidos(2, cambiados),
      texto: `inicio[${k}] sube a ${copia[k]}: el vértice ${k < 4 ? k : "final"} ${k < 4 ? "empieza" : "termina"} un lugar más allá.`,
    });
  }
  const escala = medirEscala(1000, 3000);
  pasos.push({
    ...base,
    foto: g,
    bandas: bandasCsr(g, { vertices: [1], inicio: [1, 2] }, {}),
    codigo: marcar(ANADIR),
    datos: movidos(2, 3),
    texto:
      "Se movieron 2 destinos y cambiaron 3 inicios. Ahora vecinos(1) devuelve 3. Esa es la regla: CSR se paga al modificar.",
  });
  pasos.push({
    ...base,
    foto: g,
    titulo:
      "Añadir una arista a 1000 vértices y 3000 aristas: casillas que se escriben",
    filas: [
      { nombre: "listas", valor: escala.anadir.lista, rotulo: "1" },
      { nombre: "CSR, al vértice 0", valor: escala.anadir.csrPeor, foco: true },
      { nombre: "CSR, en promedio", valor: escala.anadir.csrMedia },
    ],
    codigo: marcar(ANADIR, 2),
    texto:
      "Grafo fijo con muchas lecturas: CSR. Grafo que recibe aristas sin parar: listas. Es el mismo trato del array frente a la lista, a mayor escala.",
  });
  return pasos;
}

const PRECIOS: Readonly<Record<string, number>> = {
  "0-1": 120,
  "0-2": 80,
  "2-0": 90,
  "2-3": 0,
};

function guionPesos(error: boolean): PasoGrafo[] {
  const r = crearRed(4, true, VUELOS);
  const f: Foto = {
    ...r.foto(),
    aristas: r.aristas.map((e) => ({
      ...e,
      peso: PRECIOS[claveArista(e.u, e.v)]!,
    })),
    pesos: PRECIOS,
    vacio: error ? "0" : "∞",
  };
  const vistas: Vista[] = ["lista", "matriz", "csr"];
  const comun = { foto: f, vistas, rotulos: CIUDADES };
  const codigo = (t: string, activa = true) =>
    marcar([t], ...(activa ? [0] : []));
  const pasos: PasoGrafo[] = [
    {
      ...comun,
      vistas: [],
      codigo: codigo("# peso: un número en cada arista"),
      texto:
        "Las aristas pueden llevar datos. Aquí, el precio de cada vuelo, que se llama peso. Fíjate: Quito → Cali hoy es gratis, cuesta 0.",
    },
    {
      ...comun,
      enfoque: "lista",
      luz: {
        lista: [
          [0, 0],
          [0, 1],
          [2, 0],
          [2, 1],
        ],
      },
      codigo: codigo("g[u] ← pares (destino, peso)"),
      texto:
        "En una lista, cada entrada crece: un par con el destino y el peso.",
    },
    {
      ...comun,
      enfoque: "csr",
      luz: { destinos: [0, 1, 2, 3] },
      codigo: codigo("pesos[p] ← peso de la arista destinos[p]"),
      datos: [{ nombre: "arrays", valor: "inicio, destinos, pesos" }],
      texto:
        "En CSR, un tercer array paralelo: pesos, con las mismas posiciones que destinos.",
    },
  ];
  pasos.push({
    ...comun,
    enfoque: "matriz",
    luz: {
      matriz: [
        [0, 1],
        [0, 2],
        [2, 0],
        [2, 3],
      ],
    },
    codigo: codigo(`m[u][v] ← peso, o ${f.vacio} si no hay arista`),
    ...(error
      ? {}
      : {
          predice: {
            enunciado:
              "En la matriz, la celda guarda el peso. ¿Qué valor debe decir «sin arista»?",
            respuesta: "∞",
            opciones: opciones(["0", "∞"]),
            pista: "Mira el precio de Quito → Cali.",
          },
        }),
    texto: error
      ? "En la matriz, la celda guarda el peso, y aquí usas 0 para «sin arista». Mira las celdas de la fila de Quito."
      : "Infinito, u otro valor especial. El 0 ya significa algo: un vuelo gratis.",
  });
  pasos.push({
    ...comun,
    enfoque: "matriz",
    luz: {
      matriz: [
        [2, 3],
        [2, 1],
      ],
      vertices: [2, 3, 1],
    },
    codigo: codigo(`hay_vuelo(u, v) ← m[u][v] ≠ ${f.vacio}`),
    datos: [
      {
        nombre: "Quito → Cali",
        valor: error ? "no hay" : "sí, 0",
        activa: true,
      },
      { nombre: "Quito → Lima", valor: "no hay" },
    ],
    texto: error
      ? "Las dos celdas valen 0. Tu programa dice que no hay vuelo a Cali, y sí lo hay: acabas de borrar el vuelo gratis."
      : "Con ∞ se distinguen: m[2][3] = 0 es un vuelo gratis, y m[2][1] = ∞ es que no hay vuelo. Activa el error y compara.",
  });
  return pasos;
}

export const GUIONES_CSR = {
  csr: guionCsr,
  construir: guionConstruir,
  leer: guionLeer,
  precio: guionPrecio,
  pesos: guionPesos,
} satisfies Record<string, Guion> as Record<string, Guion> & { precio: Guion };
