import { mil } from "./crecimiento-tipos";
import {
  bitsDe,
  familia,
  grupos,
  hash64,
  hashDe,
  ingenua,
  paresQueChocan,
  parQueChoca,
  rabinKarp,
  textoAzar,
  thueMorse,
  trozosFijos,
  trozosNuevos,
  trozosPorContenido,
} from "./hashing-de-cadenas";
import { CODIGO_CONFIADO, CODIGO_RABIN } from "./rodante-rabin";
import { cifrasDe, type Fila, type PasoRodante } from "./rodante-tipos";

const CODIGO_ELEGIR = [
  "B ← mayor que cualquier letra, al azar",
  "M ← primo grande",
  "h ← (h × B + c) mod M   # sin desbordar",
];

const CODIGO_TROZOS = [
  "para cada posición i:",
  "    h ← mover(h)",
  "    si h mod D = 0:",
  "        cortar aquí",
];

const N_BUSCAR = 100_000;
const LARGO_VENTANA = 8;
const BASE = 257;
const MODULOS = [13, 31, 61, 101, 211, 1009];
const TAMANOS = [2000, 4000, 8000, 12000, 16000];
const M_PARES = 100_003;

function medirBusqueda() {
  const texto = textoAzar(N_BUSCAR, 41);
  const patron = textoAzar(LARGO_VENTANA, 42);
  return MODULOS.map((m) => ({
    m,
    medidas: rabinKarp(texto, patron, BASE, m).falsas,
    esperadas: Math.round(N_BUSCAR / m),
  }));
}

function medirPares() {
  const texto = textoAzar(TAMANOS.at(-1)! + LARGO_VENTANA, 43);
  return TAMANOS.map((n) => ({
    n,
    medidas: paresQueChocan(texto, LARGO_VENTANA, BASE, M_PARES, n),
    esperadas: Math.round((n * (n - 1)) / 2 / M_PARES),
  }));
}

export function guionColisiones(): PasoRodante[] {
  const busqueda = medirBusqueda();
  const pares = medirPares();
  const medida = (hasta: number) => ({
    forma: "linea" as const,
    eje: busqueda.map((f) => f.m),
    ejeNombre: "módulo M",
    hasta,
    series: [
      {
        nombre: "medidas",
        valores: busqueda.map((f) => f.medidas),
        foco: true,
      },
      { nombre: "n / M", valores: busqueda.map((f) => f.esperadas) },
    ],
  });
  const conM = (m: number) => busqueda.find((f) => f.m === m)!;
  const datos = (m: number) => [
    { nombre: "ventanas", valor: mil(N_BUSCAR) },
    { nombre: "módulo M", valor: mil(m) },
    {
      nombre: "falsas coincidencias",
      valor: mil(conM(m).medidas),
      activa: true,
    },
  ];
  const conPares = (hasta: number) => ({
    forma: "linea" as const,
    eje: pares.map((f) => mil(f.n)),
    ejeNombre: "cadenas comparadas entre sí",
    hasta,
    series: [
      {
        nombre: "pares que chocan",
        valores: pares.map((f) => f.medidas),
        foco: true,
      },
      { nombre: "n² / 2M", valores: pares.map((f) => f.esperadas) },
    ],
  });
  const ultimo = pares.at(-1)!;
  return [
    {
      texto: `Esto no es teoría: corre Rabin-Karp sobre ${mil(N_BUSCAR)} letras al azar y cuenta cuántas ventanas empatan sin ser el patrón. Con M = 13 caen ${mil(conM(13).medidas)}: una de cada 13.`,
      codigo: CODIGO_RABIN,
      activa: 3,
      datos: datos(13),
      medida: medida(1),
    },
    {
      texto: `Con M = 101, ${mil(conM(101).medidas)}. Las medidas siguen a n / M: si el hash reparte bien, dos cadenas distintas empatan con probabilidad 1 / M.`,
      codigo: CODIGO_RABIN,
      activa: 3,
      datos: datos(101),
      medida: medida(4),
    },
    {
      texto: `Con M = 1009 salen ${mil(conM(1009).medidas)}. Con M cerca de mil millones y un millón de letras esperarías 0,001: prácticamente ninguna.`,
      codigo: CODIGO_RABIN,
      activa: 3,
      datos: datos(1009),
      medida: medida(MODULOS.length),
      predice: {
        enunciado: `${mil(N_BUSCAR)} ventanas y M = 1009. ¿Cuántas falsas coincidencias esperas?`,
        respuesta: "cien",
        opciones: [
          { valor: "una", etiqueta: "Alrededor de 1" },
          { valor: "cien", etiqueta: "Alrededor de 100" },
          { valor: "diez-mil", etiqueta: "Alrededor de 10.000" },
        ],
        pista: `Divide ${mil(N_BUSCAR)} entre 1009.`,
      },
    },
    {
      texto: `La cuenta cambia si comparas cadenas entre sí en vez de contra un solo patrón. Con ${mil(ultimo.n)} cadenas hay ${mil((ultimo.n * (ultimo.n - 1)) / 2)} pares, y aparecen ${mil(ultimo.medidas)} choques con M = ${mil(M_PARES)}.`,
      codigo: CODIGO_RABIN,
      activa: 3,
      datos: [
        { nombre: "cadenas", valor: mil(ultimo.n) },
        { nombre: "módulo M", valor: mil(M_PARES) },
        {
          nombre: "pares que chocan",
          valor: mil(ultimo.medidas),
          activa: true,
        },
      ],
      medida: conPares(TAMANOS.length),
    },
    {
      texto: `Es la paradoja del cumpleaños: los pares crecen con el cuadrado. Un millón de cadenas son unos 5 · 10¹¹ pares, y con M = 10⁹ se esperan unos ${mil(Math.round(5e11 / 1e9))} choques. Por eso importa con cuántas cosas se compara cada hash.`,
      codigo: CODIGO_RABIN,
      activa: 3,
      datos: [
        { nombre: "buscar 1 patrón", valor: "≈ 0,001" },
        { nombre: "todas contra todas", valor: `≈ ${mil(500)}`, activa: true },
      ],
      medida: conPares(TAMANOS.length),
    },
  ];
}

function medirCostos() {
  const n = 2000;
  const L = 20;
  const casos = [
    {
      nombre: "texto normal",
      texto: textoAzar(n, 51),
      patron: textoAzar(L, 52),
    },
    {
      nombre: "aaa…ab",
      texto: `${"a".repeat(n - 1)}b`,
      patron: `${"a".repeat(L - 1)}c`,
    },
    {
      nombre: "aaa…a, muchas veces",
      texto: "a".repeat(n),
      patron: "a".repeat(L),
    },
  ];
  return casos.map((c) => ({
    nombre: c.nombre,
    ingenua: ingenua(c.texto, c.patron).comparaciones,
    rabin: rabinKarp(c.texto, c.patron, BASE, 1_000_000_007).letras,
    reales: rabinKarp(c.texto, c.patron, BASE, 1_000_000_007).encontrados
      .length,
  }));
}

export function guionCosto(): PasoRodante[] {
  const casos = medirCostos();
  const medida = (hasta: number) => ({
    forma: "barras" as const,
    eje: casos.map((c) => c.nombre),
    ejeNombre: "2000 letras, patrón de 20",
    hasta,
    series: [
      { nombre: "letra a letra", valores: casos.map((c) => c.ingenua) },
      { nombre: "Rabin-Karp", valores: casos.map((c) => c.rabin), foco: true },
    ],
  });
  const fila = (k: number) => [
    { nombre: "letra a letra", valor: mil(casos[k]!.ingenua) },
    { nombre: "Rabin-Karp", valor: mil(casos[k]!.rabin), activa: true },
  ];
  return [
    {
      texto: `Letras comparadas, medidas. En un texto normal, letra a letra gasta ${mil(casos[0]!.ingenua)}, porque casi todo falla en la primera letra. Rabin-Karp lee ${mil(casos[0]!.rabin)}: ninguna ventana empata con el patrón.`,
      codigo: CODIGO_RABIN,
      activa: 3,
      datos: fila(0),
      medida: medida(1),
    },
    {
      texto: `En el caso malo, letra a letra sube a ${mil(casos[1]!.ingenua)}. Rabin-Karp sigue en ${mil(casos[1]!.rabin)}: las ventanas nunca empatan con el patrón, así que no lee ninguna.`,
      codigo: CODIGO_RABIN,
      activa: 3,
      datos: fila(1),
      medida: medida(2),
    },
    {
      texto: `Si el patrón aparece de verdad ${mil(casos[2]!.reales)} veces, Rabin-Karp tiene que leer 20 letras en cada una: ${mil(casos[2]!.rabin)}. Eso no son colisiones: son letras que hay que leer para confirmar.`,
      codigo: CODIGO_RABIN,
      activa: 4,
      datos: fila(2),
      medida: medida(3),
      predice: {
        enunciado: `el patrón aparece ${mil(casos[2]!.reales)} veces. ¿Rabin-Karp se libra de leerlas?`,
        respuesta: "no",
        opciones: [
          { valor: "si", etiqueta: "Sí, le basta el hash" },
          { valor: "no", etiqueta: "No, debe confirmar cada una" },
        ],
        pista: "Cada coincidencia se confirma letra a letra.",
      },
    },
    {
      texto:
        "n es el largo del texto y L el del patrón. Mover la ventana es siempre O(1). El total depende de cuántas ventanas empaten.",
      codigo: CODIGO_RABIN,
      activa: 6,
      medida: medida(3),
      tabla: {
        columnas: ["Operación", "Costo", "Condición"],
        filas: [
          ["hash de largo L", "O(L)", "siempre"],
          ["mover la ventana", "O(1)", "siempre"],
          ["Rabin-Karp", "O(n + L)", "esperado, pocas coincidencias, buen M"],
          ["Rabin-Karp", "O(n × L)", "peor caso"],
          ["hash de una subcadena", "O(1)", "tras preparar prefijos en O(n)"],
        ],
      },
    },
  ];
}

export const BASE_FIJA = 131;
export const M_GRANDE = 1_000_000_007;

export function bloquesDeAtaque() {
  return parQueChoca(BASE_FIJA, M_GRANDE, 6);
}

export function filasDeBase(textos: readonly string[], b: number): Fila[] {
  const hashes = textos.map((t) => hashDe(t, b, M_GRANDE));
  return textos.map((t, k) => {
    const repetido = hashes.filter((h) => h === hashes[k]).length > 1;
    return {
      clave: t,
      valor: String(hashes[k]),
      tono: repetido ? ("mal" as const) : ("bien" as const),
    };
  });
}

const CODIGO_ATAQUE = [
  "B ← número fijo y público",
  "M ← número fijo y público",
  "# el atacante prepara los textos",
  "B ← número al azar en cada ejecución",
];

export function pasoAtaque(b: number): PasoRodante {
  const { x, y } = bloquesDeAtaque();
  const textos = familia(x, y, 3);
  const distintos = new Set(textos.map((t) => hashDe(t, b, M_GRANDE))).size;
  return {
    texto:
      distintos === textos.length
        ? `Con B = ${b} hay ${distintos} hashes distintos. El ataque se preparó para ${BASE_FIJA}, y no sabe qué base saldrá en esta ejecución.`
        : `Con B = ${b} quedan ${distintos} hashes distintos.`,
    codigo: CODIGO_ATAQUE,
    activa: 3,
    datos: [
      { nombre: "base", valor: mil(b), activa: true },
      { nombre: "hashes distintos", valor: `${distintos} de ${textos.length}` },
    ],
    filas: filasDeBase(textos, b),
  };
}

export function guionAdversario(): PasoRodante[] {
  const { x, y, intentos, hash } = bloquesDeAtaque();
  const textos = familia(x, y, 3);
  const datos = [
    { nombre: "base", valor: String(BASE_FIJA) },
    { nombre: "módulo", valor: mil(M_GRANDE) },
  ];
  return [
    {
      texto: `Imagina un servicio con B = ${BASE_FIJA} y M = ${mil(M_GRANDE)}, fijos y conocidos. Un atacante prueba bloques de 6 letras al azar. Tras ${mil(intentos)} intentos, dos chocan.`,
      codigo: CODIGO_ATAQUE,
      activa: 0,
      datos,
      filas: [
        { clave: x, valor: String(hash), tono: "mal" },
        { clave: y, valor: String(hash), tono: "mal" },
      ],
    },
    {
      texto:
        "Ahora los combina. Como los dos bloques valen lo mismo, cambiar uno por otro no altera el hash. Con 3 lugares salen 8 textos distintos, todos con el mismo número.",
      codigo: CODIGO_ATAQUE,
      activa: 2,
      datos,
      filas: filasDeBase(textos, BASE_FIJA),
    },
    {
      ...pasoAtaque(917),
      predice: {
        enunciado: "si el servicio cambia la base a 917, ¿siguen chocando?",
        respuesta: "no",
        opciones: [
          { valor: "si", etiqueta: "Sí, son los mismos textos" },
          { valor: "no", etiqueta: "No, el choque dependía de la base" },
        ],
        pista: "El atacante buscó el choque con una base concreta.",
      },
    },
    {
      texto:
        "La defensa: elegir B al azar en cada ejecución, y usar un M enorme, cerca de 2⁶¹, o dos hashes a la vez. Sortea tú la base y mira qué pasa con el ataque.",
      codigo: CODIGO_ATAQUE,
      activa: 3,
      filas: pasoAtaque(917).filas!,
      datos: pasoAtaque(917).datos!,
    },
  ];
}

const M_TROZOS = 1_000_003;

const CAPITULO =
  "elquelargoamaelmarnuncaolvidasusolasyelvientoquelasllevahastalaorilla";

export function guionTrozos(): PasoRodante[] {
  const L = 3;
  const D = 7;
  const nuevo = `x${CAPITULO}`;
  const fijos = trozosFijos(CAPITULO, 8);
  const fijos2 = trozosFijos(nuevo, 8);
  const por = trozosPorContenido(CAPITULO, L, BASE, M_TROZOS, D);
  const por2 = trozosPorContenido(nuevo, L, BASE, M_TROZOS, D);
  const marcar = (antes: readonly string[], ahora: readonly string[]) => {
    const ya = new Set(antes);
    return ahora.map((t) => ({ t, nuevo: !ya.has(t) }));
  };
  const cuenta = (antes: readonly string[], ahora: readonly string[]) => [
    { nombre: "trozos", valor: String(ahora.length) },
    {
      nombre: "por enviar",
      valor: String(trozosNuevos(antes, ahora).length),
      activa: true,
    },
  ];
  return [
    {
      texto:
        "Dos copias de un archivo enorme, en dos máquinas. Para enviar solo lo que cambió, se parte en trozos y se comparan sus hashes. Lo simple: trozos de 8 letras.",
      codigo: CODIGO_TROZOS,
      bloques: [{ titulo: "archivo", trozos: fijos.map((t) => ({ t })) }],
    },
    {
      texto: `Una letra al principio corre todo lo demás: ${trozosNuevos(fijos, fijos2).length} de ${fijos2.length} trozos parecen nuevos. Habría que reenviar el archivo entero.`,
      codigo: CODIGO_TROZOS,
      datos: cuenta(fijos, fijos2),
      bloques: [
        {
          titulo: "copia de la otra máquina",
          trozos: fijos.map((t) => ({ t })),
        },
        { titulo: "con una x al principio", trozos: marcar(fijos, fijos2) },
      ],
      predice: {
        enunciado:
          "añades una sola letra al principio. ¿Cuántos trozos cambian?",
        respuesta: "todos",
        opciones: [
          { valor: "uno", etiqueta: "Solo el primero" },
          { valor: "mitad", etiqueta: "La mitad" },
          { valor: "todos", etiqueta: "Casi todos" },
        ],
        pista: "Cada letra se corre un lugar, y los cortes siguen cada 8.",
      },
    },
    {
      texto: `Otra idea: que corte el contenido. El hash rodante mira las últimas ${L} letras, y donde sale múltiplo de ${D}, se corta. Los trozos salen de tamaños distintos.`,
      codigo: CODIGO_TROZOS,
      activa: 3,
      bloques: [{ titulo: "archivo", trozos: por.map((t) => ({ t })) }],
    },
    {
      texto: `La misma letra añadida, y ${trozosNuevos(por, por2).length} de ${por2.length} trozos por enviar. Los cortes siguen a las letras, no a las posiciones. Así deduplican los sistemas de copias, y por eso insertar un byte no cambia todos los trozos.`,
      codigo: CODIGO_TROZOS,
      activa: 2,
      datos: cuenta(por, por2),
      bloques: [
        { titulo: "copia de la otra máquina", trozos: por.map((t) => ({ t })) },
        { titulo: "con una x al principio", trozos: marcar(por, por2) },
      ],
    },
  ];
}

const PALABRAS = ["ak", "ba", "gato", "pato", "dato", "rato", "sol", "los"];

export function pasoElegir(b: number, m: number): PasoRodante {
  const g = grupos(PALABRAS, b, m);
  const repetidas = [...g.values()].filter((v) => v.length > 1).flat().length;
  return {
    texto: repetidas
      ? `Con B = ${mil(b)} y M = ${mil(m)}, ${repetidas} de ${PALABRAS.length} palabras comparten número con otra.`
      : `Con B = ${mil(b)} y M = ${mil(m)}, ninguna de las ${PALABRAS.length} palabras choca.`,
    codigo: CODIGO_ELEGIR,
    activa: 1,
    datos: [
      { nombre: "base", valor: mil(b) },
      { nombre: "módulo", valor: mil(m) },
      { nombre: "palabras que chocan", valor: String(repetidas), activa: true },
    ],
    filas: PALABRAS.map((p) => {
      const h = hashDe(p, b, m);
      return {
        clave: p,
        valor: String(h),
        tono: g.get(h)!.length > 1 ? ("mal" as const) : ("bien" as const),
      };
    }),
  };
}

function filasThue(): Fila[] {
  const { t, u } = thueMorse(10);
  return [131, 257, 1_000_003].map((b) => {
    const a = hash64(t, b);
    const c = hash64(u, b);
    return {
      clave: `base ${mil(b)}`,
      valor: `${String(a).slice(0, 8)}… ${a === c ? "=" : "≠"} ${String(c).slice(0, 8)}…`,
      tono: "mal" as const,
    };
  });
}

export function guionElegir(): PasoRodante[] {
  const M61 = 2n ** 61n - 1n;
  const producto = (M61 - 1n) * 257n;
  return [
    {
      texto:
        "Tres reglas. La base debe ser mayor que cualquier letra. Con B = 10 y letras hasta el 26, ak y ba escriben el mismo número: 1·10 + 11 y 2·10 + 1. Con letras de 0 a 255, una base de 256 o más va bien.",
      codigo: CODIGO_ELEGIR,
      activa: 0,
      filas: [
        { clave: "ak, base 10", valor: String(hashDe("ak", 10)), tono: "mal" },
        { clave: "ba, base 10", valor: String(hashDe("ba", 10)), tono: "mal" },
        { clave: "ak, base 31", valor: String(hashDe("ak", 31)), tono: "bien" },
        { clave: "ba, base 31", valor: String(hashDe("ba", 31)), tono: "bien" },
      ],
    },
    {
      ...pasoElegir(256, 256),
      activa: 1,
      texto:
        "El módulo debe ser primo, porque así las potencias de B no se anulan. Con B = 256 y M = 256, cada multiplicación por la base es múltiplo de M y se anula: el hash solo depende de la última letra. Gato, pato, dato y rato chocan.",
      predice: {
        enunciado: "con B = 256 y M = 256, ¿de qué depende el hash de gato?",
        respuesta: "ultima",
        opciones: [
          { valor: "todas", etiqueta: "De todas las letras" },
          { valor: "ultima", etiqueta: "Solo de la última" },
        ],
        pista: "256 mod 256 es 0: todo lo que se multiplica por B desaparece.",
      },
    },
    {
      ...pasoElegir(257, 1_000_003),
      activa: 1,
      texto:
        "Con B = 257 y M = 1.000.003, que es primo, todas las letras cuentan y ninguna palabra choca.",
    },
    {
      texto: `Y cuidado al desbordar: con M cerca de 2⁶¹, h × B necesita ${bitsDe(producto)} bits y no cabe en 64. La cuenta se hace en 128 bits; en Rust, con u128.`,
      codigo: CODIGO_ELEGIR,
      activa: 2,
      filas: [
        { clave: "M = 2⁶¹ − 1", valor: `${bitsDe(M61)} bits` },
        { clave: "h × 257", valor: `${bitsDe(producto)} bits`, tono: "mal" },
        { clave: "capacidad de u64", valor: "64 bits" },
        { clave: "capacidad de u128", valor: "128 bits", tono: "bien" },
      ],
    },
    {
      texto:
        "Atajo frecuente: dejar que el entero de 64 bits se desborde solo, que equivale a módulo 2⁶⁴. Es rápido, pero estos dos textos de 1024 letras chocan con cualquier base impar. Una base par es peor: olvida las primeras letras. No lo uses con entradas ajenas.",
      codigo: CODIGO_ELEGIR,
      activa: 1,
      filas: filasThue(),
    },
    {
      ...pasoElegir(31, 101),
      texto: "Ahora elige tú la base y el módulo, y mira qué palabras chocan.",
    },
  ];
}

export function guionRompe(): PasoRodante[] {
  const r = rabinKarp("cadcbcd", "bcd", 10, 13, { confiar: true });
  const M61 = 2n ** 61n - 1n;
  const { x, y, hash } = bloquesDeAtaque();
  return [
    {
      texto:
        "Confiar en el hash sin comprobar. Es rápido y casi siempre correcto, y falla en silencio cuando más daño hace.",
      codigo: CODIGO_CONFIADO,
      activa: 4,
      numero: {
        nombre: "posiciones anunciadas",
        ancho: 2,
        cifras: cifrasDe(r.encontrados.length),
        tono: "mal",
      },
      objetivo: { nombre: "reales", valor: "1" },
      tira: {
        letras: "cadcbcd",
        ventana: 1,
        largo: 3,
        patron: "bcd",
        tonos: { 1: "mal", 2: "mal", 3: "mal" },
      },
    },
    {
      ...pasoElegir(256, 256),
      texto:
        "M pequeño o no primo. Con M = 256, todas las potencias de una base par acaban anulándose y el hash olvida las primeras letras.",
    },
    {
      texto: `Desbordar sin darse cuenta. Si B y M rondan 10⁹, h × B ronda 10¹⁸, y cerca de 2⁶¹ ya son ${bitsDe((M61 - 1n) * 257n)} bits. El resultado sale mal sin ningún aviso.`,
      codigo: CODIGO_ELEGIR,
      activa: 2,
      filas: [
        {
          clave: "h × B",
          valor: `${bitsDe((M61 - 1n) * 257n)} bits`,
          tono: "mal",
        },
        { clave: "u64", valor: "64 bits" },
      ],
    },
    {
      texto: `Base y módulo conocidos. En un concurso o un servicio público, alguien fabrica ${x} y ${y}, y los dos dan ${hash}.`,
      codigo: CODIGO_ATAQUE,
      activa: 0,
      filas: [
        { clave: x, valor: String(hash), tono: "mal" },
        { clave: y, valor: String(hash), tono: "mal" },
      ],
    },
  ];
}

export function guionResumen(): PasoRodante[] {
  const texto = "abcdab";
  const tira = (i: number) => ({
    letras: texto,
    valores: true,
    ventana: i,
    largo: 3,
  });
  return [
    {
      texto:
        "Un hash polinómico lee una cadena como un número en otra base, módulo un primo.",
      codigo: CODIGO_RABIN,
      activa: 1,
      numero: {
        nombre: "abc",
        ancho: 3,
        cifras: cifrasDe(hashDe("abc", 10, 101)),
      },
      tira: tira(0),
    },
    {
      texto:
        "Mover una ventana cuesta O(1): se quita la letra que sale y se añade la que entra.",
      codigo: CODIGO_RABIN,
      activa: 6,
      numero: {
        nombre: "bcd",
        ancho: 3,
        cifras: cifrasDe(hashDe("bcd", 10, 101)),
      },
      tira: tira(1),
    },
    {
      texto:
        "Un hash distinto demuestra que dos cadenas son distintas. Un hash igual solo lo sugiere, y por eso se confirma.",
      codigo: CODIGO_RABIN,
      activa: 4,
      numero: {
        nombre: "ventana",
        ancho: 3,
        cifras: cifrasDe(hashDe("cda", 10, 101)),
      },
      objetivo: {
        nombre: "patrón",
        valor: String(hashDe("abc", 10, 101)),
        igual: false,
      },
      tira: tira(2),
    },
  ];
}
