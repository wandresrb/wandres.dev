import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export interface Objeto {
  peso: number;
  valor: number;
}

export interface Entrada {
  W: number;
  objetos: readonly Objeto[];
}

export type Seleccion = readonly number[];

export const crearEntrada = (
  W: number,
  pares: readonly (readonly [number, number])[],
): Entrada => ({
  W,
  objetos: pares.map(([peso, valor]) => ({ peso, valor })),
});

export const LECCION = crearEntrada(7, [
  [5, 10],
  [4, 7],
  [3, 6],
]);

export const POR_KILO = crearEntrada(10, [
  [6, 7],
  [5, 5],
  [5, 5],
]);

export const aTexto = (e: Entrada) =>
  `${e.W}: ${e.objetos.map((o) => `${o.peso} ${o.valor}`).join(", ")}`;

export const miles = (v: number | bigint) =>
  String(v).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

const coma = (v: number) => String(v).replace(".", ",");

const kilos = (n: number) => `${n} ${n === 1 ? "kilo" : "kilos"}`;

const libres = (n: number) => `${kilos(n)} ${n === 1 ? "libre" : "libres"}`;

const indices = (n: number) => Array.from({ length: n }, (_, k) => k);

export const pesoDe = (e: Entrada, d: Seleccion) =>
  d.reduce((s, k) => s + e.objetos[k]!.peso, 0);

export const valorDe = (e: Entrada, d: Seleccion) =>
  d.reduce((s, k) => s + e.objetos[k]!.valor, 0);

export const mascaraDe = (d: Seleccion) => d.reduce((m, k) => m | (1 << k), 0);

const seleccionDe = (m: number, n: number) =>
  indices(n).filter((k) => m & (1 << k));

export function nombreSeleccion(d: Seleccion) {
  const ids = [...d].sort((a, b) => a - b).map((k) => k + 1);
  if (ids.length === 0) return "Nada";
  if (ids.length === 1) return `El objeto ${ids[0]}`;
  return `Los objetos ${ids.slice(0, -1).join(", ")} y ${ids.at(-1)}`;
}

const enFrase = (d: Seleccion) => {
  const n = nombreSeleccion(d);
  return n[0]!.toLowerCase() + n.slice(1);
};

export interface LimitesMochila {
  capacidadMax?: number;
  objetosMax?: number;
  sumaMax?: number;
}

export type LecturaMochila =
  { ok: true; entrada: Entrada } | { ok: false; error: string };

const FORMATO = "Escribe la capacidad, dos puntos y los objetos: 7: 5 10, 4 7.";

export function leerMochila(
  texto: string,
  limites: LimitesMochila = {},
): LecturaMochila {
  const { capacidadMax = 12, objetosMax = 5, sumaMax } = limites;
  const trozos = texto.split(":");
  if (trozos.length !== 2) return { ok: false, error: FORMATO };
  const W = Number(trozos[0]!.trim());
  if (!Number.isInteger(W) || W < 1 || W > capacidadMax)
    return {
      ok: false,
      error: `La capacidad es un entero de 1 a ${capacidadMax}.`,
    };
  const grupos = trozos[1]!
    .split(/[,;]/)
    .map((g) => g.trim())
    .filter(Boolean);
  if (grupos.length < 1)
    return { ok: false, error: "Escribe al menos un objeto." };
  if (grupos.length > objetosMax)
    return { ok: false, error: `Caben hasta ${objetosMax} objetos.` };
  const pares: [number, number][] = [];
  for (const g of grupos) {
    const partes = g.split(/[\s/]+/);
    if (partes.length !== 2)
      return { ok: false, error: `Cada objeto lleva peso y valor: «${g}».` };
    if (!partes.every((p) => /^\d+$/.test(p)))
      return { ok: false, error: `«${g}» no son dos enteros.` };
    const [peso, valor] = partes.map(Number) as [number, number];
    if (peso < 1 || peso > 12)
      return { ok: false, error: `Usa un peso de 1 a 12: «${g}».` };
    if (valor < 1 || valor > 30)
      return { ok: false, error: `Usa un valor de 1 a 30: «${g}».` };
    pares.push([peso, valor]);
  }
  const suma = pares.reduce((s, [p]) => s + p, 0);
  if (sumaMax !== undefined && suma > sumaMax)
    return {
      ok: false,
      error: `Los pesos suman ${suma}: aquí caben hasta ${sumaMax}.`,
    };
  return { ok: true, entrada: crearEntrada(W, pares) };
}

export function resolver(e: Entrada): number[][] {
  const v = [Array<number>(e.W + 1).fill(0)];
  e.objetos.forEach(({ peso, valor }, k) => {
    const arriba = v[k]!;
    v.push(
      arriba.map((sin, c) =>
        peso <= c ? Math.max(sin, valor + arriba[c - peso]!) : sin,
      ),
    );
  });
  return v;
}

export function fuerzaBruta(objetos: readonly Objeto[], c: number) {
  let mejor = 0;
  for (let m = 0; m < 1 << objetos.length; m += 1) {
    let peso = 0;
    let valor = 0;
    objetos.forEach((o, k) => {
      if (m & (1 << k)) {
        peso += o.peso;
        valor += o.valor;
      }
    });
    if (peso <= c && valor > mejor) mejor = valor;
  }
  return mejor;
}

export function reconstruir(
  e: Entrada,
  t: number[][] = resolver(e),
  desde = e.objetos.length,
  capacidad = e.W,
): number[] {
  const dentro: number[] = [];
  let c = capacidad;
  for (let i = desde; i >= 1; i -= 1)
    if (t[i]![c] !== t[i - 1]![c]) {
      dentro.push(i - 1);
      c -= e.objetos[i - 1]!.peso;
    }
  return dentro.reverse();
}

export type Regla = "valor" | "densidad" | "ligero";

export const REGLAS: Record<Regla, { boton: string; frase: string }> = {
  valor: { boton: "El más valioso", frase: "el más valioso primero" },
  densidad: {
    boton: "Más valor por kilo",
    frase: "más valor por kilo primero",
  },
  ligero: { boton: "El más ligero", frase: "el más ligero primero" },
};

export function ordenPor(e: Entrada, regla: Regla): number[] {
  const { objetos: o } = e;
  const clave: Record<Regla, (a: number, b: number) => number> = {
    valor: (a, b) => o[b]!.valor - o[a]!.valor,
    densidad: (a, b) => o[b]!.valor * o[a]!.peso - o[a]!.valor * o[b]!.peso,
    ligero: (a, b) => o[a]!.peso - o[b]!.peso,
  };
  return indices(o.length).sort((a, b) => clave[regla](a, b) || a - b);
}

export function voraz(e: Entrada, regla: Regla): number[] {
  const dentro: number[] = [];
  let quedan = e.W;
  for (const k of ordenPor(e, regla))
    if (e.objetos[k]!.peso <= quedan) {
      dentro.push(k);
      quedan -= e.objetos[k]!.peso;
    }
  return dentro;
}

export type MarcaSeleccion = "sin-probar" | "no-cabe" | "cabe" | "mejor";

export interface PasoEmpaque extends PasoDeEscena {
  linea: string;
  orden: Seleccion;
  dentro: Seleccion;
  foco?: number;
  noCabe?: number;
  referencia?: Seleccion;
  sobra?: boolean;
  probadas?: readonly MarcaSeleccion[];
}

const fotografo =
  (pasos: PasoEmpaque[]) =>
  (
    linea: string,
    texto: string,
    orden: Seleccion,
    dentro: Seleccion,
    extra: Partial<PasoEmpaque> = {},
  ) => {
    pasos.push({ linea, texto, orden, dentro: [...dentro], ...extra });
  };

function retoDeMejor(e: Entrada, mejor: Seleccion, otra: Seleccion): Pregunta {
  const n = e.objetos.length;
  const peso = (m: number) => pesoDe(e, seleccionDe(m, n));
  const valor = (m: number) => valorDe(e, seleccionDe(m, n));
  const mascaras = indices(1 << n);
  const pesada = mascaras
    .filter((m) => peso(m) > e.W)
    .sort((a, b) => valor(b) - valor(a))[0];
  const ligera = mascaras
    .filter(
      (m) =>
        peso(m) <= e.W &&
        m !== 0 &&
        m !== mascaraDe(mejor) &&
        m !== mascaraDe(otra),
    )
    .sort((a, b) => valor(b) - valor(a))[0];
  const tercera = pesada ?? ligera;
  const nombres = [
    nombreSeleccion(otra),
    nombreSeleccion(mejor),
    ...(tercera === undefined
      ? []
      : [nombreSeleccion(seleccionDe(tercera, n))]),
  ];
  return {
    texto: `Ahora tú. Tiene que caber en ${kilos(e.W)}. ¿Qué selección vale más?`,
    opciones: [...new Set(nombres)],
    respuesta: nombreSeleccion(mejor),
    pista: "Suma los pesos de cada opción: si pasan de la capacidad, no vale.",
  };
}

export function trazarVoraz(e: Entrada, regla: Regla): PasoEmpaque[] {
  const pasos: PasoEmpaque[] = [];
  const foto = fotografo(pasos);
  const orden = ordenPor(e, regla);
  const lista = orden.map((k) => k + 1).join(", ");
  const dentro: number[] = [];
  let quedan = e.W;
  foto(
    "inicio",
    `La mochila aguanta ${kilos(e.W)}. La regla: ${REGLAS[regla].frase}, sin volver atrás.`,
    indices(e.objetos.length),
    dentro,
  );
  foto(
    "ordena",
    `En ese orden, los objetos quedan así: ${lista}.`,
    orden,
    dentro,
  );
  orden.forEach((k, turno) => {
    const { peso, valor } = e.objetos[k]!;
    const cabe = peso <= quedan;
    foto(
      "mira",
      `Turno del objeto ${k + 1}: pesa ${peso} y quedan ${quedan}.`,
      orden,
      dentro,
      {
        foco: k,
        ...(turno === 1
          ? {
              pregunta: {
                texto: `Quedan ${kilos(quedan)} y el objeto ${k + 1} pesa ${peso}. ¿Entra?`,
                opciones: ["Sí", "No"],
                respuesta: cabe ? "Sí" : "No",
                pista: "Entra si su peso no pasa de lo que queda.",
              },
            }
          : {}),
      },
    );
    if (cabe) {
      dentro.push(k);
      quedan -= peso;
      foto(
        "mete",
        `Entra. Suma ${valor}, y quedan ${kilos(quedan)}.`,
        orden,
        dentro,
        { foco: k },
      );
    } else {
      foto(
        "salta",
        `No entra: pesa ${peso} y quedan ${quedan}. La regla sigue con el siguiente.`,
        orden,
        dentro,
        { noCabe: k },
      );
    }
  });
  const logrado = valorDe(e, dentro);
  foto(
    "fin",
    `La regla termina con valor ${logrado}${quedan > 0 ? `, y ${kilos(quedan)} sin usar` : ""}.`,
    orden,
    dentro,
    { sobra: true },
  );
  const mejor = reconstruir(e);
  const tope = valorDe(e, mejor);
  if (tope === logrado) {
    foto(
      "compara",
      `Aquí la regla acierta: ${logrado} es lo mejor que se puede. Prueba otra regla, u otros objetos: basta un caso para que falle.`,
      orden,
      dentro,
      { referencia: mejor, sobra: true },
    );
    return pasos;
  }
  foto("reto", `La regla dio ${logrado}. ¿Se puede más?`, orden, dentro, {
    sobra: true,
    pregunta: retoDeMejor(e, mejor, dentro),
  });
  foto(
    "compara",
    `${nombreSeleccion(mejor)} pesan ${pesoDe(e, mejor)} y valen ${tope}: ${tope - logrado} más que la regla.`,
    orden,
    dentro,
    { referencia: mejor, sobra: true },
  );
  return pasos;
}

export function marcarSelecciones(
  e: Entrada,
  probadas: ReadonlySet<number>,
): MarcaSeleccion[] {
  const n = e.objetos.length;
  const valor = (m: number) => valorDe(e, seleccionDe(m, n));
  const cabe = (m: number) => pesoDe(e, seleccionDe(m, n)) <= e.W;
  const validas = [...probadas].filter(cabe);
  const tope = validas.length ? Math.max(...validas.map(valor)) : -1;
  const primera = validas.find((m) => valor(m) === tope);
  return indices(1 << n).map((m) => {
    if (!probadas.has(m)) return "sin-probar";
    if (!cabe(m)) return "no-cabe";
    return m === primera ? "mejor" : "cabe";
  });
}

export function trazarTodas(e: Entrada): PasoEmpaque[] {
  const pasos: PasoEmpaque[] = [];
  const foto = fotografo(pasos);
  const n = e.objetos.length;
  const orden = indices(n);
  const total = 1 << n;
  const hechas = new Set<number>();
  foto(
    "inicio",
    `Cada objeto se lleva o no: con ${n} ${n === 1 ? "objeto hay" : "objetos hay"} ${total} selecciones. Pruébalas todas.`,
    orden,
    [],
    { probadas: marcarSelecciones(e, hechas) },
  );
  let tope = -1;
  for (let m = 0; m < total; m += 1) {
    const dentro = seleccionDe(m, n);
    const peso = pesoDe(e, dentro);
    const valor = valorDe(e, dentro);
    hechas.add(m);
    const cabe = peso <= e.W;
    const sube = cabe && valor > tope;
    if (sube) tope = valor;
    foto(
      "prueba",
      `${nombreSeleccion(dentro)}: ${dentro.length > 1 ? "pesan" : "pesa"} ${peso} y ${dentro.length > 1 ? "valen" : "vale"} ${valor}. ${
        !cabe
          ? `Se pasa de ${e.W}.`
          : sube
            ? "Cabe, y es la mejor hasta ahora."
            : `Cabe, pero la mejor sigue en ${tope}.`
      }`,
      orden,
      dentro,
      {
        probadas: marcarSelecciones(e, hechas),
        ...(cabe ? {} : { noCabe: -1 }),
      },
    );
  }
  const mejor = reconstruir(e);
  const marcas = marcarSelecciones(e, hechas);
  foto(
    "fin",
    `Probadas las ${total}: la mejor vale ${tope}. Funciona siempre. El problema es cuántas son.`,
    orden,
    mejor,
    { probadas: marcas, referencia: mejor },
  );
  const doble = total * 2;
  foto(
    "cuenta",
    `Cada selección de antes sigue valiendo, y aparece otra igual con el objeto nuevo dentro. Son ${doble}.`,
    orden,
    mejor,
    {
      probadas: marcas,
      referencia: mejor,
      pregunta: {
        texto: `Con ${n} ${n === 1 ? "objeto" : "objetos"} hay ${total}. Si añades uno más, ¿cuántas selecciones hay?`,
        opciones: [total + 1, total + n, doble].map(String),
        respuesta: String(doble),
        pista: "Cada selección de antes puede ir con el objeto nuevo o sin él.",
      },
    },
  );
  foto(
    "fin",
    `Con n objetos son 2ⁿ. Con 60 serían ${miles(2n ** 60n)}. A mil millones por segundo, más de ${Math.floor(2 ** 60 / 1e9 / (365.25 * 86400))} años.`,
    orden,
    mejor,
    { probadas: marcas, referencia: mejor },
  );
  return pasos;
}

export function trazarCorto(e: Entrada): PasoEmpaque[] {
  const pasos: PasoEmpaque[] = [];
  const foto = fotografo(pasos);
  const orden = indices(e.objetos.length);
  let v = 0;
  let dentro: number[] = [];
  foto(
    "inicio",
    "Este estado solo guarda un número: v, lo mejor hasta ahora. No guarda cuánto queda.",
    orden,
    dentro,
  );
  e.objetos.forEach(({ valor }, k) => {
    const sube = valor > v;
    const queda = sube ? valor : v;
    const ids = k + 1;
    foto("mira", `Objeto ${ids}: vale ${valor}. v vale ${v}.`, orden, dentro, {
      foco: k,
      ...(k === 1
        ? {
            pregunta: {
              texto: `v vale ${v} y llega el objeto ${ids}, de valor ${valor}. Con v[i] = mayor(v[i − 1], valor), ¿cuánto valdrá v?`,
              opciones: [...new Set([queda, v + valor, valor])].map(String),
              respuesta: String(queda),
              pista: "La fórmula no suma: se queda con el mayor de los dos.",
            },
          }
        : {}),
    });
    v = queda;
    if (sube) dentro = [k];
    foto(
      sube ? "cambia" : "queda",
      sube
        ? `v pasa a ${v}, y el objeto anterior sale: no hay forma de tener dos.`
        : `v sigue en ${v}. El objeto ${ids} se descarta.`,
      orden,
      dentro,
      { foco: k },
    );
  });
  const mejor = reconstruir(e);
  const tope = valorDe(e, mejor);
  foto(
    "fin",
    tope === v
      ? `Devuelve ${v}, y aquí acierta porque el mejor es un solo objeto. Prueba con dos que quepan juntos.`
      : v > tope
        ? `Devuelve ${v}, y ese objeto ni cabe: con ${kilos(e.W)} lo mejor es ${tope}. Sin capacidad en el estado, la fórmula no puede saberlo.`
        : `Devuelve ${v}. ${nombreSeleccion(mejor)} caben juntos y valen ${tope}: sin saber cuánto queda, nunca los combina.`,
    orden,
    dentro,
    { referencia: mejor },
  );
  return pasos;
}

export interface NodoRama {
  capa: number;
  libres: number;
  veces: number;
  selecciones: readonly Seleccion[];
}

export interface AristaRama {
  capa: number;
  de: number;
  a: number;
  lleva: boolean;
}

export interface PasoRamas extends PasoDeEscena {
  linea: string;
  objeto?: number;
  nodos: readonly NodoRama[];
  aristas: readonly AristaRama[];
  oro?: { capa: number; libres: number };
  caminos: number;
  distintas: number;
  enArbol: number;
}

function unirNombres(s: readonly Seleccion[]) {
  const partes = s.map((d) =>
    d.length === 1
      ? `solo el ${d[0]! + 1}`
      : `los ${d.map((k) => k + 1).join(" y ")}`,
  );
  const inicio = partes.slice(0, -1).join(", ");
  return `Llevar ${inicio} o ${partes.at(-1)}`;
}

export function trazarRamas(e: Entrada): PasoRamas[] {
  const pasos: PasoRamas[] = [];
  const nodos: NodoRama[] = [
    { capa: 0, libres: e.W, veces: 1, selecciones: [[]] },
  ];
  const aristas: AristaRama[] = [];
  const foto = (
    linea: string,
    texto: string,
    extra: Partial<PasoRamas> = {},
  ) => {
    const ultima = Math.max(...nodos.map((n) => n.capa));
    pasos.push({
      linea,
      texto,
      nodos: [...nodos],
      aristas: [...aristas],
      caminos: nodos
        .filter((n) => n.capa === ultima)
        .reduce((s, n) => s + n.veces, 0),
      distintas: nodos.length,
      enArbol: nodos.reduce((s, n) => s + n.veces, 0),
      ...extra,
    });
  };
  foto(
    "inicio",
    `Arriba, nada decidido y ${libres(e.W)}. El eje dice cuántos kilos quedan.`,
  );
  let preguntado = false;
  e.objetos.forEach(({ peso }, k) => {
    const capa = nodos.filter((n) => n.capa === k);
    const nuevos = new Map<number, NodoRama>();
    const nuevas: AristaRama[] = [];
    const llega = (libres: number, sel: readonly Seleccion[]) => {
      const n = nuevos.get(libres);
      nuevos.set(libres, {
        capa: k + 1,
        libres,
        veces: (n?.veces ?? 0) + sel.length,
        selecciones: [...(n?.selecciones ?? []), ...sel].sort(
          (a, b) => mascaraDe(a) - mascaraDe(b),
        ),
      });
    };
    for (const n of capa) {
      llega(n.libres, n.selecciones);
      nuevas.push({ capa: k, de: n.libres, a: n.libres, lleva: false });
      if (peso <= n.libres) {
        llega(
          n.libres - peso,
          n.selecciones.map((s) => [...s, k]),
        );
        nuevas.push({ capa: k, de: n.libres, a: n.libres - peso, lleva: true });
      }
    }
    const juntos = [...nuevos.values()]
      .filter((n) => n.veces > 1)
      .sort((a, b) => b.veces - a.veces || b.libres - a.libres)[0];
    if (juntos && !preguntado) {
      preguntado = true;
      foto("pregunta", `Compruébalo: dibuja las líneas del objeto ${k + 1}.`, {
        objeto: k,
        pregunta: {
          texto: `Decide el objeto ${k + 1}, de peso ${peso}. ¿Cuántas selecciones distintas acabarán con ${libres(juntos.libres)}?`,
          opciones: [...new Set([1, 2, 3, juntos.veces])]
            .sort((a, b) => a - b)
            .map(String),
          respuesta: String(juntos.veces),
          pista:
            "Recto es no llevarlo. En diagonal es llevarlo y restar su peso.",
        },
      });
    }
    nodos.push(...[...nuevos.values()].sort((a, b) => b.libres - a.libres));
    aristas.push(...nuevas);
    foto(
      "decide",
      `Objeto ${k + 1}, de peso ${peso}. Recto si no lo llevas. En diagonal si lo llevas: quedan ${peso} kilos menos.`,
      { objeto: k },
    );
    if (juntos)
      foto(
        "junta",
        `${unirNombres(juntos.selecciones)}: ${juntos.veces === 2 ? "dos pasados distintos" : `${juntos.veces} pasados distintos`}, y en ${juntos.veces === 2 ? "los dos" : "todos"} quedan ${libres(juntos.libres)}. Lo que falta por decidir es la misma pregunta.`,
        { objeto: k, oro: { capa: k + 1, libres: juntos.libres } },
      );
  });
  const n = e.objetos.length;
  const unicas = nodos.length;
  const arbol = nodos.reduce((s, x) => s + x.veces, 0);
  foto(
    "fin",
    arbol === unicas
      ? `Aquí no coincide ningún camino: ${unicas} preguntas para ${arbol} puntos del árbol. Los pesos no repiten ninguna suma.`
      : `El árbol tendría ${arbol} puntos, y solo hay ${unicas} preguntas distintas. El tope es (n + 1) · (W + 1) = ${(n + 1) * (e.W + 1)}.`,
  );
  return pasos;
}

export type Celda = readonly [number, number];

export interface Comparacion {
  sin: number;
  base: number;
  con: number;
  desde: number;
  gana?: "sin" | "con";
}

export interface PasoPerfil extends PasoDeEscena {
  linea: string;
  tabla: readonly (readonly (number | undefined)[])[];
  i: number;
  c?: number;
  comparar?: Comparacion;
  leidas: readonly Celda[];
  copia?: "encima" | "movida";
  dentro?: Seleccion;
  resaltar?: Seleccion;
  ciertas?: number;
}

const vaciaHasta = (t: number[][], i: number, hasta: number) =>
  t.map((fila, f) =>
    f < i
      ? [...fila]
      : f === i
        ? fila.map((v, c) => (c < hasta ? v : undefined))
        : fila.map(() => undefined),
  );

const compara = (e: Entrada, t: number[][], i: number, c: number) => {
  const { peso, valor } = e.objetos[i - 1]!;
  const sin = t[i - 1]![c]!;
  const base = t[i - 1]![c - peso]!;
  const con = valor + base;
  return { sin, base, con, desde: c - peso };
};

function pasosDeCelda(
  e: Entrada,
  t: number[][],
  i: number,
  c: number,
  preguntar: boolean,
): PasoPerfil[] {
  const { peso, valor } = e.objetos[i - 1]!;
  const cmp = compara(e, t, i, c);
  const { sin, base, con, desde } = cmp;
  const gana = con > sin ? "con" : "sin";
  const leidas: readonly Celda[] = [
    [i - 1, c],
    [i - 1, desde],
  ];
  const lee: PasoPerfil = {
    linea: "lee",
    tabla: vaciaHasta(t, i, c),
    i,
    c,
    comparar: cmp,
    leidas,
    texto: `Objeto ${i}, capacidad ${c}. Sin él: v[${i - 1}][${c}] = ${sin}. Con él: ${valor} + v[${i - 1}][${desde}] = ${valor} + ${base} = ${con}.`,
    ...(preguntar
      ? {
          pregunta: {
            texto: `Objeto ${i}, capacidad ${c}. No llevarlo da v[${i - 1}][${c}]. Llevarlo da ${valor} + v[${i - 1}][${desde}]. ¿Cuánto vale v[${i}][${c}]?`,
            opciones: [...new Set([sin, con, sin + valor])]
              .sort((a, b) => a - b)
              .map(String),
            respuesta: String(t[i]![c]),
            pista:
              "Lee las dos celdas de la fila de arriba, suma el valor a una y quédate con el mayor.",
          },
        }
      : {}),
  };
  const decide: PasoPerfil = {
    linea: gana,
    tabla: vaciaHasta(t, i, c + 1),
    i,
    c,
    comparar: { ...cmp, gana },
    leidas,
    texto:
      gana === "con"
        ? `Gana llevarlo: ${con} contra ${sin}. v[${i - 1}][${desde}] ya respondía «qué es lo mejor con ${libres(desde)}».`
        : `Gana no llevarlo: ${sin} contra ${con}. El objeto ${i} gastaría ${peso} kilos que valen más en otros.`,
  };
  return [lee, decide];
}

function celdasClave(e: Entrada, t: number[][]) {
  const n = e.objetos.length;
  let porSin: Celda | undefined;
  for (let i = 1; i <= n && !porSin; i += 1)
    for (let c = e.objetos[i - 1]!.peso; c <= e.W; c += 1)
      if (compara(e, t, i, c).sin > compara(e, t, i, c).con) {
        porSin = [i, c];
        break;
      }
  const cabe = indices(n).findLast((k) => e.objetos[k]!.peso <= e.W);
  const final: Celda | undefined =
    cabe === undefined ? undefined : [cabe + 1, e.W];
  return { porSin, final };
}

const igual = (a: Celda | undefined, i: number, c: number) =>
  a?.[0] === i && a?.[1] === c;

export function trazarLlenar(e: Entrada): PasoPerfil[] {
  const t = resolver(e);
  const n = e.objetos.length;
  const { porSin, final } = celdasClave(e, t);
  const pasos: PasoPerfil[] = [
    {
      linea: "base",
      tabla: vaciaHasta(t, 1, 0),
      i: 0,
      leidas: [],
      texto: `Sin objetos no hay valor: la fila 0 son ceros. Cada barra es lo mejor con esa capacidad.`,
    },
  ];
  e.objetos.forEach(({ peso, valor }, k) => {
    const i = k + 1;
    const hasta = Math.min(peso, e.W + 1);
    pasos.push({
      linea: "no-cabe",
      tabla: vaciaHasta(t, i, hasta),
      i,
      leidas: [],
      texto:
        peso > e.W
          ? `Objeto ${i}: pesa ${peso} y la capacidad llega a ${e.W}. No cabe nunca, y la fila ${i} copia la de arriba.`
          : `Objeto ${i}: pesa ${peso} y vale ${valor}. Con menos de ${kilos(peso)} no cabe, y esas celdas copian la fila de arriba.`,
    });
    for (let c = peso; c <= e.W; c += 1)
      pasos.push(
        ...pasosDeCelda(e, t, i, c, igual(porSin, i, c) || igual(final, i, c)),
      );
  });
  pasos.push({
    linea: "fin",
    tabla: t,
    i: n,
    c: e.W,
    leidas: [],
    texto: `Tabla llena. La respuesta es la última celda: ${t[n]![e.W]}.`,
  });
  return pasos;
}

export function trazarRegla(e: Entrada): PasoPerfil[] {
  const t = resolver(e);
  const n = e.objetos.length;
  const { porSin, final } = celdasClave(e, t);
  const pasos: PasoPerfil[] = [];
  const ultimo = e.objetos[n - 1]!;
  const c = Math.min(ultimo.peso - 1, e.W);
  pasos.push({
    linea: "no-cabe",
    tabla: vaciaHasta(t, n, c),
    i: n,
    c,
    leidas: [[n - 1, c]],
    texto: `v[${n}][${c}]: el objeto ${n} pesa ${ultimo.peso} y solo hay ${kilos(c)}. No cabe. Queda lo de arriba: v[${n - 1}][${c}] = ${t[n - 1]![c]}.`,
  });
  if (porSin) pasos.push(...pasosDeCelda(e, t, porSin[0], porSin[1], true));
  if (final) pasos.push(...pasosDeCelda(e, t, final[0], final[1], true));
  pasos.push({
    linea: "fin",
    tabla: t,
    i: n,
    c: e.W,
    leidas: [],
    texto: `Toda celda sale igual: si no cabe, lo de arriba; si cabe, el mayor de los dos caminos. Así queda la tabla entera, y la respuesta es ${t[n]![e.W]}.`,
  });
  return pasos;
}

export function trazarSombra(e: Entrada): PasoPerfil[] {
  const t = resolver(e);
  const pasos: PasoPerfil[] = [
    {
      linea: "base",
      tabla: vaciaHasta(t, 1, 0),
      i: 0,
      leidas: [],
      texto:
        "La silueta de las barras dice qué se consigue con cada capacidad. Sin objetos, es plana.",
    },
  ];
  e.objetos.forEach(({ peso, valor }, k) => {
    const i = k + 1;
    const nueva = t[i]!;
    const gana = nueva.filter((v, c) => v !== t[i - 1]![c]).length;
    const vacia = vaciaHasta(t, i, 0);
    pasos.push({
      linea: "copia",
      tabla: vacia,
      i,
      copia: "encima",
      leidas: [],
      texto: `Objeto ${i}: pesa ${peso} y vale ${valor}. Copia la silueta de la fila ${i - 1}: es «lo mejor con lo de antes».`,
    });
    if (peso > e.W) {
      pasos.push({
        linea: "fila",
        tabla: vaciaHasta(t, i, e.W + 1),
        i,
        leidas: [],
        texto: `El objeto ${i} no cabe con ninguna capacidad: la copia se sale entera, y la fila se queda igual.`,
      });
      return;
    }
    pasos.push({
      linea: "mueve",
      tabla: vacia,
      i,
      copia: "movida",
      leidas: [],
      texto: `Muévela ${peso} a la derecha, porque llevarlo gasta ${kilos(peso)}, y súbela ${valor}, porque gana ${valor}. Lo que se sale por la derecha no cabe.`,
      ...(k === e.objetos.length - 1
        ? {
            pregunta: {
              texto: `La copia se mueve ${peso} a la derecha y sube ${valor}. ¿Qué altura queda en la última columna?`,
              opciones: [
                ...new Set([
                  t[i - 1]![e.W]!,
                  nueva[e.W]!,
                  t[i - 1]![e.W]! + valor,
                ]),
              ]
                .sort((a, b) => a - b)
                .map(String),
              respuesta: String(nueva[e.W]),
              pista: `Compara la fila de arriba con la que está ${peso} columnas a la izquierda, más ${valor}.`,
            },
          }
        : {}),
    });
    pasos.push({
      linea: "fila",
      tabla: vaciaHasta(t, i, e.W + 1),
      i,
      copia: "movida",
      leidas: [],
      texto:
        gana === 0
          ? `En ninguna columna gana la copia: este objeto no mejora nada, y la fila se queda igual.`
          : `En cada columna queda lo más alto. La copia gana en ${gana} ${gana === 1 ? "columna" : "columnas"}: esa es la recurrencia, en una imagen.`,
    });
  });
  pasos.push({
    linea: "fin",
    tabla: t,
    i: e.objetos.length,
    leidas: [],
    texto: `La última silueta acaba en ${t.at(-1)![e.W]}, el mejor valor con toda la capacidad.`,
  });
  return pasos;
}

export function trazarVuelta(e: Entrada): PasoPerfil[] {
  const t = resolver(e);
  const n = e.objetos.length;
  const dentro: number[] = [];
  let c = e.W;
  const pasos: PasoPerfil[] = [
    {
      linea: "inicio",
      tabla: t,
      i: n,
      c,
      leidas: [[n, c]],
      dentro: [],
      texto: `La tabla guarda valores, no decisiones. Empieza en la última celda: v[${n}][${c}] = ${t[n]![c]}.`,
    },
  ];
  let preguntado = false;
  for (let i = n; i >= 1; i -= 1) {
    const { peso } = e.objetos[i - 1]!;
    const a = t[i]![c]!;
    const b = t[i - 1]![c]!;
    const entra = a !== b;
    const celda: Celda = [i, c];
    const arriba: Celda = [i - 1, c];
    pasos.push({
      linea: "compara",
      tabla: t,
      i,
      c,
      leidas: [celda, arriba],
      dentro: [...dentro],
      texto: `v[${i}][${c}] = ${a} y v[${i - 1}][${c}] = ${b}. ${entra ? "Son distintas." : "Son iguales."}`,
      ...(!preguntado && i < n
        ? {
            pregunta: {
              texto: `v[${i}][${c}] = ${a} y v[${i - 1}][${c}] = ${b}. ¿Entró el objeto ${i}?`,
              opciones: ["Sí", "No"],
              respuesta: entra ? "Sí" : "No",
              pista:
                "Si sin el objeto no se alcanza ese valor, tuvo que entrar.",
            },
          }
        : {}),
    });
    if (i < n) preguntado = true;
    if (entra) {
      dentro.push(i - 1);
      const antes = c;
      c -= peso;
      pasos.push({
        linea: "entra",
        tabla: t,
        i,
        c: antes,
        leidas: [celda, [i - 1, c]],
        dentro: [...dentro],
        texto: `Sin el objeto ${i} no se llega a ${a}: tuvo que entrar. Resta su peso: c = ${antes} − ${peso} = ${c}.`,
      });
    } else {
      pasos.push({
        linea: "salta",
        tabla: t,
        i,
        c,
        leidas: [celda, arriba],
        dentro: [...dentro],
        texto: `Sin el objeto ${i} se llega igual: no hizo falta. c sigue en ${c}.`,
      });
    }
  }
  pasos.push({
    linea: "fin",
    tabla: t,
    i: n,
    leidas: [],
    dentro: [...dentro],
    texto: `Resultado: ${enFrase(dentro)}, de peso ${pesoDe(e, dentro)} y valor ${valorDe(e, dentro)}.`,
  });
  return pasos;
}

export function trazarPrueba(e: Entrada): PasoPerfil[] {
  const t = resolver(e);
  const n = e.objetos.length;
  const { peso, valor } = e.objetos[n - 1]!;
  const filaN = t[n]!;
  const columnas = indices(e.W + 1);
  const lleva = columnas.filter((c) => filaN[c] !== t[n - 1]![c]).at(-1);
  const noLleva =
    columnas.filter((c) => filaN[c] === t[n - 1]![c] && filaN[c]! > 0).at(-1) ??
    0;
  const pasos: PasoPerfil[] = [
    {
      linea: "base",
      tabla: vaciaHasta(t, 1, 0),
      i: 0,
      leidas: [],
      ciertas: 0,
      texto:
        "La prueba va fila por fila. La fila 0 es correcta: sin objetos, lo mejor es 0 con cualquier capacidad.",
    },
    {
      linea: "supone",
      tabla: vaciaHasta(t, n, 0),
      i: n,
      leidas: [],
      ciertas: n - 1,
      texto: `Supón correcta la fila ${n - 1}. Hay que ver que entonces la fila ${n} también lo es. Una selección óptima lleva el objeto ${n} o no lo lleva: no hay más casos.`,
    },
    {
      linea: "sin",
      tabla: vaciaHasta(t, n, 0),
      i: n,
      c: noLleva,
      leidas: [[n - 1, noLleva]],
      ciertas: n - 1,
      dentro: reconstruir(e, t, n, noLleva),
      texto: `Si no lo lleva, como aquí con capacidad ${noLleva}, es una selección de los ${n - 1} primeros con la misma capacidad. Eso es v[${n - 1}][${noLleva}] = ${t[n - 1]![noLleva]}, correcta por lo supuesto.`,
    },
  ];
  if (lleva === undefined) {
    pasos.push({
      linea: "fin",
      tabla: t,
      i: n,
      leidas: [],
      ciertas: n,
      texto: `Con estos datos el objeto ${n} no mejora ninguna celda. Prueba otros objetos para ver el segundo caso.`,
    });
    return pasos;
  }
  const dentro = reconstruir(e, t, n, lleva);
  const resto = lleva - peso;
  const parte = dentro.filter((k) => k !== n - 1);
  pasos.push(
    {
      linea: "lleva",
      tabla: vaciaHasta(t, n, 0),
      i: n,
      c: lleva,
      leidas: [[n - 1, resto]],
      ciertas: n - 1,
      dentro,
      resaltar: [n - 1],
      texto: `Si lo lleva, como aquí con capacidad ${lleva}, gana ${valor} y gasta ${peso}. Lo demás es una selección de los ${n - 1} primeros con ${kilos(resto)}.`,
    },
    {
      linea: "resto",
      tabla: vaciaHasta(t, n, 0),
      i: n,
      c: lleva,
      leidas: [[n - 1, resto]],
      ciertas: n - 1,
      dentro,
      resaltar: parte,
      texto: `Esa parte tiene que ser óptima para ${kilos(resto)}. Si hubiera una mejor, cambiarla mejoraría el total, y el total ya era óptimo. Vale v[${n - 1}][${resto}] = ${t[n - 1]![resto]}.`,
    },
  );
  let iguales = 0;
  for (let i = 0; i <= n; i += 1)
    for (let c = 0; c <= e.W; c += 1)
      if (t[i]![c] === fuerzaBruta(e.objetos.slice(0, i), c)) iguales += 1;
  const celdas = (n + 1) * (e.W + 1);
  pasos.push({
    linea: "fin",
    tabla: t,
    i: n,
    leidas: [],
    ciertas: n,
    texto: `La recurrencia prueba los dos casos, así que no pierde el óptimo. Comprobado aquí probando todas las selecciones: ${iguales} de ${celdas} celdas coinciden.`,
  });
  return pasos;
}

export type Direccion = "sube" | "baja";

export interface PasoFila extends PasoDeEscena {
  linea: string;
  v: readonly number[];
  pila: readonly (readonly number[])[];
  objeto: number;
  c?: number;
  desde?: number;
  repetida: boolean;
}

const tieneRepetidos = (pila: readonly (readonly number[])[]) =>
  pila.some((p) => new Set(p).size < p.length);

const columnasDe = (peso: number, W: number, d: Direccion) => {
  const subiendo = Array.from(
    { length: Math.max(0, W - peso + 1) },
    (_, k) => peso + k,
  );
  return d === "sube" ? subiendo : subiendo.reverse();
};

export function resolverFila(e: Entrada, d: Direccion): number[] {
  const v = Array<number>(e.W + 1).fill(0);
  for (const { peso, valor } of e.objetos)
    for (const c of columnasDe(peso, e.W, d))
      v[c] = Math.max(v[c]!, valor + v[c - peso]!);
  return v;
}

export function trazarFila(e: Entrada, d: Direccion): PasoFila[] {
  const pasos: PasoFila[] = [];
  const v = Array<number>(e.W + 1).fill(0);
  const pila: number[][] = v.map(() => []);
  const foto = (
    linea: string,
    texto: string,
    objeto: number,
    extra: Partial<PasoFila> = {},
  ) =>
    pasos.push({
      linea,
      texto,
      objeto,
      v: [...v],
      pila: pila.map((p) => [...p]),
      repetida: tieneRepetidos(pila),
      ...extra,
    });
  foto(
    "inicio",
    `Una sola fila de ${e.W + 1} celdas, en ceros. c va ${d === "sube" ? "subiendo" : "bajando"}. Cada bloque de una barra es un objeto contado.`,
    0,
  );
  e.objetos.forEach(({ peso, valor }, k) => {
    const columnas = columnasDe(peso, e.W, d);
    const enPregunta =
      k === 0 ? columnas[Math.min(2, columnas.length - 1)] : undefined;
    for (const c of columnas) {
      const desde = c - peso;
      const leida = v[desde]!;
      const nuevo = valor + leida;
      if (c === enPregunta) {
        const queda = Math.max(v[c]!, nuevo);
        foto("lee", `Va la celda ${c}: lee v[${desde}].`, k, {
          c,
          desde,
          pregunta: {
            texto: `c = ${c}. v[${desde}] vale ${leida} ahora mismo y el objeto ${k + 1} vale ${valor}. ¿Cuánto valdrá v[${c}]?`,
            opciones: [...new Set([valor, queda, v[c]!])]
              .sort((a, b) => a - b)
              .map(String),
            respuesta: String(queda),
            pista: `v[${c}] ← mayor(v[${c}], ${valor} + v[${desde}]), con lo que hay en este momento.`,
          },
        });
      }
      const antes = v[c]!;
      if (nuevo > antes) {
        v[c] = nuevo;
        pila[c] = [...pila[desde]!, k];
      }
      const doble = new Set(pila[c]).size < pila[c]!.length;
      foto(
        "escribe",
        `v[${c}] = mayor(${antes}, ${valor} + v[${desde}]) = mayor(${antes}, ${valor} + ${leida}) = ${v[c]}.${
          doble
            ? ` Aquí el objeto ${k + 1} ya está contado más de una vez.`
            : ""
        }`,
        k,
        { c, desde },
      );
    }
  });
  const real = resolver(e).at(-1)![e.W]!;
  const obtenido = v[e.W]!;
  foto(
    "fin",
    obtenido === real
      ? `Devuelve ${obtenido}, y es correcto. ${d === "baja" ? "Bajando, la celda de la izquierda sigue siendo la de la fila anterior." : "Con estos datos no se notó: prueba un objeto ligero."}`
      : `Devuelve ${obtenido}, y lo correcto es ${real}: el mismo objeto se contó varias veces.`,
    e.objetos.length - 1,
  );
  return pasos;
}

export function medirCeldas(n: number, W: number) {
  let x = 12345;
  const azar = (tope: number) => {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    return 1 + ((x >> 8) % tope);
  };
  const v = new Int32Array(W + 1);
  let celdas = W + 1;
  for (let k = 0; k < n; k += 1) {
    const peso = azar(W);
    const valor = azar(100);
    for (let c = W; c >= 0; c -= 1) {
      celdas += 1;
      if (c >= peso) {
        const con = valor + v[c - peso]!;
        if (con > v[c]!) v[c] = con;
      }
    }
  }
  return { celdas, mejor: v[W]! };
}

export function duracion(ns: number) {
  const trozos: [number, string][] = [
    [3.6e12, "horas"],
    [6e10, "min"],
    [1e9, "s"],
    [1e6, "ms"],
    [1e3, "µs"],
  ];
  for (const [en, unidad] of trozos)
    if (ns >= en) return `${coma(Number((ns / en).toPrecision(2)))} ${unidad}`;
  return `${coma(Number(ns.toPrecision(2)))} ns`;
}

const POR_SEGUNDO = 1e9;

const VOLADOS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

export function grande(v: number) {
  if (v < 1e9) return miles(v);
  let e = Math.floor(Math.log10(v));
  let m = Math.round(v / 10 ** e);
  if (m === 10) {
    m = 1;
    e += 1;
  }
  const volado = [...String(e)].map((d) => VOLADOS[Number(d)]).join("");
  return `≈ ${m} · 10${volado}`;
}

const potencia = (W: number) =>
  W >= 1e9
    ? `10${[...String(Math.round(Math.log10(W)))].map((d) => VOLADOS[Number(d)]).join("")}`
    : miles(W);

export interface PasoCifras extends PasoDeEscena {
  linea: string;
  n: number;
  W: number;
  textoW: string;
  cifras: number;
  celdasW: number;
  textoCeldas: string;
  celdasN: number;
  tiempo: string;
  marcas: readonly number[];
  serieW: readonly (number | null)[];
  serieN: readonly (number | null)[];
  hasta: number;
}

const ANADIDAS = [0, 1, 2, 3];

export function trazarCifras(n: number, W0: number): PasoCifras[] {
  const porW = ANADIDAS.map((k) => medirCeldas(n, W0 * 10 ** k).celdas);
  const porN = ANADIDAS.map((k) => medirCeldas(n + k, W0).celdas);
  const pasos: PasoCifras[] = [];
  ANADIDAS.forEach((k) => {
    const W = W0 * 10 ** k;
    const celdasW = porW[k]!;
    const celdasN = porN[k]!;
    if (k === 2) {
      const previa = porW[1]!;
      pasos.push({
        ...pasos.at(-1)!,
        linea: "reto",
        texto: "Mira el siguiente punto.",
        pregunta: {
          texto: `Con W = ${miles(W0 * 10)} son ${miles(previa)} celdas. Si escribes una cifra más en W, ¿cuántas celdas serán, más o menos?`,
          opciones: [previa + 1, previa * 2, previa * 10].map((v) =>
            miles(Math.round(v / 1000) * 1000),
          ),
          respuesta: miles(Math.round((previa * 10) / 1000) * 1000),
          pista:
            "Una cifra más multiplica W por 10, y W es el ancho de la tabla.",
        },
      });
    }
    pasos.push({
      linea: "mide",
      n,
      W,
      textoW: potencia(W),
      cifras: String(W).length,
      celdasW,
      textoCeldas: grande(celdasW),
      celdasN,
      tiempo: duracion((celdasW / POR_SEGUNDO) * 1e9),
      marcas: ANADIDAS,
      serieW: porW,
      serieN: porN,
      hasta: k + 1,
      texto:
        k === 0
          ? `${n} objetos y W = ${miles(W)}, que se escribe con ${String(W).length} cifras. La tabla escribe ${miles(celdasW)} celdas.`
          : `W = ${miles(W)}: una cifra más al escribirla. ${miles(celdasW)} celdas. Con ${k} ${k === 1 ? "objeto" : "objetos"} más en cambio: ${miles(celdasN)}.`,
    });
  });
  const W = 10 ** 12;
  const celdasW = (n + 1) * (W + 1);
  pasos.push({
    linea: "calcula",
    n,
    W,
    textoW: potencia(W),
    cifras: String(W).length,
    celdasW,
    textoCeldas: grande(celdasW),
    celdasN: porN.at(-1)!,
    tiempo: duracion((celdasW / POR_SEGUNDO) * 1e9),
    marcas: ANADIDAS,
    serieW: porW,
    serieN: porN,
    hasta: ANADIDAS.length,
    texto: `Con W = 1 000 000 000 000, que son solo ${String(W).length} cifras, serían ${grande(celdasW)} celdas. Esta no se ejecuta: a mil millones por segundo tardaría ${duracion((celdasW / POR_SEGUNDO) * 1e9)}.`,
  });
  return pasos;
}
