import type { PasoDeEscena, Pregunta } from "./alg-pregunta";
import { leerNumeros, type Limites } from "./alg-entrada";
import { cifra } from "./merge-sort";
import { dados, type DatoEscena } from "./quicksort";
import { TablaHash } from "./tabla-hash";

export interface Renglon {
  clave: number;
  dato: number;
}

export interface Casillas {
  m: number;
  cubetas: readonly (readonly number[])[];
}

export interface Ficha {
  valor: number;
  lugar: "cinta" | "clave" | "tabla";
}

export type FaseLibreta =
  | "inicio"
  | "lee"
  | "compara"
  | "nuevo"
  | "repite"
  | "busca"
  | "guarda"
  | "halla"
  | "abre"
  | "casilla"
  | "ordena"
  | "fin";

export interface PasoLibreta extends PasoDeEscena {
  fase: FaseLibreta;
  a: readonly number[];
  i: number;
  recorrido: number;
  renglones: readonly Renglon[];
  lista: readonly number[];
  rotuloLista: string;
  marcas: readonly number[];
  foco?: number | undefined;
  ficha?: Ficha | undefined;
  casillas?: Casillas | undefined;
  casillaFoco?: number | undefined;
  listaMarcas?: readonly number[];
  datos: readonly DatoEscena[];
  cumple: boolean;
  comparaciones?: number;
  consultas?: number;
  orden?: readonly number[];
  salida?: readonly number[];
  par?: readonly [number, number];
  miradas?: number;
  hallados?: readonly number[];
  miradasOrdenado?: number;
}

const unicos = (a: readonly number[]) => [...new Set(a)];
const aparece = (a: readonly number[], hasta: number, v: number) =>
  a.slice(0, hasta).filter((x) => x === v).length;
const veces = (n: number, uno: string, varios: string) =>
  `${n} ${n === 1 ? uno : varios}`;
const siNo = (v: boolean) => (v ? "Sí" : "No");
export const num = (v: number) => String(v).replace("-", "−");
const numeros = (v: readonly number[]) => [...v].sort((p, q) => p - q);

export function contarLento(a: readonly number[]) {
  const vistos = new Int32Array(a.length);
  let largo = 0;
  let comparaciones = 0;
  for (const x of a) {
    let esta = false;
    for (let j = 0; j < largo; j++) {
      comparaciones += 1;
      if (vistos[j] === x) {
        esta = true;
        break;
      }
    }
    if (!esta) vistos[largo++] = x;
  }
  return comparaciones;
}

export function trazarLento(a: readonly number[]): PasoLibreta[] {
  const pasos: PasoLibreta[] = [];
  const vistos: Renglon[] = [];
  let comparaciones = 0;
  let preguntado = false;
  const foto = (
    fase: FaseLibreta,
    i: number,
    texto: string,
    extra: Partial<PasoLibreta> = {},
  ) =>
    pasos.push({
      fase,
      a,
      i,
      recorrido: Math.min(i, a.length),
      renglones: vistos.map((r) => ({ ...r })),
      lista: [],
      rotuloLista: "",
      marcas: [],
      comparaciones,
      cumple: true,
      datos: [
        { nombre: "Lectura", valor: i < a.length ? String(a[i]) : "—" },
        { nombre: "Largo de vistos", valor: String(vistos.length) },
        {
          nombre: "Comparaciones",
          valor: String(comparaciones),
          activa: fase === "compara",
        },
      ],
      texto,
      ...extra,
    });

  foto("inicio", 0, "Dos listas vacías: vistos y cuentas.");
  a.forEach((x, i) => {
    const j = vistos.findIndex((r) => r.clave === x);
    const hara = j >= 0 ? j + 1 : vistos.length;
    const toca = !preguntado && vistos.length >= 3;
    if (toca) preguntado = true;
    if (vistos.length === 0 || toca)
      foto(
        "lee",
        i,
        vistos.length === 0
          ? `Lee el ${x}. No hay con qué compararlo: va directo a la lista.`
          : `Lee el ${x}.`,
        {
          ficha: { valor: x, lugar: "cinta" },
          ...(toca
            ? {
                pregunta: {
                  texto: `vistos tiene ${vistos.length} valores. ¿Cuántas comparaciones hará el ${x}?`,
                  opciones: unicos([1, vistos.length, hara])
                    .sort((p, q) => p - q)
                    .map(String),
                  respuesta: String(hara),
                  pista:
                    "Se compara de izquierda a derecha, y solo para si lo encuentra.",
                },
              }
            : {}),
        },
      );
    for (let k = 0; k <= j || (j < 0 && k < vistos.length); k++) {
      const v = vistos[k]!.clave;
      comparaciones += 1;
      foto(
        "compara",
        i,
        v === x
          ? `¿${x} = ${v}? Sí, en la posición ${k}. Lleva ${comparaciones} comparaciones.`
          : `¿${x} = ${v}? No, sigue. Una sola línea del programa, y aquí va otra vuelta.`,
        { foco: v, ficha: { valor: x, lugar: "clave" } },
      );
    }
    if (j >= 0) {
      vistos[j]!.dato += 1;
      foto("repite", i, `cuentas[${j}] sube a ${vistos[j]!.dato}.`, {
        foco: x,
        ficha: { valor: x, lugar: "clave" },
      });
    } else {
      vistos.push({ clave: x, dato: 1 });
      foto("nuevo", i, `El ${x} no estaba: entra al final de las dos listas.`, {
        foco: x,
        ficha: { valor: x, lugar: "clave" },
      });
    }
  });
  const n = a.length;
  foto(
    "fin",
    n,
    `${n} lecturas, ${veces(comparaciones, "comparación", "comparaciones")}. Si todas fueran distintas, serían ${(n * (n - 1)) / 2}.`,
  );
  return pasos;
}

function cuentasCiertas(
  a: readonly number[],
  recorrido: number,
  renglones: readonly Renglon[],
  conjunto: boolean,
) {
  const vistos = unicos(a.slice(0, recorrido));
  return (
    renglones.length === vistos.length &&
    renglones.every(
      (r, k) =>
        r.clave === vistos[k] &&
        (conjunto || r.dato === aparece(a, recorrido, r.clave)),
    )
  );
}

export function trazarTabla(
  a: readonly number[],
  { conjunto = false }: { conjunto?: boolean } = {},
): PasoLibreta[] {
  const pasos: PasoLibreta[] = [];
  const cuentas: Renglon[] = [];
  let consultas = 0;
  let recorrido = 0;
  let preguntas = 0;
  const foto = (
    fase: FaseLibreta,
    i: number,
    texto: string,
    extra: Partial<PasoLibreta> = {},
  ) => {
    const cumple = cuentasCiertas(a, recorrido, cuentas, conjunto);
    pasos.push({
      fase,
      a,
      i,
      recorrido,
      renglones: cuentas.map((r) => ({ ...r })),
      lista: cuentas.map((r) => r.clave),
      rotuloLista: conjunto ? "salida" : "orden",
      marcas: [],
      consultas,
      cumple,
      datos: [
        { nombre: "Lectura", valor: i < a.length ? String(a[i]) : "—" },
        {
          nombre: "Consultas a la tabla",
          valor: String(consultas),
          activa: fase === "nuevo" || fase === "repite",
        },
        conjunto
          ? { nombre: "Distintos", valor: String(cuentas.length) }
          : { nombre: "¿La tabla dice lo recorrido?", valor: siNo(cumple) },
      ],
      texto,
      ...extra,
    });
  };

  foto(
    "inicio",
    0,
    conjunto
      ? "Un conjunto vacío: solo recuerda qué valores vio, sin ningún dato."
      : "La tabla está vacía. Guardará cuántas veces salió cada valor.",
  );
  a.forEach((x, i) => {
    const r = cuentas.find((c) => c.clave === x);
    const cuestion = (): Pregunta | undefined => {
      if (conjunto)
        return i === 2 || (r && preguntas === 0)
          ? {
              texto: `Llega el ${x}. ¿Entra a la salida?`,
              opciones: ["Sí", "No"],
              respuesta: r ? "No" : "Sí",
              pista: "Solo entra si el conjunto todavía no lo tiene.",
            }
          : undefined;
      if (!r) return undefined;
      if (preguntas === 0)
        return {
          texto: `El ${x} ya salió. ¿Cuántas consultas cuesta saberlo?`,
          opciones: ["Una", `Tantas como claves (${cuentas.length})`],
          respuesta: "Una",
          pista: "La tabla va directo a la clave: no recorre nada.",
        };
      if (preguntas === 1 && r.dato >= 2)
        return {
          texto: `cuentas[${x}] vale ${r.dato}. ¿Cuánto valdrá tras esta lectura?`,
          opciones: [r.dato, r.dato + 1, r.dato + 2].map(String),
          respuesta: String(r.dato + 1),
          pista: "Cada lectura suma exactamente 1 a su clave.",
        };
      return undefined;
    };
    const pregunta = cuestion();
    if (pregunta) preguntas += 1;
    foto("lee", i, `Lee el ${x}. ¿Está en la tabla?`, {
      ficha: { valor: x, lugar: "cinta" },
      ...(pregunta ? { pregunta } : {}),
    });
    consultas += 1;
    recorrido = i + 1;
    const marcas = a.flatMap((v, k) => (v === x && k <= i ? [k] : []));
    if (r) {
      if (!conjunto) r.dato += 1;
      foto(
        "repite",
        i,
        conjunto
          ? `Ya estaba: el ${x} no entra otra vez.`
          : `Sí estaba, y en una consulta. cuentas[${x}] sube a ${r.dato}: son las ${r.dato} celdas doradas.`,
        { foco: x, marcas, ficha: { valor: x, lugar: "clave" } },
      );
    } else {
      cuentas.push({ clave: x, dato: 1 });
      foto(
        "nuevo",
        i,
        conjunto
          ? `No estaba: el ${x} entra.`
          : `No estaba: cuentas[${x}] nace en 1, y el ${x} entra a orden.`,
        { foco: x, marcas, ficha: { valor: x, lugar: "clave" } },
      );
    }
  });
  const n = a.length;
  foto(
    "fin",
    n,
    conjunto
      ? `${n} consultas, y quedan ${veces(cuentas.length, "valor distinto", "valores distintos")}, en orden de primera aparición.`
      : `${n} lecturas, ${n} consultas, un solo recorrido. Lo recorrido ya es todo el array.`,
  );
  return pasos;
}

export function trazarInvarianteTabla(a: readonly number[]): PasoLibreta[] {
  const pasos = trazarTabla(a).map((p) => ({ ...p, pregunta: undefined }));
  const nuevo = pasos.find((p) => p.fase === "nuevo")!;
  const repite = pasos.find((p) => p.fase === "repite");
  return [
    {
      ...pasos[0]!,
      texto:
        "Inicio. No se ha recorrido nada y la tabla está vacía: toda clave aparece 0 veces en lo recorrido, y la tabla dice lo mismo.",
    },
    {
      ...nuevo,
      texto: `Conservación, primer caso. El ${a[nuevo.i]} no estaba, así que era su primera vez: nace en 1 y entra a orden. La frase sigue cierta con un valor más recorrido.`,
    },
    {
      ...(repite ?? nuevo),
      texto: repite
        ? `Conservación, segundo caso. El ${a[repite.i]} estaba: sumar 1 lo deja igual a sus celdas doradas, y orden no cambia.`
        : "Conservación, segundo caso: aquí ningún valor se repite. Prueba un array con repetidos.",
    },
    {
      ...pasos.at(-1)!,
      texto:
        "Salida. Lo recorrido es todo el array: la frase dice cuántas veces aparece cada valor, y en qué orden llegaron. Es lo pedido.",
    },
  ];
}

function abrirTabla(claves: readonly number[]): Casillas {
  const tabla = new TablaHash({ m: 8, umbral: 0.75 });
  for (const clave of claves) tabla.ejecutar({ op: "poner", clave });
  const foto = tabla.foto();
  return {
    m: foto.m,
    cubetas: foto.cubetas.map((c) => c.map((e) => e.clave as number)),
  };
}

export function trazarOrdenTabla(a: readonly number[]): PasoLibreta[] {
  const orden = unicos(a);
  const casillas = abrirTabla(orden);
  const salida = casillas.cubetas.flat();
  const renglones = orden.map((clave) => ({
    clave,
    dato: aparece(a, a.length, clave),
  }));
  const base = {
    a,
    i: a.length,
    recorrido: a.length,
    renglones,
    marcas: [],
    cumple: true,
    orden,
  };
  const datos = (sale: readonly number[]) => [
    { nombre: "orden", valor: orden.join(" ") },
    {
      nombre: "Recorrer la tabla",
      valor: sale.length ? sale.join(" ") : "—",
      activa: sale.length > 0,
    },
  ];
  const opciones = numeros(unicos([salida[0]!, orden[0]!, orden.at(-1)!]));
  const pasos: PasoLibreta[] = [
    {
      ...base,
      fase: "inicio",
      lista: orden,
      rotuloLista: "orden",
      datos: datos([]),
      texto: `Ya contaste. Vas a imprimir el resultado: ¿basta con recorrer la tabla?`,
    },
    {
      ...base,
      fase: "abre",
      casillas,
      lista: orden,
      rotuloLista: "orden",
      datos: datos([]),
      texto: `Abre la caja: ${casillas.m} casillas. Cada clave vive en clave mod ${casillas.m}: lo decide el hash, no quién llegó antes.`,
      ...(opciones.length > 1
        ? {
            pregunta: {
              texto: `Si recorres de la casilla 0 a la ${casillas.m - 1}, ¿qué clave sale primero?`,
              opciones: opciones.map(String),
              respuesta: String(salida[0]),
              pista: "Mira la primera casilla ocupada, no la primera lectura.",
            },
          }
        : {}),
    },
  ];
  const sale: number[] = [];
  casillas.cubetas.forEach((cubeta, c) => {
    if (cubeta.length === 0) return;
    sale.push(...cubeta);
    pasos.push({
      ...base,
      fase: "casilla",
      casillas,
      casillaFoco: c,
      foco: cubeta[0],
      lista: [...sale],
      rotuloLista: "Sale de la tabla",
      datos: datos(sale),
      texto: `Casilla ${c}: sale ${cubeta.join(" y ")}.`,
    });
  });
  const igual = salida.every((v, k) => v === orden[k]);
  const creciente = salida.every((v, k) => k === 0 || salida[k - 1]! < v);
  pasos.push({
    ...base,
    fase: "fin",
    casillas,
    lista: salida,
    rotuloLista: "Sale de la tabla",
    salida,
    datos: datos(salida),
    texto: igual
      ? "Aquí coincide con orden, pero por casualidad: cambia un valor por otro mayor que las casillas y lo verás."
      : creciente
        ? "Salió de menor a mayor, y no es mérito de la tabla: con números pequeños, clave mod m es la clave misma. Prueba con un valor grande."
        : "No coincide con orden. Por eso orden es una lista aparte, y por eso el error engaña: con números pequeños parece funcionar.",
  });
  return pasos;
}

export interface OpcionesPar {
  error?: boolean;
  preguntar?: boolean;
}

export function trazarPar(
  a: readonly number[],
  k: number,
  { error = false, preguntar = true }: OpcionesPar = {},
): PasoLibreta[] {
  const pasos: PasoLibreta[] = [];
  const vistos: Renglon[] = [];
  let consultas = 0;
  const invariante = (hasta: number) => {
    for (let q = 0; q < hasta; q++)
      for (let p = 0; p < q; p++) if (a[p]! + a[q]! === k) return false;
    return a.slice(0, hasta).every((v) => vistos.some((r) => r.clave === v));
  };
  const foto = (
    fase: FaseLibreta,
    i: number,
    texto: string,
    c: number | undefined,
    extra: Partial<PasoLibreta> = {},
  ) =>
    pasos.push({
      fase,
      a,
      i,
      recorrido: Math.min(i, a.length),
      renglones: vistos.map((r) => ({ ...r })),
      lista: [],
      rotuloLista: "",
      marcas: i < a.length ? [i] : [],
      consultas,
      cumple: error || invariante(Math.min(i, a.length)),
      datos: [
        { nombre: "k", valor: String(k) },
        {
          nombre: "c = k − a[i]",
          valor: c === undefined ? "—" : num(c),
          activa: fase === "lee",
        },
        { nombre: "Consultas", valor: String(consultas) },
        {
          nombre: "¿Par antes de i?",
          valor: invariante(Math.min(i, a.length)) ? "Ninguno" : "Sí",
        },
      ],
      texto,
      ...extra,
    });
  const guardar = (i: number) => {
    const r = vistos.find((v) => v.clave === a[i]);
    if (r) r.dato = i;
    else vistos.push({ clave: a[i]!, dato: i });
  };

  foto(
    "inicio",
    0,
    `Tabla vacía. Hay que encontrar dos valores que sumen ${k}.`,
    undefined,
  );
  for (let i = 0; i < a.length; i++) {
    const x = a[i]!;
    const c = k - x;
    const seHalla = x * 2 === k;
    foto(
      "lee",
      i,
      `Vuelta ${i}: lee el ${num(x)}. Le falta ${k} − ${num(x)} = ${num(c)}.`,
      c,
      {
        ficha: { valor: x, lugar: "cinta" },
        ...(preguntar && error && i === 0 && seHalla
          ? {
              pregunta: {
                texto: `Con este orden el ${x} entra antes de buscar. ¿Qué encontrará al buscar el ${c}?`,
                opciones: ["A sí mismo", "Nada"],
                respuesta: "A sí mismo",
                pista: "Mira el orden de las dos líneas en el pseudocódigo.",
              },
            }
          : preguntar && !error && i === 1
            ? {
                pregunta: {
                  texto: `Llega el ${x} y k = ${k}. ¿Qué valor hay que buscar en la tabla?`,
                  opciones: numeros(unicos([x, c, k])).map(String),
                  respuesta: String(c),
                  pista: "Busca lo que le falta al valor para llegar a k.",
                },
              }
            : {}),
      },
    );
    if (error) {
      guardar(i);
      foto("guarda", i, `Primero guarda: vistos[${x}] ← ${i}.`, c, {
        foco: x,
        ficha: { valor: x, lugar: "clave" },
      });
    }
    consultas += 1;
    const r = vistos.find((v) => v.clave === c);
    if (r) {
      const par = [r.dato, i] as const;
      foto("busca", i, `¿Está el ${num(c)}? Sí, en la posición ${r.dato}.`, c, {
        foco: c,
        ficha: { valor: c, lugar: "clave" },
      });
      foto(
        "halla",
        i,
        r.dato === i
          ? `Devuelve (${i}, ${i}): la misma posición dos veces. El ${x} se encontró a sí mismo y usó un valor que solo existe una vez.`
          : `Devuelve (${r.dato}, ${i}): ${a[r.dato]} + ${x} = ${k}.`,
        c,
        { foco: c, marcas: [...new Set(par)], par },
      );
      return pasos;
    }
    foto("busca", i, `¿Está el ${num(c)}? No.`, c, {
      ficha: { valor: c, lugar: "tabla" },
    });
    if (!error) {
      guardar(i);
      foto(
        "guarda",
        i,
        `Guarda el ${x} con su posición: vistos[${x}] ← ${i}.`,
        c,
        {
          foco: x,
          ficha: { valor: x, lugar: "clave" },
        },
      );
    }
  }
  foto(
    "fin",
    a.length,
    `Terminó el array sin hallar el complemento: ningún par suma ${k}.`,
    undefined,
  );
  return pasos;
}

export function trazarPruebaPar(
  a: readonly number[],
  k: number,
): PasoLibreta[] {
  const pasos = trazarPar(a, k, { preguntar: false });
  const final = pasos.at(-1)!;
  const guarda = pasos.find((p) => p.fase === "guarda");
  const consultas = final.consultas ?? 0;
  return [
    {
      ...pasos[0]!,
      texto:
        "Inicio. Antes de la vuelta 0 no hay posiciones anteriores: ningún par entre ellas, y la tabla no tiene nada que faltar.",
    },
    ...(guarda
      ? [
          {
            ...guarda,
            texto: `Conservación. En la vuelta ${guarda.i} el complemento no estaba, así que ningún par termina en ${guarda.i}. Y el ${a[guarda.i]} entró: la frase vale un valor más adelante.`,
          },
        ]
      : []),
    {
      ...final,
      texto: final.par
        ? `Si existe un par (p, q) con p < q, en la vuelta q el a[p] ya entró, porque entró en la vuelta p. Aquí p = ${final.par[0]} y q = ${final.par[1]}: no puede escaparse.`
        : `Salida sin par. La frase dice que ningún par de todo el array suma ${k}, y eso es exactamente lo que devuelve.`,
    },
    {
      ...final,
      texto: `Costo: como mucho una consulta por vuelta. Aquí fueron ${consultas}, de ${a.length} posibles.`,
    },
  ];
}

const DESDE = 10;
const HASTA = 20;

export function trazarRangos(claves: readonly number[]): PasoLibreta[] {
  const a = unicos(claves);
  const casillas = abrirTabla(a);
  const renglones = a.map((clave) => ({ clave, dato: 1 }));
  const ordenadas = numeros(a);
  const hallados = ordenadas.filter((v) => v >= DESDE && v <= HASTA);
  const base = {
    a,
    i: a.length,
    recorrido: a.length,
    renglones,
    marcas: [],
    cumple: true,
    casillas,
  };
  const datos = (miradas: number, lleva: number, ordenado?: number) => [
    { nombre: "Miradas en la tabla", valor: String(miradas), activa: true },
    { nombre: `Entre ${DESDE} y ${HASTA}`, valor: String(lleva) },
    {
      nombre: "Miradas si está ordenado",
      valor: ordenado === undefined ? "—" : String(ordenado),
    },
  ];
  const opciones = numeros(unicos([hallados.length, a.length]));
  const pasos: PasoLibreta[] = [
    {
      ...base,
      fase: "abre",
      lista: [],
      rotuloLista: `Entre ${DESDE} y ${HASTA}`,
      datos: datos(0, 0),
      texto: `La tabla guarda ${veces(a.length, "clave", "claves")}. Te piden las que están entre ${DESDE} y ${HASTA}.`,
      ...(opciones.length > 1
        ? {
            pregunta: {
              texto: "¿Cuántas claves hay que mirar para no perder ninguna?",
              opciones: opciones.map(String),
              respuesta: String(a.length),
              pista:
                "Claves cercanas pueden vivir en casillas lejanas: nada dice dónde están las del rango.",
            },
          }
        : {}),
    },
  ];
  let miradas = 0;
  const sale: number[] = [];
  casillas.cubetas.forEach((cubeta, c) => {
    for (const clave of cubeta) {
      miradas += 1;
      const entra = clave >= DESDE && clave <= HASTA;
      if (entra) sale.push(clave);
      pasos.push({
        ...base,
        fase: "casilla",
        casillaFoco: c,
        foco: clave,
        lista: [...sale],
        rotuloLista: `Entre ${DESDE} y ${HASTA}`,
        miradas,
        datos: datos(miradas, sale.length),
        texto: entra
          ? `El ${clave} sirve.`
          : `El ${clave} no sirve, y había que mirarlo igual.`,
      });
    }
  });
  let lo = 0;
  let hi = ordenadas.length;
  let saltos = 0;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    saltos += 1;
    if (ordenadas[mid]! < DESDE) lo = mid + 1;
    else hi = mid;
  }
  const leidas = Math.min(hallados.length + 1, ordenadas.length - lo);
  const miradasOrdenado = saltos + leidas;
  pasos.push({
    ...base,
    fase: "fin",
    lista: ordenadas,
    rotuloLista: "Las mismas claves, ordenadas",
    listaMarcas: hallados.map((_, k) => lo + k),
    miradas,
    hallados,
    miradasOrdenado,
    datos: datos(miradas, hallados.length, miradasOrdenado),
    texto: `Ordenadas, la búsqueda binaria llega al inicio del rango en ${veces(saltos, "mirada", "miradas")} y lee ${veces(leidas, "clave", "claves")}. Con un millón de claves, la tabla mira el millón; ordenadas, unas 20 más lo que devuelves.`,
  });
  return pasos;
}

export type FasePunteros =
  "inicio" | "ordena" | "mira" | "sube" | "baja" | "halla" | "nada";

export interface PasoPunteros extends PasoDeEscena {
  fase: FasePunteros;
  a: readonly number[];
  k: number;
  i: number;
  j: number;
  suma?: number;
  cumple: boolean;
  par?: readonly [number, number];
  origen?: readonly number[];
  datos: readonly DatoEscena[];
}

export function trazarPunteros(
  a: readonly number[],
  k: number,
  { preguntar = true, razones = false } = {},
): PasoPunteros[] {
  const pasos: PasoPunteros[] = [];
  const pares: [number, number][] = [];
  for (let p = 0; p < a.length; p++)
    for (let q = p + 1; q < a.length; q++)
      if (a[p]! + a[q]! === k) pares.push([p, q]);
  let i = 0;
  let j = a.length - 1;
  const foto = (
    fase: FasePunteros,
    texto: string,
    extra: Partial<PasoPunteros> = {},
  ) => {
    const cumple =
      pares.length === 0 || pares.some(([p, q]) => p >= i && q <= j);
    pasos.push({
      fase,
      a,
      k,
      i,
      j,
      cumple,
      datos: [
        { nombre: "k", valor: String(k) },
        {
          nombre: "a[i] + a[j]",
          valor: i < j ? `${a[i]} + ${a[j]} = ${a[i]! + a[j]!}` : "—",
          activa: fase === "mira",
        },
        {
          nombre: "¿El par sigue dentro?",
          valor: pares.length === 0 ? "No hay par" : siNo(cumple),
          activa: !cumple,
        },
      ],
      texto,
      ...extra,
    });
  };

  foto(
    "inicio",
    `i en el menor y j en el mayor. Busca dos valores que sumen ${k}.`,
  );
  let porPreguntar = preguntar ? 2 : 0;
  let visto = 0;
  while (i < j) {
    const suma = a[i]! + a[j]!;
    const cuestion =
      suma !== k &&
      porPreguntar > 0 &&
      (Math.sign(suma - k) !== visto || visto === 0);
    if (cuestion) {
      porPreguntar -= 1;
      visto = Math.sign(suma - k);
    }
    foto(
      "mira",
      suma === k
        ? `${a[i]} + ${a[j]} = ${k}.`
        : `${a[i]} + ${a[j]} = ${suma}, ${suma < k ? "menos" : "más"} que ${k}.`,
      {
        suma,
        ...(cuestion
          ? {
              pregunta: {
                texto: `La suma es ${suma} y buscas ${k}. ¿Qué puntero se mueve?`,
                opciones: ["i avanza", "j retrocede"],
                respuesta: suma < k ? "i avanza" : "j retrocede",
                pista:
                  suma < k
                    ? "Hay que subir la suma: ¿qué lado da valores mayores?"
                    : "Hay que bajar la suma: ¿qué lado da valores menores?",
              },
            }
          : {}),
      },
    );
    if (suma === k) {
      foto("halla", `El par es (${i}, ${j}).`, { suma, par: [i, j] });
      return pasos;
    }
    if (suma < k) {
      const deja = a[i]!;
      const mayor = a[j]!;
      i += 1;
      foto(
        "sube",
        razones
          ? `El ${deja} con el mayor que queda, ${mayor}, no llega. Con los demás, que son menores, tampoco: toda la fila del ${deja} queda fuera.`
          : `Hace falta más: i avanza a ${a[i]}.`,
      );
    } else {
      const deja = a[j]!;
      const menor = a[i]!;
      j -= 1;
      foto(
        "baja",
        razones
          ? `El ${deja} con el menor que queda, ${menor}, ya se pasa. Con los demás, que son mayores, se pasa más: toda la columna del ${deja} queda fuera.`
          : `Sobra: j retrocede a ${a[j]}.`,
      );
    }
  }
  foto(
    "nada",
    pares.length === 0
      ? `Los punteros se cruzaron: ningún par suma ${k}.`
      : `Los punteros se cruzaron sin hallarlo, y el par (${pares[0]![0]}, ${pares[0]![1]}) existía. Sin orden, descartar no es seguro.`,
  );
  return pasos;
}

export function trazarPosiciones(
  a: readonly number[],
  k: number,
): PasoPunteros[] {
  const origen = a
    .map((v, p) => ({ v, p }))
    .sort((x, y) => x.v - y.v || x.p - y.p)
    .map((x) => x.p);
  const ordenado = origen.map((p) => a[p]!);
  const pasos = trazarPunteros(ordenado, k, { preguntar: false });
  const final = pasos.at(-1)!;
  const original = final.par
    ? [origen[final.par[0]]!, origen[final.par[1]]!].sort((p, q) => p - q)
    : undefined;
  const cerca = pasos.at(-2);
  const conPregunta =
    original && final.par && String(final.par) !== String(original);
  return [
    {
      ...pasos[0]!,
      a,
      origen: a.map((_, p) => p),
      i: -1,
      j: -1,
      fase: "ordena",
      datos: [{ nombre: "k", valor: String(k) }],
      texto:
        "Sin orden, dos punteros no sirven. Cada valor lleva debajo su posición original.",
    },
    ...pasos.map((p) => {
      const ultimo = p === final;
      return {
        ...p,
        origen,
        ...(p === pasos[0]
          ? {
              texto: `Ordenar mueve los valores. Las posiciones de arriba ya no son las del array que te dieron.`,
            }
          : {}),
        ...(conPregunta && p === cerca
          ? {
              pregunta: {
                texto: `El par está en las casillas (${final.par![0]}, ${final.par![1]}) del array ordenado. ¿Qué posiciones debes devolver?`,
                opciones: [
                  `(${final.par![0]}, ${final.par![1]})`,
                  `(${original![0]}, ${original![1]})`,
                ],
                respuesta: `(${original![0]}, ${original![1]})`,
                pista:
                  "Te piden posiciones del array que te dieron: están debajo de cada valor.",
              },
            }
          : {}),
        ...(ultimo && original
          ? {
              texto: `En el array ordenado son (${final.par![0]}, ${final.par![1]}), y en el que te dieron, (${original[0]}, ${original[1]}). Solo se puede responder porque se guardó la posición de cada valor.`,
            }
          : {}),
      };
    }),
  ];
}

export type ModoSumas = "contador" | "conjunto" | "sin-cero";
export type FaseSumas = "inicio" | "suma" | "cuenta" | "tramo" | "fin";

export interface PasoSumas extends PasoDeEscena {
  fase: FaseSumas;
  a: readonly number[];
  k: number;
  sumas: readonly number[];
  q: number;
  s: number;
  busca?: number;
  hallados: readonly number[];
  tramos: readonly (readonly [number, number])[];
  total: number;
  renglones: readonly Renglon[];
  marcado?: readonly [number, number];
  datos: readonly DatoEscena[];
}

export function contarTramos(a: readonly number[], k: number) {
  let total = 0;
  for (let p = 0; p < a.length; p++) {
    let s = 0;
    for (let q = p; q < a.length; q++) {
      s += a[q]!;
      if (s === k) total += 1;
    }
  }
  return total;
}

const acumular = (a: readonly number[]) => {
  const sumas = [0];
  for (const x of a) sumas.push(sumas.at(-1)! + x);
  return sumas;
};

export function trazarEscalera(a: readonly number[], k: number): PasoSumas[] {
  const sumas = acumular(a);
  const pasos: PasoSumas[] = [];
  const foto = (
    fase: FaseSumas,
    q: number,
    texto: string,
    extra: Partial<PasoSumas> = {},
  ) =>
    pasos.push({
      fase,
      a,
      k,
      sumas,
      q,
      s: sumas[q]!,
      hallados: [],
      tramos: [],
      total: 0,
      renglones: [],
      datos: [
        { nombre: "q", valor: String(q) },
        { nombre: "s[q]", valor: num(sumas[q]!), activa: fase === "suma" },
      ],
      texto,
      ...extra,
    });
  const leer = (p: number, q: number) =>
    `El tramo ${a.slice(p, q).map(num).join(" + ")} vale ${num(sumas[q]! - sumas[p]!)}, y s[${q}] − s[${p}] = ${num(sumas[q]!)} − ${num(sumas[p]!)}: lo mismo.`;

  foto(
    "inicio",
    0,
    "s[0] = 0: la suma de cero valores. Es el punto de partida.",
  );
  a.forEach((x, i) =>
    foto(
      "suma",
      i + 1,
      `s[${i + 1}] = ${num(sumas[i]!)} + ${x < 0 ? `(${num(x)})` : x} = ${num(sumas[i + 1]!)}.`,
    ),
  );
  const n = a.length;
  if (n >= 3) {
    foto("tramo", n, leer(1, 3), { marcado: [1, 3] });
    const p = n - 2;
    const dif = sumas[n]! - sumas[p]!;
    foto(
      "tramo",
      n,
      `Sin sumar nada: ¿cuánto vale el tramo de la posición ${p} a la ${n - 1}?`,
      {
        marcado: [p, n],
        pregunta: {
          texto: `s[${n}] = ${num(sumas[n]!)} y s[${p}] = ${num(sumas[p]!)}. ¿Cuánto suma ese tramo?`,
          opciones: numeros(
            unicos([dif, sumas[n]! + sumas[p]!, sumas[n]!]),
          ).map(num),
          respuesta: num(dif),
          pista: "Un tramo es la resta de dos sumas acumuladas.",
        },
      },
    );
    foto("tramo", n, leer(p, n), { marcado: [p, n] });
  }
  foto(
    "fin",
    n,
    "Toca dos puntos de la escalera: el tramo entre ellos vale la diferencia de sus alturas. Un tramo suma k cuando esa diferencia es k.",
  );
  return pasos;
}

export function trazarSumas(
  a: readonly number[],
  k: number,
  { modo = "contador" }: { modo?: ModoSumas } = {},
): PasoSumas[] {
  const sumas = acumular(a);
  const pasos: PasoSumas[] = [];
  const vistas = new Map<number, number[]>();
  if (modo !== "sin-cero") vistas.set(0, [0]);
  const tramos: [number, number][] = [];
  let total = 0;
  let preguntado = false;
  const renglones = () =>
    [...vistas].map(([clave, p]) => ({
      clave,
      dato: modo === "conjunto" ? 1 : p.length,
    }));
  const foto = (
    fase: FaseSumas,
    q: number,
    texto: string,
    extra: Partial<PasoSumas> = {},
  ) =>
    pasos.push({
      fase,
      a,
      k,
      sumas,
      q,
      s: sumas[q]!,
      hallados: [],
      tramos: [...tramos],
      total,
      renglones: renglones(),
      datos: [
        { nombre: "k", valor: String(k) },
        { nombre: "s", valor: num(sumas[q]!), activa: fase === "suma" },
        {
          nombre: "Busca s − k",
          valor: extra.busca === undefined ? "—" : num(extra.busca),
          activa: extra.busca !== undefined,
        },
        { nombre: "total", valor: String(total), activa: fase === "cuenta" },
      ],
      texto,
      ...extra,
    });

  foto(
    "inicio",
    0,
    modo === "sin-cero"
      ? "La tabla empieza vacía: falta la línea veces[0] ← 1."
      : "veces[0] = 1: la suma vacía ya se vio una vez.",
  );
  a.forEach((x, i) => {
    const q = i + 1;
    const s = sumas[q]!;
    const busca = s - k;
    const previos = vistas.get(busca) ?? [];
    const hallados = modo === "conjunto" ? previos.slice(0, 1) : previos;
    const cuestion = !preguntado && modo === "contador" && hallados.length >= 2;
    if (cuestion) preguntado = true;
    foto(
      "suma",
      q,
      `Lee el ${num(x)}: s = ${num(s)}. Un tramo que acabe aquí suma ${k} si antes hubo una suma ${num(busca)}.`,
      {
        busca,
        ...(cuestion
          ? {
              pregunta: {
                texto: `La línea marca la altura ${num(busca)}. ¿Cuántos tramos que acaban aquí suman ${k}?`,
                opciones: numeros(
                  unicos([1, hallados.length, hallados.length + 1]),
                ).map(String),
                respuesta: String(hallados.length),
                pista: `Cada vez que la suma pasó por ${num(busca)} empieza un tramo distinto.`,
              },
            }
          : {}),
      },
    );
    total += hallados.length;
    for (const p of hallados) tramos.push([p, q]);
    const lista = vistas.get(s);
    if (lista) lista.push(q);
    else vistas.set(s, [q]);
    foto(
      "cuenta",
      q,
      previos.length === 0
        ? `La suma ${num(busca)} no ha salido: ningún tramo acaba aquí. Anota s = ${num(s)}.`
        : modo === "conjunto" && previos.length > 1
          ? `Un conjunto solo sabe que el ${num(busca)} salió, no cuántas veces: cuenta 1 y pierde ${previos.length - 1}.`
          : `La suma ${num(busca)} salió ${veces(previos.length, "vez", "veces")}: ${veces(hallados.length, "tramo acaba", "tramos acaban")} aquí. total = ${total}, y anota s = ${num(s)}.`,
      { busca, hallados: [...hallados] },
    );
  });
  const real = contarTramos(a, k);
  foto(
    "fin",
    a.length,
    total === real
      ? `Son ${veces(total, "tramo", "tramos")} que suman ${k}, con dos consultas por valor.`
      : `Cuenta ${total}, y hay ${real}. ${modo === "conjunto" ? "Un conjunto no sabe cuántas veces salió una suma." : "Sin veces[0], los tramos que empiezan en la posición 0 no se cuentan."}`,
  );
  return pasos;
}

export interface SerieFactura {
  nombre: string;
  valores: readonly (number | null)[];
  tono?: "heroe" | "base" | "referencia";
}

export interface PasoFactura extends PasoDeEscena {
  forma: "linea" | "barras";
  marcas: readonly string[];
  ejeX: string;
  ejeY: string;
  series: readonly SerieFactura[];
  log?: boolean;
  hasta: number;
  datos: readonly DatoEscena[];
  lineas: readonly number[];
  clave: string;
}

const CARGA = 0.75;
const CAPACIDAD = 8;
const dos = (v: number) =>
  v.toLocaleString("es", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });

export interface Rehash {
  claves: number;
  capacidad: number;
  reinserciones: number;
}

export function correrRehash(n: number, reservar = false) {
  let capacidad = CAPACIDAD;
  if (reservar) while (n / capacidad > CARGA) capacidad *= 2;
  let llaves = new Int32Array(capacidad);
  let usada = new Uint8Array(capacidad);
  let claves = 0;
  let reinserciones = 0;
  const rehashes: Rehash[] = [];
  const poner = (t: Int32Array, u: Uint8Array, llave: number) => {
    let c = (llave >>> 0) % t.length;
    while (u[c]) c = c + 1 === t.length ? 0 : c + 1;
    t[c] = llave;
    u[c] = 1;
  };
  for (let k = 0; k < n; k++) {
    if ((claves + 1) / capacidad > CARGA) {
      capacidad *= 2;
      const nuevas = new Int32Array(capacidad);
      const nuevaUsada = new Uint8Array(capacidad);
      for (let c = 0; c < llaves.length; c++)
        if (usada[c]) poner(nuevas, nuevaUsada, llaves[c]!);
      rehashes.push({ claves, capacidad, reinserciones: claves });
      reinserciones += claves;
      llaves = nuevas;
      usada = nuevaUsada;
    }
    poner(llaves, usada, Math.imul(k, 0x9e3779b1));
    claves += 1;
  }
  return { rehashes, reinserciones, escrituras: n + reinserciones };
}

const CODIGO_REHASH_POR = [1, 2];

export function trazarRehash(n: number, reservar = false): PasoFactura[] {
  const r = correrRehash(n, reservar);
  const clave = `rehash-${n}-${reservar}`;
  const marcas = r.rehashes.length
    ? r.rehashes.map((x) => cifra(x.claves))
    : ["sin rehash"];
  const este = r.rehashes.length ? r.rehashes.map((x) => x.reinserciones) : [0];
  let suma = 0;
  const acumulado = este.map((v) => (suma += v));
  const base = {
    forma: "barras" as const,
    marcas,
    ejeX: "Claves que tenía la tabla al crecer",
    ejeY: "Reinserciones",
    series: [
      { nombre: "Este rehash", valores: este, tono: "heroe" as const },
      { nombre: "Suma hasta aquí", valores: acumulado, tono: "base" as const },
    ],
    clave,
  };
  const datos = (k: number) => {
    const v = r.rehashes[k - 1];
    return [
      { nombre: "Capacidad", valor: cifra(v?.capacidad ?? (reservar ? 0 : 8)) },
      {
        nombre: "Este rehash",
        valor: cifra(v?.reinserciones ?? 0),
        activa: Boolean(v),
      },
      { nombre: "Suma", valor: cifra(acumulado[k - 1] ?? 0) },
    ];
  };
  const cierre = {
    ...base,
    hasta: marcas.length,
    lineas: [],
    datos: [
      { nombre: "Reinserciones", valor: cifra(r.reinserciones) },
      { nombre: "Escrituras", valor: cifra(r.escrituras), activa: true },
      { nombre: "Por clave", valor: dos(r.escrituras / n) },
    ],
    texto: r.rehashes.length
      ? `${cifra(r.reinserciones)} reinserciones más ${cifra(n)} inserciones: ${cifra(r.escrituras)} escrituras, ${dos(r.escrituras / n)} por clave. La última inserción cara tocó ${cifra(r.rehashes.at(-1)!.claves)} claves.`
      : `Sin un solo rehash: ${cifra(n)} escrituras, 1 por clave.${reservar ? " Reservar pide saber cuántos valores distintos habrá." : ""}`,
  };
  if (r.rehashes.length === 0) return [cierre];
  const pasos: PasoFactura[] = [
    {
      ...base,
      hasta: 0,
      lineas: [],
      datos: datos(0),
      texto: `Capacidad ${CAPACIDAD}, y un límite de 0,75 para el factor de carga. Vas a meter ${cifra(n)} claves distintas.`,
    },
  ];
  r.rehashes.forEach((x, k) => {
    const anterior = r.rehashes[k - 1];
    if (k === 0)
      pasos.push({
        ...base,
        hasta: 0,
        lineas: CODIGO_REHASH_POR,
        datos: datos(0),
        texto: "Seis claves caben: 6 / 8 = 0,75. La séptima no.",
      });
    if (k === 3)
      pasos.push({
        ...base,
        hasta: k,
        lineas: CODIGO_REHASH_POR,
        datos: datos(k),
        texto: `El último rehash movió ${cifra(anterior!.claves)} claves.`,
        pregunta: {
          texto: `Cada rehash duplica la capacidad. Si el último movió ${anterior!.reinserciones}, ¿cuántas moverá el siguiente?`,
          opciones: [
            anterior!.reinserciones + 6,
            x.reinserciones,
            anterior!.reinserciones * 4,
          ].map(String),
          respuesta: String(x.reinserciones),
          pista:
            "La tabla crece cuando se llena: tiene el doble de claves que la vez anterior.",
        },
      });
    pasos.push({
      ...base,
      hasta: k + 1,
      lineas: CODIGO_REHASH_POR,
      datos: datos(k + 1),
      texto: `Con ${cifra(x.claves)} claves pide ${cifra(x.capacidad)} casillas y reinserta las ${cifra(x.claves)}. La suma va en ${cifra(acumulado[k]!)}: menos del doble de este rehash.`,
    });
  });
  pasos.push(cierre);
  return pasos;
}

const TAMANOS = [1000, 10_000, 100_000, 1_000_000];

export function trazarPorClave(): PasoFactura[] {
  const filas = TAMANOS.map((n) => {
    const r = correrRehash(n);
    return { n, ...r, porClave: r.escrituras / n };
  });
  const base = {
    forma: "barras" as const,
    marcas: filas.map((f) => cifra(f.n)),
    ejeX: "Claves distintas",
    ejeY: "Escrituras por clave",
    series: [
      {
        nombre: "Escrituras por clave",
        valores: filas.map((f) => Number(f.porClave.toFixed(2))),
        tono: "heroe" as const,
      },
    ],
    clave: "por-clave",
    lineas: [],
  };
  const datos = (f: (typeof filas)[number]) => [
    { nombre: "Claves", valor: cifra(f.n) },
    { nombre: "Reinserciones", valor: cifra(f.reinserciones) },
    { nombre: "Por clave", valor: dos(f.porClave), activa: true },
  ];
  const ultima = filas.length - 1;
  const pasos: PasoFactura[] = filas.slice(0, ultima).map((f, k) => ({
    ...base,
    hasta: k + 1,
    datos: datos(f),
    texto: `${cifra(f.n)} claves: ${cifra(f.escrituras)} escrituras, ${dos(f.porClave)} por clave.`,
  }));
  const f = filas[ultima]!;
  pasos.push(
    {
      ...base,
      hasta: ultima,
      datos: datos(filas[ultima - 1]!),
      texto: "Ahora un millón de claves.",
      pregunta: {
        texto: "Con un millón de claves, ¿cuántas escrituras por clave?",
        opciones: ["Unas 3", "Unas 20", "Unas 1000"],
        respuesta: "Unas 3",
        pista:
          "El último rehash mueve menos de n claves, y la suma es menos del doble: menos de 3n en total.",
      },
    },
    {
      ...base,
      hasta: ultima + 1,
      datos: datos(f),
      texto: `Con un millón son ${cifra(f.reinserciones)} reinserciones más el millón: ${dos(f.porClave)} por clave. No crece con n.`,
    },
  );
  return pasos;
}

export function cotaOrdenar(n: number) {
  if (n < 2) return 0;
  const niveles = Math.ceil(Math.log2(n));
  return n * niveles - 2 ** niveles + 1;
}

export function ordenarContando(a: readonly number[]) {
  let origen = Float64Array.from(a);
  let destino = new Float64Array(a.length);
  let comparaciones = 0;
  const n = a.length;
  for (let ancho = 1; ancho < n; ancho *= 2) {
    for (let lo = 0; lo < n; lo += 2 * ancho) {
      const mid = Math.min(lo + ancho, n);
      const hi = Math.min(lo + 2 * ancho, n);
      let x = lo;
      let y = mid;
      for (let k = lo; k < hi; k++) {
        if (x < mid && y < hi) {
          comparaciones += 1;
          destino[k] = origen[x]! <= origen[y]! ? origen[x++]! : origen[y++]!;
        } else destino[k] = x < mid ? origen[x++]! : origen[y++]!;
      }
    }
    [origen, destino] = [destino, origen];
  }
  return { ordenado: [...origen], comparaciones };
}

function lecturas(n: number, d: number, semilla: number) {
  const dado = dados(semilla);
  const a = Array.from({ length: n }, (_, k) => (k < d ? k : dado(d)));
  for (let k = n - 1; k > 0; k--) {
    const j = dado(k + 1);
    [a[k], a[j]] = [a[j]!, a[k]!];
  }
  return a;
}

export interface Eleccion {
  n: number;
  distintos: number;
  ordenada: boolean;
  tabla: { consultas: number; final: number; total: number };
  ordenar: {
    comparaciones: number;
    cota: number;
    agrupar: number;
    total: number;
  };
  gana: "tabla" | "ordenar";
  empate: boolean;
}

export function medirEleccion(
  n: number,
  distintos: number,
  ordenada: boolean,
  semilla = 41,
): Eleccion {
  const a = lecturas(n, distintos, semilla);
  const { comparaciones } = ordenarContando(a);
  const final = ordenada ? ordenarContando(unicos(a)).comparaciones : 0;
  const agrupar = n - 1;
  const tabla = n + final;
  const ordenar = comparaciones + agrupar;
  const empate = Math.abs(tabla - ordenar) <= 0.2 * Math.max(tabla, ordenar);
  return {
    n,
    distintos,
    ordenada,
    tabla: { consultas: n, final, total: tabla },
    ordenar: { comparaciones, cota: cotaOrdenar(n), agrupar, total: ordenar },
    gana: empate || ordenar < tabla ? "ordenar" : "tabla",
    empate,
  };
}

function pasoEleccion(
  m: Eleccion,
  mostrar: boolean,
  extra: Partial<PasoFactura> = {},
): PasoFactura {
  const salida = m.ordenada ? "de menor a mayor" : "en cualquier orden";
  const veredicto = m.empate
    ? `Las cuentas casi empatan: ${cifra(m.tabla.total)} contra ${cifra(m.ordenar.total)}. Decide la memoria: la tabla gasta ${cifra(m.distintos)} casillas y ordenar en el sitio, ninguna. Conviene ordenar.`
    : m.gana === "tabla"
      ? `La tabla: ${cifra(m.tabla.total)} operaciones contra ${cifra(m.ordenar.total)}.`
      : `Ordenar: ${cifra(m.ordenar.total)} operaciones contra ${cifra(m.tabla.total)}.`;
  return {
    forma: "barras",
    marcas: ["Tabla", "Ordenar"],
    ejeX: `${cifra(m.n)} lecturas, ${cifra(m.distintos)} distintos`,
    ejeY: "Operaciones",
    series: [
      {
        nombre: "Recorrer",
        valores: [m.tabla.consultas, m.ordenar.agrupar],
        tono: "base",
      },
      {
        nombre: "Ordenar",
        valores: [m.tabla.final, m.ordenar.comparaciones],
        tono: "heroe",
      },
    ],
    hasta: mostrar ? 2 : 0,
    lineas: [],
    clave: `elegir-${m.n}-${m.distintos}-${m.ordenada}`,
    datos: [
      {
        nombre: "Tabla",
        valor: mostrar ? cifra(m.tabla.total) : "·",
        activa: mostrar && m.gana === "tabla",
      },
      {
        nombre: "Ordenar",
        valor: mostrar ? cifra(m.ordenar.total) : "·",
        activa: mostrar && m.gana === "ordenar",
      },
      { nombre: "Tope de ordenar", valor: cifra(m.ordenar.cota) },
    ],
    texto: `Salida ${salida}. ${veredicto}`,
    ...extra,
  };
}

export const pasoDeEleccion = (m: Eleccion) => pasoEleccion(m, true);

export function trazarElegir(): PasoFactura[] {
  const casos = [
    {
      m: medirEleccion(200_000, 500, false),
      nombre:
        "200 000 lecturas, 500 valores distintos, salida en cualquier orden.",
    },
    {
      m: medirEleccion(3000, 2990, true),
      nombre: "3000 valores casi todos distintos, salida de menor a mayor.",
    },
  ];
  return casos.flatMap(({ m, nombre }) => [
    pasoEleccion(m, false, {
      texto: nombre,
      pregunta: {
        texto: `${nombre} ¿Qué conviene?`,
        opciones: ["La tabla", "Ordenar"],
        respuesta: m.gana === "tabla" ? "La tabla" : "Ordenar",
        pista: m.ordenada
          ? "Si la salida pide orden, la tabla tiene que ordenar sus claves al final, y además gasta memoria."
          : "Con pocos distintos y sin pedir orden, ordenar paga por algo que nadie pidió.",
      },
    }),
    pasoEleccion(m, true),
  ]);
}

export type EntradaBucles = "todos" | "miles" | "pocos";

const MARCAS_BUCLES = [125, 250, 500, 1000, 2000, 4000, 8000];
const DISTINTOS: Record<EntradaBucles, (n: number) => number> = {
  todos: (n) => n,
  miles: (n) => Math.min(n, 500),
  pocos: (n) => Math.min(n, 10),
};

export function trazarBucles(entrada: EntradaBucles): PasoFactura[] {
  const filas = MARCAS_BUCLES.map((n) => ({
    n,
    lento: contarLento(lecturas(n, DISTINTOS[entrada](n), 23)),
    tabla: n,
  }));
  const base = {
    forma: "linea" as const,
    marcas: filas.map((f) => cifra(f.n)),
    ejeX: "n, lecturas",
    ejeY: "Operaciones",
    log: true,
    series: [
      {
        nombre: "Lista",
        valores: filas.map((f) => f.lento),
        tono: "heroe" as const,
      },
      {
        nombre: "Tabla",
        valores: filas.map((f) => f.tabla),
        tono: "base" as const,
      },
    ],
    clave: `bucles-${entrada}`,
  };
  const datos = (k: number) => {
    const f = filas[k - 1];
    return [
      { nombre: "n", valor: f ? cifra(f.n) : "—" },
      {
        nombre: "Comparaciones con lista",
        valor: f ? cifra(f.lento) : "—",
        activa: true,
      },
      { nombre: "Consultas con tabla", valor: f ? cifra(f.tabla) : "—" },
    ];
  };
  const previo = filas.at(-2)!;
  const ultimo = filas.at(-1)!;
  const veces2 = Math.round(ultimo.lento / previo.lento);
  const millon = (1_000_000 * 999_999) / 2;
  const pasos: PasoFactura[] = filas.map((f, k) => ({
    ...base,
    hasta: k + 1,
    lineas: [],
    datos: datos(k + 1),
    texto: `${cifra(f.n)} lecturas: ${cifra(f.lento)} comparaciones contra ${cifra(f.tabla)} consultas.`,
    ...(k === filas.length - 1
      ? {
          hasta: k,
          datos: datos(k),
          texto: "n se duplica una vez más.",
          ...(entrada === "todos"
            ? {
                pregunta: {
                  texto: `De ${cifra(previo.n)} a ${cifra(ultimo.n)} lecturas: ¿cuántas veces más comparaciones?`,
                  opciones: ["2 veces", "4 veces", "8 veces"],
                  respuesta: `${veces2} veces`,
                  pista:
                    "La lista crece mientras se recorre: el doble de lecturas contra una lista del doble.",
                },
              }
            : {}),
        }
      : {}),
  }));
  pasos.push({
    ...base,
    hasta: filas.length,
    lineas: [],
    datos: datos(filas.length),
    texto:
      entrada === "todos"
        ? `Medido hasta ${cifra(ultimo.n)}: siempre n(n − 1)/2. Con un millón de lecturas la cuenta da ${cifra(millon)} comparaciones, contra un millón de consultas.`
        : `Con pocos valores distintos, la lista se queda corta y el bucle escondido casi no se nota. El peligro son los datos con muchos distintos.`,
  });
  return pasos;
}

export type Claves = "atacante" | "comunes";

const PASO_ATAQUE = 2 ** 20;
const SEMILLA = 0x51ed2701;

function mezclar(k: number) {
  let h = Math.floor(k / 2 ** 32) ^ (k >>> 0) ^ SEMILLA;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

const medidas = new Map<
  string,
  { comparaciones: number; mayorCadena: number }
>();

export function correrAtaque(n: number, claves: Claves, semilla: boolean) {
  const llave = `${n}-${claves}-${semilla}`;
  const hecha = medidas.get(llave);
  if (hecha) return hecha;
  const hash = semilla ? mezclar : (k: number) => k;
  const valores = new Float64Array(n);
  const siguiente = new Int32Array(n);
  let m = CAPACIDAD;
  let cabezas = new Int32Array(m).fill(-1);
  let comparaciones = 0;
  for (let k = 0; k < n; k++) {
    if ((k + 1) / m > CARGA) {
      m *= 2;
      cabezas = new Int32Array(m).fill(-1);
      for (let v = 0; v < k; v++) {
        const c = hash(valores[v]!) % m;
        siguiente[v] = cabezas[c]!;
        cabezas[c] = v;
      }
    }
    const clave =
      claves === "atacante"
        ? (k + 1) * PASO_ATAQUE
        : Math.imul(k + 1, 0x9e3779b1) >>> 0;
    const c = hash(clave) % m;
    for (let v = cabezas[c]!; v >= 0; v = siguiente[v]!) {
      comparaciones += 1;
      if (valores[v] === clave) break;
    }
    valores[k] = clave;
    siguiente[k] = cabezas[c]!;
    cabezas[c] = k;
  }
  const largos = new Int32Array(m);
  for (let k = 0; k < n; k++) largos[hash(valores[k]!) % m]! += 1;
  let mayorCadena = 0;
  for (const l of largos) if (l > mayorCadena) mayorCadena = l;
  const medida = { comparaciones, mayorCadena };
  medidas.set(llave, medida);
  return medida;
}

const MARCAS_ATAQUE = [1250, 2500, 5000, 10_000, 20_000];

export function trazarAtaque(semilla: boolean): PasoFactura[] {
  const filas = MARCAS_ATAQUE.map((n) => ({
    n,
    ataque: correrAtaque(n, "atacante", semilla),
    comunes: correrAtaque(n, "comunes", semilla),
  }));
  const base = {
    forma: "linea" as const,
    marcas: filas.map((f) => cifra(f.n)),
    ejeX: "n, claves insertadas",
    ejeY: "Comparaciones",
    log: true,
    series: [
      {
        nombre: "Claves del atacante",
        valores: filas.map((f) => f.ataque.comparaciones),
        tono: "heroe" as const,
      },
      {
        nombre: "Claves comunes",
        valores: filas.map((f) => f.comunes.comparaciones),
        tono: "base" as const,
      },
    ],
    clave: `ataque-${semilla}`,
    lineas: [],
  };
  const datos = (k: number) => {
    const f = filas[k - 1];
    return [
      { nombre: "Claves", valor: f ? cifra(f.n) : "—" },
      {
        nombre: "Atacante",
        valor: f ? cifra(f.ataque.comparaciones) : "—",
        activa: true,
      },
      { nombre: "Comunes", valor: f ? cifra(f.comunes.comparaciones) : "—" },
      {
        nombre: "Cadena más larga",
        valor: f ? cifra(f.ataque.mayorCadena) : "—",
      },
    ];
  };
  const previo = filas.at(-2)!;
  const ultimo = filas.at(-1)!;
  return [
    ...filas.slice(0, -1).map((f, k) => ({
      ...base,
      hasta: k + 1,
      datos: datos(k + 1),
      texto: semilla
        ? `Las mismas claves, con semilla: ya no se juntan. ${cifra(f.ataque.comparaciones)} comparaciones.`
        : `Múltiplos de ${cifra(PASO_ATAQUE)}: con hash fijo, todos caen en la casilla 0.`,
    })),
    {
      ...base,
      hasta: filas.length - 1,
      datos: datos(filas.length - 1),
      texto: `De ${cifra(previo.n)} a ${cifra(ultimo.n)} claves.`,
      ...(semilla
        ? {}
        : {
            pregunta: {
              texto: `Hay ${cifra(previo.ataque.comparaciones)} comparaciones con ${cifra(previo.n)} claves. Al duplicar las claves, ¿cuántas veces más?`,
              opciones: ["2 veces", "4 veces"],
              respuesta: "4 veces",
              pista: "Cada clave nueva compara con todas las anteriores.",
            },
          }),
    },
    {
      ...base,
      hasta: filas.length,
      datos: datos(filas.length),
      texto: semilla
        ? `${cifra(ultimo.ataque.comparaciones)} comparaciones, y ninguna cadena pasa de ${ultimo.ataque.mayorCadena}. El atacante no sabe dónde cae cada clave.`
        : `${cifra(ultimo.ataque.comparaciones)} comparaciones, y una cadena de ${cifra(ultimo.ataque.mayorCadena)}. Las claves comunes, con la misma tabla: ${cifra(ultimo.comunes.comparaciones)}.`,
    },
  ];
}

export type LecturaObjetivo =
  { ok: true; valores: number[]; k: number } | { ok: false; error: string };

export function leerConObjetivo(
  texto: string,
  limites: Limites,
): LecturaObjetivo {
  const partes = texto.split("/");
  if (partes.length !== 2)
    return {
      ok: false,
      error: "Escribe los valores, una barra y k: 3, 8, 5 / 9.",
    };
  const valores = leerNumeros(partes[0]!, limites);
  if (!valores.ok) return valores;
  const k = leerNumeros(partes[1]!, {
    largoMin: 1,
    largoMax: 1,
    min: -999,
    max: 999,
  });
  if (!k.ok)
    return { ok: false, error: "Después de la barra va un solo número: k." };
  return { ok: true, valores: valores.valores, k: k.valores[0]! };
}
