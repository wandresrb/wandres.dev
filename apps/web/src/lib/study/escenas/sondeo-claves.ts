import type { Linea } from "./crecimiento-tipos";
import { TablaSondeo, sondeos, type PasoTabla, type Reglas } from "./sondeo";
import {
  clavesCortas,
  guionLlena,
  llenar,
  nuevaTabla,
  preguntarFinal,
  type PasoSondeo,
} from "./sondeo-guiones";
import {
  COMPARACIONES_POR_SEGUNDO,
  candidatas,
  clavesAlAzar,
  comparacionesDeChoque,
  conSemilla,
  costoReal,
  fabricarClaves,
  grupoSwiss,
  huella,
  medirChoque,
  segundosDeAtaque,
} from "./sondeo-medidas";
import { hashDe, type Clave } from "./tabla-hash";

const coma = (v: number, d = 1) => v.toFixed(d).replace(".", ",");
const mil = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+$)/g, ".");
const opciones = (valores: readonly number[]) =>
  valores.map((valor) => ({ valor, etiqueta: mil(valor) }));

interface Persona {
  id: number;
  nombre: string;
}

const personas = (error: boolean): Reglas<Persona> => ({
  hash: (p) => (error ? p.id + hashDe(p.nombre).hash : p.id),
  igual: (a, b) => a.id === b.id,
  rotulo: (p) => `${p.id}·${p.nombre}`,
});

const correos = (error: boolean): Reglas<string> => ({
  hash: (c) => hashDe(error ? c : c.toLowerCase()).hash,
  igual: (a, b) => a.toLowerCase() === b.toLowerCase(),
  rotulo: String,
});

export function guionIgualdad(error: boolean): PasoSondeo[] {
  const t = new TablaSondeo<Persona>({ m: 11, reglas: personas(error) });
  const a = { id: 16, nombre: "ana" };
  const b = { id: 16, nombre: "anita" };
  const pasos: PasoSondeo[] = [
    t.inicio(
      error
        ? "La igualdad compara solo id, pero este hash mezcla id y nombre. Las dos operaciones ya no están de acuerdo."
        : "Dos registros de la misma persona: id 16, con otro nombre. La igualdad compara solo id. El hash, también.",
    ),
    ...t.ejecutar("poner", a),
    ...preguntarFinal(
      t.ejecutar("buscar", b),
      `busca 16·anita: para la igualdad es la misma clave. ¿Dónde termina la búsqueda? Tócala.`,
      "Mira el resto que muestra el cálculo: la búsqueda empieza ahí.",
    ),
  ];
  pasos.push(...t.ejecutar("poner", b));
  pasos.push(
    t.inicio(
      error
        ? "Dos objetos iguales en dos cubetas: la tabla guardó un duplicado, y buscar depende de con cuál preguntes. Apaga el interruptor y compara."
        : "Iguales, mismo hash: 16·anita llegó a la cubeta de 16·ana, y la tabla supo que es la misma clave.",
    ),
  );
  const u = new TablaSondeo<string>({ m: 11, reglas: correos(error) });
  u.ejecutar("poner", "Ana@x.com");
  pasos.push(
    u.inicio(
      "Lo mismo sin objetos: una tabla que ignora mayúsculas al comparar correos guarda Ana@x.com, y luego buscas ana@x.com.",
    ),
    ...u.ejecutar("buscar", "ana@x.com"),
    u.inicio(
      error
        ? "Son iguales para la tabla, y sus hash no: el hash se hizo sobre el texto tal cual."
        : "Si la igualdad ignora mayúsculas, el hash también debe ignorarlas. Al revés no hace falta: dos claves distintas pueden tener el mismo hash, y eso es una colisión normal.",
    ),
  );
  return pasos.map((p) => ({
    ...p,
    codigo: [
      {
        texto: "si a = b, entonces hash(a) = hash(b)",
        activa: p.fase !== "inicio",
      },
      { texto: "# al revés no: eso es una colisión" },
    ],
  }));
}

const lista: Reglas<number[]> = {
  hash: (l) => l.reduce((a, b) => a + b, 0),
  igual: (a, b) => a.length === b.length && a.every((v, i) => v === b[i]),
  rotulo: (l) => `[${l.join(", ")}]`,
};

export function guionMuta(): PasoSondeo[] {
  const t = new TablaSondeo<number[]>({ m: 8, reglas: lista });
  const clave = [1, 2];
  const pasos: PasoSondeo[] = [
    t.inicio(
      "8 cubetas. La clave es una lista, y su hash es la suma de sus números.",
    ),
    ...t.ejecutar("poner", clave),
  ];
  t.mutar(
    "[1, 2]",
    (l) => l.push(5),
    "La lista recibe un 5 por fuera de la tabla. La entrada no se mueve, y ahora su hash es 8.",
  );
  pasos.push(...t.tomarPasos());
  pasos.push(
    ...preguntarFinal(
      t.ejecutar("buscar", [1, 2, 5]),
      "buscar [1, 2, 5]: su hash es 8. ¿En qué cubeta se detiene? Tócala.",
      "8 mod 8 = 0, y esa cubeta está vacía.",
    ),
    ...t.ejecutar("buscar", [1, 2]),
  );
  pasos.push({
    ...pasos.at(-1)!,
    perdida: true,
    texto:
      "Con la lista vieja llega a la cubeta 3, pero [1, 2, 5] no es igual a [1, 2]. No hay error: el valor sigue en memoria y ninguna búsqueda puede llegar a él.",
  });

  const u = new TablaSondeo<number[]>({ m: 8, reglas: lista });
  const otra = [1, 2];
  u.ejecutar("poner", otra);
  pasos.push(
    u.inicio(
      "La forma correcta: sacar la entrada con la clave vieja, cambiarla y volver a meterla.",
    ),
    ...u.ejecutar("borrar", [1, 2]),
  );
  otra.push(5);
  pasos.push(...u.ejecutar("poner", otra), ...u.ejecutar("buscar", [1, 2, 5]));
  pasos.push(
    u.inicio(
      "Es lo mismo que el cambiar_correo del tema de invariantes. Cambiar el valor asociado no afecta, porque no entra en el hash ni en la igualdad. Por eso Python no deja usar listas como claves, y Rust no te da una referencia mutable a una clave.",
    ),
  );
  return pasos;
}

function bits(x: number) {
  const v = new DataView(new ArrayBuffer(8));
  v.setFloat64(0, x);
  return { alto: v.getUint32(0), bajo: v.getUint32(4) };
}

export const hex = (x: number) => {
  const { alto, bajo } = bits(x);
  return `${alto.toString(16).padStart(8, "0")}${bajo.toString(16).padStart(8, "0")}`;
};

const reales: Reglas<number> = {
  hash: (x) => {
    const { alto, bajo } = bits(x);
    return (alto ^ bajo) >>> 0;
  },
  igual: (a, b) => a === b,
  rotulo: (x) =>
    Number.isNaN(x) ? "NaN" : Object.is(x, -0) ? "−0,0" : coma(x),
  mismo: (a, b) => a === b || Object.is(a, b),
};

export function guionReales(): PasoSondeo[] {
  const t = new TablaSondeo<number>({ m: 7, reglas: reales, umbral: 1 });
  const conBits = (pasos: PasoTabla[], x: number): PasoSondeo[] =>
    pasos.map((p) => ({
      ...p,
      datos: [{ nombre: "bits del número", valor: hex(x), activa: true }],
    }));
  const pasos: PasoSondeo[] = [
    t.inicio(
      "Las claves son números reales de 64 bits, y el hash se calcula con sus bits. Un número real normal no da problemas.",
    ),
    ...conBits(t.ejecutar("poner", 1.5), 1.5).slice(-1),
    ...conBits(t.ejecutar("poner", 0), 0).slice(-1),
    ...conBits(t.ejecutar("poner", -0), -0).map((p) =>
      p.fase === "coloca"
        ? {
            ...p,
            texto:
              "0,0 y −0,0 son iguales para =, pero tienen bits distintos y caen en cubetas distintas. Dos claves iguales, dos entradas.",
          }
        : p,
    ),
    ...conBits(t.ejecutar("poner", NaN), NaN),
    ...conBits(t.ejecutar("buscar", NaN), NaN).map((p) =>
      p.fase === "no-esta"
        ? {
            ...p,
            texto:
              "NaN, que significa «no es un número», no es igual ni a sí mismo. La búsqueda pasa por encima sin reconocerlo.",
          }
        : p,
    ),
    ...conBits(t.ejecutar("poner", NaN), NaN).slice(-1),
    t.inicio(
      "Poner NaN de nuevo no reemplaza: añade otra entrada que jamás se encontrará. Por eso Rust no implementa Hash para f64, y el compilador te lo impide: una promesa que no se puede cumplir no se ofrece.",
    ),
  ];
  return pasos.map((p) => ({
    ...p,
    codigo: [
      { texto: "si a = b, entonces hash(a) = hash(b)", activa: true },
      { texto: "NaN = NaN        # falso" },
      { texto: "0,0 = −0,0       # verdadero, con bits distintos" },
    ],
  }));
}

const M_CHOQUE = 13;
const ATAQUE = fabricarClaves(M_CHOQUE, 6, 5);
const NS = [200, 400, 600, 800, 1000];

let medidas: ReturnType<typeof medirChoque> | undefined;
const choques = () => (medidas ??= medirChoque(NS));

const CODIGO_CHOQUE: Linea[] = [
  { texto: "# n claves con el mismo hash" },
  { texto: "1 + 2 + 3 + … + n = n × (n + 1) / 2", activa: true },
];

function poneAtaque<K extends Clave>(t: TablaSondeo<K>, claves: readonly K[]) {
  const pasos: PasoSondeo[] = [];
  for (const k of claves) {
    const q = t.ejecutar("poner", k).at(-1)!;
    pasos.push({
      ...q,
      datos: [
        { nombre: "esta clave", valor: sondeos(t.ultimos), activa: true },
        { nombre: "total", valor: `${t.total}` },
      ],
    });
  }
  return pasos;
}

export function guionChoque(): PasoSondeo[] {
  const t = nuevaTabla(M_CHOQUE, { umbral: 1 });
  const p = choques();
  const ultimo = p.at(-1)!;
  const medida = {
    forma: "linea" as const,
    eje: NS.map(mil),
    ejeNombre: "claves insertadas",
    series: [
      { nombre: "todas chocan", foco: true, valores: p.map((v) => v.choque) },
      { nombre: "buen reparto", valores: p.map((v) => v.reparto) },
    ],
  };
  const enAnillo: PasoSondeo[] = [
    t.inicio(
      `Seis palabras elegidas a propósito: ${ATAQUE.join(", ")}. Todas tienen hash mod 13 = 5.`,
    ),
    ...poneAtaque(t, ATAQUE),
    t.inicio(
      `Ni una sola colisión fue mala suerte: la clave número 6 tuvo que recorrer las 5 anteriores. En total ${t.total} sondeos, 1 + 2 + 3 + 4 + 5 + 6. Con n claves la suma crece como n², es decir, O(n²).`,
    ),
  ];
  return [
    ...enAnillo.map((q) => ({ ...q, verRacimos: true })),
    {
      codigo: CODIGO_CHOQUE,
      medida,
      texto: `Medido en una tabla real con cubetas de sobra: ${mil(ultimo.choque)} comparaciones si todas chocan, ${mil(ultimo.reparto)} con buen reparto.`,
      predice: {
        enunciado:
          "insertas 1.000 claves que chocan todas. ¿Cuántas comparaciones cuesta?",
        respuesta: ultimo.choque,
        opciones: opciones([1000, 10000, ultimo.choque]),
        pista: "Suma 1 + 2 + … + 1.000: es n × (n + 1) / 2.",
      },
    },
    {
      codigo: CODIGO_CHOQUE,
      tabla: {
        columnas: ["n", "Buen reparto", "Todas en una cubeta"],
        filas: [
          [
            "1.000",
            `${mil(ultimo.reparto)}, medido`,
            `${mil(ultimo.choque)}, medido`,
          ],
          [
            "100.000",
            "unas 100.000",
            `${mil(comparacionesDeChoque(100000))}, por la fórmula`,
          ],
        ],
      },
      texto:
        "Así que decir «O(1)» sin más es falso. La frase completa: O(1) esperado, con una función hash que reparte bien; O(n) en el peor caso.",
    },
  ];
}

const TAMANOS = [1000, 10000, 100000];

export function guionAtaque(): PasoSondeo[] {
  const segundos = segundosDeAtaque(100000);
  const codigo: Linea[] = [
    { texto: "comparaciones ← n × n / 2", activa: true },
    {
      texto: `segundos ← comparaciones / ${mil(COMPARACIONES_POR_SEGUNDO)}`,
    },
  ];
  const redondo = Math.round(segundos);
  const filas = TAMANOS.map((n) => ({
    nombre: `${mil(n)} parámetros`,
    valor: segundosDeAtaque(n),
    rotulo: `${segundosDeAtaque(n).toLocaleString("es", { maximumFractionDigits: 4 })} s`,
    foco: n === 100000,
  }));
  return [
    {
      codigo,
      datos: [
        { nombre: "parámetros", valor: "100.000", activa: true },
        { nombre: "tamaño", valor: "pocos MB" },
        { nombre: "comparaciones", valor: "·" },
      ],
      filas: filas.map((f) => ({ ...f, valor: 0, rotulo: "·" })),
      titulo: "CPU por una sola petición",
      texto:
        "Un servidor guarda en una tabla los parámetros de cada petición. Si su función hash es fija y conocida, un atacante puede fabricar todos los parámetros con el mismo hash.",
    },
    {
      codigo,
      datos: [
        { nombre: "parámetros", valor: "100.000" },
        { nombre: "tamaño", valor: "pocos MB" },
        {
          nombre: "comparaciones",
          valor: `${coma(comparacionesDeChoque(100000) / 1e9)} · 10⁹`,
          activa: true,
        },
      ],
      filas,
      titulo: "CPU por una sola petición",
      texto: `Con buen reparto serían unas 100.000 comparaciones, nada. Chocando, 100.000² / 2. A unos mil millones por segundo son ${redondo} segundos de CPU por una sola petición.`,
      predice: {
        enunciado:
          "a mil millones de comparaciones por segundo, ¿cuánta CPU gasta una petición con 100.000 parámetros?",
        respuesta: redondo,
        opciones: [
          { valor: 0, etiqueta: "Una milésima" },
          { valor: redondo, etiqueta: `${redondo} segundos` },
          { valor: 500, etiqueta: "500 segundos" },
        ],
        pista: "100.000 × 100.000 / 2 son 5 000 millones de comparaciones.",
      },
    },
    {
      codigo,
      datos: [
        { nombre: "peticiones", valor: "100", activa: true },
        { nombre: "CPU", valor: `${mil(redondo * 100)} s` },
        { nombre: "para el atacante", valor: "unos MB" },
      ],
      filas,
      titulo: "CPU por una sola petición",
      texto:
        "Cien peticiones así dejan fuera de servicio una máquina. A finales de 2011 se publicó este ataque contra varias plataformas web, y por eso los lenguajes añadieron defensas.",
    },
  ];
}

const CODIGO_SEMILLA: Linea[] = [
  { texto: "h ← hash(clave)" },
  { texto: "c ← mezclar(h, semilla) mod t.m", activa: true },
];

const COMPARACIONES_DEL_ATAQUE =
  "Comparaciones al insertar 1.000 claves del ataque";

export function guionSemilla(semilla: number | undefined): PasoSondeo[] {
  const conAzar = semilla !== undefined;
  const sinDefensa = nuevaTabla(M_CHOQUE, { umbral: 1 });
  llenar(sinDefensa, ATAQUE);
  const t = nuevaTabla(M_CHOQUE, {
    umbral: 1,
    ...(conAzar ? { reglas: conSemilla(semilla) } : {}),
  });
  const p = medirChoque([1000], semilla ?? 0x5eed)[0]!;
  const filas = [
    { nombre: "hash fijo", valor: p.choque, rotulo: mil(p.choque) },
    {
      nombre: "cubeta con árbol, como Java",
      valor: p.arbol,
      rotulo: mil(p.arbol),
    },
    {
      nombre: "semilla por tabla",
      valor: p.semilla,
      rotulo: mil(p.semilla),
      foco: true,
    },
  ];
  return [
    sinDefensa.inicio(
      `El ataque contra una función conocida: las seis palabras caen juntas y cuestan ${sinDefensa.total} sondeos.`,
    ),
    t.inicio(
      conAzar
        ? "Las mismas seis palabras contra una tabla que eligió al azar un número secreto al crearse, su semilla, y lo mezcla con cada hash."
        : "Sin semilla, la tabla nueva es igual de predecible.",
    ),
    ...poneAtaque(t, ATAQUE),
    t.inicio(
      conAzar
        ? `Mismo ataque, ${t.total} sondeos en vez de ${sinDefensa.total}. El atacante no conoce la semilla, así que no puede calcular las colisiones por adelantado. Pide otra semilla: el reparto cambia.`
        : `El ataque funciona otra vez: ${t.total} sondeos. Enciende la semilla y compara.`,
    ),
    {
      codigo: CODIGO_SEMILLA,
      titulo: COMPARACIONES_DEL_ATAQUE,
      filas,
      texto:
        "A esto se le llama hash con semilla. Lo hacen Rust, con SipHash, Python y Perl. Java tomó otro camino: si una cadena crece demasiado, la vuelve un árbol balanceado, y esa cubeta pasa de O(n) a O(log n).",
    },
    {
      codigo: [
        { texto: "# claves de fuera: hash con semilla", activa: true },
        { texto: "# claves tuyas: puedes usar uno más rápido" },
      ],
      titulo: COMPARACIONES_DEL_ATAQUE,
      filas,
      texto:
        "Esas funciones son algo más lentas que un hash simple. Rust te deja cambiarla: con claves que no vienen de fuera puedes usar una más rápida, como FxHash, la que usa su propio compilador. Es una decisión de seguridad, y solo tiene sentido si controlas las claves.",
    },
  ];
}

export function guionNoDa(): PasoSondeo[] {
  const claves = [41, 12, 87, 30, 56, 5, 73];
  const t = nuevaTabla(11, { umbral: 1 });
  llenar(t, claves);
  const orden = [...claves].sort((a, b) => a - b);
  const m = t.m;
  const todas = Array.from({ length: m }, (_, i) => i);
  const celdas = orden.map(String);
  const tira = (foco: readonly number[]) => [
    { titulo: "Array ordenado", celdas, foco },
  ];
  const a = 20;
  const b = 60;
  const enRango = orden.flatMap((v, i) => (v >= a && v <= b ? [i] : []));
  const codigo: Linea[] = [
    { texto: "para cada cubeta de la tabla:", activa: true },
    { texto: "    mirar su clave" },
  ];
  const foto = t.foto();
  const log2 = Math.ceil(Math.log2(orden.length + 1));
  return [
    {
      ...t.inicio(
        "Las mismas 7 claves en dos sitios. La tabla las reparte a propósito, así que no guarda ningún orden.",
      ),
      tiras: tira([]),
      codigo,
    },
    {
      foto,
      tiras: tira([0]),
      marcadas: todas,
      codigo,
      texto: `La clave menor: en la tabla hay que mirar las ${m} cubetas. En el array ordenado, la primera.`,
      predice: {
        enunciado: "¿cuántas cubetas mira la tabla para hallar la clave menor?",
        respuesta: m,
        opciones: opciones([1, 4, m]),
        pista: "La posición de una clave no dice nada de su tamaño.",
      },
    },
    {
      foto,
      tiras: tira(enRango),
      marcadas: todas,
      codigo,
      texto: `Las claves entre ${a} y ${b}: la tabla las mira todas otra vez. El array hace unas ${log2} comparaciones para llegar al inicio y luego lee ${enRango.length} seguidas.`,
    },
    {
      codigo,
      tabla: {
        columnas: ["Operación", "Tabla hash", "Array ordenado"],
        filas: [
          ["buscar una clave exacta", "O(1) esperado", "O(log n)"],
          ["la clave menor", "O(n)", "O(1)"],
          ["todas las claves entre a y b", "O(n)", "O(log n + k)"],
          ["recorrer en orden", "ordenar, O(n log n)", "O(n)"],
        ],
      },
      texto:
        "Si tu programa pide rangos, el siguiente mayor o «los últimos diez», una tabla es la estructura equivocada, por rápida que sea. Elige por las operaciones que necesitas.",
    },
  ];
}

const PALABRAS = ["sol", "mar", "gato", "pez", "luna"];

export function guionCostoReal(): PasoSondeo[] {
  const t = nuevaTabla(11);
  llenar(t, [...PALABRAS, "mariposa", "cometa"]);
  const corta = costoReal(t, "sol");
  const larga = costoReal(t, "mariposa");
  const cerca = nuevaTabla(11, { umbral: 1 });
  llenar(cerca, clavesCortas(10, 3));
  llenar(cerca, ["sol"]);
  const llena = costoReal(cerca, "sol");
  const fila = (nombre: string, c: typeof corta, foco: boolean) => ({
    nombre,
    valor: c.letrasHash + c.sondeos + c.letrasConfirmar,
    rotulo: `${c.letrasHash} + ${c.sondeos} + ${c.letrasConfirmar}`,
    foco,
  });
  const codigo: Linea[] = [
    { texto: "O(L) para calcular el hash", activa: true },
    { texto: "+ sondeos: O(1) esperado", activa: true },
    { texto: "+ O(L) para confirmar la clave", activa: true },
  ];
  const titulo = "Letras leídas + sondeos + letras comparadas";
  return [
    {
      codigo,
      titulo,
      filas: [fila("sol", corta, true)],
      texto:
        "Junta todo en una cuenta real. L es el largo de la clave. Buscar sol lee sus letras para el hash, sondea y compara sus letras para confirmar.",
    },
    {
      codigo,
      titulo,
      filas: [fila("sol", corta, false), fila("mariposa", larga, true)],
      texto:
        "Una clave más larga cuesta más, aunque la tabla no haya cambiado: O(1) habla de la tabla, y L sigue ahí.",
    },
    {
      codigo,
      titulo,
      filas: [
        fila("sol", corta, false),
        fila("mariposa", larga, false),
        fila("sol, tabla casi llena", llena, true),
      ],
      texto:
        "Cada paso depende de una condición: la carga acotada, un hash que reparte bien, claves cortas. Si una falla, también falla el total.",
    },
  ];
}

export function guionSwiss(): PasoSondeo[] {
  const claves = clavesAlAzar(12, 77);
  const grupo = grupoSwiss(claves, 16);
  const buscada = claves[9]!;
  const elegidas = candidatas(grupo, buscada);
  const celdas = grupo.control.map((c) => (c === null ? "" : String(c)));
  const tira = (foco: readonly number[]) => [
    { titulo: "Un byte de control por cubeta", celdas, foco, porLinea: 8 },
  ];
  const codigo: Linea[] = [
    { texto: "h ← huella(clave)  # 7 bits" },
    { texto: "iguales ← comparar 16 bytes con h", activa: true },
    { texto: "para cada cubeta en iguales:" },
    { texto: "    confirmar la clave completa" },
  ];
  return [
    {
      codigo,
      tiras: tira([]),
      texto:
        "Las Swiss tables, la base de HashMap en Rust y de las tablas de abseil, son direccionamiento abierto muy afinado: guardan un byte extra por cubeta, una huella de su clave.",
    },
    {
      codigo,
      tiras: tira(elegidas),
      datos: [
        {
          nombre: "huella buscada",
          valor: String(huella(buscada)),
          activa: true,
        },
        { nombre: "candidatas", valor: String(elegidas.length) },
      ],
      texto: `El procesador compara 16 bytes de una vez, en una sola instrucción. De 12 claves ${elegidas.length === 1 ? "queda 1 candidata" : `quedan ${elegidas.length} candidatas`}, y solo esas se comparan completas.`,
    },
    {
      codigo,
      tiras: tira(elegidas),
      texto:
        "La semilla por tabla es lo normal hoy en los lenguajes para servidores. Y la diferencia entre O(1) esperado y garantizado aparece en cada revisión de un sistema expuesto a internet.",
    },
  ];
}

export function guionRompe(): PasoSondeo[] {
  const t = nuevaTabla(11, { umbral: 1 });
  llenar(t, clavesCortas(10, 5));
  const lleno = t.ejecutar("buscar", 7777).at(-1)!;
  const con = (p: PasoSondeo, texto: string): PasoSondeo => ({
    ...p,
    texto,
    predice: undefined,
    datos: [],
  });
  const repetida = (p: PasoSondeo) =>
    p.foto?.celdas.some((c) => c.repetida) ?? false;
  const vacias = (p: PasoSondeo) =>
    p.foto?.celdas.filter((c) => c.estado === "vacia").length ?? 1;
  return [
    con(
      lleno,
      `Carga cerca de 1 con sondeo: con 10 claves en 11 cubetas, una búsqueda sin éxito cuesta ${sondeos(lleno.ruta?.length ?? 0)}.`,
    ),
    con(
      guionLlena(true).find((p) => vacias(p) === 0)!,
      "Muchas altas y bajas sin crecer: la tabla se llena de lápidas, y solo un rehash las limpia, aunque el número de claves no haya crecido.",
    ),
    con(
      guionIgualdad(true).find(repetida)!,
      "Hash e igualdad en desacuerdo: claves iguales en cubetas distintas.",
    ),
    con(
      guionMuta().find((p) => p.fase === "muta")!,
      "Claves mutables: datos que desaparecen sin ningún error.",
    ),
    con(
      guionChoque().findLast((p) => p.foto)!,
      "Hash fijo con claves externas: un adversario puede elegir el peor caso.",
    ),
    con(
      guionNoDa().findLast((p) => p.marcadas)!,
      "Pedir orden: una tabla no lo da, por muy rápida que sea.",
    ),
  ];
}
