import { leerNumeros } from "./alg-entrada";
import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export const dec = (v: number, cifras = 1) =>
  v.toLocaleString("es", { maximumFractionDigits: cifras });
const entero = (v: number) =>
  Math.round(v).toLocaleString("es").replaceAll(".", "\u00a0");

const pregunta = (
  texto: string,
  opciones: readonly (string | number)[],
  respuesta: string | number,
  pista: string,
): Pregunta => ({
  texto,
  opciones: [...new Set(opciones.map(String))],
  respuesta: String(respuesta),
  pista,
});

const ascendentes = (v: readonly number[]) => [...v].sort((a, b) => a - b);

export const CAPACIDAD = 6;

export type ModoRio = "exacto" | "olvidar" | "resumen";
export type FaseRio =
  | "inicio"
  | "mira"
  | "repetido"
  | "guarda"
  | "no-cabe"
  | "olvida"
  | "suma"
  | "fin";

export interface PasoRio extends PasoDeEscena {
  fase: FaseRio;
  flujo: readonly number[];
  k: number;
  memoria: readonly (number | null)[];
  fuera: readonly number[];
  distintos: number;
  dichos: number;
  celda?: number;
  consulta?: { x: number; real: number; dice: number };
}

export function trazarRio(flujo: readonly number[], modo: ModoRio): PasoRio[] {
  const memoria: (number | null)[] = Array.from({ length: CAPACIDAD }, () =>
    modo === "resumen" ? 0 : null,
  );
  const fuera: number[] = [];
  const pasaron = new Set<number>();
  const ocupantes = new Map<number, Set<number>>();
  let dichos = 0;
  let proxima = 0;
  let k = -1;
  let preguntoRepetido = false;
  let preguntoLlena = false;
  let preguntoVuelta = false;
  let preguntoChoque = false;
  const pasos: PasoRio[] = [];
  const foto = (fase: FaseRio, texto: string, extra: Partial<PasoRio> = {}) =>
    pasos.push({
      fase,
      flujo,
      k,
      memoria: [...memoria],
      fuera: [...fuera],
      distintos: pasaron.size,
      dichos,
      texto,
      ...extra,
    });

  foto(
    "inicio",
    modo === "resumen"
      ? `El mismo río y las mismas ${CAPACIDAD} casillas, pero ahora cada una es un contador: x cae en la casilla x mod ${CAPACIDAD}, el resto de dividir x entre ${CAPACIDAD}.`
      : modo === "olvidar"
        ? `Las mismas ${CAPACIDAD} casillas. Esta vez, cuando se llenan, el programa borra el valor más viejo para hacer sitio.`
        : `Una memoria de ${CAPACIDAD} casillas. Para contar valores distintos sin error, hay que anotar cada valor nuevo.`,
  );
  for (k = 0; k < flujo.length; k += 1) {
    const x = flujo[k]!;
    if (modo === "resumen") {
      const c = x % CAPACIDAD;
      const antes = ocupantes.get(c) ?? new Set<number>();
      if (!preguntoChoque && antes.size > 0 && !antes.has(x)) {
        preguntoChoque = true;
        foto(
          "mira",
          `Llega ${x}. Su casilla es la ${c}, que ya cuenta otros valores.`,
          {
            celda: c,
            pregunta: pregunta(
              `${x} cae en la casilla ${c}, que vale ${memoria[c]}. ¿Cuánto valdrá después?`,
              ascendentes([memoria[c]!, memoria[c]! + 1, 1]),
              memoria[c]! + 1,
              "La casilla no sabe de quién es cada cuenta: solo suma 1.",
            ),
          },
        );
      }
      antes.add(x);
      ocupantes.set(c, antes);
      memoria[c]! += 1;
      pasaron.add(x);
      foto(
        "suma",
        `${x} mod ${CAPACIDAD} = ${c}: la casilla ${c} sube a ${memoria[c]}. El valor ${x} sigue de largo.`,
        {
          celda: c,
        },
      );
      continue;
    }

    const c = memoria.indexOf(x);
    const llena = !memoria.includes(null);
    if (c >= 0) {
      if (modo === "exacto" && !preguntoRepetido) {
        preguntoRepetido = true;
        foto("mira", `Llega ${x}.`, {
          pregunta: pregunta(
            `Llega ${x}. ¿Ocupa una casilla nueva?`,
            ["Sí", "No"],
            "No",
            `Mira la memoria: ${x} ya está anotado.`,
          ),
        });
      }
      foto("repetido", `${x} ya está en la casilla ${c}: no gasta memoria.`, {
        celda: c,
      });
      continue;
    }
    if (modo === "exacto") {
      if (llena) {
        if (!preguntoLlena) {
          preguntoLlena = true;
          foto("mira", `Llega ${x}.`, {
            pregunta: pregunta(
              `Llega ${x}, que es nuevo, y hay ${CAPACIDAD} casillas ocupadas. ¿Cabe?`,
              ["Sí", "No"],
              "No",
              "Un valor nuevo necesita una casilla libre, y no queda ninguna.",
            ),
          });
        }
        pasaron.add(x);
        fuera.push(x);
        foto(
          "no-cabe",
          `${x} no cabe. Si lo dejas ir, el conteo queda corto y ya no puedes reconocerlo si vuelve.`,
        );
        continue;
      }
      const libre = memoria.indexOf(null);
      memoria[libre] = x;
      pasaron.add(x);
      dichos += 1;
      foto(
        "guarda",
        `${x} es nuevo: ocupa la casilla ${libre}. Quedan ${memoria.filter((v) => v === null).length} libres.`,
        {
          celda: libre,
        },
      );
      continue;
    }

    if (pasaron.has(x) && !preguntoVuelta) {
      preguntoVuelta = true;
      foto("mira", `Llega ${x}.`, {
        pregunta: pregunta(
          `${x} ya pasó, pero la memoria lo borró. ¿Qué cree el programa?`,
          ["Que es nuevo", "Que es repetido"],
          "Que es nuevo",
          "El programa solo sabe lo que hay en las casillas.",
        ),
      });
    }
    const libre = proxima % CAPACIDAD;
    const borrado = memoria[libre];
    memoria[libre] = x;
    proxima += 1;
    pasaron.add(x);
    dichos += 1;
    foto(
      llena ? "olvida" : "guarda",
      llena
        ? `${x} no está en la memoria, así que cuenta como nuevo. Para hacerle sitio se borra ${borrado}.`
        : `${x} es nuevo: ocupa la casilla ${libre}.`,
      { celda: libre },
    );
  }

  k = flujo.length;
  if (modo === "exacto")
    foto(
      "fin",
      fuera.length
        ? `El flujo trajo ${pasaron.size} valores distintos y solo hay ${CAPACIDAD} casillas: faltaron ${fuera.length}. La memoria necesaria crece con los distintos.`
        : `Cupo: ${pasaron.size} valores distintos en ${CAPACIDAD} casillas. Dale más valores distintos para llenarla.`,
    );
  else if (modo === "olvidar")
    foto(
      "fin",
      dichos === pasaron.size
        ? `Dice ${dichos} y acierta: ningún valor borrado volvió. Prueba un flujo donde vuelvan.`
        : `El programa dice ${dichos} y fueron ${pasaron.size}. Sin recordar lo que pasó, no puede saber si un valor es nuevo.`,
    );
  else {
    const frec = frecuencias(flujo);
    const [x, real] = [...frec].reduce((a, b) => (b[1] > a[1] ? b : a));
    const dice = memoria[x % CAPACIDAD]!;
    foto(
      "fin",
      dice === real
        ? `${x} apareció ${real} veces y su casilla dice ${dice}. Bastaron ${CAPACIDAD} casillas: el flujo pudo ser mil veces más largo.`
        : `${x} apareció ${real} veces y su casilla dice ${dice}: sobran ${dice - real}. La memoria no creció, y a cambio la respuesta tiene un error.`,
      { celda: x % CAPACIDAD, consulta: { x, real, dice } },
    );
  }
  return pasos;
}

export class CountMin {
  readonly tabla: Int32Array[];
  constructor(
    readonly w: number,
    readonly d: number,
    private readonly h: (fila: number, x: number) => number,
  ) {
    this.tabla = Array.from({ length: d }, () => new Int32Array(w));
  }
  sumar(x: number, c = 1) {
    for (let i = 0; i < this.d; i += 1) this.tabla[i]![this.h(i, x)]! += c;
  }
  leer(x: number) {
    return this.tabla.map((fila, i) => fila[this.h(i, x)]!);
  }
  consulta(x: number) {
    let r = Infinity;
    for (let i = 0; i < this.d; i += 1)
      r = Math.min(r, this.tabla[i]![this.h(i, x)]!);
    return r;
  }
  celdas(x: number) {
    return this.tabla.map((_, i) => this.h(i, x));
  }
}

const COEFICIENTES = [
  [3, 1],
  [5, 4],
  [7, 2],
] as const;

export function celdaEjemplo(fila: number, x: number) {
  const [a, b] = COEFICIENTES[fila]!;
  return ((a * x + b) % 11) % 7;
}

export const CELDAS = 7;

export type FaseCM = "inicio" | "mira" | "suma" | "lee" | "min" | "fin";

export interface PasoCM extends PasoDeEscena {
  fase: FaseCM;
  flujo: readonly number[];
  k: number;
  N: number;
  tabla: readonly (readonly number[])[];
  ocupantes: readonly (readonly (readonly number[])[])[];
  x?: number;
  celdas?: readonly number[];
  leidas?: readonly number[];
  minimo?: number;
  real?: number;
  mezcla?: readonly [number, number];
}

function nuevaTabla(d: number, h: (fila: number, x: number) => number) {
  const cm = new CountMin(CELDAS, d, h);
  const ocupantes: number[][][] = Array.from({ length: d }, () =>
    Array.from({ length: CELDAS }, () => []),
  );
  return {
    cm,
    ocupantes,
    sumar(x: number) {
      cm.sumar(x);
      cm.celdas(x).forEach((c, f) => ocupantes[f]![c]!.push(x));
    },
    tablaActual: () => cm.tabla.map((f) => [...f]),
    ocupantesActuales: () => ocupantes.map((f) => f.map((c) => [...c])),
  };
}

const cuenta = (a: number, b: number, x: number) => {
  const r = (a * x + b) % 11;
  return `${a} × ${x} + ${b} = ${a * x + b}; su resto entre 11 es ${r}, y ${r} mod 7 = ${r % 7}.`;
};

export function trazarContadores(flujo: readonly number[]): PasoCM[] {
  const h = (_: number, x: number) => celdaEjemplo(2, x);
  const t = nuevaTabla(1, h);
  const reales = frecuencias(flujo);
  let N = 0;
  let k = -1;
  let pregunto = false;
  const pasos: PasoCM[] = [];
  const foto = (fase: FaseCM, texto: string, extra: Partial<PasoCM> = {}) =>
    pasos.push({
      fase,
      flujo,
      k,
      N,
      tabla: t.tablaActual(),
      ocupantes: t.ocupantesActuales(),
      texto,
      ...extra,
    });
  foto(
    "inicio",
    `Siete contadores en cero. Cada valor x va a la celda h(x) = ((7x + 2) mod 11) mod 7, y esa celda suma 1.`,
  );
  for (k = 0; k < flujo.length; k += 1) {
    const x = flujo[k]!;
    const c = h(0, x);
    const antes = t.ocupantes[0]![c]!;
    if (!pregunto && antes.length > 0 && !antes.includes(x)) {
      pregunto = true;
      foto("mira", `Llega ${x}.`, {
        x,
        celdas: [c],
        pregunta: pregunta(
          `${x} también va a la celda ${c}, que vale ${antes.length}. ¿Cuánto dirá después?`,
          ascendentes([1, antes.length, antes.length + 1]),
          antes.length + 1,
          "La celda suma 1 sin mirar de quién es la cuenta.",
        ),
      });
    }
    t.sumar(x);
    N += 1;
    foto(
      "suma",
      `${cuenta(7, 2, x)} La celda ${c} sube a ${t.cm.tabla[0]![c]}.`,
      { x, celdas: [c] },
    );
  }
  k = flujo.length;
  const peor = [...reales.keys()].reduce((a, b) =>
    t.cm.consulta(b) - reales.get(b)! > t.cm.consulta(a) - reales.get(a)!
      ? b
      : a,
  );
  const real = reales.get(peor)!;
  const dice = t.cm.consulta(peor);
  const c = h(0, peor);
  foto("lee", `Pregunta: ¿cuántas veces apareció ${peor}? Se lee su celda.`, {
    x: peor,
    celdas: [c],
    pregunta: pregunta(
      `${peor} apareció ${real === 1 ? "1 vez" : `${real} veces`}. ¿Qué responde su celda, la ${c}?`,
      ascendentes([real, dice, 0]),
      dice,
      "La respuesta es lo que diga la celda, con todo lo que cayó ahí.",
    ),
  });
  foto(
    "min",
    dice > real
      ? `Responde ${dice} y la verdad es ${real}. La celda tiene lo de ${peor} más lo que cayó encima: se puede pasar, nunca quedarse corta.`
      : `Responde ${dice} y acierta: en este flujo nadie chocó. Prueba con más valores.`,
    { x: peor, celdas: [c], leidas: [dice], minimo: dice, real },
  );
  return pasos;
}

export function trazarCountMin(flujo: readonly number[]): PasoCM[] {
  const t = nuevaTabla(COEFICIENTES.length, celdaEjemplo);
  let N = 0;
  let k = -1;
  const pasos: PasoCM[] = [];
  const foto = (fase: FaseCM, texto: string, extra: Partial<PasoCM> = {}) =>
    pasos.push({
      fase,
      flujo,
      k,
      N,
      tabla: t.tablaActual(),
      ocupantes: t.ocupantesActuales(),
      texto,
      ...extra,
    });
  foto(
    "inicio",
    "Tres filas de siete celdas, cada una con su función: h(0, x), h(1, x) y h(2, x). Son 21 contadores, y nunca serán más.",
  );
  for (k = 0; k < flujo.length; k += 1) {
    const x = flujo[k]!;
    const celdas = t.cm.celdas(x);
    if (k === 3) {
      const c = celdas[2]!;
      foto("mira", `Llega ${x}.`, {
        x,
        pregunta: pregunta(
          `Llega ${x}. h(2, x) = ((7x + 2) mod 11) mod 7. ¿A qué celda de la fila 2 va?`,
          ascendentes([c, (c + 2) % 7, (c + 5) % 7]),
          c,
          cuenta(7, 2, x),
        ),
      });
    }
    t.sumar(x);
    N += 1;
    foto(
      "suma",
      `${x} suma 1 en la celda ${celdas[0]} de la fila 0, en la ${celdas[1]} de la fila 1 y en la ${celdas[2]} de la fila 2.`,
      { x, celdas },
    );
  }
  k = flujo.length;
  let mezcla: readonly [number, number] | undefined;
  t.ocupantes.forEach((fila, f) =>
    fila.forEach((c, i) => {
      if (!mezcla && new Set(c).size > 1) mezcla = [f, i];
    }),
  );
  if (mezcla) {
    const quienes = [...new Set(t.ocupantes[mezcla[0]]![mezcla[1]]!)].join(
      " y ",
    );
    foto(
      "fin",
      `El flujo ya se fue. Quedan 21 números. En la fila ${mezcla[0]}, la celda ${mezcla[1]} mezcló ${quienes}: sus cuentas se sumaron y ya no se pueden separar.`,
      { mezcla },
    );
  } else
    foto(
      "fin",
      "El flujo ya se fue. Quedan 21 números, y esta vez ninguna celda mezcló dos valores.",
    );
  return pasos;
}

export function trazarConsultas(
  flujo: readonly number[],
  consultas: readonly number[],
  igual = false,
): PasoCM[] {
  const h = igual ? (_: number, x: number) => celdaEjemplo(2, x) : celdaEjemplo;
  const t = nuevaTabla(COEFICIENTES.length, h);
  flujo.forEach((x) => t.sumar(x));
  const reales = frecuencias(flujo);
  const comunes = {
    flujo,
    k: flujo.length,
    N: flujo.length,
    tabla: t.tablaActual(),
    ocupantes: t.ocupantesActuales(),
  };
  const pasos: PasoCM[] = [
    {
      ...comunes,
      fase: "inicio",
      texto: igual
        ? "Las tres filas usan aquí la misma función, y por eso son copias exactas. Mira qué le pasa al mínimo."
        : "El flujo ya pasó y solo queda la tabla. Una consulta lee una celda por fila.",
    },
  ];
  let excesoTotal = 0;
  for (const x of consultas) {
    const real = reales.get(x) ?? 0;
    const leidas = t.cm.leer(x);
    const celdas = t.cm.celdas(x);
    const minimo = Math.min(...leidas);
    const mayor = Math.max(...leidas);
    excesoTotal += minimo - real;
    const dudosa = mayor !== minimo || real === 0;
    pasos.push({
      ...comunes,
      fase: "lee",
      x,
      celdas,
      leidas,
      texto: `Consulta ${x}: se leen ${leidas.join(", ")}.`,
      ...(dudosa
        ? {
            pregunta: pregunta(
              real === 0
                ? `${x} nunca apareció. Sus celdas dicen ${leidas.join(", ")}. ¿Qué responde Count-Min?`
                : `Las celdas de ${x} dicen ${leidas.join(", ")}. ¿Qué responde Count-Min?`,
              ascendentes([0, minimo, mayor]),
              minimo,
              "Toda celda tiene lo de x más lo que cayó encima: se toma la menos inflada.",
            ),
          }
        : {}),
    });
    const porque =
      minimo === 0
        ? `Dijo 0: si alguna celda vale 0, ${x} no pudo pasar por ahí.`
        : minimo > real
          ? real === 0
            ? `Responde ${minimo} y ${x} nunca apareció: chocó en las tres filas. Es la dirección del error: sobra.`
            : `Responde ${minimo} y la verdad es ${real}: sobran ${minimo - real}. Chocó en todas las filas.`
          : mayor > minimo
            ? `Responde ${minimo}, la verdad. Una celda decía ${mayor} porque chocó, y las otras filas lo corrigen.`
            : `Responde ${minimo}, la verdad: ninguna fila chocó.`;
    pasos.push({
      ...comunes,
      fase: "min",
      x,
      celdas,
      leidas,
      minimo,
      real,
      texto: porque,
    });
  }
  pasos.push({
    ...comunes,
    fase: "fin",
    texto:
      excesoTotal === 0
        ? "Ninguna consulta se pasó ni se quedó corta."
        : `En total sobraron ${excesoTotal}, y ninguna consulta se quedó corta.`,
  });
  return pasos;
}

const NOMBRES: Readonly<Record<string, string>> = {
  ana: "00101101",
  beto: "01001100",
  caro: "10010011",
  dani: "11100001",
  eva: "00011011",
  fer: "01011000",
  gabo: "10110100",
};

export function hash8(nombre: string) {
  const dado = NOMBRES[nombre];
  if (dado) return dado;
  let h = 0x811c9dc5;
  for (const c of nombre) h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193);
  const b = (h ^ (h >>> 8) ^ (h >>> 16) ^ (h >>> 24)) & 255;
  return b.toString(2).padStart(8, "0");
}

export function rangoDe(bits: string) {
  const i = bits.indexOf("1");
  return i < 0 ? bits.length + 1 : i + 1;
}

export interface PasoRango extends PasoDeEscena {
  nombre?: string;
  bits?: string;
  rango?: number;
  R: number;
  estimacion: number;
  distintos: number;
  duplicado?: boolean;
  historial: readonly { nombre: string; rango: number }[];
  fase: "inicio" | "mira" | "rango" | "fin";
}

export function trazarRango(nombres: readonly string[]): PasoRango[] {
  const vistos = new Set<string>();
  const historial: { nombre: string; rango: number }[] = [];
  let R = 0;
  const pasos: PasoRango[] = [];
  const foto = (
    fase: PasoRango["fase"],
    texto: string,
    extra: Partial<PasoRango> = {},
  ) =>
    pasos.push({
      fase,
      R,
      estimacion: R ? 2 ** R : 0,
      distintos: vistos.size,
      historial: [...historial],
      texto,
      ...extra,
    });
  foto(
    "inicio",
    "Cada valor tiene un hash fijo de 8 bits. Léelo como monedas: 0 es cruz, 1 es cara. Lo que importa es en qué tirada salió la primera cara.",
  );
  nombres.forEach((nombre, i) => {
    const bits = hash8(nombre);
    const rango = rangoDe(bits);
    if (i === 2)
      foto("mira", `Llega ${nombre}.`, {
        nombre,
        bits,
        pregunta: pregunta(
          `El hash de ${nombre} es ${bits}. ¿En qué posición está el primer 1?`,
          ascendentes([rango, rango + 1, rango + 2]),
          rango,
          "Cuenta desde la izquierda, empezando en 1.",
        ),
      });
    const duplicado = vistos.has(nombre);
    vistos.add(nombre);
    historial.push({ nombre, rango });
    const record = rango > R;
    R = Math.max(R, rango);
    foto(
      "rango",
      duplicado
        ? `${nombre} repite: mismo hash, mismo rango ${rango}. Nada cambia.`
        : record
          ? `${nombre}: rango ${rango}, un récord. Con R = ${R} la estimación es 2^${R} = ${2 ** R}.`
          : `${nombre}: rango ${rango}, no supera el récord ${R}.`,
      { nombre, bits, rango, duplicado },
    );
  });
  foto(
    "fin",
    `Hubo ${vistos.size} distintos y el récord dice ${R ? 2 ** R : 0}. Es rápido y barato, y muy ruidoso: depende de un solo valor.`,
  );
  return pasos;
}

export const REGISTROS = 4;

export interface PasoRegistros extends PasoDeEscena {
  nombre?: string;
  bits?: string;
  indice?: number;
  rango?: number;
  registros: readonly number[];
  distintos: number;
  cambio?: boolean;
  fase: "inicio" | "mira" | "registro" | "fin";
}

function registrosDe(nombres: readonly string[]) {
  const r = new Array<number>(REGISTROS).fill(0);
  for (const n of nombres) {
    const b = hash8(n);
    const i = parseInt(b.slice(0, 2), 2);
    r[i] = Math.max(r[i]!, rangoDe(b.slice(2)));
  }
  return r;
}

export function trazarRegistros(nombres: readonly string[]): PasoRegistros[] {
  const registros = new Array<number>(REGISTROS).fill(0);
  const vistos = new Set<string>();
  let preguntoIgual = false;
  let preguntoDuplicado = false;
  const pasos: PasoRegistros[] = [];
  const foto = (
    fase: PasoRegistros["fase"],
    texto: string,
    extra: Partial<PasoRegistros> = {},
  ) =>
    pasos.push({
      fase,
      registros: [...registros],
      distintos: vistos.size,
      texto,
      ...extra,
    });
  foto(
    "inicio",
    "Cuatro registros en cero. Los dos primeros bits del hash eligen el registro; los otros seis dan el rango.",
  );
  nombres.forEach((nombre, n) => {
    const bits = hash8(nombre);
    const indice = parseInt(bits.slice(0, 2), 2);
    const rango = rangoDe(bits.slice(2));
    const antes = registros[indice]!;
    const duplicado = vistos.has(nombre);
    const base = { nombre, bits, indice, rango };
    if (n === 4 && !duplicado)
      foto("mira", `Llega ${nombre}.`, {
        nombre,
        bits,
        pregunta: pregunta(
          `El hash de ${nombre} empieza por ${bits.slice(0, 2)}. ¿Qué registro le toca?`,
          [0, 1, 2, 3],
          indice,
          "Lee esos dos bits como un número binario: 00 es 0, 01 es 1, 10 es 2 y 11 es 3.",
        ),
      });
    else if (duplicado && !preguntoDuplicado) {
      preguntoDuplicado = true;
      foto("mira", `${nombre} otra vez.`, {
        ...base,
        pregunta: pregunta(
          `${nombre} ya pasó. ¿Cambia algún registro?`,
          ["Sí", "No"],
          "No",
          "Mismo valor, mismo hash: mismo registro y mismo rango.",
        ),
      });
    } else if (!duplicado && n !== 4 && rango <= antes && !preguntoIgual) {
      preguntoIgual = true;
      foto("mira", `Llega ${nombre}.`, {
        ...base,
        pregunta: pregunta(
          `Rango ${rango} para el registro ${indice}, que vale ${antes}. ¿Cambia?`,
          ["Sí", "No"],
          "No",
          "El registro guarda el mayor rango visto.",
        ),
      });
    }
    registros[indice] = Math.max(antes, rango);
    vistos.add(nombre);
    const cambio = registros[indice] !== antes;
    foto(
      "registro",
      duplicado
        ? `${nombre} repite y nada cambia: es el duplicado.`
        : cambio
          ? `${bits.slice(0, 2)} elige el registro ${indice}. Resto ${bits.slice(2)}: rango ${rango}. El registro pasa de ${antes} a ${rango}.`
          : `${bits.slice(0, 2)} elige el registro ${indice}. Rango ${rango}: no supera ${antes}, así que se queda.`,
      { ...base, cambio },
    );
  });
  foto(
    "fin",
    `Cuatro números pequeños resumen todo el flujo: ${registros.join(", ")}. Los nombres ya no están.`,
  );
  return pasos;
}

const ALFA_PEQUENO = 0.673;

export interface PasoSuma extends PasoDeEscena {
  registros: readonly number[];
  j: number;
  grandes: readonly number[];
  inversas: readonly number[];
  suma: number;
  promedio?: number;
  estimacion?: number;
  real?: number;
  fase: "inicio" | "termino" | "formula" | "fin";
}

const fraccion = (M: number) => (M < 8 ? `1/${2 ** M}` : dec(2 ** -M, 4));

export function trazarArmonica(registros: readonly number[]): PasoSuma[] {
  const grandes = registros.map((M) => 2 ** M);
  const inversas = registros.map((M) => 2 ** -M);
  const mayor = registros.indexOf(Math.max(...registros));
  const pasos: PasoSuma[] = [];
  let suma = 0;
  const base = { registros, grandes, inversas };
  pasos.push({
    ...base,
    j: -1,
    suma: 0,
    fase: "inicio",
    texto: `Dos resúmenes de los registros ${registros.join(", ")}. Arriba, cada 2^M tal cual. Abajo, cada 2^−M. Cada barra está dibujada a escala de su propio total.`,
  });
  registros.forEach((M, j) => {
    if (j === mayor)
      pasos.push({
        ...base,
        j: j - 1,
        suma,
        fase: "inicio",
        texto: `Llega el registro con suerte, M = ${M}.`,
        pregunta: pregunta(
          `M = ${M}. Arriba suma 2^${M} = ${entero(2 ** M)}. ¿Cuánto suma abajo, 2^−M?`,
          [fraccion(M), "1", entero(2 ** M)],
          fraccion(M),
          "2^−M es 1 dividido entre 2^M.",
        ),
      });
    suma += 2 ** -M;
    pasos.push({
      ...base,
      j,
      suma,
      fase: "termino",
      texto: `Registro ${j}, M = ${M}: arriba suma ${entero(2 ** M)}, abajo suma ${fraccion(M)}.`,
    });
  });
  const promedio = grandes.reduce((a, b) => a + b, 0) / registros.length;
  pasos.push({
    ...base,
    j: registros.length - 1,
    suma,
    promedio,
    fase: "fin",
    texto: `El promedio de 2^M es ${dec(promedio)}, arrastrado por el mayor. La suma de 2^−M es ${dec(suma, 3)}: el valor con suerte casi no aporta.`,
  });
  return pasos;
}

export function trazarEstimar(nombres: readonly string[]): PasoSuma[] {
  const registros = registrosDe(nombres);
  const m = registros.length;
  const real = new Set(nombres).size;
  const grandes = registros.map((M) => 2 ** M);
  const inversas = registros.map((M) => 2 ** -M);
  const base = { registros, grandes, inversas };
  const pasos: PasoSuma[] = [
    {
      ...base,
      j: -1,
      suma: 0,
      fase: "inicio",
      texto: `Los registros quedaron en ${registros.join(", ")}. La cuenta suma un término por registro.`,
    },
  ];
  let suma = 0;
  registros.forEach((M, j) => {
    suma += 2 ** -M;
    pasos.push({
      ...base,
      j,
      suma,
      fase: "termino",
      texto: `M[${j}] = ${M}: suma ${fraccion(M)}. Van ${dec(suma, 3)}.`,
    });
  });
  const estimacion = (ALFA_PEQUENO * m * m) / suma;
  pasos.push({
    ...base,
    j: m - 1,
    suma,
    fase: "formula",
    texto: `α = 0,673 y m² = ${m * m}. Falta dividir.`,
    pregunta: pregunta(
      `¿Cuánto da 0,673 × ${m * m} / ${dec(suma, 3)}?`,
      [dec((ALFA_PEQUENO * m) / suma), dec(estimacion), dec((m * m) / suma)],
      dec(estimacion),
      "La fórmula usa m², no m, y multiplica por α.",
    ),
  });
  pasos.push({
    ...base,
    j: m - 1,
    suma,
    estimacion,
    real,
    fase: "fin",
    texto: `Estima ${dec(estimacion)} y fueron ${real} distintos. Con 4 registros el error es grande: esto solo muestra la mecánica.`,
  });
  return pasos;
}

export interface PasoUnion extends PasoDeEscena {
  a: readonly number[];
  b: readonly number[];
  union: readonly (number | null)[];
  j: number;
  realA: number;
  realB: number;
  realUnion: number;
  estimacion?: number;
  fase: "inicio" | "maximo" | "fin";
}

const estimarRegistros = (r: readonly number[]) =>
  (ALFA_PEQUENO * r.length * r.length) / r.reduce((s, M) => s + 2 ** -M, 0);

export function trazarUnion(
  nombresA: readonly string[],
  nombresB: readonly string[],
): PasoUnion[] {
  const a = registrosDe(nombresA);
  const b = registrosDe(nombresB);
  const union: (number | null)[] = a.map(() => null);
  const realA = new Set(nombresA).size;
  const realB = new Set(nombresB).size;
  const realUnion = new Set([...nombresA, ...nombresB]).size;
  const base = { a, b, realA, realB, realUnion };
  const pasos: PasoUnion[] = [
    {
      ...base,
      union: [...union],
      j: -1,
      fase: "inicio",
      texto: `Dos servidores contaron por separado: ${realA} y ${realB} distintos. Solo se mandan sus registros.`,
    },
  ];
  a.forEach((v, j) => {
    const w = b[j]!;
    const max = Math.max(v, w);
    if (j === 1)
      pasos.push({
        ...base,
        union: [...union],
        j: 0,
        fase: "maximo",
        texto: "Registro 1.",
        pregunta: pregunta(
          `Registro 1: un servidor tiene ${v} y el otro ${w}. ¿Qué guarda la unión?`,
          ascendentes([v, w, v + w]),
          max,
          "Cada registro guarda el mayor rango visto, y el mayor de todos es el de alguno de los dos.",
        ),
      });
    union[j] = max;
    pasos.push({
      ...base,
      union: [...union],
      j,
      fase: "maximo",
      texto: `Registro ${j}: el mayor entre ${v} y ${w} es ${max}.`,
    });
  });
  pasos.push({
    ...base,
    union: [...union],
    j: a.length - 1,
    estimacion: estimarRegistros(union as number[]),
    fase: "fin",
    texto: `Unión ${union.join(", ")}: son los mismos registros que daría un solo servidor con los dos flujos. Sumar ${realA} y ${realB} daría ${realA + realB}, pero los distintos son ${realUnion}: quien vieron los dos no se cuenta dos veces.`,
  });
  return pasos;
}

export class HyperLogLog {
  readonly m: number;
  readonly registros: Uint8Array;
  constructor(readonly p: number) {
    this.m = 2 ** p;
    this.registros = new Uint8Array(this.m);
  }
  get bytes() {
    return (this.m * 6) / 8;
  }
  get alfa() {
    if (this.m <= 16) return ALFA_PEQUENO;
    if (this.m === 32) return 0.697;
    if (this.m === 64) return 0.709;
    return 0.7213 / (1 + 1.079 / this.m);
  }
  sumarHash(h: number) {
    const i = h >>> (32 - this.p);
    const resto = (h << this.p) >>> 0;
    const rango = resto === 0 ? 33 - this.p : Math.clz32(resto) + 1;
    if (rango > this.registros[i]!) this.registros[i] = rango;
  }
  estimar() {
    let suma = 0;
    for (const M of this.registros) suma += 2 ** -M;
    return (this.alfa * this.m * this.m) / suma;
  }
  estimarCorregida() {
    const e = this.estimar();
    const vacios = this.registros.reduce((s, M) => s + (M === 0 ? 1 : 0), 0);
    return e <= 2.5 * this.m && vacios > 0
      ? this.m * Math.log(this.m / vacios)
      : e;
  }
}

export function mezclar(x: number, semilla: number) {
  let h = (x + Math.imul(semilla, 0x9e3779b1)) | 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

function azar(semilla: number) {
  let s = semilla | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

export function flujoCon(n: number, distintos: number, semilla: number) {
  const dado = azar(semilla);
  const flujo = new Int32Array(n);
  for (let i = 0; i < n; i += 1) flujo[i] = Math.floor(distintos ** dado());
  return flujo;
}

export function frecuencias(flujo: Iterable<number>) {
  const f = new Map<number, number>();
  for (const x of flujo) f.set(x, (f.get(x) ?? 0) + 1);
  return f;
}

const countMinDe = (w: number, d: number, semilla: number) =>
  new CountMin(w, d, (f, x) => mezclar(x, semilla * 31 + f + 1) % w);

export interface DatoMedido {
  nombre: string;
  valor: string;
  activa?: boolean;
  oculto?: boolean;
}

export interface SerieMedida {
  nombre: string;
  valores: readonly (number | null)[];
  tono?: "heroe" | "base" | "referencia";
}

export interface PasoMedido extends PasoDeEscena {
  forma: "linea" | "barras";
  marcas: readonly (string | number)[];
  ejeX: string;
  ejeY: string;
  series: readonly SerieMedida[];
  log?: boolean;
  hasta?: number;
  datos: readonly DatoMedido[];
}

const memo = new Map<string, unknown>();
function guardado<T>(clave: string, hacer: () => T): T {
  if (!memo.has(clave)) memo.set(clave, hacer());
  return memo.get(clave) as T;
}

const N_MEDIDA = 20000;
const DISTINTOS_MEDIDA = 5000;

export function medirAncho(semilla: number): PasoMedido[] {
  const anchos = [32, 64, 128, 256, 512, 1024];
  const flujo = flujoCon(N_MEDIDA, DISTINTOS_MEDIDA, semilla);
  const reales = frecuencias(flujo);
  const medidos = anchos.map((w) => {
    const cm = countMinDe(w, 1, semilla);
    for (const x of flujo) cm.sumar(x);
    let total = 0;
    for (const [x, f] of reales) total += cm.consulta(x) - f;
    return total / reales.size;
  });
  const base = {
    forma: "linea" as const,
    marcas: anchos,
    ejeX: "w, celdas de la fila",
    ejeY: "exceso medio",
    series: [
      { nombre: "Medido", valores: medidos, tono: "heroe" as const },
      {
        nombre: "N / w",
        valores: anchos.map((w) => N_MEDIDA / w),
        tono: "referencia" as const,
      },
    ],
    log: true,
  };
  const datos = (k: number) => [
    { nombre: "N", valor: entero(N_MEDIDA) },
    { nombre: "w", valor: String(anchos[k]) },
    {
      nombre: "Exceso medio",
      valor: dec(medidos[k]!),
      activa: true,
      oculto: true,
    },
    { nombre: "N / w", valor: dec(N_MEDIDA / anchos[k]!) },
  ];
  return anchos.map((w, k) => ({
    ...base,
    hasta: k + 1,
    datos: datos(k),
    texto:
      k === 0
        ? `Un flujo de ${entero(N_MEDIDA)} valores en una fila de ${w} celdas. A cada valor le cae encima, de media, ${dec(medidos[k]!)}.`
        : `Con ${w} celdas el resto se reparte entre más sitios: el exceso medio baja a ${dec(medidos[k]!)}.`,
    ...(k === 2
      ? {
          pregunta: pregunta(
            `De 32 a 64 celdas el exceso bajó de ${dec(medidos[0]!)} a ${dec(medidos[1]!)}. Con 128, ¿cuánto se espera?`,
            ["La mitad de nuevo", "Lo mismo que con 64", "El doble"],
            "La mitad de nuevo",
            "Lo que cae encima de x es lo demás repartido entre las w celdas.",
          ),
        }
      : {}),
  }));
}

export const leerAncho = (texto: string) =>
  leerNumeros(texto, { min: 8, max: 4096, largoMin: 1, largoMax: 1 });

export function medirFilas(w: number, semilla: number): PasoMedido[] {
  const filas = [1, 2, 3, 4, 5, 6];
  const flujo = flujoCon(N_MEDIDA, DISTINTOS_MEDIDA, semilla);
  const reales = frecuencias(flujo);
  const limite = (Math.E * N_MEDIDA) / w;
  const cm = countMinDe(w, filas.length, semilla);
  for (const x of flujo) cm.sumar(x);
  const lecturas = [...reales].map(([x, f]) => ({ f, l: cm.leer(x) }));
  const medidos = filas.map(
    (d) =>
      (100 *
        lecturas.filter(({ f, l }) => Math.min(...l.slice(0, d)) - f > limite)
          .length) /
      reales.size,
  );
  const cotas = filas.map((d) => 100 * Math.exp(-d));
  const base = {
    forma: "linea" as const,
    marcas: filas,
    ejeX: "d, filas",
    ejeY: "% de valores que se pasan",
    series: [
      { nombre: "Medido", valores: medidos, tono: "heroe" as const },
      { nombre: "(1/e)^d", valores: cotas, tono: "referencia" as const },
    ],
  };
  const datos = (k: number) => [
    { nombre: "w", valor: String(w) },
    { nombre: "e × N / w", valor: dec(limite, 0) },
    {
      nombre: "Se pasan",
      valor: `${dec(medidos[k]!, 2)} %`,
      activa: true,
      oculto: true,
    },
    { nombre: "Cota", valor: `${dec(cotas[k]!, 2)} %` },
  ];
  return filas.map((d, k) => ({
    ...base,
    hasta: k + 1,
    datos: datos(k),
    texto:
      k === 0
        ? `Con una fila, el ${dec(medidos[k]!, 2)} % de los valores se pasa de ${dec(limite, 0)}. La promesa decía como mucho ${dec(cotas[k]!, 1)} %.`
        : `Con ${d} filas tienen que pasarse todas a la vez: queda el ${dec(medidos[k]!, 2)} %.`,
    ...(k === 1
      ? {
          pregunta: pregunta(
            "Añades una fila con otra función. ¿Qué pasa con los valores que se pasan?",
            ["Bajan", "Quedan igual", "Suben"],
            "Bajan",
            "El mínimo solo se pasa si se pasan todas las filas.",
          ),
        }
      : {}),
  }));
}

export interface PasoReceta extends PasoMedido {
  w: number;
  d: number;
  dentro: number;
}

export function medirReceta(
  epsilon: number,
  delta: number,
  semilla: number,
): PasoReceta[] {
  const w = Math.ceil(Math.E / epsilon);
  const d = Math.ceil(Math.log(1 / delta));
  const largos = [1000, 10000, 100000, 300000];
  const filas = largos.map((N) => {
    const flujo = flujoCon(N, N / 4, semilla);
    const reales = frecuencias(flujo);
    const cm = countMinDe(w, d, semilla);
    for (const x of flujo) cm.sumar(x);
    let peor = 0;
    let dentro = 0;
    for (const [x, f] of reales) {
      const exceso = cm.consulta(x) - f;
      peor = Math.max(peor, exceso);
      if (exceso <= epsilon * N) dentro += 1;
    }
    return { N, peor, dentro: dentro / reales.size };
  });
  const contadores = w * d;
  const series: SerieMedida[] = [
    {
      nombre: "Peor exceso",
      valores: filas.map((f) => f.peor),
      tono: "heroe",
    },
    {
      nombre: "ε × N",
      valores: filas.map((f) => epsilon * f.N),
      tono: "referencia",
    },
  ];
  return filas.map((f, k) => ({
    forma: "linea",
    marcas: largos.map(entero),
    ejeX: "N, valores del flujo",
    ejeY: "exceso",
    series,
    hasta: k + 1,
    w,
    d,
    dentro: f.dentro,
    datos: [
      { nombre: "w × d", valor: `${w} × ${d}` },
      { nombre: "Contadores", valor: entero(contadores) },
      { nombre: "Peor exceso", valor: entero(f.peor), activa: true },
      {
        nombre: "Dentro de ε × N",
        valor: `${dec(100 * f.dentro, 2)} %`,
      },
    ],
    texto:
      k === 0
        ? `ε = ${dec(epsilon, 4)} y δ = ${dec(delta, 4)} dan w = ${w} y d = ${d}: ${entero(contadores)} contadores. El primer flujo tiene ${entero(f.N)} valores.`
        : `Con ${entero(f.N)} valores, los mismos ${entero(contadores)} contadores: el ${dec(100 * f.dentro, 2)} % queda dentro de ε × N = ${entero(epsilon * f.N)}.`,
  }));
}

export function leerReceta(
  texto: string,
): { ok: true; epsilon: number; delta: number } | { ok: false; error: string } {
  const trozos = texto
    .split(";")
    .map((t) => Number(t.trim().replace(",", ".")));
  if (trozos.length !== 2 || trozos.some((v) => !Number.isFinite(v)))
    return { ok: false, error: "Escribe ε y δ separados por punto y coma." };
  const [epsilon, delta] = trozos as [number, number];
  if (epsilon < 0.0005 || epsilon > 0.5)
    return { ok: false, error: "Usa ε entre 0,0005 y 0,5." };
  if (delta < 0.0001 || delta > 0.5)
    return { ok: false, error: "Usa δ entre 0,0001 y 0,5." };
  return { ok: true, epsilon, delta };
}

const GRUPOS = [
  { nombre: "1 a 9", de: 1, a: 9 },
  { nombre: "10 a 99", de: 10, a: 99 },
  { nombre: "100 a 999", de: 100, a: 999 },
  { nombre: "1000 o más", de: 1000, a: Infinity },
];

export function medirRaros(semilla: number): PasoMedido[] {
  const N = 100000;
  const w = 1000;
  const d = 3;
  const flujo = flujoCon(N, 20000, semilla);
  const reales = frecuencias(flujo);
  const cm = countMinDe(w, d, semilla);
  for (const x of flujo) cm.sumar(x);
  const grupos = GRUPOS.map(() => ({ error: 0, cuantos: 0, exceso: 0 }));
  for (const [x, f] of reales) {
    const g = grupos[GRUPOS.findIndex((c) => f >= c.de && f <= c.a)]!;
    const exceso = cm.consulta(x) - f;
    g.error += exceso / f;
    g.exceso += exceso;
    g.cuantos += 1;
  }
  const valores = grupos.map((g) =>
    g.cuantos ? (100 * g.error) / g.cuantos : null,
  );
  const base = {
    forma: "barras" as const,
    marcas: GRUPOS.map((g) => g.nombre),
    ejeX: "veces que apareció de verdad",
    ejeY: "error relativo, %",
    series: [{ nombre: "Error", valores, tono: "heroe" as const }],
    log: true,
  };
  const datos = (k: number) => [
    { nombre: "Tabla", valor: `${w} × ${d}` },
    { nombre: "N", valor: entero(N) },
    { nombre: "Valores en el grupo", valor: entero(grupos[k]!.cuantos) },
    {
      nombre: "Exceso medio",
      valor: dec(grupos[k]!.exceso / (grupos[k]!.cuantos || 1)),
      activa: true,
    },
  ];
  return GRUPOS.map((g, k) => ({
    ...base,
    hasta: k + 1,
    datos: datos(k),
    texto:
      k === 0
        ? `Los que aparecieron de 1 a 9 veces: el exceso medio es ${dec(grupos[k]!.exceso / (grupos[k]!.cuantos || 1))}, y eso es un ${dec(valores[k] ?? 0, 0)} % de su cuenta real.`
        : `Los que aparecieron ${g.nombre} veces: el exceso se parece, pero la cuenta real es mayor. Error: ${dec(valores[k] ?? 0, 1)} %.`,
    ...(k === 1
      ? {
          pregunta: pregunta(
            "El exceso depende de N, no del valor. ¿Qué grupo sufre más error relativo?",
            ["Los raros", "Los frecuentes", "Todos igual"],
            "Los raros",
            "El mismo exceso pesa más sobre una cuenta pequeña.",
          ),
        }
      : {}),
  }));
}

export function medirPrecision(semilla: number): PasoMedido[] {
  const bits = [4, 6, 8, 10, 12];
  const ms = bits.map((p) => 2 ** p);
  const n = 50000;
  const repeticiones = 16;
  const cuadrados = bits.map(() => 0);
  for (let r = 0; r < repeticiones; r += 1) {
    const hs = bits.map((p) => new HyperLogLog(p));
    for (let x = 1; x <= n; x += 1) {
      const h = mezclar(x, semilla * 1009 + r);
      for (const s of hs) s.sumarHash(h);
    }
    hs.forEach((s, k) => {
      cuadrados[k]! += ((s.estimar() - n) / n) ** 2;
    });
  }
  const medidos = cuadrados.map((c) => 100 * Math.sqrt(c / repeticiones));
  const teoria = ms.map((m) => (100 * 1.04) / Math.sqrt(m));
  const base = {
    forma: "linea" as const,
    marcas: ms,
    ejeX: "m, registros",
    ejeY: "error típico, %",
    series: [
      { nombre: "Medido", valores: medidos, tono: "heroe" as const },
      { nombre: "1,04 / √m", valores: teoria, tono: "referencia" as const },
    ],
  };
  const datos = (k: number) => [
    { nombre: "Distintos reales", valor: entero(n) },
    { nombre: "m", valor: entero(ms[k]!) },
    {
      nombre: "Error medido",
      valor: `${dec(medidos[k]!)} %`,
      activa: true,
      oculto: true,
    },
    { nombre: "Memoria, en bytes", valor: entero((ms[k]! * 6) / 8) },
  ];
  return ms.map((m, k) => ({
    ...base,
    hasta: k + 1,
    datos: datos(k),
    texto: `${entero(n)} distintos contados ${repeticiones} veces con hashes distintos. Con ${entero(m)} registros, el error típico es ${dec(medidos[k]!)} %.`,
    ...(k === 2
      ? {
          pregunta: pregunta(
            `De 16 a 64 registros, m se multiplicó por 4 y el error bajó de ${dec(medidos[0]!)} % a ${dec(medidos[1]!)} %. Si m se multiplica otra vez por 4, ¿qué esperas?`,
            ["Se divide entre 2", "Se divide entre 4", "No cambia"],
            "Se divide entre 2",
            "El error va con 1 / √m, y √4 = 2.",
          ),
        }
      : {}),
  }));
}

export function medirPocos(semilla: number): PasoMedido[] {
  const p = 6;
  const reales = [1, 8, 16, 32, 64, 128, 256, 512];
  const repeticiones = 30;
  const cruda = reales.map(() => 0);
  const corregida = reales.map(() => 0);
  reales.forEach((n, k) => {
    for (let r = 0; r < repeticiones; r += 1) {
      const h = new HyperLogLog(p);
      for (let x = 1; x <= n; x += 1) h.sumarHash(mezclar(x, semilla + r * 7));
      cruda[k]! += h.estimar() / repeticiones;
      corregida[k]! += h.estimarCorregida() / repeticiones;
    }
  });
  const base = {
    forma: "linea" as const,
    marcas: reales,
    ejeX: "distintos reales",
    ejeY: "estimación",
    log: true,
  };
  const real: SerieMedida = {
    nombre: "Real",
    valores: reales,
    tono: "referencia",
  };
  const serieCruda: SerieMedida = {
    nombre: "Cruda",
    valores: cruda,
    tono: "base",
  };
  const datos = (conCorregida: boolean) => [
    { nombre: "Registros", valor: "64" },
    { nombre: "Con 1 distinto, cruda", valor: dec(cruda[0]!) },
    {
      nombre: "Con 1 distinto, corregida",
      valor: conCorregida ? dec(corregida[0]!) : "·",
      activa: conCorregida,
    },
  ];
  return [
    {
      ...base,
      series: [real],
      datos: datos(false),
      texto:
        "Esta línea es la verdad: de 1 a 512 valores distintos, con 64 registros.",
    },
    {
      ...base,
      series: [real, serieCruda],
      datos: datos(false),
      texto: `La fórmula tal cual: con 1 distinto dice ${dec(cruda[0]!)}. Con casi todos los registros en 0, la fórmula da cerca de α × m, sean cuantos sean.`,
    },
    {
      ...base,
      series: [
        real,
        serieCruda,
        { nombre: "Corregida", valores: corregida, tono: "heroe" },
      ],
      datos: datos(true),
      texto: `La versión corregida mira cuántos registros siguen en 0 mientras queden: m × ln(m / vacíos). Con 1 distinto da ${dec(corregida[0]!)}.`,
    },
  ];
}

export interface PasoMemoria extends PasoMedido {
  errorDistintos: number;
}

export function medirMemoria(nMax: number, semilla: number): PasoMemoria[] {
  const largos = [Math.round(nMax / 100), Math.round(nMax / 10), nMax];
  const cmBytes = 2719 * 5 * 4;
  const filas = largos.map((N) => {
    const flujo = flujoCon(N, Math.max(2, Math.round(N / 5)), semilla);
    const hll = new HyperLogLog(14);
    const cm = countMinDe(2719, 5, semilla);
    const reales = new Map<number, number>();
    let top = 0;
    for (const x of flujo) {
      const f = (reales.get(x) ?? 0) + 1;
      reales.set(x, f);
      if (f > (reales.get(top) ?? 0)) top = x;
      cm.sumar(x);
      hll.sumarHash(mezclar(x, semilla + 99));
    }
    return {
      N,
      distintos: reales.size,
      estimados: hll.estimarCorregida(),
      top,
      real: reales.get(top)!,
      dice: cm.consulta(top),
      bytes: reales.size * 8,
      hllBytes: hll.bytes,
    };
  });
  const series: SerieMedida[] = [
    {
      nombre: "Exacto",
      valores: filas.map((f) => f.bytes),
      tono: "base",
    },
    {
      nombre: "Count-Min",
      valores: filas.map(() => cmBytes),
      tono: "referencia",
    },
    {
      nombre: "HyperLogLog",
      valores: filas.map((f) => f.hllBytes),
      tono: "heroe",
    },
  ];
  return filas.map((f, k) => {
    const errorDistintos = Math.abs(f.estimados - f.distintos) / f.distintos;
    return {
      forma: "linea",
      marcas: largos.map(entero),
      ejeX: "N, valores del flujo",
      ejeY: "bytes",
      log: true,
      series,
      hasta: k + 1,
      errorDistintos,
      datos: [
        { nombre: "Distintos reales", valor: entero(f.distintos) },
        {
          nombre: "HyperLogLog dice",
          valor: entero(f.estimados),
          activa: true,
        },
        { nombre: "El más pedido, real", valor: entero(f.real) },
        { nombre: "Count-Min dice", valor: entero(f.dice), activa: true },
      ],
      texto: `Con ${entero(f.N)} valores, el conjunto exacto pide ${entero(f.bytes)} bytes. HyperLogLog sigue en ${entero(f.hllBytes)} y Count-Min en ${entero(cmBytes)}. Error en distintos: ${dec(100 * errorDistintos, 2)} %.`,
    };
  });
}

export const leerLargo = (texto: string) =>
  leerNumeros(texto, { min: 1000, max: 1000000, largoMin: 1, largoMax: 1 });

export const medido = {
  ancho: (s: number) => guardado(`ancho:${s}`, () => medirAncho(s)),
  filas: (w: number, s: number) =>
    guardado(`filas:${w}:${s}`, () => medirFilas(w, s)),
  receta: (e: number, d: number, s: number) =>
    guardado(`receta:${e}:${d}:${s}`, () => medirReceta(e, d, s)),
  raros: (s: number) => guardado(`raros:${s}`, () => medirRaros(s)),
  precision: (s: number) => guardado(`precision:${s}`, () => medirPrecision(s)),
  pocos: (s: number) => guardado(`pocos:${s}`, () => medirPocos(s)),
  memoria: (n: number, s: number) =>
    guardado(`memoria:${n}:${s}`, () => medirMemoria(n, s)),
};

export type LecturaConsultas =
  | { ok: true; flujo: number[]; consultas: number[] }
  | { ok: false; error: string };

const LIMITES_FLUJO = { min: 0, max: 99, largoMin: 1, largoMax: 16 };

export const leerFlujo = (texto: string) => leerNumeros(texto, LIMITES_FLUJO);

export function leerConsultas(texto: string): LecturaConsultas {
  const [flujo, consultas, sobra] = texto.split(";");
  if (consultas === undefined || sobra !== undefined)
    return {
      ok: false,
      error: "Escribe el flujo, un punto y coma y las consultas.",
    };
  const f = leerFlujo(flujo!);
  if (!f.ok) return f;
  const c = leerNumeros(consultas, { ...LIMITES_FLUJO, largoMax: 4 });
  if (!c.ok) return c;
  return { ok: true, flujo: f.valores, consultas: c.valores };
}

export type LecturaNombres =
  { ok: true; nombres: string[] } | { ok: false; error: string };

export function leerNombres(texto: string, largoMin = 1): LecturaNombres {
  const nombres = texto
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);
  if (nombres.length < largoMin)
    return { ok: false, error: `Escribe al menos ${largoMin} nombres.` };
  if (nombres.length > 10)
    return { ok: false, error: "Caben hasta 10 nombres." };
  const malo = nombres.find((n) => !/^[a-zñ]{1,8}$/.test(n));
  if (malo)
    return {
      ok: false,
      error: `«${malo}» no vale: usa palabras de hasta 8 letras, sin tildes.`,
    };
  return { ok: true, nombres };
}

export type LecturaDos =
  { ok: true; a: string[]; b: string[] } | { ok: false; error: string };

export function leerDosFlujos(texto: string): LecturaDos {
  const partes = texto.split(";");
  if (partes.length !== 2)
    return {
      ok: false,
      error: "Separa los dos servidores con un punto y coma.",
    };
  const a = leerNombres(partes[0]!);
  if (!a.ok) return a;
  const b = leerNombres(partes[1]!);
  if (!b.ok) return b;
  return { ok: true, a: a.nombres, b: b.nombres };
}
