import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export type Condicion = ">" | "≥";

export type FaseInsercion =
  "inicio" | "vuelta" | "clave" | "compara" | "desplaza" | "entra" | "fin";

export interface Cuentas {
  comparaciones: number;
  desplazamientos: number;
  escrituras: number;
}

export interface FilaVuelta {
  i: number;
  inserta: number;
  celdas: readonly number[];
  desplazamientos: number;
}

export interface PasoInsercion extends PasoDeEscena {
  fase: FaseInsercion;
  a: readonly number[];
  celdas: readonly number[];
  posicion: readonly number[];
  i: number;
  j: number | undefined;
  clave: number | undefined;
  idClave: number | undefined;
  hueco: number | undefined;
  ordenados: number;
  vuelta: number;
  cuentas: Cuentas;
  filas: readonly FilaVuelta[];
  mayor?: boolean;
  igual?: boolean;
  prefijoBien: boolean;
  restoIntacto: boolean;
}

const igualesComoConjunto = (x: readonly number[], y: readonly number[]) => {
  const orden = (r: readonly number[]) => [...r].sort((p, q) => p - q).join();
  return orden(x) === orden(y);
};

const estaOrdenado = (x: readonly number[]) =>
  x.every((v, k) => k === 0 || x[k - 1]! <= v);

const copiasDe = (n: number) => (n === 1 ? "1 valor" : `${n} valores`);

export function trazarInsercion(
  a: readonly number[],
  condicion: Condicion = ">",
): PasoInsercion[] {
  const n = a.length;
  const celdas = [...a];
  const ids = a.map((_, k) => k);
  const posicion = [...ids];
  const cuentas: Cuentas = {
    comparaciones: 0,
    desplazamientos: 0,
    escrituras: 0,
  };
  const filas: FilaVuelta[] = [];
  const pasos: PasoInsercion[] = [];
  let i = 1;
  let j: number | undefined;
  let clave: number | undefined;
  let idClave: number | undefined;
  let hueco: number | undefined;
  let ordenados = 1;
  let vuelta = 0;
  const foto = (
    fase: FaseInsercion,
    texto: string,
    extra: Partial<PasoInsercion> = {},
  ) => {
    const prefijo = celdas.slice(0, ordenados);
    pasos.push({
      fase,
      texto,
      a,
      celdas: [...celdas],
      posicion: [...posicion],
      i,
      j,
      clave,
      idClave,
      hueco,
      ordenados,
      vuelta,
      cuentas: { ...cuentas },
      filas: [...filas],
      prefijoBien:
        hueco !== undefined ||
        (estaOrdenado(prefijo) &&
          igualesComoConjunto(prefijo, a.slice(0, ordenados))),
      restoIntacto: celdas.slice(i + 1).join() === a.slice(i + 1).join(),
      ...extra,
    });
  };
  const pasa = (x: number, y: number) => (condicion === ">" ? x > y : x >= y);

  foto(
    "inicio",
    `La parte izquierda empieza con un solo valor, ${a[0]}: un valor solo ya está ordenado.`,
  );
  for (i = 1; i < n; i++) {
    vuelta = i;
    foto(
      "vuelta",
      `Vuelta i = ${i}. Ya hay ${copiasDe(i)} en orden, y toca insertar a[${i}] = ${a[i]}.`,
    );
    clave = celdas[i]!;
    idClave = ids[i]!;
    j = i - 1;
    hueco = i;
    foto(
      "clave",
      `clave guarda una copia del ${clave}. Su casilla queda libre para escribir encima.`,
    );
    let movidos = 0;
    while (true) {
      if (j < 0) {
        foto(
          "compara",
          "j = −1: se salió por la izquierda. El bucle para sin comparar nada más.",
        );
        break;
      }
      cuentas.comparaciones += 1;
      const v = celdas[j]!;
      const mayor = pasa(v, clave);
      foto(
        "compara",
        mayor
          ? `¿${v} ${condicion} ${clave}? Sí: el ${v} estorba y hay que correrlo.`
          : `¿${v} ${condicion} ${clave}? No: la clave va justo después del ${v}.`,
        { mayor, igual: v === clave },
      );
      if (!mayor) break;
      celdas[j + 1] = v;
      ids[j + 1] = ids[j]!;
      posicion[ids[j]!] = j + 1;
      cuentas.desplazamientos += 1;
      cuentas.escrituras += 1;
      movidos += 1;
      hueco = j;
      j -= 1;
      foto(
        "desplaza",
        `El ${v} se copia una casilla a la derecha. La casilla ${hueco} queda libre, y el ${clave} solo vive en clave.`,
      );
    }
    const destino = j + 1;
    celdas[destino] = clave;
    ids[destino] = idClave;
    posicion[idClave] = destino;
    if (movidos > 0) cuentas.escrituras += 1;
    ordenados = i + 1;
    filas.push({
      i,
      inserta: clave,
      celdas: [...celdas],
      desplazamientos: movidos,
    });
    hueco = undefined;
    idClave = undefined;
    foto(
      "entra",
      movidos > 0
        ? `clave entra en la casilla ${destino}. La parte ordenada ya tiene ${copiasDe(i + 1)}.`
        : `El ${clave} ya estaba en su sitio: ningún movimiento y ninguna escritura.`,
    );
  }
  vuelta = 0;
  i = Math.max(i, n);
  j = undefined;
  clave = undefined;
  foto("fin", `i = ${n}: no queda nada a la derecha y todo está en orden.`);
  return pasos;
}

function vueltaMayor(pasos: readonly PasoInsercion[]) {
  const { filas } = pasos.at(-1)!;
  return filas.reduce(
    (x, f) => (f.desplazamientos > x.desplazamientos ? f : x),
    filas[0]!,
  );
}

export function trazarVuelta(a: readonly number[]): PasoInsercion[] {
  const todos = trazarInsercion(a);
  const fila = vueltaMayor(todos);
  const pasos = todos.filter((p) => p.vuelta === fila.i);
  const destino = fila.i - fila.desplazamientos;
  return pasos.map((p) =>
    p.fase === "clave"
      ? {
          ...p,
          pregunta: {
            texto: `clave = ${p.clave}. ¿En qué casilla acabará?`,
            opciones: Array.from(
              { length: fila.i + 1 },
              (_, k) => `Casilla ${k}`,
            ),
            respuesta: `Casilla ${destino}`,
            pista:
              "Se detiene justo después del primer valor, mirando desde la derecha, que no sea mayor que clave.",
          },
        }
      : p,
  );
}

export function trazarEntera(a: readonly number[]): PasoInsercion[] {
  const pasos = trazarInsercion(a);
  const { filas } = pasos.at(-1)!;
  const elegidas = new Set(
    [Math.ceil(filas.length / 2), filas.length].filter((v) => v >= 2),
  );
  return pasos.map((p) => {
    const fila = filas.find((f) => f.i === p.vuelta);
    if (p.fase !== "vuelta" || !fila || !elegidas.has(p.i)) return p;
    const pregunta: Pregunta = {
      texto: `Vuelta i = ${p.i}: toca insertar el ${p.a[p.i]}. ¿Cuántos valores correrá?`,
      opciones: Array.from({ length: p.i + 1 }, (_, k) => String(k)),
      respuesta: String(fila.desplazamientos),
      pista: `Cuenta los valores de la parte ordenada que son mayores que ${p.a[p.i]}.`,
    };
    return { ...p, pregunta };
  });
}

export function trazarPrueba(a: readonly number[]): PasoInsercion[] {
  const pasos = trazarInsercion(a);
  const fila = vueltaMayor(pasos);
  const primera = pasos.find((p) => p.fase === "vuelta")!;
  const ultimaComparacion = pasos.findLast(
    (p) => p.vuelta === fila.i && p.fase === "compara",
  )!;
  const entra = pasos.find((p) => p.vuelta === fila.i && p.fase === "entra")!;
  const fin = pasos.at(-1)!;
  const destino = fila.i - fila.desplazamientos;
  const izquierda = entra.celdas[destino - 1];
  const derecha = entra.celdas[destino + 1];
  return [
    {
      ...primera,
      texto: `Inicio. Con i = 1 el trozo es a[0] = ${a[0]}: un valor solo siempre está ordenado.`,
    },
    {
      ...ultimaComparacion,
      texto: `Conservación, antes de entrar. Los valores mayores que ${fila.inserta} ya se corrieron una casilla, sin cambiar su orden entre ellos.`,
    },
    {
      ...entra,
      texto: `Conservación, al entrar. ${izquierda === undefined ? "A su izquierda no hay nada" : `A su izquierda, ${izquierda} no es mayor`}, y ${derecha === undefined || destino === fila.i ? "a su derecha no se movió nada" : `a su derecha, ${derecha} sí lo es`}. El trozo sigue en orden, con un valor más.`,
    },
    {
      ...fin,
      texto: `Salida. El bucle acaba con i = ${a.length} = longitud(a), y la frase dice ahora que todo el array está ordenado.`,
    },
    {
      ...fin,
      texto: `Terminación. i sube en cada vuelta hasta longitud(a). Dentro, j baja en cada paso y no puede pasar de −1. Ambos bucles tienen que acabar.`,
    },
  ];
}

export interface PasoMano extends PasoDeEscena {
  fase: "reparte" | "sitio" | "entra" | "fin";
  cartas: readonly number[];
  mano: readonly number[];
  nueva?: number;
  mazo: readonly number[];
}

export const huecosDe = (mano: readonly number[]) => [
  `antes del ${mano[0]}`,
  ...mano.slice(1).map((v, k) => `entre ${mano[k]} y ${v}`),
  `después del ${mano.at(-1)}`,
];

export function trazarMano(cartas: readonly number[]): PasoMano[] {
  const mano = [cartas[0]!];
  const pasos: PasoMano[] = [
    {
      fase: "reparte",
      cartas,
      mano: [...mano],
      mazo: cartas.slice(1),
      texto: `Te reparten el ${cartas[0]}. Con una sola carta no hay nada que ordenar.`,
    },
  ];
  cartas.slice(1).forEach((c, k) => {
    const sitio = mano.filter((v) => v < c).length;
    const opciones = huecosDe(mano);
    const corren = mano.length - sitio;
    pasos.push({
      fase: "sitio",
      cartas,
      mano: [...mano],
      nueva: c,
      mazo: cartas.slice(k + 2),
      texto:
        corren === 0
          ? `Sí: es mayor que todas. Ninguna carta se mueve.`
          : `Sí. ${corren === 1 ? "La carta mayor se corre" : `Las ${corren} cartas mayores se corren`} un poco para dejarle sitio.`,
      pregunta: {
        texto: `Llega el ${c}. ¿Dónde va?`,
        opciones,
        respuesta: opciones[sitio]!,
        pista:
          "Mira desde la derecha: pasa las cartas mayores y para en la primera que no lo sea.",
      },
    });
    mano.splice(sitio, 0, c);
    pasos.push({
      fase: "entra",
      cartas,
      mano: [...mano],
      mazo: cartas.slice(k + 2),
      texto: `El ${c} entra. Tu mano sigue en orden, con una carta más.`,
    });
  });
  pasos.push({
    fase: "fin",
    cartas,
    mano: [...mano],
    mazo: [],
    texto: `Mano completa: ${mano.join(", ")}. Nunca hizo falta ver todas las cartas.`,
  });
  return pasos;
}

export interface Carril {
  celdas: readonly number[];
  escritas: readonly number[];
  escrituras: number;
}

export interface PasoCarriles extends PasoDeEscena {
  fase: "inicio" | "mueve" | "final";
  clave: number;
  i: number;
  j: number;
  desplazar: Carril;
  intercambiar: Carril;
}

export function trazarDesplazar(a: readonly number[]): PasoCarriles[] {
  const todos = trazarInsercion(a);
  const fila = vueltaMayor(todos);
  const inicio = todos.find((p) => p.vuelta === fila.i)!;
  const i = fila.i;
  const clave = inicio.celdas[i]!;
  const uno = [...inicio.celdas];
  const dos = [...inicio.celdas];
  let e1 = 0;
  let e2 = 0;
  const k = fila.desplazamientos;
  const pasos: PasoCarriles[] = [
    {
      fase: "inicio",
      clave,
      i,
      j: i - 1,
      desplazar: { celdas: [...uno], escritas: [], escrituras: 0 },
      intercambiar: { celdas: [...dos], escritas: [], escrituras: 0 },
      texto: `La misma vuelta, hecha de dos formas. clave = ${clave} y hay que pasar ${copiasDe(k)}.`,
      pregunta: {
        texto: `Un intercambio escribe en dos casillas. ¿Cuántas escrituras hará esa versión para pasar ${copiasDe(k)}?`,
        opciones: [...new Set([k, k + 1, 2 * k])].map(String),
        respuesta: String(2 * k),
        pista:
          "Cada intercambio son dos escrituras, y hay uno por cada valor que se pasa.",
      },
    },
  ];
  for (let j = i - 1; j >= i - k; j--) {
    uno[j + 1] = uno[j]!;
    e1 += 1;
    const antes = dos[j]!;
    dos[j] = dos[j + 1]!;
    dos[j + 1] = antes;
    e2 += 2;
    pasos.push({
      fase: "mueve",
      clave,
      i,
      j,
      desplazar: { celdas: [...uno], escritas: [j + 1], escrituras: e1 },
      intercambiar: { celdas: [...dos], escritas: [j, j + 1], escrituras: e2 },
      texto: `Arriba, una escritura: el ${antes} se copia a la derecha. Abajo, dos: el ${antes} y la clave cambian de sitio.`,
    });
  }
  uno[i - k] = clave;
  e1 += 1;
  pasos.push({
    fase: "final",
    clave,
    i,
    j: i - k - 1,
    desplazar: { celdas: [...uno], escritas: [i - k], escrituras: e1 },
    intercambiar: { celdas: [...dos], escritas: [], escrituras: e2 },
    texto: `Mismo resultado: ${e1} escrituras contra ${e2}. Desplazar paga una por valor, más una al final.`,
  });
  return pasos;
}

export type ModoCorrimiento = "bien" | "izquierda" | "sin-clave";

export interface PasoCorrimiento extends PasoDeEscena {
  fase: "inicio" | "guarda" | "copia" | "pone" | "fin";
  celdas: readonly number[];
  clave: number | undefined;
  desde?: number;
  hacia?: number;
  perdidos: readonly number[];
}

function faltantes(a: readonly number[], hay: readonly number[]) {
  const quedan = [...hay];
  const fuera: number[] = [];
  for (const v of a) {
    const k = quedan.indexOf(v);
    if (k < 0) fuera.push(v);
    else quedan.splice(k, 1);
  }
  return fuera.sort((x, y) => x - y);
}

export function trazarCorrimiento(
  a: readonly number[],
  modo: ModoCorrimiento,
): PasoCorrimiento[] {
  const todos = trazarInsercion(a);
  const fila = vueltaMayor(todos);
  const celdas = [...todos.find((p) => p.vuelta === fila.i)!.celdas];
  const original = [...celdas];
  const i = fila.i;
  const p = i - fila.desplazamientos;
  let clave: number | undefined;
  const pasos: PasoCorrimiento[] = [];
  const foto = (
    fase: PasoCorrimiento["fase"],
    texto: string,
    extra: Partial<PasoCorrimiento> = {},
  ) =>
    pasos.push({
      fase,
      texto,
      celdas: [...celdas],
      clave,
      perdidos: faltantes(
        original,
        clave === undefined ? celdas : [...celdas, clave],
      ),
      ...extra,
    });

  foto(
    "inicio",
    `Hay que abrir un hueco en la casilla ${p} para el ${celdas[i]}: ${copiasDe(i - p)} se corren una casilla a la derecha.`,
  );
  if (modo !== "sin-clave") {
    clave = celdas[i]!;
    foto("guarda", `clave guarda el ${clave} antes de tocar nada.`);
  }
  const copia = (k: number) => {
    const pisado = celdas[k + 1]!;
    const valor = celdas[k]!;
    celdas[k + 1] = valor;
    const ahora = faltantes(
      original,
      clave === undefined ? celdas : [...celdas, clave],
    );
    foto(
      "copia",
      ahora.includes(pisado)
        ? `a[${k + 1}] ← a[${k}]: el ${valor} pisa al ${pisado}, y no queda otra copia del ${pisado}.`
        : `a[${k + 1}] ← a[${k}]: el ${valor} ya tiene dos copias; la vieja se puede pisar.`,
      { desde: k, hacia: k + 1 },
    );
  };
  if (modo === "izquierda") for (let k = p; k < i; k++) copia(k);
  else for (let k = i - 1; k >= p; k--) copia(k);

  const dentro = clave ?? celdas[i]!;
  celdas[p] = dentro;
  foto(
    "pone",
    clave === undefined
      ? `Sin clave, solo queda leer a[${i}], que ya tiene otro valor: entra un ${dentro}.`
      : `a[${p}] ← clave: el ${clave} entra en el hueco.`,
    { hacia: p },
  );
  clave = undefined;
  const fuera = faltantes(original, celdas);
  foto(
    "fin",
    fuera.length === 0
      ? `Ningún valor se perdió: ${celdas.join(", ")}.`
      : `Queda ${celdas.join(", ")}. ${fuera.length === 1 ? `Se perdió el ${fuera[0]}` : `Se perdieron ${fuera.join(", ")}`}, y ya nada puede recuperarlo.`,
  );
  if (modo === "izquierda") {
    const segunda = pasos.filter((x) => x.fase === "copia")[1];
    if (segunda) {
      const previo = pasos[pasos.indexOf(segunda) - 1]!;
      segunda.pregunta = {
        texto: `Toca a[${segunda.hacia}] ← a[${segunda.desde}]. ¿Qué quedará en a[${segunda.hacia}]?`,
        opciones: [
          ...new Set([
            original[segunda.desde!]!,
            previo.celdas[segunda.desde!]!,
          ]),
        ].map(String),
        respuesta: String(previo.celdas[segunda.desde!]!),
        pista:
          "Lee lo que hay ahora en esa casilla, no lo que había al empezar.",
      };
    }
  }
  return pasos;
}

export function trazarEstable(
  notas: readonly number[],
  condicion: Condicion,
): PasoInsercion[] {
  const pasos = trazarInsercion(notas, condicion).filter(
    (p) =>
      p.fase === "inicio" ||
      p.fase === "clave" ||
      p.fase === "entra" ||
      p.fase === "fin" ||
      p.igual,
  );
  const primero = pasos.find((p) => p.igual);
  if (primero) {
    const copia = { ...primero };
    copia.pregunta = {
      texto: `a[j] = ${copia.clave} y clave = ${copia.clave}. Con la condición a[j] ${condicion} clave, ¿el bucle sigue o se detiene?`,
      opciones: ["Sigue", "Se detiene"],
      respuesta: copia.mayor ? "Sigue" : "Se detiene",
      pista:
        condicion === ">"
          ? "Un valor no es mayor que sí mismo."
          : "Con ≥, dos valores iguales también cumplen la condición.",
    };
    pasos[pasos.indexOf(primero)] = copia;
  }
  return pasos;
}

export function igualesCruzados(p: PasoInsercion) {
  let cruces = 0;
  p.a.forEach((v, x) => {
    for (let y = x + 1; y < p.a.length; y++)
      if (p.a[y] === v && p.posicion[x]! > p.posicion[y]!) cruces += 1;
  });
  return cruces;
}

export function inversiones(a: readonly number[]): [number, number][] {
  const pares: [number, number][] = [];
  a.forEach((v, x) => {
    for (let y = x + 1; y < a.length; y++) if (v > a[y]!) pares.push([x, y]);
  });
  return pares;
}

export interface VueltaContada {
  i: number;
  clave: number;
  desplazamientos: number;
  comparaciones: number;
  llegoACero: boolean;
}

export interface Conteo extends Cuentas {
  n: number;
  inversiones: number;
  llegaronACero: number;
  vueltas: readonly VueltaContada[];
}

export function contar(a: readonly number[]): Conteo {
  const pasos = trazarInsercion(a);
  const fin = pasos.at(-1)!;
  const vueltas = fin.filas.map((f) => {
    const dePaso = pasos.filter((p) => p.vuelta === f.i);
    return {
      i: f.i,
      clave: f.inserta,
      desplazamientos: f.desplazamientos,
      comparaciones:
        dePaso.at(-1)!.cuentas.comparaciones - dePaso[0]!.cuentas.comparaciones,
      llegoACero: f.desplazamientos === f.i,
    };
  });
  return {
    ...fin.cuentas,
    n: a.length,
    inversiones: inversiones(a).length,
    llegaronACero: vueltas.filter((v) => v.llegoACero).length,
    vueltas,
  };
}

export function distanciaMaxima(a: readonly number[]) {
  const orden = a
    .map((v, k) => ({ v, k }))
    .sort((x, y) => x.v - y.v || x.k - y.k);
  return Math.max(...orden.map((e, sitio) => Math.abs(e.k - sitio)));
}

const lista = (r: readonly string[]) =>
  r.length < 2 ? r.join("") : `${r.slice(0, -1).join(", ")} y ${r.at(-1)}`;

export interface PasoArcos extends PasoDeEscena {
  fase: "inicio" | "mira" | "clave" | "par" | "desplaza" | "entra" | "fin";
  a: readonly number[];
  orden: readonly number[];
  vivos: readonly string[];
  foco?: string;
  mirando?: number;
  idClave?: number;
  hechos: number;
}

export const llavePar = (izq: number, der: number) => `${izq}-${der}`;

function paresDe(a: readonly number[], orden: readonly number[]) {
  const vivos: string[] = [];
  orden.forEach((x, p) => {
    for (const y of orden.slice(p + 1))
      if (a[x]! > a[y]!) vivos.push(llavePar(x, y));
  });
  return vivos;
}

export function trazarConteo(a: readonly number[]): PasoArcos[] {
  const orden = a.map((_, k) => k);
  const todos = paresDe(a, orden);
  const pasos: PasoArcos[] = [
    {
      fase: "inicio",
      a,
      orden,
      vivos: [],
      hechos: 0,
      texto:
        "Toma un valor y mira todo lo que tiene a su derecha, cerca o lejos. Un arco une dos valores en orden equivocado.",
    },
  ];
  const vivos: string[] = [];
  for (let x = 0; x < a.length - 1; x++) {
    const suyos = todos.filter((p) => p.startsWith(`${x}-`));
    vivos.push(...suyos);
    const menores = suyos.map((p) => String(a[Number(p.split("-")[1])]));
    pasos.push({
      fase: "mira",
      a,
      orden,
      vivos: [...vivos],
      mirando: x,
      hechos: 0,
      texto:
        menores.length === 0
          ? `El ${a[x]} no tiene ningún valor menor a su derecha: ningún arco.`
          : `El ${a[x]} tiene a su derecha ${menores.length === 1 ? "un valor menor" : `${menores.length} valores menores`}: ${lista(menores)}.`,
    });
  }
  const preguntable = pasos[Math.min(4, pasos.length - 1)]!;
  if (preguntable.mirando !== undefined) {
    const x = preguntable.mirando;
    const cuantos = a.slice(x + 1).filter((v) => a[x]! > v).length;
    preguntable.pregunta = {
      texto: `¿Cuántos valores menores que el ${a[x]} hay a su derecha?`,
      opciones: Array.from({ length: a.length - x }, (_, k) => String(k)),
      respuesta: String(cuantos),
      pista:
        "Cuenta todos los de su derecha que sean menores, aunque no estén a su lado.",
    };
  }
  pasos.push({
    fase: "fin",
    a,
    orden,
    vivos: [...vivos],
    hechos: 0,
    texto:
      vivos.length === 1
        ? "Una sola inversión: un par en orden equivocado."
        : `${vivos.length} inversiones: ${vivos.length} pares en orden equivocado.`,
  });
  return pasos;
}

export function trazarBorrado(a: readonly number[]): PasoArcos[] {
  const orden = a.map((_, k) => k);
  let hechos = 0;
  const pasos: PasoArcos[] = [];
  const foto = (
    fase: PasoArcos["fase"],
    texto: string,
    extra: Partial<PasoArcos> = {},
  ) =>
    pasos.push({
      fase,
      texto,
      a,
      orden: [...orden],
      vivos: paresDe(a, orden),
      hechos,
      ...extra,
    });
  const total = paresDe(a, orden).length;
  foto(
    "inicio",
    `${total === 1 ? "Un arco" : `${total} arcos`} al empezar. Cada desplazamiento que venga pasa la clave al otro lado de un valor mayor.`,
  );
  let mas = -1;
  let conPregunta: PasoArcos | undefined;
  for (let i = 1; i < a.length; i++) {
    const id = orden[i]!;
    const clave = a[id]!;
    const llegan = orden.slice(0, i).filter((x) => a[x]! > clave);
    foto(
      "clave",
      llegan.length === 0
        ? `Vuelta i = ${i}: el ${clave} no tiene arcos hacia la izquierda. No se mueve.`
        : `Vuelta i = ${i}: clave = ${clave}, con ${llegan.length === 1 ? "un arco" : `${llegan.length} arcos`} hacia la izquierda.`,
      { idClave: id },
    );
    if (llegan.length > mas) {
      mas = llegan.length;
      conPregunta = pasos.at(-1);
      conPregunta!.pregunta = {
        texto: `Lo que hará esta vuelta ya se ve en los arcos. ¿Cuántos desplazamientos hará el ${clave}?`,
        opciones: Array.from({ length: i + 1 }, (_, k) => String(k)),
        respuesta: String(llegan.length),
        pista: "Cuenta los arcos que llegan a la clave desde su izquierda.",
      };
    }
    let p = i;
    while (p > 0 && a[orden[p - 1]!]! > clave) {
      const otro = orden[p - 1]!;
      foto("par", `${a[otro]} > ${clave}: este par está en orden equivocado.`, {
        foco: llavePar(otro, id),
        idClave: id,
      });
      orden[p] = otro;
      orden[p - 1] = id;
      p -= 1;
      hechos += 1;
      foto(
        "desplaza",
        `El ${clave} pasa al ${a[otro]}. Ese arco desaparece y ningún otro cambia.`,
        { idClave: id },
      );
    }
    if (llegan.length > 0)
      foto("entra", `El ${clave} se queda en su sitio.`, { idClave: id });
  }
  foto(
    "fin",
    `Sin arcos: el array está ordenado. Hubo ${hechos} ${hechos === 1 ? "desplazamiento" : "desplazamientos"} y ${total === 1 ? "había 1 inversión" : `había ${total} inversiones`}.`,
  );
  for (const p of pasos) if (p !== conPregunta) delete p.pregunta;
  return pasos;
}

export interface CarrilEscalera {
  nombre: string;
  a: readonly number[];
  conteo: Conteo;
}

export interface PasoEscalera extends PasoDeEscena {
  carriles: readonly CarrilEscalera[];
  hasta: number;
}

export function trazarExtremos(n: number): PasoEscalera[] {
  const subir = Array.from({ length: n }, (_, k) => k + 1);
  const bajar = [...subir].reverse();
  const carriles: CarrilEscalera[] = [
    { nombre: "Ya ordenada", a: subir, conteo: contar(subir) },
    { nombre: "Al revés", a: bajar, conteo: contar(bajar) },
  ];
  const pasos: PasoEscalera[] = [
    {
      carriles,
      hasta: 0,
      texto: `Dos arrays de ${n} valores. Cada cuadro es una comparación a[j] > clave. Los dorados además desplazan un valor.`,
    },
  ];
  for (let h = 1; h < n; h++)
    pasos.push({
      carriles,
      hasta: h,
      texto: `Vuelta i = ${h}. Ordenada: una comparación y para. Al revés: la clave pasa ${copiasDe(h)}.`,
    });
  const pregunta = Math.min(3, n - 1);
  if (n > 2)
    pasos[pregunta]!.pregunta = {
      texto: `Vuelta i = ${pregunta}, al revés. ¿Cuántos valores correrá?`,
      opciones: Array.from({ length: pregunta + 2 }, (_, k) => String(k)),
      respuesta: String(pregunta),
      pista:
        "Al revés, todo lo que ya está a su izquierda es mayor que la clave.",
    };
  const reves = carriles[1]!.conteo;
  pasos.push({
    carriles,
    hasta: n - 1,
    texto: `Total: ${carriles[0]!.conteo.comparaciones} comparaciones contra ${reves.comparaciones}. La escalera suma 1 + 2 + … + ${n - 1} = ${reves.desplazamientos}.`,
  });
  return pasos;
}

export function trazarEscalera(a: readonly number[]): PasoEscalera[] {
  const conteo = contar(a);
  const carriles = [{ nombre: "Tu entrada", a, conteo }];
  const pasos: PasoEscalera[] = [
    {
      carriles,
      hasta: 0,
      texto: `Cada columna es una vuelta. Con ${conteo.inversiones} ${conteo.inversiones === 1 ? "inversión" : "inversiones"} habrá ${conteo.desplazamientos} ${conteo.desplazamientos === 1 ? "cuadro dorado" : "cuadros dorados"}.`,
    },
  ];
  conteo.vueltas.forEach((v, k) => {
    pasos.push({
      carriles,
      hasta: k + 1,
      texto: v.llegoACero
        ? `Vuelta i = ${v.i}: el ${v.clave} llegó a la posición 0. j salió por la izquierda y falta la comparación que da falso.`
        : v.desplazamientos === 0
          ? `Vuelta i = ${v.i}: una comparación falsa y el ${v.clave} no se mueve.`
          : `Vuelta i = ${v.i}: ${v.desplazamientos} ${v.desplazamientos === 1 ? "comparación verdadera" : "comparaciones verdaderas"} y una falsa que detiene al ${v.clave}.`,
    });
  });
  pasos.push({
    carriles,
    hasta: conteo.vueltas.length,
    texto: `${conteo.inversiones} + ${a.length - 1} − ${conteo.llegaronACero} = ${conteo.comparaciones} comparaciones, y ${conteo.escrituras} escrituras.`,
  });
  return pasos;
}

function generador(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function barajar(
  a: Int32Array,
  desde: number,
  hasta: number,
  azar: () => number,
) {
  for (let k = hasta - 1; k > desde; k--) {
    const otro = desde + Math.floor(azar() * (k - desde + 1));
    const t = a[k]!;
    a[k] = a[otro]!;
    a[otro] = t;
  }
}

export function casiOrdenado(n: number, d: number, semilla: number) {
  const a = Int32Array.from({ length: n }, (_, k) => k);
  const azar = generador(semilla);
  for (let b = 0; b < n; b += d + 1)
    barajar(a, b, Math.min(n, b + d + 1), azar);
  return a;
}

export function pocosFueraDeSitio(n: number, semilla: number) {
  const a = Int32Array.from({ length: n }, (_, k) => k);
  const azar = generador(semilla);
  for (let k = 0; k + 1 < n; k += 2) {
    if (azar() >= 0.02) continue;
    a[k] = k + 1;
    a[k + 1] = k;
  }
  return a;
}

export function alAzar(n: number, semilla: number) {
  const a = Int32Array.from({ length: n }, (_, k) => k);
  barajar(a, 0, n, generador(semilla));
  return a;
}

function insertarTramo(
  a: Int32Array | number[],
  lo: number,
  hi: number,
  c: { comparaciones: number; escrituras: number },
) {
  for (let i = lo + 1; i < hi; i++) {
    const clave = a[i]!;
    let j = i - 1;
    while (j >= lo) {
      c.comparaciones += 1;
      if (a[j]! <= clave) break;
      a[j + 1] = a[j]!;
      c.escrituras += 1;
      j -= 1;
    }
    if (j + 1 !== i) {
      a[j + 1] = clave;
      c.escrituras += 1;
    }
  }
}

export function contarInsercion(entrada: Int32Array | readonly number[]) {
  const a = [...entrada];
  const c = { comparaciones: 0, escrituras: 0 };
  insertarTramo(a, 0, a.length, c);
  return { ...c, desplazamientos: c.escrituras };
}

export function contarMezcla(
  entrada: Int32Array | readonly number[],
  corte = 1,
) {
  const a = Int32Array.from(entrada);
  const aux = new Int32Array(a.length);
  const c = { comparaciones: 0, escrituras: 0 };
  const ordenar = (lo: number, hi: number) => {
    if (hi - lo <= corte) {
      insertarTramo(a, lo, hi, c);
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    ordenar(lo, mid);
    ordenar(mid, hi);
    let x = lo;
    let y = mid;
    let k = lo;
    while (x < mid && y < hi) {
      c.comparaciones += 1;
      aux[k++] = a[y]! < a[x]! ? a[y++]! : a[x++]!;
    }
    while (x < mid) aux[k++] = a[x++]!;
    while (y < hi) aux[k++] = a[y++]!;
    for (k = lo; k < hi; k++) a[k] = aux[k]!;
    c.escrituras += 2 * (hi - lo);
  };
  ordenar(0, a.length);
  return c;
}

export const TAMANOS = [100, 1_000, 10_000, 100_000, 1_000_000] as const;

const TOPE_AL_AZAR = 10_000;

export type Desorden = "pocos" | 32 | "azar";

export interface FilaCrecimiento {
  n: number;
  insercion: number | null;
  mezcla: number;
}

export function medirCrecimiento(desorden: Desorden): FilaCrecimiento[] {
  return TAMANOS.map((n) => {
    const a =
      desorden === "azar"
        ? alAzar(n, 11)
        : desorden === "pocos"
          ? pocosFueraDeSitio(n, 11)
          : casiOrdenado(n, desorden, 11);
    return {
      n,
      insercion:
        desorden === "azar" && n > TOPE_AL_AZAR
          ? null
          : contarInsercion(a).comparaciones,
      mezcla: contarMezcla(a).comparaciones,
    };
  });
}

export interface PasoMedida<F> extends PasoDeEscena {
  filas: readonly F[];
  hasta: number;
}

const cifra = (v: number) => v.toLocaleString("es");

export function pasosCrecimiento(
  filas: readonly FilaCrecimiento[],
  desorden: Desorden,
): PasoMedida<FilaCrecimiento>[] {
  const ultima = filas.at(-1)!;
  const pasos = filas.map((f, k) => ({
    filas,
    hasta: k + 1,
    texto:
      f.insercion === null
        ? `n = ${cifra(f.n)}. Merge sort: ${cifra(f.mezcla)} comparaciones. La inserción no se midió: tardaría minutos.`
        : `n = ${cifra(f.n)}. Inserción: ${cifra(f.insercion)} comparaciones. Merge sort: ${cifra(f.mezcla)}.`,
  })) as PasoMedida<FilaCrecimiento>[];
  if (ultima.insercion !== null) {
    pasos.at(-1)!.pregunta = {
      texto: `Con n = ${cifra(ultima.n)}${desorden === "azar" ? "" : " y este desorden"}, ¿quién hará menos comparaciones?`,
      opciones: ["Inserción", "Merge sort"],
      respuesta: ultima.insercion < ultima.mezcla ? "Inserción" : "Merge sort",
      pista:
        "Las inversiones dependen del desorden, y aquí cada valor está cerca de su sitio.",
    };
  }
  return pasos;
}

export const CORTES = [1, 2, 4, 8, 16, 32, 64, 128, 256] as const;

export interface FilaCorte {
  corte: number;
  operaciones: number;
}

export function medirCorte(
  entrada: "azar" | "casi",
  n = 4096,
  repeticiones = 5,
): FilaCorte[] {
  return CORTES.map((corte) => {
    let suma = 0;
    for (let s = 0; s < repeticiones; s++) {
      const a =
        entrada === "azar" ? alAzar(n, s + 1) : pocosFueraDeSitio(n, s + 1);
      const c = contarMezcla(a, corte);
      suma += c.comparaciones + c.escrituras;
    }
    return { corte, operaciones: Math.round(suma / repeticiones) };
  });
}

export function pasosCorte(
  filas: readonly FilaCorte[],
): PasoMedida<FilaCorte>[] {
  const mejor = filas.reduce((x, y) => (y.operaciones < x.operaciones ? y : x));
  const sitio = filas.indexOf(mejor);
  const pasos = filas.map((f, k) => {
    const antes = filas[k - 1];
    return {
      filas,
      hasta: k + 1,
      texto:
        k === 0
          ? `Corte 1: merge sort puro, sin inserción. ${cifra(f.operaciones)} operaciones.`
          : `Trozos de hasta ${f.corte} valores por inserción: ${cifra(f.operaciones)} operaciones, ${f.operaciones < antes!.operaciones ? "menos" : "más"} que antes.`,
    };
  }) as PasoMedida<FilaCorte>[];
  const siguiente = pasos[sitio + 1];
  if (siguiente)
    siguiente.pregunta = {
      texto: `Con trozos de ${filas[sitio]!.corte} iban ${cifra(filas[sitio]!.operaciones)} operaciones. Con trozos de ${filas[sitio + 1]!.corte}, ¿sube o baja?`,
      opciones: ["Baja", "Sube"],
      respuesta:
        filas[sitio + 1]!.operaciones < filas[sitio]!.operaciones
          ? "Baja"
          : "Sube",
      pista:
        "En un trozo largo, el costo cuadrático de la inserción vuelve a mandar.",
    };
  return pasos;
}
