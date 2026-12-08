import type { PasoDeEscena, Pregunta } from "./alg-pregunta";
import { HyperLogLog, dec, mezclar } from "./streaming";
import { cifra } from "./costo-total";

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

function azar(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function barajar<T>(v: T[], dado: () => number) {
  for (let i = v.length - 1; i > 0; i -= 1) {
    const j = Math.floor(dado() * (i + 1));
    [v[i], v[j]] = [v[j]!, v[i]!];
  }
  return v;
}

export interface PasoCurva extends PasoDeEscena {
  forma: "linea" | "barras";
  marcas: readonly (string | number)[];
  ejeX: string;
  ejeY: string;
  series: readonly {
    nombre: string;
    valores: readonly (number | null)[];
    tono?: "heroe" | "base" | "referencia";
  }[];
  log?: boolean;
  hasta: number;
}

export type Tramo = readonly [number, number];

export interface FotoOrden {
  ops: number;
  orden: readonly number[];
  tramos: readonly Tramo[];
}

export function ordenarConCorte(
  entrada: readonly number[],
  corte: number,
  alFoto?: (f: FotoOrden) => void,
) {
  const n = entrada.length;
  const v = Array.from(entrada);
  const ids = v.map((_, k) => k);
  const auxV = new Array<number>(n);
  const auxI = new Array<number>(n);
  let ops = 0;
  let tramos: Tramo[] = [];
  const foto = () => {
    if (alFoto) alFoto({ ops, orden: [...ids], tramos: [...tramos] });
  };
  const insercion = (ini: number, fin: number) => {
    for (let i = ini + 1; i < fin; i += 1) {
      const x = v[i]!;
      const id = ids[i]!;
      let j = i - 1;
      ops += 1;
      while (j >= ini) {
        ops += 1;
        if (v[j]! <= x) break;
        v[j + 1] = v[j]!;
        ids[j + 1] = ids[j]!;
        ops += 1;
        j -= 1;
      }
      v[j + 1] = x;
      ids[j + 1] = id;
      ops += 1;
      if (alFoto) {
        tramos = [
          ...tramos.filter(([a, b]) => b <= ini || a >= i + 1),
          [ini, i + 1],
        ];
        foto();
      }
    }
  };
  const fundir = (ini: number, mitad: number, fin: number) => {
    for (let k = ini; k < fin; k += 1) {
      auxV[k] = v[k]!;
      auxI[k] = ids[k]!;
      ops += 1;
    }
    let i = ini;
    let j = mitad;
    for (let k = ini; k < fin; k += 1) {
      let tomaIzquierda: boolean;
      if (i >= mitad) tomaIzquierda = false;
      else if (j >= fin) tomaIzquierda = true;
      else {
        ops += 1;
        tomaIzquierda = auxV[i]! <= auxV[j]!;
      }
      const de = tomaIzquierda ? i++ : j++;
      v[k] = auxV[de]!;
      ids[k] = auxI[de]!;
      ops += 1;
    }
    if (alFoto) {
      tramos = [...tramos.filter(([a, b]) => b <= ini || a >= fin), [ini, fin]];
      foto();
    }
  };
  const ordenar = (ini: number, fin: number) => {
    if (fin - ini <= 1) return;
    if (fin - ini <= corte) return insercion(ini, fin);
    const mitad = Math.floor((ini + fin) / 2);
    ordenar(ini, mitad);
    ordenar(mitad, fin);
    fundir(ini, mitad, fin);
  };
  foto();
  ordenar(0, n);
  return { valores: v, ops };
}

export interface FilaOrden {
  n: number;
  insercion: number;
  mezcla: number;
}

export function medirOrden(
  marcas: readonly number[],
  repeticiones: number,
  semilla: number,
): FilaOrden[] {
  const dado = azar(semilla);
  return marcas.map((n) => {
    let insercion = 0;
    let mezcla = 0;
    for (let r = 0; r < repeticiones; r += 1) {
      const a = barajar(
        Array.from({ length: n }, (_, k) => k),
        dado,
      );
      insercion += ordenarConCorte(a, n).ops;
      mezcla += ordenarConCorte(a, 1).ops;
    }
    return {
      n,
      insercion: Math.round(insercion / repeticiones),
      mezcla: Math.round(mezcla / repeticiones),
    };
  });
}

export interface Carril {
  orden: readonly number[];
  tramos: readonly Tramo[];
  ops: number;
  total: number;
  termino: boolean;
}

export interface PasoPista extends PasoDeEscena {
  a: readonly number[];
  gasto: number;
  insercion: Carril;
  mezcla: Carril;
  corriendo: boolean;
}

function fotos(a: readonly number[], corte: number) {
  const lista: FotoOrden[] = [];
  const { ops } = ordenarConCorte(a, corte, (f) => lista.push(f));
  return { lista, total: ops };
}

function carril(r: ReturnType<typeof fotos>, gasto: number): Carril {
  const f = r.lista.filter((x) => x.ops <= gasto).at(-1)!;
  return {
    orden: f.orden,
    tramos: f.tramos,
    ops: f.ops,
    total: r.total,
    termino: f.ops >= r.total,
  };
}

export function pasosPista(a: readonly number[]): PasoPista[] {
  const ins = fotos(a, a.length);
  const mez = fotos(a, 1);
  const mayor = Math.max(ins.total, mez.total);
  const menor = Math.min(ins.total, mez.total);
  const bloque = Math.max(1, Math.ceil(mayor / 12));
  const pasos: PasoPista[] = [];
  const foto = (gasto: number, texto: string, extra: Partial<PasoPista> = {}) =>
    pasos.push({
      a,
      gasto,
      insercion: carril(ins, gasto),
      mezcla: carril(mez, gasto),
      corriendo: gasto > 0 && gasto < mayor,
      texto,
      ...extra,
    });
  const gana =
    ins.total === mez.total
      ? "Empate"
      : ins.total < mez.total
        ? "Inserción"
        : "Merge sort";
  foto(
    0,
    `Los mismos ${a.length} valores en dos carriles. Arriba, inserción: cuesta n² en el peor caso. Abajo, merge sort: n log n. Comparar cuesta 1 y mover un valor cuesta 1.`,
  );
  foto(0, "Cada paso, los dos gastan el mismo presupuesto de operaciones.", {
    pregunta: pregunta(
      `Con estos ${a.length} valores, ¿quién termina con menos operaciones?`,
      ins.total === mez.total
        ? ["Inserción", "Merge sort", "Empate"]
        : ["Inserción", "Merge sort"],
      gana,
      "Merge sort copia cada valor dos veces en cada nivel, aunque ya esté en su sitio.",
    ),
  });
  for (let g = bloque; g < mayor; g += bloque) {
    const dentro = g >= menor && g - bloque < menor;
    foto(
      g,
      dentro
        ? `${gana === "Inserción" ? "Inserción" : "Merge sort"} ya acabó, con ${cifra(menor)} operaciones. El otro sigue trabajando.`
        : `${cifra(g)} operaciones gastadas por cada uno. La franja dorada marca lo que ya está ordenado.`,
    );
  }
  foto(
    mayor,
    `Inserción: ${cifra(ins.total)}. Merge sort: ${cifra(mez.total)}. ${
      gana === "Empate"
        ? "Han empatado."
        : gana === "Inserción"
          ? "El de peor notación gana aquí: con pocos valores, lo que pesa es lo que cada uno hace por valor."
          : "Aquí la notación acierta: el desorden le salió caro a inserción."
    }`,
  );
  return pasos;
}

const MARCAS_TAMANO = [4, 8, 12, 16, 24, 32, 48, 64, 128, 256];

export function pasosTamano(semilla = 1): PasoCurva[] {
  const filas = medirOrden(MARCAS_TAMANO, 200, semilla);
  const marcas = filas.map((f) => f.n);
  const cruce = filas.findIndex((f) => f.insercion > f.mezcla);
  const series = [
    {
      nombre: "Inserción",
      valores: filas.map((f) => f.insercion),
      tono: "heroe" as const,
    },
    {
      nombre: "Merge sort",
      valores: filas.map((f) => f.mezcla),
      tono: "base" as const,
    },
  ];
  return filas.map((f, k) => {
    const pide = k === cruce;
    const previa = filas[k - 1];
    return {
      forma: "linea",
      marcas,
      ejeX: "n",
      ejeY: "Operaciones",
      series,
      log: true,
      hasta: k + 1,
      texto:
        k === cruce
          ? `Con n = ${f.n} se invierte: inserción ${cifra(f.insercion)}, merge sort ${cifra(f.mezcla)}. El cruce quedó entre ${previa?.n} y ${f.n}.`
          : k > cruce
            ? `n = ${f.n}: inserción ${cifra(f.insercion)}, merge sort ${cifra(f.mezcla)}. Inserción ya cuesta ${dec(f.insercion / f.mezcla)} veces más.`
            : `n = ${f.n}: inserción ${cifra(f.insercion)}, merge sort ${cifra(f.mezcla)}. Media de 200 arrays barajados.`,
      ...(pide
        ? {
            pregunta: pregunta(
              `Con n = ${f.n}, ¿quién hace menos operaciones?`,
              ["Inserción", "Merge sort"],
              "Merge sort",
              "Al doblar n, inserción cuesta unas cuatro veces más; merge sort, poco más del doble.",
            ),
          }
        : {}),
    };
  });
}

const CORTES = [1, 4, 8, 16, 32, 64, 128, 256];

export function pasosCorte(n: number, semilla: number): PasoCurva[] {
  const dado = azar(semilla);
  const cortes = [...new Set([...CORTES.filter((c) => c < n), n])];
  const arrays = Array.from({ length: 5 }, () =>
    barajar(
      Array.from({ length: n }, (_, k) => k),
      dado,
    ),
  );
  const medias = cortes.map((c) =>
    Math.round(
      arrays.reduce((s, a) => s + ordenarConCorte(a, c).ops, 0) / arrays.length,
    ),
  );
  const mejor = medias.indexOf(Math.min(...medias));
  const marcas = cortes;
  const series = [
    { nombre: "Operaciones", valores: medias, tono: "heroe" as const },
  ];
  return cortes.map((c, k) => {
    const fin = k === cortes.length - 1;
    const nombre =
      c === 1
        ? "corte 1: merge sort puro"
        : c === n
          ? `corte ${cifra(n)}: inserción pura`
          : `corte ${c}`;
    return {
      forma: "barras",
      marcas,
      ejeX: "corte",
      ejeY: "Operaciones",
      series,
      log: true,
      hasta: k + 1,
      texto: fin
        ? `El mejor corte fue ${cortes[mejor]}: ${cifra(medias[mejor]!)} operaciones, un ${Math.round((1 - medias[mejor]! / medias[0]!) * 100)} % menos que merge sort puro. Inserción pura gastó ${cifra(medias[k]!)}.`
        : `${nombre}: ${cifra(medias[k]!)} operaciones.`,
      ...(fin
        ? {
            pregunta: pregunta(
              `Con corte ${cifra(n)}, todo el array va a inserción. ¿Cómo sale?`,
              ["Mejor que el mejor corte", "Mucho peor"],
              "Mucho peor",
              "Inserción solo gana en tramos cortos: con n grande vuelve a pagar n².",
            ),
          }
        : {}),
    };
  });
}

export const POR_LINEA = 8;
export const PRECIO_FALLO = 100;

export class CacheLru {
  private lineas = new Map<number, true>();
  constructor(readonly capacidad: number) {}
  leer(linea: number) {
    const estaba = this.lineas.delete(linea);
    this.lineas.set(linea, true);
    if (!estaba && this.lineas.size > this.capacidad)
      this.lineas.delete(this.lineas.keys().next().value!);
    return estaba;
  }
  vaciar() {
    this.lineas.clear();
  }
}

export interface Visita {
  clave: number;
  linea: number;
  fallo: boolean;
}

export interface Busqueda {
  visitas: Visita[];
  comparaciones: number;
  fallos: number;
}

function resumir(visitas: Visita[]): Busqueda {
  return {
    visitas,
    comparaciones: visitas.length,
    fallos: visitas.filter((v) => v.fallo).length,
  };
}

export function buscarEnArray(n: number, clave: number, cache: CacheLru) {
  const visitas: Visita[] = [];
  for (let p = 0; p < n; p += 1) {
    const linea = Math.floor(p / POR_LINEA);
    visitas.push({ clave: p + 1, linea, fallo: !cache.leer(linea) });
    if (p + 1 === clave) break;
  }
  return resumir(visitas);
}

export function huecosDeNodos(n: number) {
  const huecos = barajar(
    Array.from({ length: n }, (_, k) => k),
    azar(n * 7 + 1),
  );
  return (clave: number) => huecos[clave - 1]!;
}

const OTRA_ZONA = 1 << 24;

export function buscarEnArbol(n: number, clave: number, cache: CacheLru) {
  const hueco = huecosDeNodos(n);
  const visitas: Visita[] = [];
  let ini = 1;
  let fin = n;
  while (ini <= fin) {
    const nodo = Math.floor((ini + fin) / 2);
    const linea = hueco(nodo);
    visitas.push({
      clave: nodo,
      linea,
      fallo: !cache.leer(OTRA_ZONA + linea),
    });
    if (nodo === clave) break;
    if (clave < nodo) fin = nodo - 1;
    else ini = nodo + 1;
  }
  return resumir(visitas);
}

export interface PasoVecinos extends PasoDeEscena {
  n: number;
  clave: number;
  precio: number;
  array: readonly Visita[];
  arbol: readonly Visita[];
  comparacionesArray: number;
  comparacionesArbol: number;
  fallosArray: number;
  fallosArbol: number;
  costoArray: number;
  costoArbol: number;
  fase: "inicio" | "busca" | "fin";
}

export function pasosRecorrido(clave: number, precio: number, n = 20) {
  const a = buscarEnArray(n, clave, new CacheLru(1024));
  const b = buscarEnArbol(n, clave, new CacheLru(1024));
  const pasos: PasoVecinos[] = [];
  const foto = (
    t: number,
    texto: string,
    fase: PasoVecinos["fase"],
    extra: Partial<PasoVecinos> = {},
  ) => {
    const va = a.visitas.slice(0, t);
    const vb = b.visitas.slice(0, t);
    const fa = va.filter((v) => v.fallo).length;
    const fb = vb.filter((v) => v.fallo).length;
    pasos.push({
      n,
      clave,
      precio,
      array: va,
      arbol: vb,
      comparacionesArray: va.length,
      comparacionesArbol: vb.length,
      fallosArray: fa,
      fallosArbol: fb,
      costoArray: va.length + fa * precio,
      costoArbol: vb.length + fb * precio,
      fase,
      texto,
      ...extra,
    });
  };
  foto(
    0,
    `Buscas la clave ${clave} entre ${n}. La caché está fría, así que cada línea nueva hay que traerla de la memoria principal. Arriba, el array: ocho claves por línea. Abajo, el árbol: cada nodo en su línea.`,
    "inicio",
  );
  const gana = (x: number, y: number) =>
    x === y ? "Empate" : x < y ? "El array" : "El árbol";
  foto(
    0,
    "El árbol hará pocas comparaciones. Pero eso no es lo único que paga.",
    "inicio",
    {
      pregunta: pregunta(
        `Para encontrar la clave ${clave}, ¿quién traerá menos líneas?`,
        ["El array", "El árbol", "Empate"],
        gana(a.fallos, b.fallos),
        "Las claves vecinas del array llegan juntas. Cada nodo del árbol está en otro sitio.",
      ),
    },
  );
  const pasadas = Math.max(a.comparaciones, b.comparaciones);
  for (let t = 1; t <= pasadas; t += 1) {
    const va = a.visitas[t - 1];
    const vb = b.visitas[t - 1];
    const trozos = [
      va &&
        `array lee ${va.clave}${va.fallo ? ": línea nueva" : ", ya estaba en la línea"}`,
      vb && `árbol lee ${vb.clave}${vb.fallo ? ": línea nueva" : ""}`,
    ].filter(Boolean);
    foto(t, `${trozos.join("; ")}.`, "busca");
  }
  const ca = a.comparaciones + a.fallos * precio;
  const cb = b.comparaciones + b.fallos * precio;
  foto(
    pasadas,
    `Array: ${a.comparaciones} comparaciones y ${a.fallos} líneas, ${cifra(ca)}. Árbol: ${b.comparaciones} y ${b.fallos}, ${cifra(cb)}. Cada línea cuesta ${precio} comparaciones.`,
    "fin",
  );
  return pasos;
}

export type ModoCache = "fria" | "tibia";

export interface MedidaBusqueda {
  array: number;
  arbol: number;
  comparacionesArray: number;
  comparacionesArbol: number;
}

const CAPACIDAD_TIBIA = 64;

export function medirBusqueda(
  n: number,
  precio: number,
  modo: ModoCache,
): MedidaBusqueda {
  const paso = Math.max(1, Math.floor(n / 256));
  const claves = barajar(
    Array.from({ length: Math.ceil(n / paso) }, (_, k) => k * paso + 1),
    azar(n),
  );
  const correr = (buscar: typeof buscarEnArray) => {
    const cache = new CacheLru(modo === "fria" ? 1 << 20 : CAPACIDAD_TIBIA);
    if (modo === "tibia") for (const c of claves) buscar(n, c, cache);
    let comparaciones = 0;
    let fallos = 0;
    for (const c of claves) {
      if (modo === "fria") cache.vaciar();
      const b = buscar(n, c, cache);
      comparaciones += b.comparaciones;
      fallos += b.fallos;
    }
    return {
      comparaciones: comparaciones / claves.length,
      costo: (comparaciones + fallos * precio) / claves.length,
    };
  };
  const a = correr(buscarEnArray);
  const b = correr(buscarEnArbol);
  return {
    array: a.costo,
    arbol: b.costo,
    comparacionesArray: a.comparaciones,
    comparacionesArbol: b.comparaciones,
  };
}

const MARCAS_TECHO = [5, 10, 20, 40, 80, 160, 320, 640, 1280, 2560];

export function pasosTecho(precio: number, modo: ModoCache): PasoCurva[] {
  const filas = MARCAS_TECHO.map((n) => ({
    n,
    ...medirBusqueda(n, precio, modo),
  }));
  const series = [
    {
      nombre: "Array",
      valores: filas.map((f) => Number(f.array.toFixed(1))),
      tono: "heroe" as const,
    },
    {
      nombre: "Árbol",
      valores: filas.map((f) => Number(f.arbol.toFixed(1))),
      tono: "base" as const,
    },
  ];
  const pide = MARCAS_TECHO.indexOf(20);
  const vuelta = filas.findIndex(
    (f, k) =>
      k > 0 && f.arbol < f.array && filas[k - 1]!.arbol >= filas[k - 1]!.array,
  );
  return filas.map((f, k) => {
    const gana = f.array <= f.arbol ? "El array" : "El árbol";
    const ultimo = k === filas.length - 1;
    const texto = ultimo
      ? vuelta > 0
        ? `El árbol pasa a ganar entre n = ${filas[vuelta - 1]!.n} y n = ${filas[vuelta]!.n}. Por debajo, su mejor notación no compra nada.`
        : filas[0]!.arbol < filas[0]!.array
          ? "Aquí el árbol gana en todas las marcas: sin fallos que pagar, solo cuentan las comparaciones."
          : "El array gana en todas las marcas medidas."
      : `n = ${f.n}: array ${dec(f.array)}, árbol ${dec(f.arbol)}. Comparaciones: ${dec(f.comparacionesArray)} y ${dec(f.comparacionesArbol)}.`;
    return {
      forma: "linea",
      marcas: MARCAS_TECHO,
      ejeX: "n",
      ejeY: "Costo por búsqueda",
      series,
      log: true,
      hasta: k + 1,
      texto,
      ...(k === pide
        ? {
            pregunta: pregunta(
              `Con n = ${f.n} y una línea a ${precio}, ¿quién sale más barato?`,
              ["El array", "El árbol"],
              gana,
              modo === "fria"
                ? "Cuenta las líneas: el árbol trae una por nodo."
                : "Con todo ya en la caché, las líneas no se pagan: solo quedan las comparaciones.",
            ),
          }
        : {}),
    };
  });
}

export interface Opcion {
  nombre: string;
  construir: number;
  fijo: number;
  unidad: number;
}

export const MESES = 36;
export const DIJKSTRA: Opcion = {
  nombre: "Dijkstra",
  construir: 4000,
  fijo: 200,
  unidad: 5,
};
export const PREPROCESAR: Opcion = {
  nombre: "Preprocesar",
  construir: 40000,
  fijo: 1200,
  unidad: 1,
};

export const costoTotal = (o: Opcion, meses: number, volumen: number) =>
  o.construir + meses * (o.fijo + o.unidad * volumen);

export function cruceVolumen(a: Opcion, b: Opcion, meses: number) {
  const pendiente = meses * (a.unidad - b.unidad);
  if (pendiente === 0) return undefined;
  const v =
    (b.construir + meses * b.fijo - a.construir - meses * a.fijo) / pendiente;
  return v > 0 ? v : undefined;
}

export function recuperacion(
  a: Opcion,
  b: Opcion,
  volumen: number,
  maximo: number,
) {
  for (let m = 1; m <= maximo; m += 1)
    if (costoTotal(b, m, volumen) <= costoTotal(a, m, volumen)) return m;
  return undefined;
}

const ganaEn = (a: Opcion, b: Opcion, meses: number, v: number) => {
  const ca = costoTotal(a, meses, v);
  const cb = costoTotal(b, meses, v);
  return ca === cb ? "Empate" : ca < cb ? a.nombre : b.nombre;
};

export interface PasoSuma extends PasoDeEscena {
  a: Opcion;
  b: Opcion;
  meses: number;
  volumen: number;
  piezas: 0 | 1 | 2 | 3;
}

export function pasosSuma(
  a: Opcion,
  b: Opcion,
  meses: number,
  volumen: number,
): PasoSuma[] {
  const base = { a, b, meses, volumen };
  const fila = (o: Opcion, s: (o: Opcion) => number) =>
    `${o.nombre} ${cifra(s(o))}`;
  const gana = ganaEn(a, b, meses, volumen);
  return [
    {
      ...base,
      piezas: 0,
      texto: `Dos opciones para ${volumen} millones de consultas al mes, a ${meses} meses. Las cifras son supuestos escritos para poder discutirlos.`,
    },
    {
      ...base,
      piezas: 1,
      texto: `Construir, una sola vez: ${fila(a, (o) => o.construir)} y ${fila(b, (o) => o.construir)}.`,
    },
    {
      ...base,
      piezas: 1,
      texto: "Faltan dos pedazos que se pagan cada mes.",
      pregunta: pregunta(
        `A ${meses} meses con ${volumen} millones, ¿qué opción saldrá más barata?`,
        [a.nombre, b.nombre, ...(gana === "Empate" ? ["Empate"] : [])],
        gana,
        `Lo mensual es fijo + por millón × ${volumen}, y se multiplica por ${meses}.`,
      ),
    },
    {
      ...base,
      piezas: 2,
      texto: `Fijo, ${meses} meses: ${fila(a, (o) => meses * o.fijo)} y ${fila(b, (o) => meses * o.fijo)}.`,
    },
    {
      ...base,
      piezas: 3,
      texto: `Por volumen: ${fila(a, (o) => meses * o.unidad * volumen)} y ${fila(b, (o) => meses * o.unidad * volumen)}. Total: ${fila(a, (o) => costoTotal(o, meses, volumen))} y ${fila(b, (o) => costoTotal(o, meses, volumen))}.${gana === "Empate" ? "" : ` Gana ${gana}.`}`,
    },
  ];
}

export interface Linea {
  nombre: string;
  puntos: readonly (readonly [number, number])[];
}

export interface MarcaRango {
  nombre: string;
  x: number;
  gana: string;
}

export interface PasoPlano extends PasoDeEscena {
  ejeX: string;
  xMax: number;
  lineas: readonly Linea[];
  cursor?: number;
  visible?: number;
  cruce?: number;
  ecuacion?: readonly string[];
  marcas?: readonly MarcaRango[];
}

const DOS = 40;

export function alturaEn(linea: Linea, x: number) {
  const pts = linea.puntos;
  const i = pts.findIndex((q) => q[0] >= x);
  if (i < 0) return pts.at(-1)![1];
  if (i === 0) return pts[0]![1];
  const [x0, y0] = pts[i - 1]!;
  const [x1, y1] = pts[i]!;
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
}

function lineasVolumen(a: Opcion, b: Opcion, meses: number, xMax: number) {
  const curva = (o: Opcion): Linea => ({
    nombre: o.nombre,
    puntos: Array.from({ length: DOS + 1 }, (_, k) => {
      const x = (k * xMax) / DOS;
      return [x, costoTotal(o, meses, x)] as const;
    }),
  });
  return [curva(a), curva(b)];
}

const techoRedondo = (v: number) => {
  const base = 10 ** Math.floor(Math.log10(v));
  return Math.ceil(v / base) * base;
};

function cuenta(a: Opcion, b: Opcion, meses: number, cruce: number) {
  const lado = (o: Opcion) =>
    `${cifra(o.construir + meses * o.fijo)} + ${cifra(meses * o.unidad)}V`;
  const izq = meses * (a.unidad - b.unidad);
  const der = b.construir + meses * b.fijo - a.construir - meses * a.fijo;
  return [
    `${cifra(a.construir)} + ${meses} × (${cifra(a.fijo)} + ${cifra(a.unidad)}V) = ${cifra(b.construir)} + ${meses} × (${cifra(b.fijo)} + ${cifra(b.unidad)}V)`,
    `${lado(a)} = ${lado(b)}`,
    `${cifra(Math.abs(izq))}V = ${cifra(Math.abs(der))}`,
    `V = ${dec(cruce, 2)}`,
  ];
}

export function pasosCruce(a: Opcion, b: Opcion, meses: number): PasoPlano[] {
  const cruce = cruceVolumen(a, b, meses);
  const xMax = cruce ? techoRedondo(cruce * 2) : 1000;
  const lineas = lineasVolumen(a, b, meses, xMax);
  const base = { ejeX: "Millones de consultas al mes", xMax, lineas };
  const lectura = (v: number) =>
    `${v} millones: ${a.nombre} ${cifra(costoTotal(a, meses, v))}, ${b.nombre} ${cifra(costoTotal(b, meses, v))}.`;
  if (cruce === undefined) {
    const v = xMax / 2;
    return [
      { ...base, cursor: v, texto: lectura(v) },
      {
        ...base,
        cursor: xMax,
        texto: `Las líneas no se cruzan en ningún volumen positivo: ${ganaEn(a, b, meses, xMax)} gana siempre. Aquí no hay nada que discutir.`,
      },
    ];
  }
  const cerca = Math.round(xMax / 10);
  return [
    {
      ...base,
      cursor: cerca,
      visible: cerca,
      texto: `Cada línea es una opción: una altura por cada volumen. ${lectura(cerca)}`,
    },
    {
      ...base,
      cursor: cerca,
      visible: cerca,
      texto:
        "La línea que sube más paga más por consulta; la que empieza más alta pagó más al principio.",
      pregunta: pregunta(
        `Con ${cifra(xMax)} millones al mes, ¿quién gana?`,
        [a.nombre, b.nombre],
        ganaEn(a, b, meses, xMax),
        "La línea que sube más despacio acaba por debajo.",
      ),
    },
    {
      ...base,
      cursor: xMax,
      texto: `${lectura(xMax)} La respuesta cambió por el camino.`,
    },
    {
      ...base,
      cursor: cruce,
      ecuacion: cuenta(a, b, meses, cruce).slice(0, 2),
      texto:
        "En vez de discutir qué volumen tendrás, busca dónde cambia la respuesta: iguala las dos fórmulas.",
    },
    {
      ...base,
      cursor: cruce,
      cruce,
      ecuacion: cuenta(a, b, meses, cruce),
      texto: `Por debajo de ${dec(cruce)} millones al mes conviene ${ganaEn(a, b, meses, cruce / 2)}. Por encima, ${ganaEn(a, b, meses, cruce * 2)}. La pregunta ya no es cuál es mejor, sino si llegarás a ese volumen.`,
    },
  ];
}

export function pasosAmortiza(
  a: Opcion,
  b: Opcion,
  volumen: number,
  meses: number,
): PasoPlano[] {
  const curva = (o: Opcion): Linea => ({
    nombre: o.nombre,
    puntos: Array.from({ length: meses + 1 }, (_, m) => [
      m,
      m === 0 ? o.construir : costoTotal(o, m, volumen),
    ]),
  });
  const lineas = [curva(a), curva(b)];
  const base = { ejeX: "Meses", xMax: meses, lineas };
  const mes = recuperacion(a, b, volumen, meses);
  const mensual = (o: Opcion) => o.fijo + o.unidad * volumen;
  const ahorro = mensual(a) - mensual(b);
  const pasos: PasoPlano[] = [
    {
      ...base,
      cursor: 0,
      visible: 1,
      texto: `Mes 0, con ${cifra(volumen)} millones al mes: ${b.nombre} ya gastó ${cifra(b.construir - a.construir)} más en construir. Cada línea acumula lo pagado hasta ese mes.`,
    },
    {
      ...base,
      cursor: 1,
      visible: 1,
      texto: `Cada mes ${a.nombre} cuesta ${cifra(mensual(a))} y ${b.nombre}, ${cifra(mensual(b))}. ${ahorro > 0 ? `${b.nombre} ahorra ${cifra(ahorro)} al mes.` : `${b.nombre} no ahorra nada.`}`,
    },
  ];
  if (mes === undefined) {
    pasos.push({
      ...base,
      cursor: meses,
      texto: `En ${meses} meses la inversión no se recupera: ${a.nombre} sigue por debajo.`,
    });
    return pasos;
  }
  const falsas = [
    Math.max(1, Math.round(mes / 2)),
    mes,
    Math.min(meses, mes * 2),
  ];
  pasos.push({
    ...base,
    cursor: 1,
    visible: 1,
    texto: `La diferencia inicial es ${cifra(b.construir - a.construir)}.`,
    pregunta: pregunta(
      "¿En qué mes se recupera lo construido?",
      falsas,
      mes,
      `Divide ${cifra(b.construir - a.construir)} entre ${cifra(ahorro)} y toma el entero siguiente si sale con decimales.`,
    ),
  });
  pasos.push({
    ...base,
    cursor: mes,
    visible: mes,
    cruce: mes,
    texto: `En el mes ${mes} las líneas se tocan: desde aquí ${b.nombre} ha pagado menos. Si el producto puede cambiar de rumbo antes, quizá no valga la pena.`,
  });
  pasos.push({
    ...base,
    cursor: meses,
    cruce: mes,
    texto: `Al mes ${meses}, ${a.nombre} lleva ${cifra(costoTotal(a, meses, volumen))} y ${b.nombre}, ${cifra(costoTotal(b, meses, volumen))}.`,
  });
  return pasos;
}

export function pasosSupuestos(
  a: Opcion,
  b: Opcion,
  meses: number,
  fijoNuevo: number,
): PasoPlano[] {
  const b2 = { ...b, fijo: fijoNuevo };
  const c1 = cruceVolumen(a, b, meses);
  const c2 = cruceVolumen(a, b2, meses);
  const xMax = techoRedondo(Math.max(c1 ?? 500, c2 ?? 500) * 2);
  const base = { ejeX: "Millones de consultas al mes", xMax };
  const antes = lineasVolumen(a, b, meses, xMax);
  const despues = lineasVolumen(a, b2, meses, xMax);
  const sentido =
    c1 !== undefined && c2 !== undefined && c2 < c1 ? "Baja" : "Sube";
  const pasos: PasoPlano[] = [
    {
      ...base,
      lineas: antes,
      ...(c1 === undefined ? {} : { cruce: c1 }),
      texto: `Con las cifras de la tabla, el cruce está en ${c1 === undefined ? "ningún sitio" : dec(c1)} millones. ¿Qué supuesto, de moverse, cambiaría la decisión? Los más inciertos son las horas de construir y el costo fijo.`,
    },
  ];
  if (c1 !== undefined && c2 !== undefined && c1 !== c2)
    pasos.push({
      ...base,
      lineas: antes,
      cruce: c1,
      texto: `Prueba con el fijo de ${b.nombre}: ${cifra(fijoNuevo)} al mes en vez de ${cifra(b.fijo)}.`,
      pregunta: pregunta(
        "¿Qué le pasa al cruce?",
        ["Sube", "Baja"],
        sentido,
        `Si ${b.nombre} cuesta ${fijoNuevo < b.fijo ? "menos" : "más"} cada mes, necesita ${fijoNuevo < b.fijo ? "menos" : "más"} volumen para compensar.`,
      ),
    });
  pasos.push({
    ...base,
    lineas: despues,
    ...(c2 === undefined ? {} : { cruce: c2 }),
    texto:
      c2 === undefined
        ? `Con un fijo de ${cifra(fijoNuevo)} las líneas ya no se cruzan: una opción gana siempre.`
        : c1 === undefined || c1 === c2
          ? `Con un fijo de ${cifra(fijoNuevo)}, el cruce queda en ${dec(c2)}.`
          : `El cruce pasa de ${dec(c1)} a ${dec(c2)} millones: se movió un ${Math.round((Math.abs(c1 - c2) / c1) * 100)} %. Si tu volumen está en ese hueco, la decisión no está tomada: es buen momento para medir antes de construir.`,
  });
  return pasos;
}

export function pasosRango(
  a: Opcion,
  b: Opcion,
  meses: number,
  rango: readonly [number, number, number],
  factor: number,
): PasoPlano[] {
  const conFactor = (o: Opcion) => ({ ...o, construir: o.construir * factor });
  const a2 = conFactor(a);
  const b2 = conFactor(b);
  const c1 = cruceVolumen(a, b, meses);
  const c2 = cruceVolumen(a2, b2, meses);
  const xMax = techoRedondo(Math.max(c1 ?? 0, c2 ?? 0, rango[2]) * 1.3);
  const base = { ejeX: "Millones de consultas al mes", xMax };
  const NOMBRES = ["Pesimista", "Esperado", "Optimista"];
  const marcar = (x: Opcion, y: Opcion) =>
    rango.map((v, k) => ({
      nombre: NOMBRES[k]!,
      x: v,
      gana: ganaEn(x, y, meses, v),
    }));
  const m1 = marcar(a, b);
  const m2 = marcar(a2, b2);
  const dice = (m: readonly MarcaRango[]) =>
    m
      .map((x) => `${x.nombre.toLowerCase()} ${cifra(x.x)}: ${x.gana}`)
      .join("; ");
  const unanime = new Set(m2.map((x) => x.gana)).size === 1;
  return [
    {
      ...base,
      lineas: lineasVolumen(a, b, meses, xMax),
      ...(c1 === undefined ? {} : { cruce: c1 }),
      texto:
        "El volumen se saca del tráfico de hoy y se proyecta con un rango, no con un número.",
    },
    {
      ...base,
      lineas: lineasVolumen(a, b, meses, xMax),
      ...(c1 === undefined ? {} : { cruce: c1 }),
      marcas: m1,
      texto: `Por la fórmula: ${dice(m1)}. ${new Set(m1.map((x) => x.gana)).size === 1 ? "Gana lo mismo en los tres: ya terminaste." : "No gana lo mismo en los tres: el rango todavía no decide."}`,
    },
    {
      ...base,
      lineas: lineasVolumen(a2, b2, meses, xMax),
      ...(c2 === undefined ? {} : { cruce: c2 }),
      marcas: m2,
      texto: `Las horas se piden a quien las hará y se multiplican por el factor del equipo. Con ×${factor} en construir: ${dice(m2)}. ${unanime ? "Ahora gana lo mismo en los tres: ya terminaste." : "Todavía no gana lo mismo en los tres: hay que medir."}`,
    },
  ];
}

export interface PasoDecision extends PasoDeEscena {
  a: Opcion;
  b: Opcion;
  meses: number;
  volumen: number;
  totalA: number;
  totalB: number;
  gana: string;
  cambia: string;
  partes: number;
  total: number;
}

export function pasosDecision(
  a: Opcion,
  b: Opcion,
  meses: number,
  volumen: number,
): PasoDecision[] {
  const cruce = cruceVolumen(a, b, meses);
  const gana = ganaEn(a, b, meses, volumen);
  const otra = gana === a.nombre ? b.nombre : a.nombre;
  const cambia =
    cruce === undefined
      ? `Nada en el volumen: ${gana} gana con cualquiera. Revisar si cambian los supuestos.`
      : gana === "Empate"
        ? `Medir el volumen: ${cifra(volumen)} millones es justo el cruce.`
        : `${otra} cuando ${cruce > volumen ? "pasemos" : "bajemos"} de ${dec(cruce)} millones de consultas al mes.`;
  const textos = [
    "Una buena decisión técnica cabe en una página. Empieza por el problema, con cifras.",
    "Después, las opciones, sin olvidar no hacer nada: es la que las demás deben superar.",
    "El modelo, con sus supuestos a la vista, para que otro pueda discutirlos.",
    "La recomendación sale de los números.",
    "Y lo más valioso, lo menos frecuente: qué la haría cambiar. Esta decisión se revisa sola cuando llegue el dato.",
  ];
  return textos.map((texto, k) => ({
    a,
    b,
    meses,
    volumen,
    totalA: costoTotal(a, meses, volumen),
    totalB: costoTotal(b, meses, volumen),
    gana,
    cambia,
    partes: k + 1,
    total: textos.length,
    texto,
  }));
}

const GB_POR_DIA = 1;
export const PRECIO_GB = 5;
const P_HLL = 14;

export function memoriaResumen(dias: number, metricas: number) {
  const resumenes = dias * metricas;
  const bytes = new HyperLogLog(P_HLL).bytes;
  const exactoGb = resumenes * GB_POR_DIA;
  const resumenBytes = resumenes * bytes;
  return {
    resumenes,
    exactoGb,
    resumenBytes,
    costoExacto: exactoGb * PRECIO_GB,
    costoResumen: (resumenBytes / 1e9) * PRECIO_GB,
  };
}

const MUESTRA_HLL = 200000;

export function medirResumen(semilla: number) {
  const uno = new HyperLogLog(P_HLL);
  const dos = new HyperLogLog(P_HLL);
  for (let k = 0; k < MUESTRA_HLL; k += 1)
    uno.sumarHash(mezclar(k, 1000 + semilla));
  for (let k = MUESTRA_HLL / 2; k < MUESTRA_HLL + MUESTRA_HLL / 2; k += 1)
    dos.sumarHash(mezclar(k, 1000 + semilla));
  const estimado = uno.estimarCorregida();
  const union = new HyperLogLog(P_HLL);
  union.registros.forEach((_, i) => {
    union.registros[i] = Math.max(uno.registros[i]!, dos.registros[i]!);
  });
  const unidos = MUESTRA_HLL * 1.5;
  const estimadoUnion = union.estimarCorregida();
  return {
    distintos: MUESTRA_HLL,
    estimado,
    error: Math.abs(estimado - MUESTRA_HLL) / MUESTRA_HLL,
    unidos,
    estimadoUnion,
    errorUnion: Math.abs(estimadoUnion - unidos) / unidos,
    bytes: uno.bytes,
  };
}

export interface PasoResumen extends PasoDeEscena {
  memoria: ReturnType<typeof memoriaResumen>;
  medida?: ReturnType<typeof medirResumen>;
  fase: "inicio" | "total" | "dinero" | "error" | "union" | "fin";
}

export const legibleBytes = (b: number) =>
  b >= 1e6 ? `${dec(b / 1e6, 0)} MB` : `${dec(b / 1e3, 0)} KB`;

export function pasosResumen(
  dias: number,
  metricas: number,
  semilla: number,
): PasoResumen[] {
  const uno = memoriaResumen(1, 1);
  const todo = memoriaResumen(dias, metricas);
  const medida = medirResumen(semilla);
  const falsa = todo.resumenes * 10;
  return [
    {
      memoria: uno,
      fase: "inicio",
      texto: `Un panel cuenta usuarios distintos por día. 50 millones de identificadores de 8 bytes, con la sobrecarga de la tabla, son 1 GB. Un HyperLogLog, el resumen que ya conoces, ocupa ${legibleBytes(uno.resumenBytes)}. El área de cada cuadro es su memoria.`,
    },
    {
      memoria: uno,
      fase: "inicio",
      texto: `A ${PRECIO_GB} por GB al mes, la opción exacta cuesta ${PRECIO_GB}. Parece poco para discutir.`,
      pregunta: pregunta(
        `Quieren ${dias} días de historia para ${metricas} métricas. ¿Cuántos GB hacen falta para la opción exacta?`,
        [dias, todo.resumenes, falsa],
        todo.resumenes,
        "Cada día de cada métrica es una tabla de 1 GB.",
      ),
    },
    {
      memoria: todo,
      fase: "total",
      texto: `${cifra(todo.exactoGb)} GB frente a ${legibleBytes(todo.resumenBytes)}. El punto dorado no es un error de dibujo: es el resumen, a la misma escala.`,
    },
    {
      memoria: todo,
      fase: "dinero",
      texto: `${cifra(todo.costoExacto)} al mes, y ya no cabe en una máquina normal. El resumen cuesta casi nada.`,
    },
    {
      memoria: todo,
      medida,
      fase: "error",
      texto: `Lo que se paga es el error. Con ${cifra(medida.distintos)} usuarios reales en este navegador, el resumen dijo ${cifra(Math.round(medida.estimado))}: se equivocó un ${dec(medida.error * 100, 2)} %. El error típico es de 0,8 %.`,
    },
    {
      memoria: todo,
      medida,
      fase: "union",
      texto: `Y dos días se unen sin los datos crudos, registro a registro: ${cifra(Math.round(medida.estimadoUnion))} para ${cifra(medida.unidos)} usuarios reales.`,
    },
    {
      memoria: todo,
      medida,
      fase: "fin",
      texto:
        "La pregunta decisiva no es técnica: ¿alguien factura con este número? Decide tú.",
    },
  ];
}

function claves(n: number, semilla: number) {
  const dado = azar(semilla);
  const vistas = new Set<number>();
  while (vistas.size < n) vistas.add(Math.floor(dado() * 2 ** 31));
  return [...vistas];
}

export function trazaTabla(n: number, semilla: number) {
  let m = 8;
  let cubetas: number[][] = Array.from({ length: m }, () => []);
  const costos: number[] = [];
  let guardadas = 0;
  for (const k of claves(n, semilla)) {
    const cadena = cubetas[mezclar(k, 7) % m]!;
    let costo = 1 + cadena.length;
    cadena.push(k);
    guardadas += 1;
    if (guardadas > m) {
      m *= 2;
      const nuevas: number[][] = Array.from({ length: m }, () => []);
      for (const c of cubetas)
        for (const x of c) nuevas[mezclar(x, 7) % m]!.push(x);
      cubetas = nuevas;
      costo += guardadas;
    }
    costos.push(costo);
  }
  return costos;
}

export function trazaArbol(n: number, semilla: number) {
  const izq = new Map<number, number>();
  const der = new Map<number, number>();
  const costos: number[] = [];
  let raiz: number | undefined;
  for (const k of claves(n, semilla)) {
    if (raiz === undefined) {
      raiz = k;
      costos.push(1);
      continue;
    }
    let nodo = raiz;
    let costo = 0;
    while (true) {
      costo += 1;
      const lado = k < nodo ? izq : der;
      const hijo = lado.get(nodo);
      if (hijo === undefined) {
        lado.set(nodo, k);
        break;
      }
      nodo = hijo;
    }
    costos.push(costo);
  }
  return costos;
}

export function percentil(costos: readonly number[], p: number) {
  const orden = [...costos].sort((a, b) => a - b);
  return orden[Math.max(0, Math.ceil((p / 100) * orden.length) - 1)]!;
}

export const media = (v: readonly number[]) =>
  v.reduce((s, x) => s + x, 0) / v.length;

export interface PasoCola extends PasoDeEscena {
  tabla: readonly number[];
  arbol: readonly number[];
  hasta: number;
  ordenado: boolean;
  tapado: boolean;
  medias: boolean;
  percentil: boolean;
  maximo: boolean;
  fase: "inicio" | "corre" | "ordena" | "cola" | "fin";
}

export function pasosCola(n: number, semilla: number): PasoCola[] {
  const tabla = trazaTabla(n, semilla);
  const arbol = trazaArbol(n, semilla);
  const base = {
    tabla,
    arbol,
    ordenado: false,
    tapado: false,
    medias: false,
    percentil: false,
    maximo: false,
  };
  const mt = media(tabla);
  const ma = media(arbol);
  const pt = percentil(tabla, 99);
  const pa = percentil(arbol, 99);
  const gana = (x: number, y: number) => (x < y ? "La tabla" : "El árbol");
  return [
    {
      ...base,
      hasta: 0,
      fase: "inicio",
      texto: `${n} claves entran en dos estructuras: una tabla hash que dobla su tamaño cuando se llena y un árbol de búsqueda. Una barra por inserción: su alto es lo que costó.`,
    },
    {
      ...base,
      hasta: 0,
      fase: "inicio",
      texto: "Ya las conoces las dos.",
      pregunta: pregunta(
        "¿Quién tendrá mejor promedio por inserción?",
        ["La tabla", "El árbol"],
        gana(mt, ma),
        "La tabla paga muy poco casi siempre, y de vez en cuando mucho.",
      ),
    },
    {
      ...base,
      hasta: Math.round(n / 3),
      fase: "corre",
      texto:
        "La tabla casi no se ve, hasta que le toca crecer y recoloca todas sus claves de golpe.",
    },
    {
      ...base,
      hasta: n,
      fase: "corre",
      texto:
        "El árbol nunca da un salto: cada inserción baja unos pocos niveles.",
    },
    {
      ...base,
      hasta: n,
      medias: true,
      fase: "corre",
      texto: `Promedio: tabla ${dec(mt)}, árbol ${dec(ma)}. Mirando el promedio, la tabla gana.`,
    },
    {
      ...base,
      hasta: n,
      medias: true,
      ordenado: true,
      tapado: true,
      fase: "ordena",
      texto:
        "Ahora ordena las barras de menor a mayor, como si fueran las peticiones de un servicio. El extremo derecho queda tapado.",
    },
    {
      ...base,
      hasta: n,
      medias: true,
      ordenado: true,
      tapado: true,
      fase: "ordena",
      texto: "Lo que se ve es lo que vive casi todo el mundo.",
      pregunta: pregunta(
        "En la operación más lenta de cada 100, ¿quién tarda menos?",
        ["La tabla", "El árbol"],
        gana(pt, pa),
        "Piensa en qué operaciones son las peores de la tabla: las que recolocan todo.",
      ),
    },
    {
      ...base,
      hasta: n,
      medias: true,
      ordenado: true,
      percentil: true,
      fase: "cola",
      texto: `Ese punto se llama percentil 99, o p99: tabla ${cifra(pt)}, árbol ${cifra(pa)}. ${pt > pa ? "El orden se invirtió." : "Con tantas claves, los saltos son tan raros que el p99 aún no los alcanza."}`,
    },
    {
      ...base,
      hasta: n,
      medias: true,
      ordenado: true,
      percentil: true,
      maximo: true,
      fase: "fin",
      texto: `La peor de todas: tabla ${cifra(Math.max(...tabla))}, árbol ${cifra(Math.max(...arbol))}. Una estructura con mejor promedio y peor cola puede empeorar el producto.`,
    },
  ];
}

export interface PasoPaginas extends PasoDeEscena {
  k: number;
  n: number;
  lentas: number;
  fraccion: number;
  muestra: readonly number[];
  pagina: number;
}

const PAGINAS = 10000;

export function pasosPaginas(semilla: number, propio?: number): PasoPaginas[] {
  const costos = trazaTabla(256, 1);
  const lentas = Math.ceil(costos.length / 100);
  const corte = [...costos].sort((a, b) => b - a)[lentas - 1]!;
  const esLenta = costos.map((c) => c >= corte);
  const totalLentas = esLenta.filter(Boolean).length;
  const dado = azar(semilla);
  const medir = (k: number) => {
    const muestra: number[] = [];
    let conLenta = 0;
    for (let p = 0; p < PAGINAS; p += 1) {
      let golpes = 0;
      for (let r = 0; r < k; r += 1)
        if (esLenta[Math.floor(dado() * costos.length)]) golpes += 1;
      if (golpes > 0) conLenta += 1;
      if (p < 100) muestra.push(golpes);
    }
    return { muestra, fraccion: conLenta / PAGINAS };
  };
  const lista =
    propio === undefined ? [1, 3, 10, 30] : [...new Set([1, propio])];
  return lista.flatMap((k): PasoPaginas[] => {
    const m = medir(k);
    const base = {
      k,
      n: costos.length,
      lentas: totalLentas,
      fraccion: m.fraccion,
      muestra: m.muestra,
    };
    const pct = Math.round(m.fraccion * 100);
    const propia = {
      ...base,
      pagina: 0,
      texto: `Cada cuadro es una página. Cada una hace ${k} ${k === 1 ? "petición" : "peticiones"} al azar, y ${totalLentas} de cada ${costos.length} peticiones son lentas. Con ${k}, se topan con una el ${dec(m.fraccion * 100)} % de las páginas.`,
    };
    if (k !== 10 || propio !== undefined) return [propia];
    return [
      {
        ...base,
        muestra: [],
        pagina: 0,
        texto: `Una página real hace muchas peticiones: ${k}, por ejemplo.`,
        pregunta: pregunta(
          `Con ${k} peticiones por página, ¿cuántas páginas de cada 100 se topan con una lenta?`,
          ["Cerca de 1", `Cerca de ${pct}`, "Cerca de 90"],
          `Cerca de ${pct}`,
          "Basta una lenta para que toda la página espere.",
        ),
      },
      propia,
    ];
  });
}

export type ModoFallo = "ataque" | "barrido" | "noche";

export interface PasoFallo extends PasoDeEscena {
  modo: ModoFallo;
  valores: readonly number[];
  hasta: number;
  frontera?: number;
  limite?: number;
  nombreLimite?: string;
  ejeY: string;
}

function trazarAtaque(atacantes: number): PasoFallo[] {
  const normales = 200;
  const dado = azar(11);
  let m = 8;
  let cubetas: number[][] = Array.from({ length: m }, () => []);
  const valores: number[] = [];
  let guardadas = 0;
  const poner = (k: number) => {
    const cadena = cubetas[k % m]!;
    let costo = 1 + cadena.length;
    cadena.push(k);
    guardadas += 1;
    if (guardadas > m) {
      m *= 2;
      const nuevas: number[][] = Array.from({ length: m }, () => []);
      for (const c of cubetas) for (const x of c) nuevas[x % m]!.push(x);
      cubetas = nuevas;
      costo += guardadas;
    }
    valores.push(costo);
  };
  for (let k = 0; k < normales; k += 1) poner(Math.floor(dado() * 2 ** 30));
  for (let k = 1; k <= atacantes; k += 1) poner(k * 2 ** 16);
  const ultimas = valores.slice(normales);
  return [
    {
      modo: "ataque",
      valores,
      hasta: normales,
      frontera: normales,
      ejeY: "Operaciones por inserción",
      texto: `${normales} claves normales con un hash fijo, clave mod m. Cuesta poco, salvo los saltos de crecer.`,
    },
    {
      modo: "ataque",
      valores,
      hasta: normales,
      frontera: normales,
      ejeY: "Operaciones por inserción",
      texto: "Alguien que conoce el hash envía múltiplos de 65 536.",
      pregunta: pregunta(
        "Cuando la tabla crezca, ¿esas claves se repartirán?",
        ["Sí", "No"],
        "No",
        "Un múltiplo de 65 536 da resto 0 con cualquier m que sea potencia de 2 menor.",
      ),
    },
    {
      modo: "ataque",
      valores,
      hasta: valores.length,
      frontera: normales,
      ejeY: "Operaciones por inserción",
      texto: `Las ${atacantes} claves caen en la misma cadena, y cada una la recorre entera: la última costó ${cifra(ultimas.at(-1)!)}. Funciona hasta que alguien la ataca.`,
    },
  ];
}

function trazarBarrido(barrido: number): PasoFallo[] {
  const capacidad = 40;
  const calientes = 30;
  const dado = azar(5);
  const cache = new CacheLru(capacidad);
  const valores: number[] = [];
  const pedir = (p: number) => valores.push(cache.leer(p) ? 1 : 100);
  for (let k = 0; k < 150; k += 1) pedir(Math.floor(dado() * calientes));
  const inicio = valores.length;
  for (let k = 0; k < barrido; k += 1) pedir(1000 + k);
  const fin = valores.length;
  for (let k = 0; k < 90; k += 1) pedir(Math.floor(dado() * calientes));
  const fallosTras = valores.slice(fin).filter((v) => v > 1).length;
  const base = {
    modo: "barrido" as const,
    valores,
    frontera: inicio,
    ejeY: "Costo por petición",
  };
  const caben = barrido + calientes <= capacidad;
  return [
    {
      ...base,
      hasta: inicio,
      texto: `Una caché de ${capacidad} entradas sirve ${calientes} páginas muy pedidas. Un acierto cuesta 1 y un fallo, 100. Tras llenarse, casi todo son aciertos.`,
    },
    {
      ...base,
      hasta: inicio,
      texto: `Ahora alguien recorre ${barrido} páginas seguidas una sola vez.`,
      pregunta: pregunta(
        "Cuando acabe ese recorrido, ¿seguirán todas las páginas muy pedidas en la caché?",
        ["Sí", "No"],
        caben ? "Sí" : "No",
        "LRU echa la que lleva más tiempo sin usarse, y las recorridas son las más recientes.",
      ),
    },
    {
      ...base,
      hasta: fin,
      texto: "Todas fallan, y cada fallo echa una entrada útil.",
    },
    {
      ...base,
      hasta: valores.length,
      texto: `Después del recorrido, ${fallosTras} de 90 peticiones fallan ${caben ? "; con un recorrido tan corto, la caché aguantó" : "hasta que la caché se vuelve a llenar"}. Rinde hasta que un recorrido secuencial la vacía.`,
    },
  ];
}

const NOCHES = Array.from({ length: 13 }, (_, k) => k * 5);
const VENTANA = 6;
const HORAS_INICIALES = 2;

function trazarNoche(crecimiento: number): PasoFallo[] {
  const dado = azar(3);
  const medir = (noche: number) => {
    const n = Math.round(2000 * (1 + crecimiento / 100) ** noche);
    const a = Array.from({ length: Math.min(n, 60000) }, () => dado());
    return ordenarConCorte(a, 16).ops * (n / a.length);
  };
  const crudos = NOCHES.map(medir);
  const valores = crudos.map((v) => (v / crudos[0]!) * HORAS_INICIALES);
  const noche = valores.findIndex((h) => h > VENTANA);
  const base = {
    modo: "noche" as const,
    valores,
    limite: VENTANA,
    nombreLimite: `${VENTANA} h`,
    ejeY: "Horas del proceso",
  };
  return [
    {
      ...base,
      hasta: 1,
      texto: `Un proceso nocturno ordena todos los datos y tarda ${HORAS_INICIALES} horas. Los datos crecen un ${crecimiento} % cada noche y solo hay ${VENTANA} horas antes de que llegue el tráfico.`,
    },
    {
      ...base,
      hasta: 1,
      texto: "Hoy le sobra margen.",
      pregunta: pregunta(
        "¿Terminará a tiempo dentro de 60 noches?",
        ["Sí", "No"],
        valores.at(-1)! <= VENTANA ? "Sí" : "No",
        `Crecer un ${crecimiento} % cada noche se multiplica, no se suma.`,
      ),
    },
    {
      ...base,
      hasta: valores.length,
      texto:
        noche > 0
          ? `Alrededor de la noche ${NOCHES[noche]}, el proceso deja de caber: ${dec(valores[noche]!)} horas. Nada falló antes y nadie cambió el código. Un proceso nocturno puede no terminar.`
          : `Con ese crecimiento, a la noche 60 tarda ${dec(valores.at(-1)!)} horas: todavía cabe.`,
    },
  ];
}

export function pasosFallo(modo: ModoFallo, valor: number): PasoFallo[] {
  if (modo === "ataque") return trazarAtaque(valor);
  if (modo === "barrido") return trazarBarrido(valor);
  return trazarNoche(valor);
}
