import type { PasoDeEscena } from "./alg-pregunta";
import {
  comparar,
  comoDesigualdad,
  dec,
  escribir,
  esquinasDe,
  etiqueta,
  expresion,
  num,
  q,
  resolver,
  rotulo,
  type Nodo,
  type Programa,
  type Punto,
  type Q,
  type Restriccion,
  type Solucion,
} from "./programacion-lineal";

export interface Fila {
  peso: number;
  a: number;
  b: number;
  c: number;
  volteada: boolean;
}

export interface Combinacion {
  filas: Fila[];
  x: number;
  y: number;
  cota: number;
  signos: boolean;
  cubre: readonly [boolean, boolean];
  valida: boolean;
  rota: boolean;
}

export function combinar(p: Programa, pesos: readonly number[]): Combinacion {
  const filas = p.restricciones.map((r, i) => {
    const peso = pesos[i] ?? 0;
    return {
      peso,
      a: peso * r.a,
      b: peso * r.b,
      c: peso * r.c,
      volteada: peso < 0,
    };
  });
  const x = filas.reduce((s, f) => s + f.a, 0);
  const y = filas.reduce((s, f) => s + f.b, 0);
  const cota = filas.reduce((s, f) => s + f.c, 0);
  const signos = pesos.every((w) => w >= 0);
  const cubre = [x >= p.objetivo[0], y >= p.objetivo[1]] as const;
  const valida = signos && cubre[0] && cubre[1];
  const r = resolver(p);
  const rota = !valida && r.estado === "optimo" && num(r.valor) > cota;
  return { filas, x, y, cota, signos, cubre, valida, rota };
}

export function leerCombinacion(p: Programa, pesos: readonly number[]) {
  const c = combinar(p, pesos);
  const r = resolver(p);
  const optimo = r.estado === "optimo" ? num(r.valor) : undefined;
  const objetivo = expresion(p.objetivo[0], p.objetivo[1]);
  if (!c.signos)
    return "Un peso negativo le da la vuelta a su desigualdad: las dos ya no apuntan al mismo lado y no se pueden sumar.";
  if (!c.valida) {
    const falta = !c.cubre[0]
      ? `${dec(c.x)}x se queda corto contra ${p.objetivo[0]}x`
      : `${dec(c.y)}y se queda corto contra ${p.objetivo[1]}y`;
    return c.rota && optimo !== undefined
      ? `${falta}. La cota ${dec(c.cota)} es falsa: hay un plan que gana ${dec(optimo)}.`
      : `${falta}, así que la suma no acota a ${objetivo}.`;
  }
  if (c.cota === optimo)
    return `Estos pesos dan ${dec(c.cota)}, justo lo que gana el mejor plan: es la prueba de que nada lo supera.`;
  return `Cota válida: ningún plan pasa de ${dec(c.cota)}. Es cierta, pero queda floja: busca una más baja.`;
}

export interface PasoSuma extends PasoDeEscena {
  fase: "inicio" | "uno" | "dos" | "suma" | "cota";
  visibles: number;
}

export function trazarSuma(p: Programa, pesos: readonly number[]): PasoSuma[] {
  const c = combinar(p, pesos);
  const [r1, r2] = p.restricciones as [Restriccion, Restriccion];
  const fila = (k: 0 | 1) =>
    `${dec(c.filas[k]!.peso)} × (${comoDesigualdad(k === 0 ? r1 : r2)})`;
  const ladoDerecho = `${r1.c} × ${dec(c.filas[0]!.peso)} + ${r2.c} × ${dec(c.filas[1]!.peso)}`;
  const correcta = dec(c.cota);
  const opciones = [c.cota - 3, c.cota, c.cota + 3].map(dec);
  const r = resolver(p);
  const alcanzada =
    r.estado === "optimo" && num(r.valor) === c.cota
      ? `Como ${etiqueta(r.punto)} gana ${correcta}, es óptimo. Esos dos pesos son el certificado.`
      : "";
  return [
    {
      fase: "inicio",
      visibles: 0,
      texto: `Tienes dos desigualdades y quieres acotar ${expresion(p.objetivo[0], p.objetivo[1])}. Si las multiplicas por números positivos y las sumas, sigue siendo cierto.`,
    },
    {
      fase: "uno",
      visibles: 1,
      texto: `Multiplica la de ${rotulo(r1)} por ${dec(c.filas[0]!.peso)}: ${fila(0)}.`,
    },
    {
      fase: "dos",
      visibles: 2,
      texto: `Multiplica la de ${rotulo(r2)} por ${dec(c.filas[1]!.peso)}: ${fila(1)}.`,
    },
    {
      fase: "suma",
      visibles: 3,
      texto: `Al sumar, la izquierda queda ${expresion(c.x, c.y)}: justo lo que se quería acotar.`,
    },
    {
      fase: "cota",
      visibles: 3,
      texto: `Cualquier plan posible gana ${correcta} o menos, y no hizo falta recorrer nada. ${alcanzada}`,
      pregunta: {
        texto: `¿Cuánto vale la derecha? ${ladoDerecho}`,
        opciones,
        respuesta: correcta,
        pista: "Multiplica cada límite por su peso y suma.",
      },
    },
  ];
}

export interface PasoPesos extends PasoDeEscena {
  pesos: readonly number[];
}

export function trazarPesos(p: Programa): PasoPesos[] {
  const presets: { pesos: number[]; intro: string }[] = [
    { pesos: [1, 0], intro: "Usa solo las tablas." },
    { pesos: [0.5, 0.5], intro: "Mitad y mitad." },
    { pesos: [1.25, -0.25], intro: "Con un peso negativo." },
    { pesos: [1, 0.25], intro: "Ahora tú: baja la cota con los controles." },
  ];
  return presets.map(({ pesos, intro }) => ({
    pesos,
    texto: `${intro} ${leerCombinacion(p, pesos)}`,
  }));
}

export const VARIABLES_DUAL = ["u", "v"] as const;

export function dualDe(p: Programa): Programa {
  const [r1, r2] = p.restricciones as [Restriccion, Restriccion];
  return {
    objetivo: [-r1.c + 0, -r2.c + 0],
    restricciones: [
      { a: -r1.a + 0, b: -r2.a + 0, c: -p.objetivo[0] + 0, mayor: true },
      { a: -r1.b + 0, b: -r2.b + 0, c: -p.objetivo[1] + 0, mayor: true },
    ],
  };
}

export function resolverDual(p: Programa): Solucion {
  const r = resolver(dualDe(p));
  return r.estado === "optimo"
    ? { ...r, valor: q(-r.valor[0], r.valor[1]) }
    : r;
}

export function esquinasDual(p: Programa): Nodo[] {
  return esquinasDe(dualDe(p)).map((e) => ({
    x: e.x,
    y: e.y,
    valor: q(-e.valor[0], e.valor[1]),
    etiqueta: etiqueta(e),
  }));
}

export const esquinasPrimal = (p: Programa): Nodo[] =>
  esquinasDe(p).map((e) => ({
    x: e.x,
    y: e.y,
    valor: e.valor,
    etiqueta: etiqueta(e),
  }));

export function textoPrimal(p: Programa) {
  return {
    objetivo: `maximizar ${expresion(p.objetivo[0], p.objetivo[1])}`,
    restricciones: p.restricciones.map((r) => comoDesigualdad(r)),
    signos: "x ≥ 0, y ≥ 0",
  };
}

export function textoDual(p: Programa) {
  const d = dualDe(p);
  return {
    objetivo: `minimizar ${expresion(-d.objetivo[0], -d.objetivo[1], VARIABLES_DUAL)}`,
    restricciones: d.restricciones.map((r) =>
      comoDesigualdad(r, VARIABLES_DUAL),
    ),
    signos: "u ≥ 0, v ≥ 0",
  };
}

export interface PasoDual extends PasoDeEscena {
  fase:
    | "primal"
    | "variables"
    | "restricciones"
    | "objetivo"
    | "region"
    | "minimo"
    | "sin-dual"
    | "sin-primal";
  dual?: { punto: Punto; valor: Q };
}

export function trazarDual(p: Programa): PasoDual[] {
  const [r1, r2] = p.restricciones as [Restriccion, Restriccion];
  const d = textoDual(p);
  const inicio: PasoDual[] = [
    {
      fase: "primal",
      texto:
        "Buscar la mejor cota también es un programa lineal. Se construye a partir del original, que se llama primal, sin pensar: cada pieza cambia de lugar.",
    },
    {
      fase: "variables",
      texto: `Cada restricción da una variable: la de ${rotulo(r1)} da u y la de ${rotulo(r2)} da v.`,
    },
    {
      fase: "restricciones",
      texto: `Cada variable da una restricción: la columna de x da ${d.restricciones[0]} y la de y da ${d.restricciones[1]}. El ≤ se vuelve ≥.`,
    },
    {
      fase: "objetivo",
      texto: `Los límites pasan a ser el objetivo y el máximo se vuelve mínimo: ${d.objetivo}. Este programa se llama dual.`,
    },
  ];
  const r = resolverDual(p);
  if (r.estado === "vacia")
    return [
      ...inicio,
      {
        fase: "sin-dual",
        texto:
          "El dual no tiene ningún punto: ningunos pesos pueden acotar el objetivo, y por eso el primal no tiene techo.",
      },
    ];
  if (r.estado === "sin-tope")
    return [
      ...inicio,
      {
        fase: "sin-primal",
        texto:
          "El dual baja sin fin, así que no hay cota que lo detenga: el primal no tiene ni un solo plan posible.",
      },
    ];
  const esquinas = esquinasDual(p);
  const empate =
    esquinas.filter((e) => comparar(e.valor, r.valor) === 0).length > 1;
  const objetivoDual = d.objetivo.replace("minimizar ", "");
  return [
    ...inicio,
    {
      fase: "region",
      texto: `También es una región con esquinas, solo que abierta hacia arriba: los pesos pueden crecer tanto como quieras, y la cota empeora.`,
      ...(empate || esquinas.length < 2
        ? {}
        : {
            pregunta: {
              texto: `Las esquinas del dual dan cotas. ¿Cuál hace mínimo ${objetivoDual}?`,
              opciones: esquinas.map((e) => e.etiqueta),
              respuesta: etiqueta(r.punto),
              pista: `Calcula ${objetivoDual} en cada esquina.`,
            },
          }),
    },
    {
      fase: "minimo",
      dual: { punto: r.punto, valor: r.valor },
      texto: `El mínimo está en ${etiqueta(r.punto)} y vale ${escribir(r.valor)}. Son los pesos del certificado: la mejor cota es exactamente el máximo del primal.`,
    },
  ];
}

export interface PasoHueco extends PasoDeEscena {
  fase: "inicio" | "par" | "cierre" | "sin-optimo";
  primal: readonly Nodo[];
  dual: readonly Nodo[];
  pk?: number;
  dk?: number;
  hueco?: number;
}

const ordenados = (n: readonly Nodo[], signo: 1 | -1) =>
  [...n].sort((a, b) => signo * comparar(a.valor, b.valor));

export function trazarHueco(p: Programa): PasoHueco[] {
  const rp = resolver(p);
  const rd = resolverDual(p);
  if (rp.estado !== "optimo" || rd.estado !== "optimo")
    return [
      {
        fase: "sin-optimo",
        primal: [],
        dual: [],
        texto:
          "Con estos datos uno de los dos programas no tiene óptimo, y no hay hueco que medir. Prueba con otros.",
      },
    ];
  const primal = ordenados(esquinasPrimal(p), 1);
  const dual = ordenados(esquinasDual(p), -1);
  const pasos: PasoHueco[] = [
    {
      fase: "inicio",
      primal,
      dual,
      texto:
        "Abajo, lo que ganan los planes. Arriba, las cotas de los pesos. Toca cualquier esquina de las dos regiones para compararlas.",
      pregunta: {
        texto:
          "Toma cualquier plan posible y cualquier par de pesos válidos. ¿Puede el plan ganar más que la cota?",
        opciones: ["Sí", "No"],
        respuesta: "No",
        pista:
          "Recuerda la cuenta: los pesos acotan a todo plan posible, sea cual sea.",
      },
    },
  ];
  const total = Math.max(primal.length, dual.length);
  for (let i = 0; i < total; i++) {
    const pk = Math.min(i, primal.length - 1);
    const dk = Math.min(i, dual.length - 1);
    const hueco = num(dual[dk]!.valor) - num(primal[pk]!.valor);
    const final = i === total - 1;
    pasos.push({
      fase: final ? "cierre" : "par",
      primal,
      dual,
      pk,
      dk,
      hueco,
      texto: final
        ? `Hueco 0: el plan ${primal[pk]!.etiqueta} y los pesos ${dual[dk]!.etiqueta} valen ${escribir(primal[pk]!.valor)}. Ese encuentro es la dualidad fuerte: siempre existe un certificado exacto.`
        : `El plan ${primal[pk]!.etiqueta} gana ${escribir(primal[pk]!.valor)} y los pesos ${dual[dk]!.etiqueta} acotan en ${escribir(dual[dk]!.valor)}. Queda un hueco de ${dec(hueco)}. Que nunca sea negativo es la dualidad débil.`,
    });
  }
  return pasos;
}

export function precios(p: Programa): Q[] {
  const r = resolverDual(p);
  return r.estado === "optimo" ? [r.punto.x, r.punto.y] : [];
}

export function conLimites(p: Programa, limites: readonly number[]): Programa {
  return {
    ...p,
    restricciones: p.restricciones.map((r, i) => ({
      ...r,
      c: limites[i] ?? r.c,
    })),
  };
}

export function valorCon(p: Programa, limites: readonly number[]) {
  const r = resolver(conLimites(p, limites));
  return r.estado === "optimo" ? num(r.valor) : undefined;
}

export interface PasoSombra extends PasoDeEscena {
  limites: readonly number[];
  valor: number;
  base: number;
}

export function leerSombra(p: Programa, limites: readonly number[]) {
  const base = valorCon(
    p,
    p.restricciones.map((r) => r.c),
  );
  const valor = valorCon(p, limites);
  if (base === undefined || valor === undefined)
    return "Con estos límites no hay óptimo.";
  const cambio = valor - base;
  const nombres = p.restricciones.map(rotulo);
  const texto = limites.map((l, i) => `${dec(l)} ${nombres[i]}`).join(" y ");
  return `Con ${texto} el mejor plan gana ${dec(valor)}: ${cambio >= 0 ? "+" : "−"}${dec(Math.abs(cambio))} sobre ${dec(base)}.`;
}

export function trazarSombra(p: Programa): PasoSombra[] {
  const [c1, c2] = p.restricciones.map((r) => r.c) as [number, number];
  const base = valorCon(p, [c1, c2]) ?? 0;
  const [u, v] = precios(p);
  const paso = (limites: number[], texto: string): PasoSombra => ({
    limites,
    valor: valorCon(p, limites) ?? base,
    base,
    texto,
  });
  const nombres = p.restricciones.map(rotulo);
  const pv = v ? num(v) : 0;
  return [
    paso(
      [c1, c2],
      `Con ${c1} ${nombres[0]} y ${c2} ${nombres[1]} el mejor plan gana ${dec(base)}. Los pesos del certificado fueron ${u ? escribir(u) : 0} y ${v ? escribir(v) : 0}.`,
    ),
    paso(
      [c1 + 1, c2],
      `Una unidad más de ${nombres[0]}: ${leerSombra(p, [c1 + 1, c2])} Es su peso.`,
    ),
    {
      ...paso(
        [c1, c2 + 1],
        `${leerSombra(p, [c1, c2 + 1])} A esos pesos se les llama precios sombra: dicen qué recurso vale la pena comprar.`,
      ),
      pregunta: {
        texto: `Vuelves a ${c1} ${nombres[0]}. ¿Cuánto sube la ganancia con una unidad más de ${nombres[1]}?`,
        opciones: [pv / 2, pv, pv * 2].map(dec),
        respuesta: dec(pv),
        pista: "Es el peso de esa restricción en el certificado.",
      },
    },
    paso(
      [c1, c2 * 2],
      `El precio vale mientras la esquina sea el cruce de las mismas dos rectas. ${leerSombra(p, [c1, c2 * 2])}`,
    ),
    paso(
      [c1, c2 * 2 + 1],
      `Una unidad más ya no da nada: la otra restricción manda y sobran ${nombres[1]}. ${leerSombra(p, [c1, c2 * 2 + 1])}`,
    ),
  ];
}

export type Matriz = readonly (readonly number[])[];

export const COSTOS: Matriz = [
  [4, 1, 3],
  [2, 0, 5],
  [3, 2, 2],
];

export function permutaciones(n: number): number[][] {
  const out: number[][] = [];
  const armar = (hecho: number[]) => {
    if (hecho.length === n) out.push(hecho);
    else
      for (let t = 0; t < n; t++) if (!hecho.includes(t)) armar([...hecho, t]);
  };
  armar([]);
  return out;
}

export const costoDe = (m: Matriz, perm: readonly number[]) =>
  perm.reduce((s, t, i) => s + m[i]![t]!, 0);

export function factorial(n: number) {
  let f = 1n;
  for (let i = 2n; i <= BigInt(n); i++) f *= i;
  return f.toString().replace(/\B(?=(\d{3})+$)/g, " ");
}

export interface PasoAsignar extends PasoDeEscena {
  fase: "prueba" | "mejora" | "fin";
  perm: readonly number[];
  costo: number;
  mejor: number;
  mejorPerm: readonly number[];
  probadas: number;
  total: number;
}

const leerPerm = (perm: readonly number[]) =>
  perm.map((t, i) => `${i} → ${t}`).join(", ");

export function trazarAsignar(m: Matriz): PasoAsignar[] {
  const todas = permutaciones(m.length);
  const pasos: PasoAsignar[] = [];
  let mejor = Infinity;
  let mejorPerm: readonly number[] = todas[0]!;
  todas.forEach((perm, k) => {
    const costo = costoDe(m, perm);
    const suma = perm.map((t, i) => m[i]![t]!).join(" + ");
    const antes = mejor;
    if (costo < mejor) {
      mejor = costo;
      mejorPerm = perm;
    }
    const opciones = [...new Set([costo - 2, costo, costo + 2])]
      .filter((v) => v >= 0)
      .map(String);
    pasos.push({
      fase: costo < antes ? "mejora" : "prueba",
      perm,
      costo,
      mejor,
      mejorPerm,
      probadas: k + 1,
      total: todas.length,
      texto: `${leerPerm(perm)} cuesta ${suma} = ${costo}.${costo < antes ? " Es la mejor hasta ahora." : ""}`,
      ...(k === 1
        ? {
            pregunta: {
              texto: `Las celdas doradas son ${leerPerm(perm)}. ¿Cuánto cuesta esta asignación?`,
              opciones,
              respuesta: String(costo),
              pista: "Suma las tres celdas doradas.",
            },
          }
        : {}),
    });
  });
  pasos.push({
    fase: "fin",
    perm: mejorPerm,
    costo: mejor,
    mejor,
    mejorPerm,
    probadas: todas.length,
    total: todas.length,
    texto: `Probar las ${todas.length} da ${mejor}. Con 20 trabajadores serían ${factorial(20)} asignaciones: hace falta otra forma de saber que no hay nada mejor.`,
  });
  return pasos;
}

export type Veredicto = "certifica" | "flojo" | "invalido";

export interface PasoComprobar extends PasoDeEscena {
  fase: "inicio" | "celda" | "roto" | "suma" | "fin";
  celda?: readonly [number, number];
  comparadas: number;
  suma: number;
  costo: number;
  perm: readonly number[];
  veredicto?: Veredicto;
}

const totalDe = (a: readonly number[]) => a.reduce((s, v) => s + v, 0);

export function trazarComprobar(
  m: Matriz,
  perm: readonly number[],
  u: readonly number[],
  v: readonly number[],
): PasoComprobar[] {
  const suma = totalDe(u) + totalDe(v);
  const costo = costoDe(m, perm);
  const base = { suma, costo, perm };
  const pasos: PasoComprobar[] = [
    {
      fase: "inicio",
      comparadas: 0,
      ...base,
      texto: `Un número por trabajador y uno por tarea. Hay que comprobar u[i] + v[j] ≤ costo en todas las celdas.`,
    },
  ];
  let comparadas = 0;
  for (let i = 0; i < m.length; i++)
    for (let j = 0; j < m.length; j++) {
      comparadas += 1;
      const s = u[i]! + v[j]!;
      const c = m[i]![j]!;
      if (s > c) {
        const fin = {
          fase: "roto" as const,
          celda: [i, j] as const,
          comparadas,
          ...base,
          veredicto: "invalido" as const,
          texto: `Fila ${i}, columna ${j}: ${s} ≤ ${c} es falso. Este certificado no vale: esa celda queda por debajo de lo que promete.`,
        };
        pasos.push(fin);
        return pasos;
      }
      pasos.push({
        fase: "celda",
        celda: [i, j],
        comparadas,
        ...base,
        texto: `Fila ${i}, columna ${j}: ${u[i]} + ${v[j]} = ${s} ≤ ${c}.`,
      });
    }
  const iguales = suma === costo;
  pasos.push({
    fase: "suma",
    comparadas,
    ...base,
    texto: `Las ${comparadas} celdas cumplen. Suma de todos los u y v: ${suma}. La asignación cuesta ${costo}.`,
    pregunta: {
      texto: `Suma de los u y v: ${suma}. La asignación marcada cuesta ${costo}. ¿Queda demostrado que es óptima?`,
      opciones: ["Sí", "No"],
      respuesta: iguales ? "Sí" : "No",
      pista:
        "La suma es un mínimo para toda asignación. Solo prueba algo si esta asignación lo alcanza.",
    },
  });
  pasos.push({
    fase: "fin",
    comparadas,
    ...base,
    veredicto: iguales ? "certifica" : "flojo",
    texto: iguales
      ? `Toda asignación cuesta al menos ${suma}, y esta cuesta ${costo}: ninguna es mejor. ${comparadas} comparaciones sustituyen a probar todas las asignaciones.`
      : `Toda asignación cuesta al menos ${suma}, pero esta cuesta ${costo}. Queda un hueco: no se demuestra nada sobre ella.`,
  });
  return pasos;
}

export function desglose(
  m: Matriz,
  u: readonly number[],
  v: readonly number[],
  perm: readonly number[],
) {
  return {
    base: totalDe(u) + totalDe(v),
    excesos: perm.map((t, i) => m[i]![t]! - u[i]! - v[t]!),
  };
}

export interface PasoTodas extends PasoDeEscena {
  fase: "inicio" | "una" | "fin";
  perm: readonly number[];
  hechas: number;
  todas: readonly (readonly number[])[];
}

export function trazarTodas(
  m: Matriz,
  u: readonly number[],
  v: readonly number[],
): PasoTodas[] {
  const todas = permutaciones(m.length);
  const suma = totalDe(u) + totalDe(v);
  const pasos: PasoTodas[] = [
    {
      fase: "inicio",
      perm: todas[0]!,
      hechas: 0,
      todas,
      texto: `Cada celda vale u[i] + v[j] más lo que sobra. Una asignación usa cada fila y cada columna una vez, así que paga todos los u y todos los v: ${suma}.`,
    },
  ];
  todas.forEach((perm, k) => {
    const d = desglose(m, u, v, perm);
    const sobra = totalDe(d.excesos);
    pasos.push({
      fase: "una",
      perm,
      hechas: k + 1,
      todas,
      texto: `${leerPerm(perm)}: ${d.base} de la base más ${sobra} que sobra (${d.excesos.join(" + ")}) dan ${d.base + sobra}.`,
    });
  });
  pasos.push({
    fase: "fin",
    perm: pasos.at(-1)!.perm,
    hechas: todas.length,
    todas,
    texto: `Ninguna barra baja de ${suma}, porque lo que sobra nunca es negativo. No hizo falta construirlas: bastó comprobar las celdas una vez.`,
  });
  return pasos;
}

export type LecturaMatriz =
  { ok: true; matriz: number[][] } | { ok: false; error: string };

const filasDe = (texto: string) =>
  texto
    .split(/[;\n]/)
    .map((f) =>
      f
        .trim()
        .replaceAll("−", "-")
        .split(/[\s,]+/)
        .filter(Boolean),
    )
    .filter((f) => f.length > 0);

const entero = (t: string) => /^-?\d+$/.test(t);

export function leerMatriz(texto: string): LecturaMatriz {
  const filas = filasDe(texto);
  if (filas.length !== 3 || filas.some((f) => f.length !== 3))
    return {
      ok: false,
      error: "Escribe tres filas de tres números, separadas por punto y coma.",
    };
  const malo = filas.flat().find((t) => !entero(t) || Math.abs(Number(t)) > 99);
  if (malo)
    return { ok: false, error: `«${malo}» no es un entero entre −99 y 99.` };
  return { ok: true, matriz: filas.map((f) => f.map(Number)) };
}

export type LecturaCertificado =
  { ok: true; u: number[]; v: number[] } | { ok: false; error: string };

export function leerCertificado(texto: string): LecturaCertificado {
  const filas = filasDe(texto);
  if (filas.length !== 2 || filas.some((f) => f.length !== 3))
    return {
      ok: false,
      error: "Escribe los tres u, punto y coma, y los tres v.",
    };
  const malo = filas.flat().find((t) => !entero(t) || Math.abs(Number(t)) > 99);
  if (malo)
    return { ok: false, error: `«${malo}» no es un entero entre −99 y 99.` };
  return {
    ok: true,
    u: filas[0]!.map(Number),
    v: filas[1]!.map(Number),
  };
}

export function simplexTabla(
  c: readonly number[],
  A: readonly (readonly number[])[],
  b: readonly number[],
) {
  const n = c.length;
  const m = A.length;
  const tabla = A.map((fila, i) => [
    ...fila,
    ...Array.from({ length: m }, (_, k) => (k === i ? 1 : 0)),
    b[i]!,
  ]);
  const z = [...c.map((v) => -v), ...Array<number>(m + 1).fill(0)];
  let pivotes = 0;
  while (pivotes < 100000) {
    let entra = -1;
    let menor = -1e-9;
    for (let j = 0; j < n + m; j++)
      if (z[j]! < menor) {
        menor = z[j]!;
        entra = j;
      }
    if (entra < 0) break;
    let sale = -1;
    let razon = Infinity;
    for (let i = 0; i < m; i++) {
      const a = tabla[i]![entra]!;
      if (a <= 1e-9) continue;
      const r = tabla[i]![n + m]! / a;
      if (r < razon - 1e-12) {
        razon = r;
        sale = i;
      }
    }
    if (sale < 0) break;
    const p = tabla[sale]![entra]!;
    const fila = tabla[sale]!.map((v) => v / p);
    tabla[sale] = fila;
    for (let i = 0; i < m; i++) {
      if (i === sale) continue;
      const k = tabla[i]![entra]!;
      if (k !== 0) tabla[i] = tabla[i]!.map((v, j) => v - k * fila[j]!);
    }
    const k = z[entra]!;
    for (let j = 0; j <= n + m; j++) z[j] = z[j]! - k * fila[j]!;
    pivotes += 1;
  }
  return { pivotes, valor: z[n + m]! };
}

export function kleeMinty(n: number) {
  const c = Array.from({ length: n }, (_, j) => 2 ** (n - 1 - j));
  const A = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      j < i ? 2 ** (i - j + 1) : j === i ? 1 : 0,
    ),
  );
  const b = Array.from({ length: n }, (_, i) => 5 ** (i + 1));
  return { c, A, b };
}

function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MUESTRAS = 20;

function pivotesAlAzar(n: number) {
  const r = azar(1000 + n);
  const entre = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  let total = 0;
  for (let k = 0; k < MUESTRAS; k++) {
    const c = Array.from({ length: n }, () => entre(1, 9));
    const A = Array.from({ length: n }, () =>
      Array.from({ length: n }, () => entre(1, 9)),
    );
    const b = Array.from({ length: n }, () => entre(50, 99));
    total += simplexTabla(c, A, b).pivotes;
  }
  return total / MUESTRAS;
}

export interface Pivotes {
  n: number[];
  dificil: number[];
  azar: number[];
}

export function medirPivotes(hasta: number): Pivotes {
  const n = Array.from({ length: hasta - 1 }, (_, k) => k + 2);
  return {
    n,
    dificil: n.map((k) => {
      const { c, A, b } = kleeMinty(k);
      return simplexTabla(c, A, b).pivotes;
    }),
    azar: n.map(pivotesAlAzar),
  };
}

export interface PasoPivotes extends PasoDeEscena {
  hasta: number;
  n: number;
  dificil: number;
  azar: number;
  medida: Pivotes;
}

export function trazarPivotes(tope: number): PasoPivotes[] {
  const medida = medirPivotes(tope);
  return medida.n.map((n, k) => {
    const dificil = medida.dificil[k]!;
    const prom = medida.azar[k]!;
    const paso: PasoPivotes = {
      hasta: k + 1,
      n,
      dificil,
      azar: prom,
      medida,
      texto: `Con ${n} variables, el cubo aplastado pide ${dificil} pasos del símplex y los programas al azar, ${dec(prom)} de media.`,
    };
    if (n === 5)
      return {
        ...paso,
        pregunta: {
          texto: `Con 2, 3 y 4 variables el caso difícil pidió ${medida.dificil[0]}, ${medida.dificil[1]} y ${medida.dificil[2]} pasos. ¿Cuántos pedirá con 5?`,
          opciones: [21, 31, 25].map(String),
          respuesta: String(dificil),
          pista:
            "Mira cuánto crece de un tamaño al siguiente: casi se duplica.",
        },
      };
    return paso;
  });
}
