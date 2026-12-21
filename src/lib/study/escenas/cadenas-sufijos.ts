import type { PasoDeEscena } from "./alg-pregunta";
import { buscarKmp, buscarObvio, tablaContando } from "./cadenas";

export const LARGO_SUFIJOS = 12;

const sufijo = (t: string, i: number) => t.slice(i);

function compararSufijos(t: string, a: number, b: number) {
  let letras = 0;
  while (a + letras < t.length && b + letras < t.length) {
    if (t[a + letras] !== t[b + letras])
      return {
        orden: t[a + letras]! < t[b + letras]! ? -1 : 1,
        letras: letras + 1,
      };
    letras += 1;
  }
  return { orden: a > b ? -1 : 1, letras: letras + 1 };
}

export function ordenarContando(t: string) {
  let letras = 0;
  const orden = Array.from({ length: t.length }, (_, i) => i).sort((a, b) => {
    const c = compararSufijos(t, a, b);
    letras += c.letras;
    return c.orden;
  });
  return { orden, letras };
}

export interface Ronda {
  k: number;
  pares: readonly (readonly [number, number])[];
  rangosAntes: readonly number[];
  orden: readonly number[];
  rangos: readonly number[];
}

export function doblar(t: string) {
  const n = t.length;
  let rangos = [...t].map((c) => c.codePointAt(0)!);
  let orden = [...rangos.keys()];
  let comparaciones = 0;
  const rondas: Ronda[] = [];
  for (let k = 1; ; k *= 2) {
    const antes = rangos;
    const par = (i: number) =>
      [antes[i]!, i + k < n ? antes[i + k]! : -1] as const;
    orden = [...orden.keys()].sort((a, b) => {
      comparaciones += 1;
      const [x, y] = [par(a), par(b)];
      return x[0] - y[0] || x[1] - y[1] || a - b;
    });
    const nuevos = new Array<number>(n).fill(0);
    let r = 0;
    orden.forEach((s, q) => {
      if (q > 0) {
        const [x, y] = [par(orden[q - 1]!), par(s)];
        if (x[0] !== y[0] || x[1] !== y[1]) r += 1;
      }
      nuevos[s] = r;
    });
    rondas.push({
      k,
      pares: antes.map((_, i) => par(i)),
      rangosAntes: antes,
      orden: [...orden],
      rangos: nuevos,
    });
    rangos = nuevos;
    if (r === n - 1) break;
  }
  return { orden, rondas, comparaciones };
}

export const arregloDeSufijos = (t: string) => doblar(t).orden;

function compararPrefijo(t: string, inicio: number, p: string) {
  for (let k = 0; k < p.length; k += 1) {
    const c = t[inicio + k];
    if (c === undefined) return { orden: -1, letras: k + 1 };
    if (c !== p[k]) return { orden: c < p[k]! ? -1 : 1, letras: k + 1 };
  }
  return { orden: 0, letras: p.length };
}

function frontera(t: string, a: readonly number[], p: string, tras: boolean) {
  let lo = 0;
  let hi = a.length;
  let letras = 0;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const c = compararPrefijo(t, a[mid]!, p);
    letras += c.letras;
    if (c.orden < 0 || (tras && c.orden === 0)) lo = mid + 1;
    else hi = mid;
  }
  return { posicion: lo, letras };
}

export function contar(t: string, a: readonly number[], p: string) {
  const primero = frontera(t, a, p, false);
  const despues = frontera(t, a, p, true);
  return {
    lo: primero.posicion,
    hi: despues.posicion,
    veces: despues.posicion - primero.posicion,
    letras: primero.letras + despues.letras,
  };
}

export interface PasoOrden extends PasoDeEscena {
  t: string;
  p: string;
  filas: readonly number[];
  colocados: number;
  terminado: boolean;
}

export function trazarOrden(t: string, p: string): PasoOrden[] {
  const final = arregloDeSufijos(t);
  const n = t.length;
  const veces = [...t].filter((_, i) => t.startsWith(p, i)).length;
  const foto = (
    filas: readonly number[],
    colocados: number,
    texto: string,
    extra: Partial<PasoOrden> = {},
  ): PasoOrden => ({
    t,
    p,
    filas: [...filas],
    colocados,
    terminado: false,
    texto,
    ...extra,
  });
  const mios = [...final.slice(0, 3), 0].filter(
    (v, i, a) => a.indexOf(v) === i,
  );
  const pasos: PasoOrden[] = [
    foto(
      [...final.keys()],
      0,
      `Un sufijo es un trozo que llega hasta el final. ${t} tiene ${n}, uno por cada letra.`,
    ),
    foto(
      [...final.keys()],
      0,
      veces
        ? `${p} aparece ${veces} ${veces === 1 ? "vez" : "veces"}, y cada aparición es el principio de un sufijo. Están repartidos por la lista.`
        : `${p} no aparece: ningún sufijo empieza por esas letras.`,
      {
        pregunta: {
          texto: "En un diccionario, ¿cuál de estos sufijos va primero?",
          opciones: mios.map((i) => sufijo(t, i)),
          respuesta: sufijo(t, final[0]!),
          pista:
            "Compara letra a letra. Si uno se acaba antes, el más corto va primero.",
        },
      },
    ),
  ];
  const resto = [...final.keys()];
  const filas: number[] = [];
  for (let r = 0; r < n; r += 1) {
    const s = final[r]!;
    resto.splice(resto.indexOf(s), 1);
    filas.push(s);
    pasos.push(
      foto(
        [...filas, ...resto],
        r + 1,
        `${sufijo(t, s)} va en la posición ${r}.`,
      ),
    );
  }
  pasos.push(
    foto(
      final,
      n,
      `Los que empiezan igual quedaron juntos. La columna de inicios es el arreglo de sufijos: [${final.join(", ")}], ${n} números, sin copiar el texto.`,
      { terminado: true },
    ),
  );
  return pasos;
}

export interface PasoConsulta extends PasoDeEscena {
  fase: "inicio" | "primera" | "segunda" | "fin";
  t: string;
  p: string;
  a: readonly number[];
  lo: number;
  hi: number;
  mid?: number;
  desde?: number;
  hasta?: number;
  letras: number;
  orden?: number;
}

export function trazarConsulta(t: string, p: string): PasoConsulta[] {
  const a = arregloDeSufijos(t);
  const base = { t, p, a };
  const pasos: PasoConsulta[] = [
    {
      ...base,
      fase: "inicio",
      lo: 0,
      hi: a.length,
      letras: 0,
      texto: `Los sufijos que empiezan por ${p} están seguidos. Hay que hallar dónde empieza ese tramo y dónde acaba.`,
    },
  ];
  let letras = 0;
  let preguntada = false;
  const buscar = (fase: "primera" | "segunda", tras: boolean) => {
    let lo = 0;
    let hi = a.length;
    const desde = fase === "segunda" ? pasos.at(-1)!.desde : undefined;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      const c = compararPrefijo(t, a[mid]!, p);
      letras += c.letras;
      const derecha = c.orden < 0 || (tras && c.orden === 0);
      const inicio = sufijo(t, a[mid]!).slice(0, p.length);
      const pide = !preguntada;
      if (pide) preguntada = true;
      pasos.push({
        ...base,
        fase,
        lo,
        hi,
        mid,
        letras,
        orden: c.orden,
        ...(desde === undefined ? {} : { desde }),
        texto:
          c.orden === 0
            ? tras
              ? `Posición ${mid}: empieza por ${p}. El final del tramo está más abajo.`
              : `Posición ${mid}: empieza por ${p}, pero puede haber otro antes.`
            : c.orden < 0
              ? `Posición ${mid}: ${inicio} va antes que ${p}. Todo lo de arriba se descarta.`
              : `Posición ${mid}: ${inicio} va después de ${p}. Todo lo de abajo se descarta.`,
        ...(pide
          ? {
              pregunta: {
                texto: `En la posición ${mid} empieza ${inicio}. Busco el primero ≥ ${p}. ¿Sigo arriba o abajo?`,
                opciones: ["Arriba", "Abajo"],
                respuesta: derecha ? "Abajo" : "Arriba",
                pista: `Si ${inicio} va antes que ${p} o no, decide qué mitad se descarta.`,
              },
            }
          : {}),
      });
      if (derecha) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  const desde = buscar("primera", false);
  pasos.push({
    ...base,
    fase: "primera",
    lo: desde,
    hi: desde,
    desde,
    letras,
    texto: `Primera búsqueda: el tramo empezaría en la posición ${desde}.`,
    pregunta: {
      texto: "Con esta búsqueda, ¿ya sabes cuántas veces aparece?",
      opciones: ["Sí", "No"],
      respuesta: "No",
      pista: "Sabes dónde empieza el tramo, no cuántos sufijos tiene.",
    },
  });
  const hasta = buscar("segunda", true);
  const veces = hasta - desde;
  pasos.push({
    ...base,
    fase: "fin",
    lo: desde,
    hi: hasta,
    desde,
    hasta,
    letras,
    texto: veces
      ? `Tramo de ${desde} a ${hasta - 1}. Aparece ${hasta} − ${desde} = ${veces} ${veces === 1 ? "vez" : "veces"}, en ${a.slice(desde, hasta).join(" y ")}.`
      : `El tramo está vacío: ${hasta} − ${desde} = 0. No aparece.`,
  });
  return pasos;
}

export interface PasoDoblado extends PasoDeEscena {
  fase: "inicio" | "pares" | "orden" | "rangos" | "fin";
  t: string;
  k: number;
  filas: readonly number[];
  rangos: readonly string[];
  pares?: readonly string[];
  letras: number;
  distintos: number;
}

export function trazarDoblado(t: string): PasoDoblado[] {
  const { rondas } = doblar(t);
  const letra = (i: number) => (i < 0 ? "−1" : String.fromCodePoint(i));
  const numero = (i: number) => (i < 0 ? "−1" : String(i));
  const n = t.length;
  const pasos: PasoDoblado[] = [];
  let filas: readonly number[] = [...rondas[0]!.rangosAntes.keys()];
  let rangos: readonly string[] = [...t];
  pasos.push({
    fase: "inicio",
    t,
    k: 1,
    filas,
    rangos,
    letras: 1,
    distintos: new Set(t).size,
    texto: `Cada sufijo empieza con su primera letra como rango: un valor que dice cómo se ordenan sus primeras letras.`,
  });
  rondas.forEach((ronda, q) => {
    const nombre = q === 0 ? letra : numero;
    const pares = ronda.pares.map(
      ([a, b]) => `(${nombre(a)}, ${b < 0 ? "−1" : nombre(b)})`,
    );
    const [x, y] = [ronda.orden[0]!, ronda.orden[1]!];
    pasos.push({
      fase: "pares",
      t,
      k: ronda.k,
      filas,
      rangos,
      pares,
      letras: ronda.k,
      distintos: new Set(rangos).size,
      texto: `Cada par reúne el rango de i y el de i + ${ronda.k}. Si esa posición se sale del texto, vale −1: un sufijo más corto va antes.`,
      ...(q === rondas.length - 1
        ? {
            pregunta: {
              texto: `¿Qué par va primero, ${pares[x]} o ${pares[y]}?`,
              opciones: [pares[x]!, pares[y]!],
              respuesta: pares[x]!,
              pista: "Compara el primer número; si empatan, decide el segundo.",
            },
          }
        : {}),
    });
    filas = ronda.orden;
    pasos.push({
      fase: "orden",
      t,
      k: ronda.k,
      filas,
      rangos,
      pares,
      letras: Math.min(n, ronda.k * 2),
      distintos: new Set(rangos).size,
      texto: `Ordenar ${n} pares de números basta para ordenar las primeras ${ronda.k * 2} letras, sin mirar ninguna letra.`,
    });
    rangos = ronda.rangos.map(String);
    pasos.push({
      fase: "rangos",
      t,
      k: ronda.k,
      filas,
      rangos,
      letras: Math.min(n, ronda.k * 2),
      distintos: new Set(rangos).size,
      texto: `Rangos nuevos: pares iguales reciben el mismo número. Hay ${new Set(rangos).size} distintos de ${n}.`,
    });
  });
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    pregunta: undefined,
    texto: `Todos los rangos son distintos tras ${rondas.length} ${rondas.length === 1 ? "ronda" : "rondas"}: el arreglo es [${rondas.at(-1)!.orden.join(", ")}]. Cada ronda dobla k, así que hay como mucho log₂ n.`,
  });
  return pasos;
}

export interface SerieMedida {
  nombre: string;
  valores: readonly (number | null)[];
  tono?: "heroe" | "base" | "referencia";
}

export interface DatoMedido {
  nombre: string;
  valor: string;
  activa?: boolean;
}

export interface PasoMedido extends PasoDeEscena {
  marcas: readonly (string | number)[];
  ejeX: string;
  ejeY: string;
  series: readonly SerieMedida[];
  hasta: number;
  datos: readonly DatoMedido[];
}

const cifra = (v: number) =>
  v < 10000 ? String(v) : String(v).replace(/\B(?=(\d{3})+$)/g, " ");

export function textoAzar(n: number, alfabeto: number, semilla = 7) {
  let x = semilla >>> 0;
  let s = "";
  for (let i = 0; i < n; i += 1) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    s += String.fromCharCode(97 + Math.floor((x / 2 ** 32) * alfabeto));
  }
  return s;
}

const LARGOS_PATRON = [25, 50, 100, 200, 400] as const;

export function medirPeor(n: number): PasoMedido[] {
  const t = `${"a".repeat(n)}b`;
  const filas = LARGOS_PATRON.map((m) => {
    const p = `${"a".repeat(m)}b`;
    return {
      m,
      obvio: buscarObvio(t, p).comparaciones,
      kmp: buscarKmp(t, p).comparaciones,
    };
  });
  const series: SerieMedida[] = [
    {
      nombre: "Método obvio",
      valores: filas.map((f) => f.obvio),
      tono: "base",
    },
    { nombre: "KMP", valores: filas.map((f) => f.kmp), tono: "heroe" },
  ];
  return filas.map((f, q) => ({
    marcas: LARGOS_PATRON,
    ejeX: "Letras a del patrón",
    ejeY: "Comparaciones",
    series,
    hasta: q + 1,
    datos: [
      { nombre: "Método obvio", valor: cifra(f.obvio) },
      { nombre: "KMP", valor: cifra(f.kmp), activa: true },
      { nombre: "2n", valor: cifra(2 * (n + 1)) },
    ],
    texto: `Texto de ${cifra(n)} letras a y una b; patrón de ${f.m} letras a y una b. El método obvio hace ${cifra(f.obvio)} comparaciones y KMP, ${cifra(f.kmp)}.`,
    ...(f.m === 100
      ? {
          pregunta: {
            texto:
              "Si el patrón pasa a 200 letras a, ¿qué les pasa a las comparaciones de KMP?",
            opciones: ["Casi igual", "El doble"],
            respuesta: "Casi igual",
            pista:
              "j solo baja lo que subió, y sube una vez por letra del texto.",
          },
        }
      : {}),
  }));
}

const LARGOS_CONSTRUIR = [100, 200, 400, 800] as const;

export function medirConstruir(alfabeto: number): PasoMedido[] {
  const filas = LARGOS_CONSTRUIR.map((n) => {
    const t = textoAzar(n, alfabeto);
    return {
      n,
      biblioteca: ordenarContando(t).letras,
      doblado: doblar(t).comparaciones,
    };
  });
  const series: SerieMedida[] = [
    {
      nombre: "Ordenar comparando letras",
      valores: filas.map((f) => f.biblioteca),
      tono: "base",
    },
    {
      nombre: "Doblado",
      valores: filas.map((f) => f.doblado),
      tono: "heroe",
    },
  ];
  return filas.map((f, q) => ({
    marcas: LARGOS_CONSTRUIR,
    ejeX: "Letras del texto",
    ejeY: "Operaciones",
    series,
    hasta: q + 1,
    datos: [
      { nombre: "Letras del texto", valor: cifra(f.n) },
      { nombre: "Letras comparadas", valor: cifra(f.biblioteca) },
      { nombre: "Pares comparados", valor: cifra(f.doblado), activa: true },
    ],
    texto:
      alfabeto === 1
        ? `Con ${f.n} letras iguales, cada comparación recorre casi todo el sufijo: ${cifra(f.biblioteca)} letras contra ${cifra(f.doblado)} pares.`
        : `Con ${f.n} letras de ${alfabeto} distintas, dos sufijos se diferencian pronto: ${cifra(f.biblioteca)} letras contra ${cifra(f.doblado)} pares.`,
  }));
}

const CONSULTAS = [1, 3, 10, 30, 100, 300, 1000] as const;

export function medirElegir(n: number, m: number): PasoMedido[] {
  const t = textoAzar(n, 4);
  const hecho = doblar(t);
  const construir = hecho.comparaciones;
  const patrones = CONSULTAS.at(-1)!;
  let kmp = 0;
  let arreglo = construir;
  const acumulado: { kmp: number; arreglo: number }[] = [];
  for (let q = 1; q <= patrones; q += 1) {
    const inicio = (Math.imul(q, 2654435761) >>> 0) % (n - m);
    const p = t.slice(inicio, inicio + m);
    kmp += tablaContando(p).comparaciones + buscarKmp(t, p).comparaciones;
    arreglo += contar(t, hecho.orden, p).letras;
    acumulado.push({ kmp, arreglo });
  }
  const filas = CONSULTAS.map((k) => ({ k, ...acumulado[k - 1]! }));
  const cruce = filas.find((f) => f.arreglo < f.kmp)?.k;
  const series: SerieMedida[] = [
    { nombre: "KMP", valores: filas.map((f) => f.kmp), tono: "base" },
    {
      nombre: "Arreglo de sufijos",
      valores: filas.map((f) => f.arreglo),
      tono: "heroe",
    },
  ];
  return filas.map((f, q) => {
    const gana = f.arreglo < f.kmp;
    return {
      marcas: CONSULTAS,
      ejeX: "Consultas",
      ejeY: "Operaciones",
      series,
      hasta: q + 1,
      datos: [
        { nombre: "Consultas", valor: cifra(f.k) },
        { nombre: "KMP", valor: cifra(f.kmp), activa: !gana },
        { nombre: "Arreglo", valor: cifra(f.arreglo), activa: gana },
      ],
      texto:
        q === filas.length - 1
          ? cruce
            ? `Con ${cifra(f.k)} consultas gana el arreglo por ${Math.round(f.kmp / f.arreglo)} veces. Ya ganaba con ${cruce}.`
            : `Con estas cifras, KMP gana en todas las consultas medidas.`
          : `${cifra(f.k)} ${f.k === 1 ? "consulta" : "consultas"}: KMP suma ${cifra(f.kmp)} y el arreglo ${cifra(f.arreglo)}, que incluye construirlo una vez, ${cifra(construir)}.`,
      ...(f.k === 3
        ? {
            pregunta: {
              texto: "Si llegan 1000 consultas, ¿qué preparación suma menos?",
              opciones: ["KMP", "Arreglo de sufijos"],
              respuesta:
                filas.at(-1)!.arreglo < filas.at(-1)!.kmp
                  ? "Arreglo de sufijos"
                  : "KMP",
              pista:
                "KMP paga el texto entero en cada consulta. El arreglo lo paga una vez.",
            },
          }
        : {}),
    };
  });
}
