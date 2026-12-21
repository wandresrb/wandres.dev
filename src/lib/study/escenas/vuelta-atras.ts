import { leerNumeros } from "./alg-entrada";
import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export const conMiles = (v: number) =>
  v < 10_000 ? String(v) : String(v).replaceAll(/\B(?=(\d{3})+$)/g, " ");

const unir = (v: readonly (string | number)[]) =>
  v.length < 2 ? v.join("") : `${v.slice(0, -1).join(", ")} y ${v.at(-1)}`;

const NUMERALES: Record<number, string> = {
  2: "dos",
  3: "tres",
  4: "cuatro",
  5: "cinco",
  6: "seis",
};

export type TipoNodo =
  "raiz" | "vivo" | "exito" | "cortado" | "perdido" | "vano";

export interface NodoCrudo {
  id: number;
  padre: number;
  nivel: number;
  orden: number;
  etiqueta: string;
  tipo: TipoNodo;
  ruta: readonly number[];
}

export interface NodoBusqueda extends NodoCrudo {
  x: number;
}

export interface Plantado {
  nodos: readonly NodoBusqueda[];
  hojas: number;
  separacion: number;
  niveles: number;
}

const esCorte = (n: NodoCrudo) => n.tipo === "cortado" || n.tipo === "perdido";

const HOJA_MIN = 5;

function ubicar(crudos: readonly NodoCrudo[]): Plantado {
  const hijos = new Map<number, NodoCrudo[]>();
  for (const n of crudos) {
    if (n.padre < 0) continue;
    hijos.set(n.padre, [...(hijos.get(n.padre) ?? []), n]);
  }
  const x = new Map<number, number>();
  let hojas = 0;
  const colocar = (n: NodoCrudo): number => {
    const propios = [...(hijos.get(n.id) ?? [])].sort(
      (a, b) => a.orden - b.orden,
    );
    const xs = propios.map(colocar);
    const propio = xs.length ? (xs[0]! + xs.at(-1)!) / 2 : hojas++;
    x.set(n.id, propio);
    return propio;
  };
  colocar(crudos[0]!);
  const nodos = crudos.map((n) => ({ ...n, x: x.get(n.id)! }));
  const niveles = Math.max(...nodos.map((n) => n.nivel));
  let separacion = hojas;
  for (let k = 0; k <= niveles; k++) {
    const fila = nodos
      .filter((n) => n.nivel === k && !esCorte(n))
      .map((n) => n.x)
      .sort((a, b) => a - b);
    for (let i = 1; i < fila.length; i++)
      separacion = Math.min(separacion, fila[i]! - fila[i - 1]!);
  }
  return { nodos, hojas, separacion, niveles };
}

export function plantar(crudos: readonly NodoCrudo[], ancho: number): Plantado {
  const entero = ubicar(crudos);
  if (ancho / entero.hojas >= HOJA_MIN) return entero;
  return ubicar(crudos.filter((n) => !esCorte(n)));
}

export type Casilla = readonly [fila: number, col: number];

export interface Choque {
  fila: number;
  col: number;
  atacante: Casilla;
}

export type FaseReinas =
  "inicio" | "coloca" | "solucion" | "sin-salida" | "fin";

export interface PasoReinas extends PasoDeEscena {
  n: number;
  fase: FaseReinas;
  reinas: readonly number[];
  fantasmas: readonly Casilla[];
  fila: number;
  choques: readonly Choque[];
  marcas: number;
  nodos: readonly NodoCrudo[];
  vistos: number;
  actual: number;
  colocaciones: number;
  soluciones: number;
  cortes: number;
  lineas: readonly string[];
  nivel?: number;
}

export const ataca = (q: Casilla, fila: number, col: number) =>
  q[1] === col || Math.abs(q[1] - col) === Math.abs(q[0] - fila);

const RAIZ: NodoCrudo = {
  id: 0,
  padre: -1,
  nivel: 0,
  orden: 0,
  etiqueta: "",
  tipo: "raiz",
  ruta: [],
};

function frasesChoque(choques: readonly Choque[], n: number) {
  if (choques.length === n) return `chocan las ${NUMERALES[n] ?? n} columnas`;
  if (choques.length === 1) return `la columna ${choques[0]!.col} choca`;
  return `las columnas ${unir(choques.map((c) => c.col))} chocan`;
}

const lista = (v: readonly number[]) => `[${v.join(", ")}]`;

export interface OpcionesReinas {
  quitar?: boolean;
  hasta?: "primera" | "fin";
  preguntar?: boolean;
}

export function trazarReinas(
  n: number,
  { quitar = true, hasta = "fin", preguntar = false }: OpcionesReinas = {},
): PasoReinas[] {
  const nodos: NodoCrudo[] = [RAIZ];
  const pasos: PasoReinas[] = [];
  const marcadas: Casilla[] = [];
  const candidato: number[] = [];
  let colocaciones = 0;
  let soluciones = 0;
  let cortes = 0;
  let choques: Choque[] = [];

  const foto = (
    fase: FaseReinas,
    texto: string,
    fila: number,
    actual: number,
    lineas: readonly string[],
  ) => {
    pasos.push({
      n,
      fase,
      texto,
      reinas: [...candidato],
      fantasmas: marcadas.filter(([f, c]) => candidato[f] !== c),
      fila,
      choques,
      marcas: marcadas.length,
      nodos,
      vistos: nodos.length,
      actual,
      colocaciones,
      soluciones,
      cortes,
      lineas,
    });
    choques = [];
  };

  const explorar = (fila: number, padre: NodoCrudo): boolean => {
    for (let col = 0; col < n; col++) {
      const atacante = marcadas.find((q) => ataca(q, fila, col));
      const nodo: NodoCrudo = {
        id: nodos.length,
        padre: padre.id,
        nivel: fila + 1,
        orden: col,
        etiqueta: String(col),
        tipo: atacante ? "cortado" : fila === n - 1 ? "exito" : "vivo",
        ruta: [...padre.ruta, col],
      };
      nodos.push(nodo);
      if (atacante) {
        choques.push({ fila, col, atacante });
        cortes += 1;
        continue;
      }
      const previos = choques.length
        ? `${frasesChoque(choques, n)}; va en la ${col}`
        : `columna ${col}`;
      candidato.push(col);
      marcadas.push([fila, col]);
      colocaciones += 1;
      const lleno = fila === n - 1;
      if (lleno) soluciones += 1;
      foto(
        lleno ? "solucion" : "coloca",
        lleno
          ? `Fila ${fila}, ${previos}: ${lista(candidato)} es la solución número ${soluciones}.`
          : `Fila ${fila}, ${previos}.`,
        fila,
        nodo.id,
        lleno ? ["poda", "hacer", "base"] : ["poda", "hacer"],
      );
      if (lleno && hasta === "primera") return true;
      if (!lleno && explorar(fila + 1, nodo)) return true;
      candidato.pop();
      if (quitar) marcadas.pop();
    }
    if (fila > 0) {
      const ultima = candidato.at(-1)!;
      const motivo = choques.length
        ? `Fila ${fila}: ${frasesChoque(choques, n)}`
        : `La fila ${fila} no tiene más columnas`;
      foto(
        "sin-salida",
        quitar
          ? `${motivo}. Sin salida: se quita la reina de la columna ${ultima}.`
          : `${motivo}. Sin salida, y este programa no llama a quitar: esa reina se queda marcada.`,
        fila,
        padre.id,
        choques.length ? ["poda", "deshacer"] : ["deshacer"],
      );
    }
    return false;
  };

  foto("inicio", `Tablero vacío de ${n} por ${n}. Empieza la fila 0.`, 0, 0, [
    "entra",
  ]);
  const paro = explorar(0, RAIZ);
  if (!paro)
    foto(
      "fin",
      `Fin de la búsqueda: ${soluciones} ${soluciones === 1 ? "solución" : "soluciones"} con ${colocaciones} colocaciones.`,
      0,
      0,
      [],
    );
  return preguntar ? conPreguntas(pasos) : pasos;
}

function conPreguntas(pasos: PasoReinas[]): PasoReinas[] {
  const n = pasos[0]!.n;
  const dondeCabe = pasos.findIndex((p) => p.fase === "coloca");
  const siguiente = pasos[dondeCabe + 1];
  const sinLugar = pasos.findIndex(
    (_, k) =>
      pasos[k + 1]?.fase === "sin-salida" && pasos[k + 1]!.choques.length === n,
  );
  return pasos.map((p, k) => {
    if (k === dondeCabe && siguiente?.reinas[1] !== undefined)
      return {
        ...p,
        pregunta: {
          texto: `Reina en la fila 0, columna ${p.reinas[0]}. ¿En qué columna cabe la reina de la fila 1?`,
          opciones: Array.from({ length: n }, (_, c) => String(c)),
          respuesta: String(siguiente.reinas[1]),
          pista:
            "Una reina ataca su columna y sus dos diagonales. Busca la primera columna que no toque.",
        },
      };
    if (k === sinLugar)
      return {
        ...p,
        pregunta: {
          texto: `Con ${lista(p.reinas)}, ¿cuántas columnas libres quedan en la fila ${p.reinas.length}?`,
          opciones: ["0", "1", "2"],
          respuesta: "0",
          pista:
            "Marca lo que ataca cada reina en esa fila: columna y diagonales.",
        },
      };
    return p;
  });
}

export function contarReinas(n: number) {
  const marcadas: Casilla[] = [];
  let colocaciones = 0;
  let soluciones = 0;
  const explorar = (fila: number) => {
    if (fila === n) {
      soluciones += 1;
      return;
    }
    for (let col = 0; col < n; col++) {
      if (marcadas.some((q) => ataca(q, fila, col))) continue;
      marcadas.push([fila, col]);
      colocaciones += 1;
      explorar(fila + 1);
      marcadas.pop();
    }
  };
  explorar(0);
  return { colocaciones, soluciones };
}

export function contarSinPoda(n: number) {
  let colocaciones = 0;
  const explorar = (fila: number) => {
    if (fila === n) return;
    for (let col = 0; col < n; col++) {
      colocaciones += 1;
      explorar(fila + 1);
    }
  };
  explorar(0);
  return colocaciones;
}

export function trazarRecuento(n: number): PasoReinas[] {
  const todos = trazarReinas(n);
  const fin = todos.at(-1)!;
  const raices = fin.nodos.filter((k) => k.padre === 0);
  const sinPoda = contarSinPoda(n);
  const ramas = raices.map((raiz, k): PasoReinas => {
    const vistos = raices[k + 1]?.id ?? fin.nodos.length;
    const dentro = todos.filter(
      (p) => p.fase !== "fin" && p.fase !== "inicio" && p.vistos <= vistos,
    );
    const ultimo = dentro.at(-1)!;
    const solucion = dentro.findLast(
      (p) => p.fase === "solucion" && p.reinas[0] === raiz.orden,
    );
    const nuevas = dentro.filter(
      (p) => p.fase === "solucion" && p.reinas[0] === raiz.orden,
    ).length;
    return {
      ...ultimo,
      fase: "coloca",
      reinas: solucion?.reinas ?? [raiz.orden],
      vistos,
      actual: raiz.id,
      choques: [],
      fila: 0,
      colocaciones: fin.nodos
        .slice(0, vistos)
        .filter((m) => m.tipo === "vivo" || m.tipo === "exito").length,
      soluciones: ultimo.soluciones,
      cortes: fin.nodos.slice(0, vistos).filter(esCorte).length,
      lineas: ["bucle"],
      texto: nuevas
        ? `Todo lo que empieza en la columna ${raiz.orden}: ${nuevas === 1 ? "una solución" : `${nuevas} soluciones`}. En el tablero, ${lista(solucion!.reinas)}.`
        : `Todo lo que empieza en la columna ${raiz.orden} acaba en callejones: ninguna solución.`,
    };
  });
  return [
    {
      ...todos[0]!,
      texto: `La búsqueda completa de ${n} reinas, una primera reina por paso.`,
    },
    ...ramas,
    {
      ...fin,
      texto: `${fin.soluciones} soluciones con ${conMiles(fin.colocaciones)} colocaciones. Comprobando solo al final, las mismas soluciones costarían ${conMiles(sinPoda)}: ${Math.floor(sinPoda / fin.colocaciones)} veces más.`,
    },
  ];
}

function combinaciones(a: number, b: number) {
  let r = 1;
  for (let k = 1; k <= b; k++) r = (r * (a - b + k)) / k;
  return Math.round(r);
}

export function trazarEspacio(n: number): PasoReinas[] {
  const base = trazarReinas(n, { hasta: "primera" })[0]!;
  const paso = (
    texto: string,
    nivel: number,
    reinas: readonly number[] = [],
    pregunta?: Pregunta,
  ): PasoReinas => ({
    ...base,
    texto,
    nivel,
    reinas,
    nodos: [RAIZ],
    vistos: 1,
    lineas: nivel ? ["bucle"] : ["entra"],
    ...(pregunta ? { pregunta } : {}),
  });
  const pasos = [
    paso(
      `${n} reinas en ${n * n} casillas se pueden poner de ${conMiles(combinaciones(n * n, n))} maneras, contando todas las que se atacan.`,
      0,
    ),
    paso(
      "Dos reinas en una fila ya se atacan: cada fila lleva exactamente una. Basta decidir, fila por fila, en qué columna va.",
      0,
    ),
    paso(
      "Un candidato a medio armar es una lista. [1, 3] significa columna 1 en la fila 0 y columna 3 en la fila 1.",
      0,
      [1, 3],
    ),
  ];
  let total = 0;
  for (let nivel = 1; nivel <= n; nivel++) {
    const aqui = n ** nivel;
    total += aqui;
    pasos.push(
      paso(
        nivel === 1
          ? `El tablero vacío se abre en ${n}: una rama por cada columna de la fila 0.`
          : `Cada una de las ${conMiles(aqui / n)} se abre otra vez en ${n}: ${conMiles(aqui)} colocaciones en la fila ${nivel - 1}.`,
        nivel,
        [],
        nivel === 2 && n >= 3
          ? {
              texto: `Son ${conMiles(aqui)} en este nivel. ¿Cuántas habrá en el siguiente?`,
              opciones: [aqui + n, aqui * 2, aqui * n].map(String),
              respuesta: String(aqui * n),
              pista: `Cada una se abre en ${n} columnas.`,
            }
          : undefined,
      ),
    );
  }
  pasos.push(
    paso(
      `En total, ${Array.from({ length: n }, (_, k) => conMiles(n ** (k + 1))).join(" + ")} = ${conMiles(total)} colocaciones si se recorre todo el árbol.`,
      n,
    ),
  );
  return pasos;
}

export interface Mano {
  n: number;
  nodos: readonly NodoCrudo[];
  lista: readonly number[];
  actual: number;
  colocaciones: number;
  soluciones: number;
  halladas: readonly string[];
  choque?: Choque;
  lineas: readonly string[];
  texto: string;
}

export const manoInicial = (n: number): Mano => ({
  n,
  nodos: [RAIZ],
  lista: [],
  actual: 0,
  colocaciones: 0,
  soluciones: 0,
  halladas: [],
  lineas: ["entra"],
  texto: `Toca una casilla de la fila 0. Debes dejar ${n} reinas sin que ninguna ataque a otra.`,
});

const casillas = (v: readonly number[]): Casilla[] =>
  v.map((c, f) => [f, c] as const);

function libres(n: number, v: readonly number[]) {
  return Array.from({ length: n }, (_, c) => c).filter(
    (c) => !casillas(v).some((q) => ataca(q, v.length, c)),
  );
}

function hijoDe(nodos: readonly NodoCrudo[], padre: number, col: number) {
  return nodos.find((k) => k.padre === padre && k.orden === col);
}

export function manoTocar(m: Mano, col: number): Mano {
  const fila = m.lista.length;
  if (fila === m.n) return m;
  const padre = m.nodos.find((k) => k.id === m.actual)!;
  const nuevo = (tipo: TipoNodo): NodoCrudo => ({
    id: m.nodos.length,
    padre: padre.id,
    nivel: fila + 1,
    orden: col,
    etiqueta: String(col),
    tipo,
    ruta: [...padre.ruta, col],
  });
  const atacante = casillas(m.lista).find((q) => ataca(q, fila, col));
  const previo = hijoDe(m.nodos, padre.id, col);
  if (atacante) {
    return {
      ...m,
      nodos: previo ? m.nodos : [...m.nodos, nuevo("cortado")],
      choque: { fila, col, atacante },
      lineas: ["poda"],
      texto: `La columna ${col} choca con la reina de la fila ${atacante[0]}. Esa rama se corta sin entrar.`,
    };
  }
  const lleno = fila === m.n - 1;
  const nodo = previo ?? nuevo(lleno ? "exito" : "vivo");
  const nuevaLista = [...m.lista, col];
  const clave = nuevaLista.join();
  const repetida = m.halladas.includes(clave);
  const sinLugar = !lleno && libres(m.n, nuevaLista).length === 0;
  const { choque: _, ...resto } = m;
  return {
    ...resto,
    nodos: previo ? m.nodos : [...m.nodos, nodo],
    lista: nuevaLista,
    actual: nodo.id,
    colocaciones: m.colocaciones + 1,
    soluciones: lleno && !repetida ? m.soluciones + 1 : m.soluciones,
    halladas: lleno && !repetida ? [...m.halladas, clave] : m.halladas,
    lineas: lleno ? ["hacer", "base"] : ["hacer"],
    texto: lleno
      ? `${lista(nuevaLista)}: ninguna reina ataca a otra. Quita la última para buscar otra solución.`
      : sinLugar
        ? `La fila ${fila + 1} se quedó sin casillas libres. Nada que hagas abajo arregla esto: quita la última reina.`
        : `Reina en la fila ${fila}, columna ${col}. Sigue con la fila ${fila + 1}.`,
  };
}

export function manoQuitar(m: Mano): Mano {
  if (m.lista.length === 0) return m;
  const col = m.lista.at(-1)!;
  const nodo = m.nodos.find((k) => k.id === m.actual)!;
  const { choque: _, ...resto } = m;
  return {
    ...resto,
    lista: m.lista.slice(0, -1),
    actual: nodo.padre,
    lineas: ["deshacer"],
    texto: `Quitaste la reina de la columna ${col}. La fila ${m.lista.length - 1} está como antes: prueba otra columna.`,
  };
}

export function aPasoMano(m: Mano): PasoReinas {
  const lleno = m.lista.length === m.n;
  const sinLugar = !lleno && libres(m.n, m.lista).length === 0;
  return {
    n: m.n,
    fase: lleno ? "solucion" : sinLugar ? "sin-salida" : "coloca",
    texto: m.texto,
    reinas: m.lista,
    fantasmas: [],
    fila: m.lista.length,
    choques: m.choque ? [m.choque] : [],
    marcas: m.lista.length,
    nodos: m.nodos,
    vistos: m.nodos.length,
    actual: m.actual,
    colocaciones: m.colocaciones,
    soluciones: m.soluciones,
    cortes: m.nodos.filter(esCorte).length,
    lineas: m.lineas,
  };
}

export interface EntradaSuma {
  numeros: readonly number[];
  objetivo: number;
}

export const ENTRADA_LECCION: EntradaSuma = {
  numeros: [1, 3, 4, 6],
  objetivo: 7,
};

export const aTextoSuma = (e: EntradaSuma) =>
  `${e.numeros.join(", ")} : ${e.objetivo}`;

export type LecturaSuma =
  { ok: true; entrada: EntradaSuma } | { ok: false; error: string };

export function leerSuma(texto: string): LecturaSuma {
  const trozos = texto.split(":");
  if (trozos.length !== 2)
    return {
      ok: false,
      error: "Separa los números y el objetivo con dos puntos: 1, 3, 4 : 7.",
    };
  const numeros = leerNumeros(trozos[0]!, {
    min: 1,
    max: 30,
    largoMin: 2,
    largoMax: 6,
  });
  if (!numeros.ok) return numeros;
  const objetivo = leerNumeros(trozos[1]!, {
    min: 1,
    max: 60,
    largoMin: 1,
    largoMax: 1,
  });
  if (!objetivo.ok) return objetivo;
  return {
    ok: true,
    entrada: { numeros: numeros.valores, objetivo: objetivo.valores[0]! },
  };
}

export type VersionPoda = "a" | "b" | "c" | "ordenada" | "cota";

export interface LlamadaSuma {
  nodo: number;
  elegidos: readonly number[];
  suma: number;
  pos: number;
  entran: readonly number[];
  noEntran: readonly number[];
  saltados: number;
  abandona: boolean;
  comprobaciones: number;
}

export interface CorridaSuma {
  entrada: EntradaSuma;
  version: VersionPoda;
  llamadas: readonly LlamadaSuma[];
  nodos: readonly NodoCrudo[];
  soluciones: readonly (readonly number[])[];
  comprobaciones: number;
}

export function correrSuma(e: EntradaSuma, version: VersionPoda): CorridaSuma {
  const ordenar = version === "ordenada" || version === "cota";
  const numeros = ordenar ? [...e.numeros].sort((x, y) => x - y) : e.numeros;
  const { objetivo } = e;
  const resto = numeros.map((_, i) =>
    numeros.slice(i).reduce((s, v) => s + v, 0),
  );
  const nodos: NodoCrudo[] = [{ ...RAIZ, etiqueta: "0" }];
  const llamadas: LlamadaSuma[] = [];
  const soluciones: number[][] = [];
  let comprobaciones = 0;

  const f = (
    nodo: NodoCrudo,
    pos: number,
    suma: number,
    elegidos: number[],
  ) => {
    if (suma === objetivo) soluciones.push(elegidos);
    const entran: number[] = [];
    const noEntran: number[] = [];
    let saltados = 0;
    let abandona = false;
    if (version === "cota" && pos < numeros.length) {
      comprobaciones += 1;
      abandona = suma + resto[pos]! < objetivo;
    }
    for (let i = pos; i < numeros.length && !abandona; i++) {
      const nueva = suma + numeros[i]!;
      if (version !== "b") comprobaciones += 1;
      const entra =
        version === "b"
          ? true
          : version === "c"
            ? nueva < objetivo
            : nueva <= objetivo;
      if (entra) {
        entran.push(i);
        continue;
      }
      noEntran.push(numeros[i]!);
      nodos.push({
        id: nodos.length,
        padre: nodo.id,
        nivel: nodo.nivel + 1,
        orden: i,
        etiqueta: String(nueva),
        tipo: nueva === objetivo ? "perdido" : "cortado",
        ruta: [...nodo.ruta, i],
      });
      if (ordenar) {
        saltados = numeros.length - i - 1;
        break;
      }
    }
    llamadas.push({
      nodo: nodo.id,
      elegidos,
      suma,
      pos,
      entran: entran.map((i) => numeros[i]!),
      noEntran,
      saltados,
      abandona,
      comprobaciones,
    });
    for (const i of entran) {
      const nueva = suma + numeros[i]!;
      const hijo: NodoCrudo = {
        id: nodos.length,
        padre: nodo.id,
        nivel: nodo.nivel + 1,
        orden: i,
        etiqueta: String(nueva),
        tipo: nueva === objetivo ? "exito" : nueva > objetivo ? "vano" : "vivo",
        ruta: [...nodo.ruta, i],
      };
      nodos.push(hijo);
      f(hijo, i + 1, nueva, [...elegidos, numeros[i]!]);
    }
  };
  f(nodos[0]!, 0, 0, []);
  return { entrada: e, version, llamadas, nodos, soluciones, comprobaciones };
}

export type JuicioPoda = "a-tiempo" | "tarde" | "pierde" | "no-corta";

export function juzgarPoda(c: CorridaSuma): JuicioPoda {
  const todas = correrSuma(c.entrada, "b");
  if (c.soluciones.length < todas.soluciones.length) return "pierde";
  if (c.version === "b") return "tarde";
  return c.llamadas.length < todas.llamadas.length ? "a-tiempo" : "no-corta";
}

export const JUICIOS: Record<JuicioPoda, string> = {
  "a-tiempo": "A tiempo: corta solo lo imposible",
  tarde: "Tarde: recorre todo y acierta",
  pierde: "Corta soluciones válidas",
  "no-corta": "Con esta entrada no corta nada",
};

export interface PasoSuma extends PasoDeEscena {
  fase: "llamada" | "fin";
  numeros: readonly number[];
  objetivo: number;
  elegidos: readonly number[];
  suma: number;
  pos: number;
  nodos: readonly NodoCrudo[];
  vistos: number;
  actual: number;
  llamadasHechas: number;
  soluciones: number;
  comprobaciones: number;
  posibles: number;
  lineas: readonly string[];
}

const conSuma = (elegidos: readonly number[]) =>
  elegidos.length ? lista(elegidos) : "nada elegido";

function relatoLlamada(l: LlamadaSuma, k: number, c: CorridaSuma) {
  const { objetivo } = c.entrada;
  const partes = [`Llamada ${k + 1}: ${conSuma(l.elegidos)}, suma ${l.suma}.`];
  if (l.suma === objetivo) partes.push("¡Solución!");
  if (c.version === "b" && l.suma > objetivo)
    partes.push("Ya se pasó, y aun así sigue.");
  if (l.abandona)
    partes.push(
      `Ni sumando todo lo que queda se llega a ${objetivo}: se abandona.`,
    );
  if (l.entran.length) partes.push(`Prueba ${unir(l.entran)}.`);
  if (l.noEntran.length) {
    const exactos = l.noEntran.filter((v) => l.suma + v === objetivo);
    const sobran = l.noEntran.filter((v) => l.suma + v !== objetivo);
    if (sobran.length)
      partes.push(
        `${unir(sobran)} se ${sobran.length === 1 ? "pasaría: no entra" : "pasarían: no entran"}.`,
      );
    if (exactos.length)
      partes.push(
        `${unir(exactos)} llegaría justo a ${objetivo}, y el < lo rechaza.`,
      );
  }
  if (l.saltados)
    partes.push(
      `El bucle termina: ${l.saltados === 1 ? "el siguiente es mayor" : `los ${l.saltados} siguientes son mayores`}.`,
    );
  if (!l.abandona && !l.entran.length && !l.noEntran.length)
    partes.push("No quedan números.");
  return partes.join(" ");
}

function lineasLlamada(l: LlamadaSuma, objetivo: number) {
  const r = ["llamada"];
  if (l.suma === objetivo) r.push("exito");
  if (l.entran.length || l.noEntran.length) r.push("poda");
  return r;
}

function pasoDeLlamada(
  c: CorridaSuma,
  k: number,
  vistos: number,
  texto: string,
): PasoSuma {
  const l = c.llamadas[k]!;
  const hallados = c.soluciones.filter(
    (s) =>
      c.llamadas.findIndex(
        (m) => m.elegidos.join() === s.join() && m.suma === c.entrada.objetivo,
      ) <= k,
  );
  return {
    fase: "llamada",
    numeros:
      c.version === "ordenada" || c.version === "cota"
        ? [...c.entrada.numeros].sort((x, y) => x - y)
        : c.entrada.numeros,
    objetivo: c.entrada.objetivo,
    elegidos: l.elegidos,
    suma: l.suma,
    pos: l.pos,
    nodos: c.nodos,
    vistos,
    actual: l.nodo,
    llamadasHechas: k + 1,
    soluciones: hallados.length,
    comprobaciones: l.comprobaciones,
    posibles: 2 ** c.entrada.numeros.length,
    lineas: lineasLlamada(l, c.entrada.objetivo),
    texto,
  };
}

function pasoFinal(c: CorridaSuma): PasoSuma {
  const ultima = pasoDeLlamada(c, c.llamadas.length - 1, c.nodos.length, "");
  return {
    ...ultima,
    fase: "fin",
    elegidos: [],
    suma: 0,
    pos: 0,
    actual: 0,
    soluciones: c.soluciones.length,
    comprobaciones: c.comprobaciones,
    lineas: [],
    texto: `Fin: ${c.soluciones.length} ${c.soluciones.length === 1 ? "solución" : "soluciones"} y ${c.llamadas.length} llamadas, de ${2 ** c.entrada.numeros.length} posibles.`,
  };
}

export function trazarSuma(
  e: EntradaSuma,
  version: VersionPoda,
  preguntar = false,
): PasoSuma[] {
  const c = correrSuma(e, version);
  const pasos = c.llamadas.map((l, k) =>
    pasoDeLlamada(
      c,
      k,
      c.llamadas[k + 1]?.nodo ?? c.nodos.length,
      relatoLlamada(l, k, c),
    ),
  );
  pasos.push(pasoFinal(c));
  if (!preguntar) return pasos;
  if (version === "c") {
    const reales = correrSuma(e, "b").soluciones.length;
    const respuesta = c.soluciones.length;
    pasos[0] = {
      ...pasos[0]!,
      pregunta: {
        texto: `Esta versión entra solo si suma + a[i] < ${e.objetivo}. Hay ${reales} ${reales === 1 ? "solución" : "soluciones"}. ¿Cuántas encontrará?`,
        opciones: [...new Set([0, 1, reales, respuesta])]
          .sort((x, y) => x - y)
          .map(String),
        respuesta: String(respuesta),
        pista:
          "Para terminar en el objetivo, la última suma debe ser igual a él.",
      },
    };
  }
  if (version === "a") {
    const k = c.llamadas.findIndex(
      (l, j) => j > 0 && l.noEntran.length > 0 && l.elegidos.length > 1,
    );
    if (k > 0) {
      const l = c.llamadas[k]!;
      const quedan = l.entran.length + l.noEntran.length;
      pasos[k - 1] = {
        ...pasos[k - 1]!,
        pregunta: {
          texto: `La próxima llamada elige ${lista(l.elegidos)} y lleva suma ${l.suma}. Quedan ${unir([...l.entran, ...l.noEntran])}. ¿Cuántos entran sin pasarse de ${e.objetivo}?`,
          opciones: Array.from({ length: quedan + 1 }, (_, v) => String(v)),
          respuesta: String(l.entran.length),
          pista: `Suma cada uno a ${l.suma} y compáralo con ${e.objetivo}.`,
        },
      };
    }
  }
  return pasos;
}

export function trazarRamasSuma(e: EntradaSuma): PasoSuma[] {
  const c = correrSuma(e, "a");
  const raices = c.llamadas.flatMap((l, k) =>
    l.elegidos.length === 1 ? [k] : [],
  );
  const pasos = raices.map((inicio, j) => {
    const siguiente = raices[j + 1] ?? c.llamadas.length;
    const vistos = c.llamadas[siguiente]?.nodo ?? c.nodos.length;
    const l = c.llamadas[inicio]!;
    const llamadas = siguiente - inicio;
    const base = pasoDeLlamada(c, siguiente - 1, vistos, "");
    return {
      ...base,
      elegidos: l.elegidos,
      suma: l.suma,
      pos: l.pos,
      actual: l.nodo,
      lineas: ["llamada"],
      texto: `Las que empiezan por ${l.elegidos[0]}: ${llamadas} ${llamadas === 1 ? "llamada" : "llamadas"}.`,
    };
  });
  const inicio = pasoDeLlamada(
    c,
    0,
    c.llamadas[1]?.nodo ?? c.nodos.length,
    `${e.numeros.length} números: el árbol completo tendría ${2 ** e.numeros.length} llamadas. A ver cuántas quedan en pie.`,
  );
  return [inicio, ...pasos, pasoFinal(c)];
}

export function contarSuma(numeros: readonly number[], objetivo: number) {
  let llamadas = 0;
  const f = (pos: number, suma: number) => {
    llamadas += 1;
    for (let i = pos; i < numeros.length; i++)
      if (suma + numeros[i]! <= objetivo) f(i + 1, suma + numeros[i]!);
  };
  f(0, 0);
  return llamadas;
}

export interface Region {
  nombre: string;
  x0: number;
  x1: number;
  fila: number;
}

const REGIONES: readonly Region[] = [
  { nombre: "A", x0: 0, x1: 2, fila: 0 },
  { nombre: "B", x0: 2, x1: 8, fila: 0 },
  { nombre: "C", x0: 8, x1: 12, fila: 0 },
  { nombre: "D", x0: 0, x1: 4, fila: 1 },
  { nombre: "E", x0: 4, x1: 8, fila: 1 },
  { nombre: "F", x0: 8, x1: 12, fila: 1 },
];

function fronterasDe(rs: readonly Region[]) {
  const pares: [number, number][] = [];
  rs.forEach((a, i) => {
    for (let j = i + 1; j < rs.length; j++) {
      const b = rs[j]!;
      const lado = a.fila === b.fila && (a.x1 === b.x0 || b.x1 === a.x0);
      const encima =
        a.fila !== b.fila && Math.min(a.x1, b.x1) > Math.max(a.x0, b.x0);
      if (lado || encima) pares.push([i, j]);
    }
  });
  return pares;
}

export const MAPA = {
  regiones: REGIONES,
  fronteras: fronterasDe(REGIONES) as readonly (readonly [number, number])[],
};

const vecinosPrevios = (r: number) =>
  MAPA.fronteras.flatMap(([a, b]) => (b === r ? [a] : []));

export function correrMapa(k: number) {
  const colores = MAPA.regiones.map(() => -1);
  let colocaciones = 0;
  let soluciones = 0;
  const pintar = (r: number) => {
    if (r === colores.length) {
      soluciones += 1;
      return;
    }
    for (let c = 0; c < k; c++) {
      if (vecinosPrevios(r).some((v) => colores[v] === c)) continue;
      colores[r] = c;
      colocaciones += 1;
      pintar(r + 1);
      colores[r] = -1;
    }
  };
  pintar(0);
  return { colocaciones, soluciones };
}

export function sinPodaMapa(k: number) {
  let colocaciones = 0;
  const pintar = (r: number) => {
    if (r === MAPA.regiones.length) return;
    for (let c = 0; c < k; c++) {
      colocaciones += 1;
      pintar(r + 1);
    }
  };
  pintar(0);
  return colocaciones;
}

export interface PasoMapa extends PasoDeEscena {
  k: number;
  fase: "inicio" | "pinta" | "sin-salida" | "fin";
  colores: readonly number[];
  region: number;
  choques: readonly number[];
  colocaciones: number;
  soluciones: number;
  sinPoda: number;
  lineas: readonly string[];
}

export function trazarMapa(k: number, preguntar = false): PasoMapa[] {
  const colores = MAPA.regiones.map(() => -1);
  const pasos: PasoMapa[] = [];
  const nombre = (r: number) => MAPA.regiones[r]!.nombre;
  const total = correrMapa(k);
  const sinPoda = sinPodaMapa(k);
  let colocaciones = 0;
  const foto = (
    fase: PasoMapa["fase"],
    texto: string,
    region: number,
    choques: readonly number[],
    lineas: readonly string[],
  ) =>
    pasos.push({
      k,
      fase,
      texto,
      colores: [...colores],
      region,
      choques,
      colocaciones,
      soluciones: 0,
      sinPoda,
      lineas,
    });
  const pintar = (r: number): boolean => {
    if (r === colores.length) return true;
    const descartan = new Set<number>();
    let pinto = false;
    for (let c = 0; c < k; c++) {
      const contra = vecinosPrevios(r).filter((v) => colores[v] === c);
      if (contra.length) {
        contra.forEach((v) => descartan.add(v));
        continue;
      }
      colores[r] = c;
      pinto = true;
      colocaciones += 1;
      foto(
        "pinta",
        descartan.size
          ? `Región ${nombre(r)}: choca con ${unir([...descartan].map(nombre))}. Va con el color ${c + 1}.`
          : `Región ${nombre(r)}: color ${c + 1}.`,
        r,
        [...descartan],
        ["poda", "hacer"],
      );
      if (pintar(r + 1)) return true;
      colores[r] = -1;
    }
    if (r > 0)
      foto(
        "sin-salida",
        `Región ${nombre(r)}: ${pinto ? "no le quedan más colores" : "ningún color le sirve"}. Se vuelve atrás y se deshace ${nombre(r - 1)}.`,
        r,
        [...descartan],
        ["poda", "deshacer"],
      );
    return false;
  };
  foto(
    "inicio",
    `Mapa en blanco, ${k} colores. Se pinta de la A a la F.`,
    0,
    [],
    ["entra"],
  );
  const alcanzo = pintar(0);
  pasos.push({
    k,
    fase: "fin",
    texto: alcanzo
      ? `Primer mapa válido. Al seguir hasta el final hay ${conMiles(total.soluciones)} coloraciones con ${conMiles(total.colocaciones)} colocaciones; sin comprobar hasta el final, ${conMiles(sinPoda)}.`
      : `Con ${k} colores no hay ningún mapa válido. Se supo tras ${conMiles(total.colocaciones)} colocaciones, no ${conMiles(sinPoda)}.`,
    colores: pasos.at(-1)!.colores,
    region: -1,
    choques: [],
    colocaciones: total.colocaciones,
    soluciones: total.soluciones,
    sinPoda,
    lineas: [],
  });
  if (!preguntar) return pasos;
  const antes = pasos.findIndex((_, j) => {
    const s = pasos[j + 1];
    return s?.fase === "pinta" && s.choques.length >= 2;
  });
  if (antes >= 0) {
    const s = pasos[antes + 1]!;
    pasos[antes] = {
      ...pasos[antes]!,
      pregunta: {
        texto: `La región ${nombre(s.region)} toca a ${unir(s.choques.map(nombre))}. ¿Qué color le toca?`,
        opciones: Array.from({ length: k }, (_, c) => `Color ${c + 1}`),
        respuesta: `Color ${s.colores[s.region]! + 1}`,
        pista:
          "Prueba los colores en orden y salta los que ya tiene un vecino.",
      },
    };
  }
  return pasos;
}

export interface SerieMedida {
  nombre: string;
  valores: readonly (number | null)[];
  tono: "heroe" | "base" | "referencia";
}

export interface DatoMedida {
  nombre: string;
  valor: string;
  activa?: boolean;
}

export interface PasoMedida extends PasoDeEscena {
  marcas: readonly (string | number)[];
  ejeX: string;
  ejeY: string;
  series: readonly SerieMedida[];
  hasta: number;
  datos: readonly DatoMedida[];
  lineas: readonly string[];
}

const TAMANOS_REINAS = [4, 5, 6, 7, 8] as const;

export function trazarMedidaReinas(): PasoMedida[] {
  const con = TAMANOS_REINAS.map((n) => contarReinas(n).colocaciones);
  const sin = TAMANOS_REINAS.map(contarSinPoda);
  const series: SerieMedida[] = [
    { nombre: "Con poda", valores: con, tono: "heroe" },
    { nombre: "Sin poda", valores: sin, tono: "base" },
  ];
  return TAMANOS_REINAS.map((n, k) => {
    const veces = Math.floor(sin[k]! / con[k]!);
    const pregunta: Pregunta | undefined =
      n === 7
        ? {
            texto: `Con n = 7 la poda hace ${conMiles(veces)} veces menos trabajo. Con n = 8, ¿ahorrará más veces o menos?`,
            opciones: ["Más veces", "Menos veces"],
            respuesta:
              sin[k + 1]! / con[k + 1]! > sin[k]! / con[k]!
                ? "Más veces"
                : "Menos veces",
            pista:
              "Cada fila nueva multiplica lo que una rama cortada se ahorra.",
          }
        : undefined;
    return {
      marcas: TAMANOS_REINAS,
      ejeX: "n reinas",
      ejeY: "colocaciones",
      series,
      hasta: k + 1,
      datos: [
        { nombre: "n", valor: String(n) },
        { nombre: "Con poda", valor: conMiles(con[k]!), activa: true },
        { nombre: "Sin poda", valor: conMiles(sin[k]!) },
      ],
      lineas: ["cuenta"],
      texto: `Con n = ${n}: ${conMiles(con[k]!)} colocaciones contra ${conMiles(sin[k]!)}, ${conMiles(veces)} veces menos.`,
      ...(pregunta ? { pregunta } : {}),
    };
  });
}

function azarCon(semilla: number) {
  let s = semilla;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CORRIDAS_AZAR = 20;
export const OBJETIVO_AZAR = 30;

export function trazarAzar(mayor: number): PasoMedida[] {
  const marcas: number[] = [];
  for (let n = 4; n <= mayor; n += 2) marcas.push(n);
  const azar = azarCon(1);
  const promedio = marcas.map((n) => {
    let suma = 0;
    for (let k = 0; k < CORRIDAS_AZAR; k++) {
      const numeros = Array.from(
        { length: n },
        () => 1 + Math.floor(azar() * 20),
      );
      suma += contarSuma(numeros, OBJETIVO_AZAR);
    }
    return Math.round(suma / CORRIDAS_AZAR);
  });
  const peor = marcas.map((n) =>
    contarSuma(
      Array.from({ length: n }, () => 1),
      n + 1,
    ),
  );
  const series: SerieMedida[] = [
    { nombre: "Al azar, promedio", valores: promedio, tono: "heroe" },
    { nombre: "Peor entrada", valores: peor, tono: "referencia" },
  ];
  return marcas.map((n, k) => ({
    marcas,
    ejeX: "cuántos números",
    ejeY: "llamadas",
    series,
    hasta: k + 1,
    datos: [
      { nombre: "Números", valor: String(n) },
      { nombre: "Al azar", valor: conMiles(promedio[k]!), activa: true },
      { nombre: "Peor entrada", valor: conMiles(peor[k]!) },
    ],
    lineas: ["mide"],
    texto:
      k === marcas.length - 1
        ? `Con ${n} números, ${conMiles(promedio[k]!)} llamadas en promedio. La peor entrada sigue en 2 elevado a ${n}: ${conMiles(peor[k]!)}. La poda no la toca.`
        : `Con ${n} números: ${conMiles(promedio[k]!)} llamadas en promedio contra ${conMiles(peor[k]!)} en la peor entrada.`,
  }));
}

export function contarRegex(texto: string) {
  let pasos = 0;
  const grupo = (i: number): boolean => {
    let j = i;
    while (texto[j] === "a") {
      j += 1;
      pasos += 1;
    }
    for (let fin = j; fin > i; fin--) {
      pasos += 1;
      if (texto[fin] === "b") return true;
      if (grupo(fin)) return true;
    }
    return false;
  };
  const coincide = grupo(0);
  return { pasos, coincide };
}

export function contarLineal(texto: string) {
  let pasos = 0;
  let j = 0;
  while (texto[j] === "a") {
    j += 1;
    pasos += 1;
  }
  pasos += 1;
  return { pasos, coincide: j > 0 && texto[j] === "b" };
}

export function trazarRegex(texto: string): PasoMedida[] {
  const marcas: number[] = [];
  for (let k = 2; k < texto.length; k += 2) marcas.push(k);
  marcas.push(texto.length);
  const medir = (k: number) => texto.slice(0, k);
  const anidado = marcas.map((k) => contarRegex(medir(k)).pasos);
  const simple = marcas.map((k) => contarLineal(medir(k)).pasos);
  const series: SerieMedida[] = [
    { nombre: "(a+)+b", valores: anidado, tono: "heroe" },
    { nombre: "a+b", valores: simple, tono: "base" },
  ];
  return marcas.map((k, m) => ({
    marcas,
    ejeX: "letras del texto",
    ejeY: "pasos",
    series,
    hasta: m + 1,
    datos: [
      { nombre: "Letras", valor: String(k) },
      { nombre: "(a+)+b", valor: conMiles(anidado[m]!), activa: true },
      { nombre: "a+b", valor: conMiles(simple[m]!) },
    ],
    lineas: ["anidado"],
    texto: contarRegex(medir(k)).coincide
      ? `Con ${k} letras el texto coincide, y al primer intento: ${conMiles(anidado[m]!)} pasos.`
      : `Con ${k} letras no coincide. Antes de rendirse, (a+)+b prueba todas las maneras de repartirlas: ${conMiles(anidado[m]!)} pasos.`,
  }));
}
