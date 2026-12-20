import { opciones } from "./crecimiento-tipos";
import { METRO, Skiplist } from "./skiplist";
import { BUSCAR, metro, viaje } from "./skiplist-guiones";
import { INSERTAR } from "./skiplist-guiones-moneda";
import {
  fotoDe,
  idEnlace,
  lineas,
  lugar,
  num,
  rutaEntera,
  rutaHasta,
  trenFinal,
  type PasoSkip,
  type Tono,
  type TonoEnlace,
} from "./skiplist-foto";
import {
  listaDe,
  medirCorridas,
  medirTorreMayor,
  peorSemilla,
} from "./skiplist-medidas";

const RANGO = [
  "función rango(s, a, b):",
  "    n ← buscar el primero que no sea menor que a",
  "    mientras n exista y n.clave ≤ b:",
  "        emitir n.clave",
  "        n ← n.siguiente[0]",
];

const PUESTO = [
  "función puesto(s, x):",
  "    p ← 0;  n ← s.cabecera",
  "    para nivel desde el más alto hasta 0:",
  "        mientras n.siguiente[nivel] exista y su clave ≤ x:",
  "            p ← p + n.ancho[nivel]",
  "            n ← n.siguiente[nivel]",
  "    devolver p",
];

const CORRIDAS = 1000;
const N = 256;
let corridas: ReturnType<typeof medirCorridas> | undefined;
const medirUnaVez = () => (corridas ??= medirCorridas(N, CORRIDAS));

function barrasCorridas() {
  const c = medirUnaVez();
  return {
    forma: "barras" as const,
    eje: c.cuenta.map((_, k) => k),
    ejeNombre: "saltos de la búsqueda",
    series: [{ nombre: "corridas", valores: c.cuenta, foco: true }],
  };
}

export function guionGarantias(): PasoSkip[] {
  const c = medirUnaVez();
  const SEMILLAS = [1, 2, 3, 4, 5];
  const CLAVES = METRO.map(([k]) => k);
  const conSemilla = (semilla: number) => {
    const s = new Skiplist({ semilla });
    for (const k of CLAVES) s.insertar(k);
    return s;
  };
  const a = conSemilla(1);
  const b = conSemilla(4);
  const mala = peorSemilla(32, 2000);
  const peor = listaDe(32, mala.semilla);
  const bPeor = peor.buscar(31);
  const n = 32;
  const cruces = new Skiplist({ moneda: () => false });
  for (let i = 0; i < n; i++) cruces.insertar(i);
  const bCruces = cruces.buscar(n - 1);
  return [
    {
      texto:
        "Las mismas siete claves, otra semilla, es decir, otro punto de partida para la secuencia de monedas: otras torres. ¿Puede eso cambiar lo que responde la lista?",
      foto: fotoDe(a, { niveles: 4 }),
      codigo: lineas(BUSCAR),
      datos: [{ nombre: "semilla", valor: "1", activa: true }],
      predice: {
        enunciado:
          "si cambian las monedas, ¿puede buscar(40) dar otra respuesta?",
        respuesta: "no",
        opciones: [
          { valor: "si", etiqueta: "Sí, con mala suerte" },
          { valor: "no", etiqueta: "No, solo cambia el tiempo" },
        ],
        pista:
          "Todas las claves siguen en el nivel 0, y el nivel 0 no depende de la moneda.",
      },
    },
    {
      texto:
        "La moneda solo decide la forma, nunca el resultado: una skiplist siempre responde bien. Lo que depende del azar es cuánto tarda.",
      foto: fotoDe(b, { niveles: 4 }),
      tabla: {
        columnas: ["Semilla", "Altura mayor", "Resultado", "Saltos"],
        filas: SEMILLAS.map((sem) => {
          const s = conSemilla(sem);
          const r = s.buscar(40);
          return [
            String(sem),
            String(s.nivel),
            r.encontrada ? "está" : "no está",
            String(r.saltos),
          ];
        }),
      },
      codigo: lineas(BUSCAR),
      datos: [{ nombre: "semilla", valor: "4", activa: true }],
    },
    {
      texto: `¿Cuánto varía el tiempo? ${num(CORRIDAS)} listas de ${N} claves, cada una con sus monedas, y una búsqueda en cada una. La mayoría gasta unos ${c.mediana} saltos.`,
      titulo: `Saltos de una búsqueda en ${num(CORRIDAS)} corridas, ${N} claves`,
      medida: barrasCorridas(),
      codigo: lineas(BUSCAR),
      datos: [
        { nombre: "mediana", valor: String(c.mediana), activa: true },
        { nombre: "media", valor: num(Math.round(c.media * 10) / 10) },
      ],
    },
    {
      texto: `La cola derecha es lo que promete «esperado»: el 99 % terminó en ${c.p99} saltos o menos, y la peor de las ${num(CORRIDAS)} corridas, la semilla ${c.peorSemilla}, gastó ${c.peor}. Sin atajos serían ${Math.round(N / 2)} de media.`,
      titulo: `Saltos de una búsqueda en ${num(CORRIDAS)} corridas, ${N} claves`,
      medida: barrasCorridas(),
      codigo: lineas(BUSCAR),
      datos: [
        { nombre: "el 99 %", valor: `≤ ${c.p99}` },
        { nombre: "peor", valor: String(c.peor), activa: true },
      ],
    },
    {
      texto: `Una semilla muy mala existe. Entre 2.000 semillas con 32 claves, esta es la peor para llegar a la última: ${bPeor.saltos} saltos, cuando lo normal son ${mala.mediana}. Mira qué baja es la vía a la derecha.`,
      foto: fotoDe(peor, {
        denso: true,
        tren: trenFinal(bPeor),
        ruta: rutaEntera(bPeor),
      }),
      codigo: lineas(BUSCAR),
      datos: [
        { nombre: "semilla", valor: String(mala.semilla) },
        { nombre: "saltos", valor: String(bPeor.saltos), activa: true },
        { nombre: "lo normal", valor: String(mala.mediana) },
      ],
    },
    {
      texto: `El peor caso de verdad es que todas las monedas salgan cruz: la skiplist es una lista y buscar la última cuesta ${bCruces.saltos} saltos, O(n). Por eso su O(log n) es esperado y el de un árbol balanceado es peor caso. Es rarísimo, pero no imposible.`,
      foto: fotoDe(cruces, {
        denso: true,
        niveles: peor.nivel + 1,
        tren: trenFinal(bCruces),
        ruta: rutaEntera(bCruces),
      }),
      tabla: {
        columnas: ["", "Árbol balanceado", "Skiplist"],
        filas: [
          ["buscar", "O(log n) en el peor caso", "O(log n) esperado"],
          ["reequilibrar", "rotaciones", "ninguno: lo hace el azar"],
          ["recorrer en orden", "con recursión", "seguir el nivel 0"],
        ],
      },
      codigo: lineas(BUSCAR),
      datos: [
        { nombre: "saltos", valor: String(bCruces.saltos), activa: true },
      ],
    },
  ];
}

export function guionCifras(): PasoSkip[] {
  const c = medirUnaVez();
  const TAMANOS = [1_000, 10_000, 100_000, 1_000_000];
  const mayores = TAMANOS.map((n, k) =>
    Math.max(...[1, 2, 3].map((d) => medirTorreMayor(n, 10 * k + d))),
  );
  const cola = c.cola
    .slice(0, c.peor + 1)
    .map((v) => Math.round(v * 1000) / 10);
  const doble = cola[c.mediana * 2] ?? 0;
  const triple = cola[c.mediana * 3] ?? 0;
  const mil = 2 ** 30;
  return [
    {
      texto:
        "«O(log n) esperado» es menos alarmante de lo que suena, pero merece la cuenta. Para que una torre llegue al nivel 30 hacen falta 30 caras seguidas.",
      tarjetas: [
        {
          titulo: "30 caras seguidas",
          activa: true,
          filas: [["probabilidad", `1 entre ${num(mil)}`]],
        },
      ],
      codigo: lineas(INSERTAR, 3),
      predice: {
        enunciado:
          "con un millón de claves, ¿qué altura tendrá la torre más alta?",
        respuesta: 20,
        opciones: opciones([10, 20, 40, 1000]),
        pista:
          "Un millón es unas 2²⁰: es el número de veces que puedes partirlo por la mitad.",
      },
    },
    {
      texto: `Medido: ${mayores.map(num).join(", ")}. Cada vez que multiplicas las claves por 10, la torre más alta sube unos 3 niveles. Un tope fijo de 32 niveles basta para miles de millones de claves.`,
      titulo: "Torre más alta, la mayor de 3 corridas",
      filas: TAMANOS.map((n, k) => ({
        nombre: `${num(n)} claves`,
        valor: mayores[k]!,
        foco: k === TAMANOS.length - 1,
      })),
      codigo: lineas(INSERTAR, 3),
    },
    {
      texto:
        "¿Y que todas salgan cruz? Exige acertar n monedas seguidas: 1 entre 2ⁿ. Con mil claves es un 1 seguido de unos 300 ceros: menos probable que ganar cualquier lotería, muchas veces seguidas.",
      tarjetas: [
        { titulo: "n = 10", filas: [["todo cruz", `1 entre ${num(2 ** 10)}`]] },
        { titulo: "n = 32", filas: [["todo cruz", `1 entre ${num(2 ** 32)}`]] },
        {
          titulo: "n = 1.000",
          activa: true,
          filas: [["todo cruz", "1 entre 10³⁰¹"]],
        },
      ],
      codigo: lineas(INSERTAR, 3),
    },
    {
      texto: `Se puede demostrar más: la probabilidad de pasarse mucho cae muy deprisa. A esto se le llama «con alta probabilidad». En las ${num(CORRIDAS)} corridas, pasan del doble de la mediana el ${num(doble)} % y del triple el ${num(triple)} %.`,
      titulo: "Corridas que superan cada número de saltos, en %",
      medida: {
        forma: "linea",
        eje: cola.map((_, k) => k),
        ejeNombre: "saltos",
        series: [{ nombre: "% de corridas", valores: cola, foco: true }],
      },
      codigo: lineas(BUSCAR),
    },
    {
      texto:
        "Aun así no es una garantía de peor caso. Para casi todo sistema da igual; para uno que no tolere ningún pico, importa saberlo. Y la moneda debe ser impredecible: lo verás en lo que rompe la idea.",
      titulo: "Corridas que superan cada número de saltos, en %",
      medida: {
        forma: "linea",
        eje: cola.map((_, k) => k),
        ejeNombre: "saltos",
        series: [{ nombre: "% de corridas", valores: cola, foco: true }],
      },
      codigo: lineas(BUSCAR),
    },
  ];
}

export function guionRango(a: number, b: number): PasoSkip[] {
  const s = metro();
  const r = s.rango(a, b);
  const llegada = s.buscar(a);
  const k = r.claves.length;
  const pasos: PasoSkip[] = [
    ...viaje(s, a, {})
      .slice(-1)
      .map((p) => ({
        ...p,
        texto: `Las claves entre ${a} y ${b}. Primero se busca ${a} como siempre: ${llegada.saltos} saltos, O(log n). El nivel 0 es una lista ordenada normal, así que desde aquí se camina.`,
        codigo: lineas(RANGO, 1),
        datos: [
          { nombre: "rango", valor: `${a} a ${b}` },
          { nombre: "devueltas", valor: "0" },
        ],
      })),
  ];
  const paradas: Record<string, Tono> = {};
  r.camino.forEach((c, i) => {
    const dentro = c <= b;
    if (dentro) paradas[`${c}:0`] = "foco";
    pasos.push({
      texto: dentro
        ? `${c} entra en el rango. Sigue por el nivel 0.`
        : `${c} se pasa de ${b}: se acabó. Devolvió ${k} ${k === 1 ? "clave" : "claves"}.`,
      foto: fotoDe(s, {
        niveles: 3,
        tren: { en: c, nivel: 0 },
        paradas: { ...paradas },
      }),
      codigo: lineas(RANGO, dentro ? [3, 4] : 2),
      datos: [
        { nombre: "rango", valor: `${a} a ${b}` },
        {
          nombre: "devueltas",
          valor: String(r.claves.filter((v) => v <= c).length),
          activa: dentro,
        },
      ],
      ...(i === 0 && r.camino.length > 1
        ? {
            predice: {
              enunciado: `sin contar la búsqueda, ¿cuántas claves devuelve el rango de ${a} a ${b}?`,
              respuesta: k,
              opciones: opciones(
                [...new Set([1, 2, k, 4, 6])].sort((x, y) => x - y),
              ),
              pista:
                "Cuenta las estaciones del nivel 0 entre esos dos números.",
            },
          }
        : {}),
    });
  });
  pasos.push({
    texto: `Coste: O(log n + k), con k claves devueltas. Igual que un árbol, pero con un código de pocas líneas. Es una de las razones por las que Redis la eligió para sus conjuntos ordenados.`,
    foto: fotoDe(s, { niveles: 3, paradas: { ...paradas } }),
    codigo: lineas(RANGO),
    datos: [
      { nombre: "rango", valor: `${a} a ${b}` },
      { nombre: "devueltas", valor: String(k), activa: true },
    ],
  });
  return pasos;
}

export function guionPuesto(): PasoSkip[] {
  const s = metro();
  const x = 40;
  const p = s.puesto(x);
  const b = s.buscar(x);
  const anchos = { conAnchos: true };
  const pasos: PasoSkip[] = [
    {
      texto:
        "Otra operación útil: «¿qué puesto tiene este jugador?». En una lista normal habría que contar uno a uno. Pero si cada enlace guarda cuántas claves salta, ya está casi hecho.",
      foto: fotoDe(s, anchos),
      codigo: lineas(PUESTO),
      datos: [
        { nombre: "buscas", valor: String(x) },
        { nombre: "puesto", valor: "0" },
      ],
    },
    {
      texto: `El número sobre cada vía dice cuántas claves avanza ese enlace. El tren va a ${x} como siempre y suma lo que recorre.`,
      foto: fotoDe(s, { ...anchos, tren: { en: null, nivel: s.nivel } }),
      codigo: lineas(PUESTO, 1),
      datos: [
        { nombre: "buscas", valor: String(x) },
        { nombre: "puesto", valor: "0" },
      ],
      predice: {
        enunciado: `¿qué puesto tiene ${x}, contando desde 1?`,
        respuesta: p.puesto,
        opciones: opciones([3, 4, 5, 7]),
        pista: "Suma los anchos de los enlaces que el tren va a tomar.",
      },
    },
  ];
  let suma = 0;
  for (const t of p.tramos) {
    const k = b.decisiones.findIndex(
      (d) => d.accion === "avanza" && d.nivel === t.nivel && d.en === t.de,
    );
    suma += t.ancho;
    const ruta = rutaHasta(b.decisiones, k + 1);
    const tonos: Record<string, TonoEnlace> = {
      [idEnlace({ nivel: t.nivel, de: t.de })]: "foco",
    };
    pasos.push({
      texto: `De ${lugar(t.de)} a ${lugar(t.a)}, en el nivel ${t.nivel}: ${t.ancho} ${t.ancho === 1 ? "clave" : "claves"}. La suma va en ${suma}.`,
      foto: fotoDe(s, {
        ...anchos,
        tonos,
        ruta,
        tren: { en: t.a, nivel: t.nivel },
      }),
      codigo: lineas(PUESTO, 4),
      datos: [
        { nombre: "buscas", valor: String(x) },
        { nombre: "puesto", valor: String(suma), activa: true },
      ],
    });
  }
  pasos.push({
    texto: `Puesto ${p.puesto}, en O(log n) y sin recorrer la lista. Así funciona ZRANK en Redis. Al insertar, cada enlace de alrededor actualiza su ancho, unas pocas sumas más.`,
    foto: fotoDe(s, { ...anchos, tren: trenFinal(b), ruta: rutaEntera(b) }),
    codigo: lineas(PUESTO, 6),
    datos: [
      { nombre: "buscas", valor: String(x) },
      { nombre: "puesto", valor: String(p.puesto), activa: true },
    ],
  });
  return pasos;
}
