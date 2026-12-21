import type { PasoDeEscena, Pregunta } from "./alg-pregunta";
import { inversiones } from "./insercion";
import { cifra, lista } from "./merge-sort";

export const esPotenciaDe = (n: number, base: number) => {
  let v = n;
  while (v > 1 && v % base === 0) v /= base;
  return v === 1;
};

const mcd = (a: number, b: number): number => (b === 0 ? a : mcd(b, a % b));

export function fraccion(arriba: number, abajo: number) {
  const d = mcd(arriba, abajo);
  return abajo / d === 1 ? String(arriba / d) : `${arriba / d}/${abajo / d}`;
}

export type AlgoritmoReceta = "merge" | "quick";
export type FaseReceta = "inicio" | "dividir" | "vencer" | "combinar";

export interface PiezaReceta {
  id: number;
  valor: number;
  pos: number;
  grupo: 0 | 1 | 2;
}

export interface PasoReceta extends PasoDeEscena {
  fase: FaseReceta;
  piezas: readonly PiezaReceta[];
  enDividir: number;
  enCombinar: number;
}

interface Valor {
  id: number;
  valor: number;
}

const ordenar = (v: readonly Valor[]) =>
  [...v].sort((x, y) => x.valor - y.valor);

const colocar = (
  ...partes: readonly (readonly [readonly Valor[], 0 | 1 | 2])[]
): PiezaReceta[] => {
  let pos = 0;
  return partes
    .flatMap(([valores, grupo]) =>
      valores.map((v) => ({ ...v, pos: pos++, grupo })),
    )
    .sort((x, y) => x.id - y.id);
};

function mezclarContando(izq: readonly Valor[], der: readonly Valor[]) {
  const salida: Valor[] = [];
  let i = 0;
  let j = 0;
  let comparaciones = 0;
  while (i < izq.length && j < der.length) {
    comparaciones += 1;
    if (der[j]!.valor < izq[i]!.valor) salida.push(der[j++]!);
    else salida.push(izq[i++]!);
  }
  salida.push(...izq.slice(i), ...der.slice(j));
  return { salida, comparaciones };
}

const conIds = (a: readonly number[]): Valor[] =>
  a.map((valor, id) => ({ id, valor }));

export function trazarReceta(
  a: readonly number[],
  algoritmo: AlgoritmoReceta,
): PasoReceta[] {
  const valores = conIds(a);
  const inicio: PasoReceta = {
    fase: "inicio",
    piezas: colocar([valores, 0]),
    enDividir: 0,
    enCombinar: 0,
    texto:
      algoritmo === "merge"
        ? `Merge sort recibe ${lista(a)}. Una sola llamada, con sus tres pasos.`
        : `Quicksort recibe ${lista(a)}. Una sola llamada, con sus tres pasos.`,
  };
  if (algoritmo === "merge") {
    const m = Math.floor(a.length / 2);
    const izq = valores.slice(0, m);
    const der = valores.slice(m);
    const [oi, od] = [ordenar(izq), ordenar(der)];
    const { salida, comparaciones } = mezclarContando(oi, od);
    return [
      inicio,
      {
        fase: "dividir",
        piezas: colocar([izq, 0], [der, 2]),
        enDividir: 0,
        enCombinar: 0,
        texto:
          "Dividir: corta por la mitad, sin mirar los valores. No compara nada.",
      },
      {
        fase: "vencer",
        piezas: colocar([oi, 0], [od, 2]),
        enDividir: 0,
        enCombinar: 0,
        texto:
          "Vencer: cada mitad se ordena con la misma receta. Siguen separadas: falta juntarlas.",
        pregunta: {
          texto: "Cada mitad ya está ordenada. ¿Qué falta para acabar?",
          opciones: ["Mezclarlas comparando", "Nada"],
          respuesta: "Mezclarlas comparando",
          pista: "Lee el array de izquierda a derecha: ¿ya está en orden?",
        },
      },
      {
        fase: "combinar",
        piezas: colocar([salida, 0]),
        enDividir: 0,
        enCombinar: comparaciones,
        texto: `Combinar: la mezcla hace ${comparaciones} comparaciones. Aquí está el trabajo de esta llamada.`,
      },
    ];
  }
  const pivote = valores.at(-1)!;
  const resto = valores.slice(0, -1);
  const menores = resto.filter((v) => v.valor <= pivote.valor);
  const mayores = resto.filter((v) => v.valor > pivote.valor);
  const [om, oM] = [ordenar(menores), ordenar(mayores)];
  const partir = resto.length;
  return [
    inicio,
    {
      fase: "dividir",
      piezas: colocar([menores, 0], [[pivote], 1], [mayores, 2]),
      enDividir: partir,
      enCombinar: 0,
      texto: `Dividir: compara ${partir} valores con el pivote ${pivote.valor} y los reparte a cada lado.`,
    },
    {
      fase: "vencer",
      piezas: colocar([om, 0], [[pivote], 1], [oM, 2]),
      enDividir: partir,
      enCombinar: 0,
      texto:
        "Vencer: cada lado se ordena con la misma receta. El pivote ya está en su sitio.",
      pregunta: {
        texto: "Cada lado ya está ordenado. ¿Qué falta para acabar?",
        opciones: ["Mezclarlos comparando", "Nada"],
        respuesta: "Nada",
        pista: "Lee el array de izquierda a derecha: ¿ya está en orden?",
      },
    },
    {
      fase: "combinar",
      piezas: colocar([om, 0], [[pivote], 0], [oM, 0]),
      enDividir: partir,
      enCombinar: 0,
      texto:
        "Combinar: no hay nada que hacer. El trabajo ya se pagó al dividir.",
    },
  ];
}

export interface PasoTotal extends PasoDeEscena {
  fase: "inicio" | "nivel" | "fin";
  dividir: readonly number[];
  combinar: readonly number[];
  escala: number;
}

export function contarPorNivel(
  a: readonly number[],
  algoritmo: AlgoritmoReceta,
) {
  const dividir: number[] = [];
  const combinar: number[] = [];
  const sumar = (l: number[], nivel: number, v: number) => {
    while (l.length <= nivel) l.push(0);
    l[nivel]! += v;
  };
  const merge = (v: readonly Valor[], nivel: number): Valor[] => {
    if (v.length <= 1) return [...v];
    const m = Math.floor(v.length / 2);
    const { salida, comparaciones } = mezclarContando(
      merge(v.slice(0, m), nivel + 1),
      merge(v.slice(m), nivel + 1),
    );
    sumar(dividir, nivel, 0);
    sumar(combinar, nivel, comparaciones);
    return salida;
  };
  const quick = (v: readonly Valor[], nivel: number): Valor[] => {
    if (v.length <= 1) return [...v];
    const pivote = v.at(-1)!;
    const resto = v.slice(0, -1);
    sumar(dividir, nivel, resto.length);
    sumar(combinar, nivel, 0);
    return [
      ...quick(
        resto.filter((x) => x.valor <= pivote.valor),
        nivel + 1,
      ),
      pivote,
      ...quick(
        resto.filter((x) => x.valor > pivote.valor),
        nivel + 1,
      ),
    ];
  };
  const ordenado = (algoritmo === "merge" ? merge : quick)(conIds(a), 0).map(
    (v) => v.valor,
  );
  return { dividir, combinar, ordenado };
}

const suma = (l: readonly number[]) => l.reduce((s, v) => s + v, 0);

export function trazarTotal(
  a: readonly number[],
  algoritmo: AlgoritmoReceta,
): PasoTotal[] {
  const { dividir, combinar } = contarPorNivel(a, algoritmo);
  const escala = Math.max(1, suma(dividir) + suma(combinar));
  const nombre = algoritmo === "merge" ? "Merge sort" : "Quicksort";
  const pasos: PasoTotal[] = [
    {
      fase: "inicio",
      dividir: [],
      combinar: [],
      escala,
      texto: `${nombre} entero sobre ${lista(a)}: sumamos sus comparaciones, nivel por nivel.`,
    },
  ];
  dividir.forEach((_, nivel) =>
    pasos.push({
      fase: "nivel",
      dividir: dividir.slice(0, nivel + 1),
      combinar: combinar.slice(0, nivel + 1),
      escala,
      texto: `Nivel ${nivel}: ${dividir[nivel]} comparaciones al dividir y ${combinar[nivel]} al combinar.`,
    }),
  );
  pasos.push({
    fase: "fin",
    dividir,
    combinar,
    escala,
    texto:
      algoritmo === "merge"
        ? `Dividir costó 0. Las ${suma(combinar)} comparaciones están en combinar: si olvidas ese paso, olvidas todo.`
        : `Combinar costó 0. Las ${suma(dividir)} comparaciones están en dividir. El trabajo existe siempre: solo cambia de sitio.`,
  });
  return pasos;
}

export type VersionPotencia = "bucle" | "a" | "b";

export interface Pegado {
  lo: number;
  mitad: number;
  hi: number;
}

export function ejecutarPotencia(n: number, version: VersionPotencia) {
  const pegados: Pegado[] = [];
  if (version === "bucle") {
    for (let i = 1; i < n; i++) pegados.push({ lo: 0, mitad: i, hi: i + 1 });
  } else if (version === "a") {
    const potencia = (lo: number, m: number) => {
      if (m === 1) return;
      potencia(lo, m / 2);
      potencia(lo + m / 2, m / 2);
      pegados.push({ lo, mitad: lo + m / 2, hi: lo + m });
    };
    potencia(0, n);
  } else {
    const potencia = (m: number) => {
      if (m === 1) return;
      potencia(m / 2);
      pegados.push({ lo: 0, mitad: m / 2, hi: m });
    };
    potencia(n);
  }
  return { pegados, multiplicaciones: pegados.length };
}

export interface PasoBloques extends PasoDeEscena {
  fase: "inicio" | "multiplica" | "fin";
  n: number;
  version: VersionPotencia;
  bloques: readonly (readonly [number, number])[];
  copias: readonly number[];
  foco?: readonly [number, number];
  multiplicaciones: number;
  porTamano: readonly (readonly [number, number])[];
}

const TOPE_PASO_A_PASO = 16;

const NOMBRE: Record<VersionPotencia, string> = {
  bucle: "El bucle",
  a: "potencia_a",
  b: "potencia_b",
};

function preguntaPotencia(n: number, version: VersionPotencia): Pregunta {
  const niveles = Math.log2(n);
  return version === "a"
    ? {
        texto: `Parte n = ${n} por la mitad en cada llamada. ¿Cuántas multiplicaciones hará en total?`,
        opciones: [niveles, n - 1, n].map(String),
        respuesta: String(n - 1),
        pista:
          "Cada multiplicación pega dos bloques, y hay que acabar con uno solo a partir de todos.",
      }
    : {
        texto: `Ahora hay una sola llamada por nivel. ¿Cuántas multiplicaciones hará con n = ${n}?`,
        opciones: [...new Set([niveles, n / 2, n - 1])].map(String),
        respuesta: String(niveles),
        pista: "Cada multiplicación duplica el bloque. ¿Cuántas veces hasta n?",
      };
}

export function trazarBloques(
  n: number,
  version: VersionPotencia,
  preguntar = true,
): PasoBloques[] {
  const { pegados } = ejecutarPotencia(n, version);
  const bloques = new Map<number, number>(
    Array.from({ length: n }, (_, k) => [k, k + 1]),
  );
  const copias = new Set<number>();
  const porTamano = new Map<number, number>();
  const pasos: PasoBloques[] = [];
  const foto = (
    fase: PasoBloques["fase"],
    texto: string,
    multiplicaciones: number,
    extra: Partial<PasoBloques> = {},
  ) =>
    pasos.push({
      fase,
      n,
      version,
      bloques: [...bloques].sort((x, y) => x[0] - y[0]),
      copias: [...copias],
      multiplicaciones,
      porTamano: [...porTamano].sort((x, y) => x[0] - y[0]),
      texto,
      ...extra,
    });
  const aplicar = (p: Pegado) => {
    for (let k = p.lo + 1; k < p.hi; k++) bloques.delete(k);
    bloques.set(p.lo, p.hi);
    const tam = p.hi - p.lo;
    porTamano.set(tam, (porTamano.get(tam) ?? 0) + 1);
    if (version === "b") for (let k = p.mitad; k < p.hi; k++) copias.add(k);
  };
  foto(
    "inicio",
    version === "bucle"
      ? `Cada casilla es una x. Una multiplicación pega dos bloques. Queremos un bloque de ${n}.`
      : version === "a"
        ? `Cada llamada con n = 1 da una x. Las llamadas devuelven bloques y cada × pega dos.`
        : `La llamada con n = 1 da una x. Las casillas punteadas son las que nadie calculará.`,
    0,
    preguntar && version !== "bucle"
      ? { pregunta: preguntaPotencia(n, version) }
      : {},
  );
  if (n <= TOPE_PASO_A_PASO) {
    pegados.forEach((p, k) => {
      aplicar(p);
      const izq = p.mitad - p.lo;
      const der = p.hi - p.mitad;
      foto(
        "multiplica",
        version === "b"
          ? `h = x^${izq}. h × h no calcula otra vez la derecha: es la misma h. Sale x^${izq + der}.`
          : `x^${izq} × x^${der} = x^${izq + der}.`,
        k + 1,
        { foco: [p.lo, p.hi] },
      );
    });
  } else {
    let hechas = 0;
    const tamanos = new Set(pegados.map((p) => p.hi - p.lo));
    const orden = [...tamanos].sort((x, y) => x - y);
    if (version === "bucle") {
      for (const p of pegados) {
        aplicar(p);
        hechas += 1;
        if (esPotenciaDe(p.hi, 2) || p.hi === n)
          foto(
            "multiplica",
            `El bloque ya mide ${p.hi}: ${hechas} multiplicaciones.`,
            hechas,
            { foco: [p.lo, p.hi] },
          );
      }
    } else {
      for (const tam of orden) {
        const estos = pegados.filter((p) => p.hi - p.lo === tam);
        estos.forEach(aplicar);
        hechas += estos.length;
        foto(
          "multiplica",
          `${estos.length} ${estos.length === 1 ? "bloque" : "bloques"} de ${tam}: ${hechas} multiplicaciones.`,
          hechas,
        );
      }
    }
  }
  const total = pegados.length;
  foto(
    "fin",
    version === "b"
      ? `x^${n} con ${total} multiplicaciones. Cada una duplicó lo que había.`
      : `${NOMBRE[version]} acabó con ${total} multiplicaciones: una menos que casillas.`,
    total,
  );
  return pasos;
}

export interface FilaCarrera {
  version: VersionPotencia;
  nombre: string;
  ficha: string;
  total: number;
}

export interface PasoCarrera extends PasoDeEscena {
  n: number;
  t: number;
  filas: readonly FilaCarrera[];
}

export function trazarCarrera(n: number, preguntar = true): PasoCarrera[] {
  const filas: FilaCarrera[] = [
    {
      version: "bucle",
      nombre: "bucle",
      ficha: "sin partir",
      total: ejecutarPotencia(n, "bucle").multiplicaciones,
    },
    {
      version: "a",
      nombre: "potencia_a",
      ficha: "2 partes de n / 2, combinar 1",
      total: ejecutarPotencia(n, "a").multiplicaciones,
    },
    {
      version: "b",
      nombre: "potencia_b",
      ficha: "1 parte de n / 2, combinar 1",
      total: ejecutarPotencia(n, "b").multiplicaciones,
    },
  ];
  const corta = filas[2]!.total;
  const larga = filas[0]!.total;
  const paso = (
    t: number,
    texto: string,
    extra: Partial<PasoCarrera> = {},
  ) => ({
    n,
    t,
    filas,
    texto,
    ...extra,
  });
  const pasos: PasoCarrera[] = [
    paso(0, `Las tres calculan x^${n}. El reloj cuenta multiplicaciones.`),
  ];
  if (larga === corta) {
    pasos.push(
      paso(larga, `Con n = ${n} las tres hacen ${larga}: no hay qué partir.`),
    );
    return pasos;
  }
  pasos.push(
    paso(
      corta,
      `Tras ${corta} multiplicaciones, potencia_b ya terminó. Las otras dos siguen a la par.`,
      preguntar
        ? {
            pregunta: {
              texto: "Las dos que siguen van a la par. ¿Quién acaba primero?",
              opciones: ["potencia_a", "El bucle", "Empatan"],
              respuesta: "Empatan",
              pista:
                "Cuenta cuántos bloques hay que pegar para tener uno solo.",
            },
          }
        : {},
    ),
  );
  pasos.push(
    paso(
      larga,
      `El bucle y potencia_a acaban empatados en ${larga}. Partir en dos no ahorró nada. Quitar una parte, sí.`,
    ),
  );
  return pasos;
}

export function rangos(a: readonly number[]) {
  const orden = a.map((v, k) => [v, k] as const);
  orden.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const rango = new Array<number>(a.length);
  orden.forEach(([, k], r) => (rango[k] = r));
  return rango;
}

export const cruzan = (rango: readonly number[], i: number, j: number) =>
  i < j && rango[i]! > rango[j]!;

export interface PasoHilos extends PasoDeEscena {
  fase: "inicio" | "mira" | "fin";
  a: readonly number[];
  mirando?: number;
  visibles: readonly (readonly [number, number])[];
  foco: readonly (readonly [number, number])[];
  pares: number;
}

export function trazarHilos(
  a: readonly number[],
  preguntarEn?: number,
): PasoHilos[] {
  const todas = inversiones(a);
  const n = a.length;
  const pasos: PasoHilos[] = [
    {
      fase: "inicio",
      a,
      visibles: [],
      foco: [],
      pares: 0,
      texto: `Arriba, el orden de la primera persona. Abajo, el de la segunda. Cada hilo une la misma película.`,
    },
  ];
  let pares = 0;
  const hallados: (readonly [number, number])[] = [];
  for (let i = 0; i < n - 1; i++) {
    const suyos = todas.filter(([x]) => x === i);
    pares += n - 1 - i;
    const antes = [...hallados];
    hallados.push(...suyos);
    const quienes = suyos.map(([, y]) => a[y]!).join(", ");
    pasos.push({
      fase: "mira",
      a,
      mirando: i,
      visibles: [...hallados],
      foco: suyos,
      pares,
      texto:
        suyos.length === 0
          ? `El ${a[i]} va antes que los ${n - 1 - i} que le siguen, y ninguno es menor: su hilo no cruza con ellos.`
          : `El ${a[i]} va antes que ${quienes}, y es mayor: ${suyos.length} ${suyos.length === 1 ? "cruce" : "cruces"}.`,
    });
    if (i === preguntarEn) {
      const correcta = suyos.length;
      const ultimo = pasos.at(-1)!;
      ultimo.visibles = antes;
      ultimo.foco = [];
      ultimo.texto = "Míralo en la fila de abajo.";
      ultimo.pregunta = {
        texto: `Sigue el hilo del ${a[i]} hacia abajo. ¿Con cuántos de los que van después cruza?`,
        opciones: [
          ...new Set([correcta, correcta + 1, Math.max(0, correcta - 1)]),
        ]
          .sort((x, y) => x - y)
          .map(String),
        respuesta: String(correcta),
        pista: `Cuenta, a la derecha del ${a[i]} en la fila de abajo, los valores menores que él.`,
      };
      pasos.push({
        fase: "mira",
        a,
        mirando: i,
        visibles: [...hallados],
        foco: suyos,
        pares,
        texto: `Son ${correcta}: los valores menores que van después.`,
      });
    }
  }
  pasos.push({
    fase: "fin",
    a,
    visibles: hallados,
    foco: [],
    pares,
    texto:
      todas.length === 0
        ? `0 cruces: están de acuerdo en todo.`
        : `${todas.length} cruces tras mirar ${pares} pares: cada cruce es un par de películas en el que no coinciden.`,
  });
  return pasos;
}

export type ClaseInversion = "izq" | "der" | "cruzada";

export const claseDe = (m: number, i: number, j: number): ClaseInversion =>
  j < m ? "izq" : i >= m ? "der" : "cruzada";

export interface PasoClases extends PasoHilos {
  clase?: ClaseInversion;
  cuentas: Record<ClaseInversion, number>;
}

export function trazarClases(a: readonly number[]): PasoClases[] {
  const m = Math.floor(a.length / 2);
  const todas = inversiones(a);
  const de = (c: ClaseInversion) =>
    todas.filter(([i, j]) => claseDe(m, i, j) === c);
  const cuentas = { izq: 0, der: 0, cruzada: 0 };
  const pasos: PasoClases[] = [
    {
      fase: "inicio",
      a,
      visibles: [],
      foco: [],
      pares: 0,
      cuentas: { ...cuentas },
      texto: `Partimos la fila de abajo en dos. Cada cruce une dos posiciones: ¿dónde está cada una?`,
    },
  ];
  const visibles: (readonly [number, number])[] = [];
  const texto: Record<ClaseInversion, (k: number) => string> = {
    izq: (k) =>
      `${k} con las dos posiciones en la mitad izquierda. Eso lo resuelve la recursión.`,
    der: (k) =>
      `${k} con las dos en la mitad derecha. También para la recursión.`,
    cruzada: (k) =>
      `${k} con una posición a cada lado: son las inversiones cruzadas, y son el trabajo de combinar.`,
  };
  for (const clase of ["izq", "der", "cruzada"] as const) {
    const estas = de(clase);
    visibles.push(...estas);
    cuentas[clase] = estas.length;
    pasos.push({
      fase: "mira",
      a,
      clase,
      visibles: [...visibles],
      foco: estas,
      pares: 0,
      cuentas: { ...cuentas },
      texto: texto[clase](estas.length),
    });
  }
  pasos.push({
    fase: "fin",
    a,
    visibles: todas,
    foco: [],
    pares: 0,
    cuentas: { ...cuentas },
    texto: `${cuentas.izq} + ${cuentas.der} + ${cuentas.cruzada} = ${todas.length}. No hay cuarta clase: todo par cae en una de las tres.`,
  });
  return pasos;
}

export interface SacadoMezcla {
  valor: number;
  lado: "izq" | "der";
  suma: number;
}

export function mezclarContandoCruces(
  izq: readonly number[],
  der: readonly number[],
) {
  const sacados: SacadoMezcla[] = [];
  let i = 0;
  let j = 0;
  let c = 0;
  while (i < izq.length || j < der.length) {
    if (j === der.length || (i < izq.length && izq[i]! <= der[j]!)) {
      sacados.push({ valor: izq[i]!, lado: "izq", suma: 0 });
      i += 1;
    } else {
      const suma = izq.length - i;
      c += suma;
      sacados.push({ valor: der[j]!, lado: "der", suma });
      j += 1;
    }
  }
  return { sacados, c };
}

export interface PasoAbanico extends PasoDeEscena {
  fase: "inicio" | "compara" | "izq" | "der" | "fin";
  izq: readonly number[];
  der: readonly number[];
  i: number;
  j: number;
  salida: readonly string[];
  c: number;
  sumandos: readonly number[];
  abanico: readonly number[];
}

export function trazarAbanico(a: readonly number[]): PasoAbanico[] {
  const m = Math.floor(a.length / 2);
  const izq = [...a.slice(0, m)].sort((x, y) => x - y);
  const der = [...a.slice(m)].sort((x, y) => x - y);
  const { sacados, c } = mezclarContandoCruces(izq, der);
  const pasos: PasoAbanico[] = [];
  let i = 0;
  let j = 0;
  let cuenta = 0;
  const salida: string[] = [];
  const sumandos: number[] = [];
  const foto = (
    fase: PasoAbanico["fase"],
    texto: string,
    extra: Partial<PasoAbanico> = {},
  ) =>
    pasos.push({
      fase,
      izq,
      der,
      i,
      j,
      salida: [...salida],
      c: cuenta,
      sumandos: [...sumandos],
      abanico: [],
      texto,
      ...extra,
    });
  foto(
    "inicio",
    `Las dos mitades ya están ordenadas. Mezclamos como siempre, con un contador c.`,
  );
  let preguntas = 0;
  for (const s of sacados) {
    if (
      s.lado === "der" &&
      s.suma > 0 &&
      sumandos.length > 0 &&
      preguntas < 2
    ) {
      preguntas += 1;
      foto("compara", `Frentes ${izq[i]} y ${der[j]}.`, {
        pregunta: {
          texto: `Sale el ${der[j]} de la derecha. ¿Cuánto suma a c?`,
          opciones: [...new Set([1, s.suma, izq.length])]
            .sort((x, y) => x - y)
            .map(String),
          respuesta: String(s.suma),
          pista:
            "Es menor que todo lo que queda en la izquierda, porque la izquierda está ordenada.",
        },
      });
    }
    if (s.lado === "izq") {
      salida.push(`izq-${i}`);
      i += 1;
      foto("izq", `Sale el ${s.valor} de la izquierda. c no cambia.`);
    } else {
      const abanico = Array.from({ length: izq.length - i }, (_, k) => i + k);
      salida.push(`der-${j}`);
      j += 1;
      cuenta += s.suma;
      if (s.suma > 0) sumandos.push(s.suma);
      foto(
        "der",
        s.suma > 0
          ? `Sale el ${s.valor} de la derecha y quedan ${s.suma} en la izquierda: todos son mayores que él. c suma ${s.suma}, sin mirarlos uno a uno.`
          : `Sale el ${s.valor} de la derecha y la izquierda está vacía: no suma nada.`,
        { abanico },
      );
    }
  }
  foto(
    "fin",
    `Inversiones cruzadas: ${sumandos.length ? sumandos.join(" + ") : "0"}${sumandos.length > 1 ? ` = ${c}` : ""}. Un valor colocado, una suma: la mezcla sigue siendo lineal.`,
  );
  return pasos;
}

export type VarianteContar = "correcta" | "sin-c" | "suma-uno";

export interface FilaContar {
  lo: number;
  mitad: number;
  hi: number;
  nivel: number;
  izq: readonly number[];
  der: readonly number[];
  salida: readonly number[];
  sumandos: readonly number[];
  c: number;
}

export function contar(
  a: readonly number[],
  variante: VarianteContar = "correcta",
) {
  const filas: FilaContar[] = [];
  const llamadas: { lo: number; mitad: number; hi: number; nivel: number }[] =
    [];
  const paso = (
    v: readonly number[],
    lo: number,
    nivel: number,
  ): { salida: number[]; total: number } => {
    if (v.length <= 1) return { salida: [...v], total: 0 };
    const m = Math.floor(v.length / 2);
    const llamada = { lo, mitad: lo + m, hi: lo + v.length, nivel };
    llamadas.push(llamada);
    const izq = paso(v.slice(0, m), lo, nivel + 1);
    const der = paso(v.slice(m), lo + m, nivel + 1);
    const { sacados } = mezclarContandoCruces(izq.salida, der.salida);
    const cruces = sacados.filter((s) => s.suma > 0).map((s) => s.suma);
    const sumandos =
      variante === "sin-c"
        ? []
        : variante === "suma-uno"
          ? cruces.map(() => 1)
          : cruces;
    const c = suma(sumandos);
    const salida = sacados.map((s) => s.valor);
    filas.push({
      ...llamada,
      izq: izq.salida,
      der: der.salida,
      salida,
      sumandos,
      c,
    });
    return { salida, total: izq.total + der.total + c };
  };
  const { salida, total } = paso(a, 0, 0);
  return { salida, total, filas, llamadas };
}

export interface PasoContar extends PasoDeEscena {
  fase: "inicio" | "entra" | "mezcla" | "fin";
  a: readonly number[];
  actual: readonly number[];
  orden: readonly number[];
  fila?: FilaContar;
  hechas: readonly FilaContar[];
  total: number;
  reales: number;
}

export function trazarContar(
  a: readonly number[],
  variante: VarianteContar = "correcta",
): PasoContar[] {
  const { filas, total } = contar(a, variante);
  const reales = inversiones(a).length;
  let orden = a.map((_, k) => k);
  const actual = () => orden.map((k) => a[k]!);
  const hechas: FilaContar[] = [];
  const pasos: PasoContar[] = [];
  const foto = (
    fase: PasoContar["fase"],
    texto: string,
    extra: Partial<PasoContar> = {},
  ) =>
    pasos.push({
      fase,
      a,
      actual: actual(),
      orden,
      hechas: [...hechas],
      total: suma(hechas.map((f) => f.c)),
      reales,
      texto,
      ...extra,
    });
  foto("inicio", `contar(${lista(a)}). Cada fila de abajo será una mezcla.`);
  for (const f of filas) {
    foto(
      "entra",
      `Llega la mezcla de ${lista(f.izq)} con ${lista(f.der)}: las dos mitades ya están ordenadas.`,
      { fila: f },
    );
    const trozo = orden.slice(f.lo, f.hi);
    const ordenado = [...trozo].sort(
      (x, y) => a[x]! - a[y]! || trozo.indexOf(x) - trozo.indexOf(y),
    );
    orden = [...orden.slice(0, f.lo), ...ordenado, ...orden.slice(f.hi)];
    hechas.push(f);
    foto(
      "mezcla",
      f.sumandos.length > 1
        ? `Cruzadas: ${f.sumandos.join(" + ")} = ${f.c}. Queda ${lista(f.salida)}.`
        : `Cruzadas: ${f.c}. Queda ${lista(f.salida)}.`,
      { fila: f },
    );
  }
  const cuentas = filas.map((f) => f.c).join(" + ");
  foto(
    "fin",
    total === reales
      ? `${cuentas} = ${total}. Contadas una a una también son ${reales}.`
      : `Devuelve ${total}, y el array tiene ${reales} inversiones.`,
  );
  return pasos;
}

export interface PasoUnaVez extends PasoDeEscena {
  fase: "inicio" | "par" | "fin";
  a: readonly number[];
  llamadas: ReturnType<typeof contar>["llamadas"];
  cuentas: readonly number[];
  par?: readonly [number, number];
  caidos: readonly (readonly [number, number, number])[];
}

export function llamadaQueSepara(
  llamadas: PasoUnaVez["llamadas"],
  i: number,
  j: number,
) {
  return llamadas.findIndex(
    (l) => l.lo <= i && i < l.mitad && l.mitad <= j && j < l.hi,
  );
}

export function trazarUnaVez(a: readonly number[]): PasoUnaVez[] {
  const { llamadas } = contar(a);
  const pares = inversiones(a);
  const cuentas = llamadas.map(() => 0);
  const caidos: [number, number, number][] = [];
  const pasos: PasoUnaVez[] = [
    {
      fase: "inicio",
      a,
      llamadas,
      cuentas: [...cuentas],
      caidos: [],
      texto: `Debajo del array, cada corchete es una llamada y su muesca es por dónde parte. Sigue cada cruce hasta la llamada que separa sus dos posiciones.`,
    },
  ];
  for (const [i, j] of pares) {
    const k = llamadaQueSepara(llamadas, i, j);
    cuentas[k]! += 1;
    caidos.push([i, j, k]);
    const l = llamadas[k]!;
    pasos.push({
      fase: "par",
      a,
      llamadas,
      cuentas: [...cuentas],
      par: [i, j],
      caidos: [...caidos],
      texto: `(${a[i]}, ${a[j]}): hasta aquí iban juntos. La llamada sobre ${lista(a.slice(l.lo, l.hi))} los deja a lados distintos, y solo ella.`,
    });
  }
  pasos.push({
    fase: "fin",
    a,
    llamadas,
    cuentas: [...cuentas],
    caidos: [...caidos],
    texto: `${pares.length} cruces y ninguno cayó en dos llamadas: cada uno se contó una sola vez.`,
  });
  return pasos;
}

export interface Recurrencia {
  formula: string;
  partes: readonly number[];
  paga: (n: number) => number;
  media?: boolean;
}

export interface Grupo {
  tam: number;
  veces: number;
  paga: number;
}

export interface Nivel {
  nivel: number;
  grupos: readonly Grupo[];
  llamadas: number;
  trabajo: number;
  hojas: boolean;
  imposible?: boolean;
}

const escribirPotencia = (c: number) =>
  c === 0 ? "1" : c === 1 ? "n" : c === 2 ? "n²" : c === 3 ? "n³" : `n^${c}`;

export function uniforme(a: number, b: number, c: number): Recurrencia {
  return {
    formula: `T(n) = ${a === 1 ? "" : a}T(n/${b}) + ${escribirPotencia(c)}`,
    partes: Array.from({ length: a }, () => b),
    paga: (n) => n ** c,
  };
}

export function nivelesDe(rec: Recurrencia, n: number): Nivel[] {
  const niveles: Nivel[] = [];
  let actual = new Map<number, number>([[n, 1]]);
  for (let nivel = 0; actual.size > 0; nivel++) {
    const grupos: Grupo[] = [];
    const siguiente = new Map<number, number>();
    for (const [tam, veces] of [...actual].sort((x, y) => y[0] - x[0])) {
      grupos.push({ tam, veces, paga: tam <= 1 ? 1 : rec.paga(tam) });
      if (tam > 1)
        for (const b of rec.partes) {
          const hijo = Math.max(1, Math.floor(tam / b));
          siguiente.set(hijo, (siguiente.get(hijo) ?? 0) + veces);
        }
    }
    niveles.push({
      nivel,
      grupos,
      llamadas: grupos.reduce((s, g) => s + g.veces, 0),
      trabajo: grupos.reduce((s, g) => s + g.veces * g.paga, 0),
      hojas: siguiente.size === 0,
    });
    actual = siguiente;
  }
  return niveles;
}

export const costoTotal = (niveles: readonly Nivel[]) =>
  niveles.reduce((s, l) => s + l.trabajo, 0);

export function razon(a: number, b: number, c: number) {
  return { valor: a / b ** c, texto: fraccion(a, b ** c) };
}

export type FaseSilueta = "inicio" | "nivel" | "suma" | "fin";

export interface PasoSilueta extends PasoDeEscena {
  fase: FaseSilueta;
  formula: string;
  n: number;
  niveles: readonly Nivel[];
  hasta: number;
  modo: "arbol" | "silueta";
  regla: number;
}

export function rotuloNivel(l: Nivel) {
  const g = l.grupos[0]!;
  const uno = l.grupos.length === 1;
  const llamadas = `${l.llamadas} ${l.llamadas === 1 ? "llamada" : "llamadas"}`;
  if (l.hojas && uno) return `${llamadas} de tamaño 1 pagan ${l.trabajo}`;
  return uno
    ? `${llamadas} de tamaño ${g.tam}, ${g.paga} cada una: ${l.trabajo}`
    : `${llamadas} de varios tamaños: ${l.trabajo}`;
}

const sumaDeNiveles = (niveles: readonly Nivel[]) =>
  niveles.map((l) => l.trabajo).join(" + ");

export function trazarArbol(rec: Recurrencia, n: number): PasoSilueta[] {
  const niveles = nivelesDe(rec, n);
  const total = costoTotal(niveles);
  const comun = { formula: rec.formula, n, niveles };
  const pasos: PasoSilueta[] = [];
  niveles.forEach((l, k) => {
    const siguiente = niveles[k + 1];
    pasos.push({
      ...comun,
      fase: k === 0 ? "inicio" : "nivel",
      hasta: k + 1,
      modo: "arbol",
      regla: 0,
      texto:
        k === 0
          ? `La llamada de arriba tiene tamaño ${n} y paga ${l.trabajo} por sí misma.`
          : `Nivel ${k}: ${rotuloNivel(l)}.`,
      ...(k === 0 && siguiente
        ? {
            pregunta: {
              texto: `Debajo vienen sus llamadas. ¿Cuánto pagarán entre todas?`,
              opciones: [
                ...new Set([
                  siguiente.trabajo,
                  Math.ceil(l.trabajo / 2),
                  l.trabajo * 2,
                ]),
              ]
                .sort((x, y) => x - y)
                .map(String),
              respuesta: String(siguiente.trabajo),
              pista: `Multiplica cuántas son por lo que paga cada una.`,
            },
          }
        : {}),
    });
  });
  const producto = niveles.reduce((s, l) => s * Math.max(1, l.trabajo), 1);
  pasos.push({
    ...comun,
    fase: "suma",
    hasta: niveles.length,
    modo: "silueta",
    regla: 0,
    texto: `Cada llamada se dibuja ahora tan ancha como lo que paga. Mira la forma: una banda por nivel.`,
    pregunta: {
      texto: `Los niveles pagan ${sumaDeNiveles(niveles)}. ¿Cuál es el costo total?`,
      opciones: [...new Set([niveles[0]!.trabajo, total, producto])]
        .sort((x, y) => x - y)
        .map(String),
      respuesta: String(total),
      pista: "Cada llamada se ejecuta una vez y su pago se añade a los demás.",
    },
  });
  pasos.push({
    ...comun,
    fase: "fin",
    hasta: niveles.length,
    modo: "silueta",
    regla: niveles.length,
    texto: `Los niveles se suman, no se multiplican: ${sumaDeNiveles(niveles)} = ${total}.`,
  });
  return pasos;
}

const nombreRazon = (r: number) =>
  r === 1 ? "igual" : r > 1 ? "más" : "menos";

function lectura(niveles: readonly Nivel[]) {
  const total = costoTotal(niveles);
  const mayor = niveles.reduce((m, l) => (l.trabajo > m.trabajo ? l : m));
  const parte = Math.round((mayor.trabajo / total) * 100);
  const primero = niveles[0]!.trabajo;
  if (niveles.every((l) => l.trabajo === primero))
    return `Todos los niveles pesan ${primero}: el costo es lo de un nivel por el número de niveles.`;
  return mayor.hojas
    ? `El trabajo crece hacia abajo. Las hojas son el nivel que más pesa, ${parte} % del total: manda lo último.`
    : `El trabajo baja hacia abajo. La raíz sola es ${parte} % del total: combinar es el cuello de botella.`;
}

export function trazarForma(
  a: number,
  b: number,
  c: number,
  n: number,
): PasoSilueta[] {
  const rec = uniforme(a, b, c);
  const niveles = nivelesDe(rec, n);
  const total = costoTotal(niveles);
  const comun = {
    formula: rec.formula,
    n,
    niveles,
    modo: "silueta" as const,
  };
  const r = razon(a, b, c);
  const pasos: PasoSilueta[] = niveles.map((l, k) => ({
    ...comun,
    fase: k === 0 ? "inicio" : "nivel",
    hasta: k + 1,
    regla: 0,
    texto:
      k === 0
        ? `${rec.formula} con n = ${n}. La raíz paga ${l.trabajo}.`
        : k === 1
          ? `${a} veces más llamadas, y cada una paga ${b ** c} veces menos: el nivel se multiplica por r = ${a} / ${b ** c} = ${r.texto}.`
          : `Nivel ${k}: ${rotuloNivel(l)}.`,
  }));
  if (niveles.length > 2)
    pasos[0]!.pregunta = {
      texto: `Hay ${a} veces más llamadas, y cada una paga ${b ** c} veces menos. ¿Cuánto pesa el siguiente nivel?`,
      opciones: ["más", "igual", "menos"],
      respuesta: nombreRazon(r.valor),
      pista: `Compara ${a} con ${b ** c}: uno multiplica y el otro divide.`,
    };
  pasos.push({
    ...comun,
    fase: "fin",
    hasta: niveles.length,
    regla: niveles.length,
    texto: `Total ${total}. ${lectura(niveles)}`,
  });
  return pasos;
}

export interface PasoMaestro extends PasoSilueta {
  caso?: 1 | 2 | 3;
  costo: string;
  exponente: string;
  a: number;
  b: number;
  c: number;
  r: string;
}

export function casoMaestro(a: number, b: number, c: number) {
  const potencia = b ** c;
  const e = Math.log(a) / Math.log(b);
  const exacto = Number.isInteger(Math.round(e * 1e9) / 1e9)
    ? Math.round(e)
    : undefined;
  const exponente = exacto ?? Number(e.toFixed(3)).toLocaleString("es");
  if (a > potencia)
    return {
      caso: 1 as const,
      costo: `Θ(${exacto === undefined ? `n^${exponente}` : escribirPotencia(exacto)})`,
      exponente: String(exponente),
    };
  if (a === potencia)
    return {
      caso: 2 as const,
      costo: `Θ(${c === 0 ? "log n" : `${escribirPotencia(c)} · log n`})`,
      exponente: String(exponente),
    };
  return {
    caso: 3 as const,
    costo: `Θ(${escribirPotencia(c)})`,
    exponente: String(exponente),
  };
}

export function trazarMaestro(
  a: number,
  b: number,
  c: number,
  n: number,
): PasoMaestro[] {
  const rec = uniforme(a, b, c);
  const niveles = nivelesDe(rec, n);
  const { caso, costo, exponente } = casoMaestro(a, b, c);
  const r = razon(a, b, c);
  const comun = {
    formula: rec.formula,
    n,
    niveles,
    modo: "silueta" as const,
    a,
    b,
    c,
    r: r.texto,
    costo,
    exponente,
  };
  const dondeEsta = { 1: "las hojas", 2: "todos los niveles", 3: "la raíz" };
  return [
    {
      ...comun,
      fase: "inicio",
      hasta: 1,
      regla: 0,
      texto: `${rec.formula}. Lo que pesan las hojas es n^(log_${b} ${a}) = n^${exponente}, y la raíz paga ${escribirPotencia(c)}.`,
      pregunta: {
        texto: `a = ${a} y b^c = ${b ** c}, así que r = ${r.texto}. ¿Qué caso es?`,
        opciones: ["Caso 1", "Caso 2", "Caso 3"],
        respuesta: `Caso ${caso}`,
        pista:
          "r mayor que 1 es el caso 1, r igual a 1 el caso 2, y r menor que 1 el caso 3.",
      },
    },
    {
      ...comun,
      fase: "nivel",
      hasta: niveles.length,
      regla: 0,
      caso,
      texto: `Caso ${caso}: el árbol lo confirma, el trabajo está en ${dondeEsta[caso]}.`,
    },
    {
      ...comun,
      fase: "fin",
      hasta: niveles.length,
      regla: niveles.length,
      caso,
      texto: `Costo ${costo}. Con n = ${n} el árbol suma ${costoTotal(niveles)}.`,
    },
  ];
}

export type CasoRoto = "desiguales" | "media" | "entre-dos";

export const RECURRENCIAS_ROTAS: Record<
  CasoRoto,
  { nombre: string; rec: Recurrencia; n: number; quiebre: string }
> = {
  desiguales: {
    nombre: "Partes distintas",
    n: 36,
    rec: {
      formula: "T(n) = T(n/2) + T(n/3) + n",
      partes: [2, 3],
      paga: (n) => n,
    },
    quiebre: "Hay dos tamaños de parte: no existe una sola b.",
  },
  media: {
    nombre: "Media llamada",
    n: 16,
    rec: {
      formula: "T(n) = ½T(n/2) + n",
      partes: [2],
      paga: (n) => n,
      media: true,
    },
    quiebre: "Se exige a ≥ 1: no existe media llamada.",
  },
  "entre-dos": {
    nombre: "Entre dos casos",
    n: 16,
    rec: {
      formula: "T(n) = 2T(n/2) + n log₂ n",
      partes: [2, 2],
      paga: (n) => n * Math.log2(n),
    },
    quiebre:
      "n log n supera a n, pero no por un factor n^algo: ni caso 2 ni caso 3.",
  },
};

export interface PasoRoto extends PasoSilueta {
  cocientes: readonly string[];
}

export function trazarRoto(caso: CasoRoto): PasoRoto[] {
  const { rec, n, quiebre } = RECURRENCIAS_ROTAS[caso];
  const niveles = rec.media ? mediaLlamada(rec, n) : nivelesDe(rec, n);
  const cocientes = niveles
    .slice(1)
    .filter((l) => !l.hojas)
    .map((l) => fraccion(l.trabajo, niveles[l.nivel - 1]!.trabajo));
  const comun = {
    formula: rec.formula,
    n,
    niveles,
    modo: "silueta" as const,
    cocientes,
  };
  const pasos: PasoRoto[] = [
    {
      ...comun,
      fase: "inicio",
      hasta: 1,
      regla: 0,
      texto: `${rec.formula}, con n = ${n}. ${quiebre}`,
    },
  ];
  if (rec.media) {
    pasos.push({
      ...comun,
      fase: "fin",
      hasta: 2,
      regla: 0,
      texto: `El árbol se queda aquí: el siguiente nivel sería media llamada, y un programa no puede hacer eso. La fórmula no describe ningún programa.`,
    });
    return pasos;
  }
  niveles.slice(1).forEach((l, k) =>
    pasos.push({
      ...comun,
      fase: "nivel",
      hasta: k + 2,
      regla: 0,
      texto: `Nivel ${k + 1}: ${rotuloNivel(l)}.`,
    }),
  );
  pasos.push({
    ...comun,
    fase: "fin",
    hasta: niveles.length,
    regla: niveles.length,
    texto: `El teorema calla, pero el árbol se dibuja igual: ${sumaDeNiveles(niveles)} = ${costoTotal(niveles)}.`,
  });
  return pasos;
}

function mediaLlamada(rec: Recurrencia, n: number): Nivel[] {
  const hijo = n / 2;
  return [
    {
      nivel: 0,
      grupos: [{ tam: n, veces: 1, paga: rec.paga(n) }],
      llamadas: 1,
      trabajo: rec.paga(n),
      hojas: false,
    },
    {
      nivel: 1,
      grupos: [{ tam: hijo, veces: 0.5, paga: rec.paga(hijo) }],
      llamadas: 0.5,
      trabajo: 0.5 * rec.paga(hijo),
      hojas: false,
      imposible: true,
    },
  ];
}

export function medirPartes(a: number, tope = 16) {
  const marcas = Array.from({ length: tope }, (_, k) => 2 ** (k + 1));
  const costos = marcas.map((n) => costoTotal(nivelesDe(uniforme(a, 2, 1), n)));
  return { marcas, costos };
}

export interface PasoExponente extends PasoDeEscena {
  fase: "inicio" | "marca" | "fin";
  a: number;
  hasta: number;
  marcas: readonly number[];
  propias: readonly number[];
  otra: { a: number; costos: readonly number[] };
  factor?: number;
}

export function trazarExponente(a: number, preguntar = true): PasoExponente[] {
  const { marcas, costos } = medirPartes(a);
  const rival = a === 4 ? 3 : 4;
  const factorEn = (k: number) =>
    k > 0 ? costos[k]! / costos[k - 1]! : undefined;
  const comun = {
    a,
    marcas,
    propias: costos,
    otra: { a: rival, costos: medirPartes(rival).costos },
  };
  const pasos: PasoExponente[] = [
    {
      ...comun,
      fase: "inicio",
      hasta: 1,
      texto: `${a} partes de n / 2 contra ${rival} partes, sumando el árbol de verdad en cada tamaño.`,
      ...(preguntar
        ? {
            pregunta: {
              texto: `Con ${a} partes, si duplicas n, ¿por cuánto se multiplica el costo cuando n es grande?`,
              opciones: [...new Set([2, a, 4])]
                .sort((x, y) => x - y)
                .map(String),
              respuesta: String(a),
              pista:
                "Duplicar n añade un nivel al árbol. ¿Cuántas veces más hojas hay?",
            },
          }
        : {}),
    },
  ];
  const hitos = [2, 3, 4, 6, 8, 11, 16].filter((h) => h <= marcas.length);
  for (const h of hitos) {
    const f = factorEn(h - 1);
    pasos.push({
      ...comun,
      fase: "marca",
      hasta: h,
      ...(f === undefined ? {} : { factor: f }),
      texto: `n = ${cifra(marcas[h - 1]!)}: el costo vale ${cifra(costos[h - 1]!)}, y al duplicar n se multiplicó por ${(f ?? 1).toFixed(2).replace(".", ",")}.`,
    });
  }
  const f = factorEn(marcas.length - 1)!;
  pasos.push({
    ...comun,
    fase: "fin",
    hasta: marcas.length,
    factor: f,
    texto:
      a === 3
        ? `El factor se acerca a 3 y no a 4. Multiplicar por 3 al duplicar n es n^(log₂ 3), unos n^1,585: quitar una parte cambió el exponente.`
        : `El factor se acerca a ${a}: el exponente es log₂ ${a}. Cada parte de más lo sube.`,
  });
  return pasos;
}
