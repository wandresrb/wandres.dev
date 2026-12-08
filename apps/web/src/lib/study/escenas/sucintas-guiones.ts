import {
  arbolDe,
  codigoBinario,
  dato,
  formaF,
  lineas,
  num,
  textoBits,
  tira,
  type CasillaF,
  type PasoS,
  type RachaF,
  type Tono,
} from "./sucintas-foto";
import { medirFormas, medirTres } from "./sucintas-medidas";
import {
  ArbolParentesis,
  comprimir,
  contarFormas,
  formas,
  leerComprimido,
  type NodoArbol,
} from "./sucintas";

const hoja = (nombre: string): NodoArbol => ({ nombre, hijos: [] });

export const ARBOL: NodoArbol = {
  nombre: "a",
  hijos: [{ nombre: "b", hijos: [hoja("d")] }, hoja("c")],
};

const NODO = [
  "nodo:",
  "    valor",
  "    izquierdo   # 8 bytes",
  "    derecho     # 8 bytes",
] as const;

const MILLONES = 1_000_000_000;

export function guionProblema(): PasoS[] {
  const t = new ArbolParentesis(ARBOL);
  const base = { punteros: true, sinTira: true };
  return [
    {
      texto:
        "Un árbol como este guarda en cada nodo su valor y dos enlaces, uno a cada hijo. Un enlace es una dirección de memoria, y se llama puntero.",
      arbol: arbolDe(ARBOL, t, base),
      codigo: lineas(NODO, 0),
      datos: [dato("nodos", 4), dato("enlaces", 8)],
    },
    {
      texto:
        "Cada puntero ocupa 8 bytes: 64 bits. Un nodo gasta 16 bytes solo en saber dónde están sus hijos, tenga hijos o no.",
      arbol: arbolDe(ARBOL, t, {
        ...base,
        tonoNodo: (n) => (n === "b" ? "foco" : "tenue"),
      }),
      codigo: lineas(NODO, [2, 3]),
      datos: [dato("por nodo", "16 bytes", true), dato("en bits", 128)],
    },
    {
      texto:
        "Con 4 nodos no importa: son 64 bytes. Ahora piensa en un índice de texto del genoma, con mil millones de nodos.",
      arbol: arbolDe(ARBOL, t, base),
      codigo: lineas(NODO, [2, 3]),
      datos: [dato("4 nodos", "64 bytes"), dato("nodos", num(MILLONES))],
      predice: {
        enunciado: "¿cuánto ocupan solo los enlaces de mil millones de nodos?",
        respuesta: 16,
        opciones: [
          { valor: 1.6, etiqueta: "1,6 GB" },
          { valor: 16, etiqueta: "16 GB" },
          { valor: 160, etiqueta: "160 GB" },
        ],
        pista: "Son 16 bytes por nodo, y mil millones de bytes es 1 GB.",
      },
    },
    {
      texto:
        "16 GB que no guardan ningún dato, solo direcciones. Es la memoria entera de un portátil.",
      filas: [
        { nombre: "Enlaces", valor: 16, rotulo: "16 GB", foco: true },
        { nombre: "Memoria de un portátil", valor: 16, rotulo: "16 GB" },
      ],
      titulo: "Mil millones de nodos",
      codigo: lineas(NODO, [2, 3]),
    },
    {
      texto:
        "Podrías comprimirlo, pero un archivo comprimido hay que descomprimirlo para responder. Volverías a necesitar los 16 GB.",
      casillas: [
        { rotulo: "En disco", detalle: "comprimido", tono: "normal" },
        { rotulo: "Descomprimir", detalle: "para poder leer", tono: "normal" },
        { rotulo: "En memoria", detalle: "16 GB otra vez", tono: "foco" },
        { rotulo: "Responder", detalle: "una consulta", tono: "normal" },
      ],
      codigo: lineas(["abrir(archivo)", "descomprimir todo", "responder"], 1),
    },
    {
      texto:
        "Mira este mismo árbol en 8 bits, sin un solo puntero, y aun así se puede navegar. Una estructura que ocupa casi lo mínimo y responde sin descomprimir se llama sucinta.",
      arbol: arbolDe(ARBOL, t),
      codigo: lineas(["1 1 1 0 0 1 0 0   # el árbol entero"], 0),
      datos: [dato("punteros", "512 bits"), dato("aquí", "8 bits", true)],
    },
  ];
}

const CARTAS = 8;
const PENSADA = 5;
const CONTAR = ["bits ← log2(cuántas cosas posibles)"] as const;

function cartas(lo: number, hi: number): CasillaF[] {
  return Array.from({ length: CARTAS }, (_, k) => ({
    rotulo: String(k + 1),
    tono: k >= lo && k < hi ? "normal" : "tenue",
  }));
}

function subconjuntos(activo?: number): CasillaF[] {
  const letras = ["a", "b", "c"];
  return Array.from({ length: 8 }, (_, k) => {
    const dentro = letras.filter((_, l) => k & (4 >> l));
    return {
      rotulo: dentro.length ? `{${dentro.join(", ")}}` : "{ }",
      detalle: codigoBinario(k, 3),
      tono: activo === undefined ? "normal" : k === activo ? "foco" : "tenue",
    };
  });
}

const CODIGO_FORMA = [
  "función contar(n):",
  "    total ← 0",
  "    para izq en [0, n):",
  "        der ← n − 1 − izq",
  "        total ← total + contar(izq) × contar(der)",
  "    devolver total",
] as const;

function listaFormas(n: number, foco?: boolean) {
  const lista = formas(n);
  const largo = Math.ceil(Math.log2(lista.length)) || 1;
  return lista.map((f, k) =>
    formaF(f, codigoBinario(k, largo), foco ? "foco" : "normal"),
  );
}

export function guionMinimo(): PasoS[] {
  const medidas = medirFormas();
  const pasos: PasoS[] = [
    {
      texto: `Pensé una de estas ${CARTAS} cartas. Solo puedes preguntarme cosas que se respondan con sí o no. ¿Cuántas preguntas necesitas?`,
      casillas: cartas(0, CARTAS),
      codigo: lineas(CONTAR),
      datos: [dato("posibles", CARTAS), dato("respuestas", "—")],
    },
  ];
  let lo = 0;
  let hi = CARTAS;
  let respuestas = "";
  const predecir = (texto: string): PasoS => ({
    texto,
    casillas: cartas(lo, hi),
    codigo: lineas(CONTAR),
    datos: [dato("posibles", hi - lo), dato("respuestas", respuestas || "—")],
  });
  while (hi - lo > 1) {
    const mid = (lo + hi) / 2;
    const derecha = PENSADA >= mid;
    respuestas += derecha ? "1" : "0";
    if (derecha) lo = mid;
    else hi = mid;
    pasos.push(
      predecir(
        `¿Está en la ${derecha ? "segunda" : "primera"} mitad de lo que queda? Sí. Quedan ${hi - lo}. Anota un ${derecha ? "1" : "0"} si fue la segunda mitad.`,
      ),
    );
    if (hi - lo === 2)
      pasos.at(-1)!.predice = {
        enunciado: "¿cuántas preguntas en total, contando las que ya hiciste?",
        respuesta: 3,
        opciones: [
          { valor: 2, etiqueta: "2" },
          { valor: 3, etiqueta: "3" },
          { valor: 4, etiqueta: "4" },
        ],
        pista: "Cada respuesta parte por la mitad lo que queda: 8, 4, 2, 1.",
      };
  }
  pasos.push(
    {
      texto: `Las respuestas ${respuestas} nombran la carta ${PENSADA + 1}. Una pregunta es un bit. Si hay X cosas posibles, necesitas log₂ X bits: cuántas veces partes X por la mitad hasta llegar a 1.`,
      casillas: cartas(PENSADA, PENSADA + 1).map((c, k) =>
        k === PENSADA ? { ...c, tono: "foco" as Tono } : c,
      ),
      codigo: lineas(CONTAR, 0),
      datos: [dato("log₂ 8", 3, true), dato("nombre", respuestas)],
    },
    {
      texto:
        "Otro caso: eliges un grupo entre a, b y c. Hay 8 grupos posibles, así que bastan 3 bits. Fíjate qué dice cada bit: si cada letra está o no.",
      casillas: subconjuntos(),
      codigo: lineas(CONTAR, 0),
      datos: [dato("elementos", 3), dato("posibles", "2³ = 8")],
    },
    {
      texto:
        "El grupo {a, c} se escribe 101. Con n elementos hay 2ⁿ grupos: n bits, uno por elemento. Un array de n bits ya es lo mínimo. Lo difícil no es guardarlo, sino preguntarle cosas rápido.",
      casillas: subconjuntos(5),
      codigo: lineas(CONTAR, 0),
      datos: [dato("{a, c}", "101", true)],
    },
    {
      texto:
        "Ahora un árbol binario: cada nodo puede tener hijo izquierdo y derecho. Sin mirar los valores, ¿cuántas formas distintas hay? Con 1 nodo, una. Con 2, dos.",
      formas: [
        ...listaFormas(1).map((f) => ({ ...f, codigo: "1 nodo" })),
        ...listaFormas(2).map((f) => ({ ...f, codigo: "2 nodos" })),
      ],
      codigo: lineas(CODIGO_FORMA),
      datos: [dato("n = 1", 1), dato("n = 2", 2)],
      predice: {
        enunciado: "¿cuántas formas distintas tiene un árbol de 3 nodos?",
        respuesta: 5,
        opciones: [
          { valor: 3, etiqueta: "3" },
          { valor: 5, etiqueta: "5" },
          { valor: 8, etiqueta: "8" },
        ],
        pista:
          "La raíz es un nodo. Reparte los otros 2: dos a la izquierda, uno a cada lado o dos a la derecha.",
      },
    },
    {
      texto:
        "Son 5. No caben en 2 bits, que solo dan 4 nombres, así que hacen falta 3. Debajo de cada forma está su nombre.",
      formas: listaFormas(3),
      codigo: lineas(CODIGO_FORMA, 4),
      datos: [dato("formas", 5, true), dato("bits", 3)],
    },
    {
      texto: `Con 4 nodos son ${contarFormas(4)}, contadas una a una por el programa. Caben en 4 bits. Con 4 nodos y punteros gastarías 512 bits.`,
      formas: listaFormas(4),
      codigo: lineas(CODIGO_FORMA, [2, 3, 4]),
      datos: [dato("formas", 14, true), dato("bits", 4)],
    },
    {
      texto:
        "Cuenta hasta 30 nodos: las formas crecen como 4ⁿ. Y log₂ de 4ⁿ es 2n. Unos 2 bits por nodo bastan para decir qué forma tiene el árbol.",
      medida: {
        forma: "linea",
        eje: medidas.map((m) => m.n),
        ejeNombre: "nodos",
        series: [
          {
            nombre: "bits mínimos, contados",
            valores: medidas.map((m) => Number(m.bits.toFixed(2))),
            foco: true,
          },
          { nombre: "2n", valores: medidas.map((m) => 2 * m.n) },
        ],
      },
      titulo: "Bits para nombrar una forma",
      codigo: lineas(CODIGO_FORMA, 5),
      datos: [
        dato("n = 30", `${num(medidas.at(-1)!.bits)} bits`, true),
        dato("2n", "60 bits"),
      ],
    },
    {
      texto:
        "Un árbol con punteros gasta 128 bits por nodo, 64 veces lo que la información exige. Toda esa diferencia es espacio que no guarda ningún dato.",
      filas: [
        { nombre: "Lo que hace falta", valor: 2, rotulo: "2 bits", foco: true },
        { nombre: "Con punteros", valor: 128, rotulo: "128 bits" },
      ],
      titulo: "Por nodo",
      codigo: lineas(NODO, [2, 3]),
    },
  );
  return pasos;
}

const CORTA = textoBits("1111 1000 0000 0011 1110 0000 0000 1111");
const LEER = [
  "función leer(posición):",
  "    inicio ← 0",
  "    para cada racha:",
  "        si posición < inicio + largo:",
  "            devolver su valor",
  "        inicio ← inicio + largo",
] as const;

function rachasDe(leidas: number, marcada?: number): RachaF[] {
  const c = comprimir(CORTA);
  return c.rachas.map((largo, k) => ({
    valor: (c.primero + k) % 2,
    largo,
    tono:
      k === marcada
        ? "foco"
        : leidas > k
          ? "normal"
          : leidas === 0
            ? "normal"
            : "tenue",
  }));
}

export function guionComprimir(): PasoS[] {
  const c = comprimir(CORTA);
  const objetivo = 20;
  const lectura = leerComprimido(c, objetivo);
  const t = medirTres();
  const pasos: PasoS[] = [
    {
      texto: `Comprimir aprovecha lo que se repite. En vez de escribir 11111, anota «cinco unos». Estos ${CORTA.length} bits caben en ${c.rachas.length} tramos iguales, llamados rachas.`,
      tira: tira(CORTA),
      rachas: rachasDe(0),
      codigo: lineas(LEER),
      datos: [dato("bits", CORTA.length), dato("rachas", c.rachas.length)],
    },
    {
      texto: `Te preguntan qué hay en la posición ${objetivo}. El problema: cada racha mide distinto, y nada dice dónde empieza.`,
      tira: tira(CORTA, {
        tono: (i) => (i === objetivo ? "foco" : "normal"),
      }),
      rachas: rachasDe(0),
      codigo: lineas(LEER, 0),
      predice: {
        enunciado: `¿cuántas rachas tienes que leer para llegar a la posición ${objetivo}?`,
        respuesta: lectura.rachas,
        opciones: [
          { valor: 1, etiqueta: "1" },
          { valor: lectura.rachas, etiqueta: String(lectura.rachas) },
          { valor: c.rachas.length, etiqueta: String(c.rachas.length) },
        ],
        pista: `Suma largos desde el principio hasta pasar de ${objetivo}: 5, luego 5 + 9…`,
      },
    },
  ];
  let inicio = 0;
  for (let k = 0; k < lectura.rachas; k++) {
    const largo = c.rachas[k]!;
    const fin = inicio + largo;
    const desde = inicio;
    pasos.push({
      texto:
        k === lectura.rachas - 1
          ? `Llegas sumando: ${fin} pasa de ${objetivo}. Era un ${(c.primero + k) % 2}. Leíste todo lo anterior para responder una sola pregunta.`
          : `Racha ${k + 1}: ${largo} bits, de la posición ${desde} a la ${fin - 1}. Aún no llegas.`,
      tira: tira(CORTA, {
        tono: (i) =>
          i === objetivo ? "foco" : i < fin && i >= desde ? "normal" : "tenue",
      }),
      rachas: rachasDe(k + 1, k),
      codigo: lineas(LEER, k === lectura.rachas - 1 ? 4 : 5),
      datos: [dato("sumado", fin, true), dato("rachas leídas", k + 1)],
    });
    inicio = fin;
  }
  const mostrar = (
    nombre: string,
    bits: number,
    leidas: number,
    activa: boolean,
  ) => ({
    titulo: nombre,
    filas: [
      ["ocupa", `${num(bits)} bits`],
      ["lecturas", num(leidas)],
    ] as readonly (readonly [string, string])[],
    activa,
  });
  pasos.push(
    {
      texto: `Es lo que le pasa a gzip con la página 300 de un libro: hay que pasar por las anteriores. En ${num(t.n)} bits con rachas, contar los unos antes de la posición ${num(t.i)} obliga a leer ${t.comprimido.leidas} rachas.`,
      tarjetas: [
        mostrar("Comprimir", t.comprimido.bits, t.comprimido.leidas, true),
      ],
      codigo: lineas(LEER, 2),
      pie: "Datos con rachas largas, que es cuando comprimir brilla.",
    },
    {
      texto:
        "Lo contrario es indexar: poner al lado una tabla con cada respuesta ya calculada. Responde en una lectura, y ocupa muchísimo más que los datos.",
      tarjetas: [
        mostrar("Comprimir", t.comprimido.bits, t.comprimido.leidas, false),
        mostrar("Indexar", t.indice.bits, t.indice.leidas, true),
      ],
      codigo: lineas(["tabla[i] ← respuesta para i"], 0),
    },
    {
      texto:
        "Una estructura sucinta intenta las dos cosas: los bits tal cual, más un resumen pequeño. No gana a ninguna en lo suyo, pero responde en pocas lecturas ocupando casi lo mínimo.",
      tarjetas: [
        mostrar("Comprimir", t.comprimido.bits, t.comprimido.leidas, false),
        mostrar("Indexar", t.indice.bits, t.indice.leidas, false),
        mostrar("Sucinta", t.sucinta.bits, t.sucinta.leidas, true),
      ],
      codigo: lineas(["bits + resumen pequeño"], 0),
      pie: "Medido sobre los mismos 4.096 bits.",
    },
    {
      texto:
        "«Casi lo mínimo» tiene un sentido preciso. Si la información pide Z bits, lo sucinto ocupa Z más algo que crece más despacio que Z. Un 3 % extra lo cumple. Los punteros, no.",
      reparto: [
        {
          nombre: "Sucinta",
          datos: 100,
          extra: 3,
          rotulo: "3 % extra",
          foco: true,
        },
        {
          nombre: "Punteros",
          datos: 2,
          extra: 126,
          rotulo: "2 de cada 128 bits",
          mal: true,
        },
      ],
      codigo: lineas(["Z + algo que crece más despacio que Z"], 0),
    },
  );
  return pasos;
}
