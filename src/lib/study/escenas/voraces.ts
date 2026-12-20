import { leerNumeros } from "./alg-entrada";
import type { PasoDeEscena, Pregunta } from "./alg-pregunta";
import {
  crearEntrada,
  pesoDe,
  reconstruir,
  valorDe,
  voraz as vorazMochila,
  type Entrada,
  type Regla as ReglaMochila,
} from "./mochila";

export interface Pedido {
  id: string;
  inicio: number;
  fin: number;
}

export const pedidosDe = (pares: readonly (readonly [number, number])[]) =>
  pares.map(([inicio, fin], k): Pedido => ({
    id: String.fromCharCode(65 + k),
    inicio,
    fin,
  }));

export const PEDIDOS = pedidosDe([
  [1, 4],
  [3, 5],
  [0, 6],
  [5, 7],
  [3, 9],
  [5, 9],
  [6, 10],
  [8, 11],
  [8, 12],
  [2, 14],
  [12, 16],
]);

export const EMPIEZA_ANTES = pedidosDe([
  [0, 10],
  [1, 2],
  [3, 4],
]);

export const MAS_CORTA = pedidosDe([
  [0, 4],
  [3, 5],
  [4, 8],
]);

export const textoPedidos = (pedidos: readonly Pedido[]) =>
  pedidos.map((p) => `${p.inicio}-${p.fin}`).join(", ");

export const HORA_MAX = 24;
const PEDIDOS_MAX = 12;

export type LecturaPedidos =
  { ok: true; pedidos: Pedido[] } | { ok: false; error: string };

export function leerPedidos(texto: string): LecturaPedidos {
  const trozos = texto
    .replaceAll(/[–—−]/g, "-")
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (trozos.length < 2)
    return { ok: false, error: "Escribe al menos 2 pedidos: 0-10, 1-2." };
  if (trozos.length > PEDIDOS_MAX)
    return { ok: false, error: `Caben hasta ${PEDIDOS_MAX} pedidos.` };
  const pares: [number, number][] = [];
  for (const t of trozos) {
    const m = /^(\d+)-(\d+)$/.exec(t);
    if (!m)
      return {
        ok: false,
        error: `Cada pedido es inicio-fin: «${t}» no lo es.`,
      };
    const inicio = Number(m[1]);
    const fin = Number(m[2]);
    if (fin > HORA_MAX)
      return { ok: false, error: `Usa horas de 0 a ${HORA_MAX}: «${t}».` };
    if (inicio >= fin)
      return { ok: false, error: `«${t}» termina antes de empezar.` };
    pares.push([inicio, fin]);
  }
  return { ok: true, pedidos: pedidosDe(pares) };
}

export const chocan = (a: Pedido, b: Pedido) =>
  a.inicio < b.fin && b.inicio < a.fin;

export function compatibles(lista: readonly Pedido[]) {
  return lista.every((a, i) => lista.slice(i + 1).every((b) => !chocan(a, b)));
}

const buscar = (pedidos: readonly Pedido[], id: string) =>
  pedidos.find((p) => p.id === id)!;

const enOrdenDeHora = (pedidos: readonly Pedido[], ids: readonly string[]) =>
  [...ids].sort(
    (a, b) => buscar(pedidos, a).inicio - buscar(pedidos, b).inicio,
  );

export function nombres(ids: readonly string[]) {
  if (ids.length === 0) return "ninguno";
  if (ids.length === 1) return ids[0]!;
  return `${ids.slice(0, -1).join(", ")} y ${ids.at(-1)}`;
}

export function optimos(pedidos: readonly Pedido[]) {
  const n = pedidos.length;
  let tamano = 0;
  let soluciones: string[][] = [];
  for (let mascara = 0; mascara < 2 ** n; mascara += 1) {
    const dentro = pedidos.filter((_, k) => mascara & (1 << k));
    if (dentro.length < tamano || !compatibles(dentro)) continue;
    if (dentro.length > tamano) {
      tamano = dentro.length;
      soluciones = [];
    }
    soluciones.push(
      enOrdenDeHora(
        pedidos,
        dentro.map((p) => p.id),
      ),
    );
  }
  return { tamano, soluciones, revisados: 2 ** n };
}

export type ReglaSala = "inicio" | "corta" | "fin";

export const REGLAS_SALA: Record<ReglaSala, { boton: string; frase: string }> =
  {
    inicio: { boton: "La que empieza antes", frase: "la que empieza antes" },
    corta: { boton: "La más corta", frase: "la más corta" },
    fin: { boton: "La que termina antes", frase: "la que termina antes" },
  };

export function ordenarSala(pedidos: readonly Pedido[], regla: ReglaSala) {
  const clave: Record<ReglaSala, (p: Pedido) => number> = {
    inicio: (p) => p.inicio,
    corta: (p) => p.fin - p.inicio,
    fin: (p) => p.fin,
  };
  return [...pedidos].sort((a, b) => clave[regla](a) - clave[regla](b));
}

export function aplicarRegla(pedidos: readonly Pedido[], regla: ReglaSala) {
  const sala: Pedido[] = [];
  for (const p of ordenarSala(pedidos, regla))
    if (sala.every((s) => !chocan(s, p))) sala.push(p);
  return sala.map((p) => p.id);
}

export interface PasoSala extends PasoDeEscena {
  linea: string;
  orden: readonly string[];
  sala: readonly string[];
  fuera: readonly string[];
  foco?: string;
  choque?: readonly [number, number];
  libre?: number;
  referencia?: readonly string[];
  corte?: number;
  cuenta?: { antes: number; resto: number };
}

const cercana = (soluciones: readonly string[][], sala: readonly string[]) =>
  [...soluciones].sort(
    (a, b) =>
      b.filter((x) => sala.includes(x)).length -
      a.filter((x) => sala.includes(x)).length,
  )[0] ?? [];

const pedidosEn = (n: number) => `${n} ${n === 1 ? "pedido" : "pedidos"}`;

function preguntaPrimero(
  pedidos: readonly Pedido[],
  regla: ReglaSala,
): Pregunta {
  const primero = ordenarSala(pedidos, regla)[0]!.id;
  const otros = pedidos.map((p) => p.id).filter((id) => id !== primero);
  return {
    texto: `Con la regla «${REGLAS_SALA[regla].frase}», ¿qué pedido entra primero?`,
    opciones: [primero, ...otros.slice(0, 3)].sort(),
    respuesta: primero,
    pista: "Mira dónde empieza, cuánto dura o dónde termina cada barra.",
  };
}

export function trazarRegla(
  pedidos: readonly Pedido[],
  regla: ReglaSala,
  preguntar = false,
): PasoSala[] {
  const pasos: PasoSala[] = [];
  const todos = pedidos.map((p) => p.id);
  const orden = ordenarSala(pedidos, regla);
  const ordenIds = orden.map((p) => p.id);
  const sala: string[] = [];
  const fuera: string[] = [];
  const foto = (
    linea: string,
    texto: string,
    filas: readonly string[],
    extra: Partial<PasoSala> = {},
  ) =>
    pasos.push({
      linea,
      texto,
      orden: filas,
      sala: [...sala],
      fuera: [...fuera],
      ...extra,
    });
  foto(
    "inicio",
    `${pedidosEn(pedidos.length)} y una sala. La regla: tomar primero ${REGLAS_SALA[regla].frase}.`,
    todos,
    preguntar ? { pregunta: preguntaPrimero(pedidos, regla) } : {},
  );
  foto(
    "ordena",
    `Ordenados según la regla, de arriba abajo: ${nombres(ordenIds)}.`,
    ordenIds,
  );
  for (const p of orden) {
    if (sala.includes(p.id) || fuera.includes(p.id)) continue;
    sala.push(p.id);
    foto(
      "elige",
      `${p.id} (${p.inicio} a ${p.fin}) es el primero que queda: entra en la sala.`,
      ordenIds,
      { foco: p.id },
    );
    const chocados = orden.filter(
      (q) => !sala.includes(q.id) && !fuera.includes(q.id) && chocan(p, q),
    );
    if (chocados.length === 0) continue;
    fuera.push(...chocados.map((q) => q.id));
    foto(
      "descarta",
      `${nombres(chocados.map((q) => q.id))} ${chocados.length === 1 ? "choca" : "chocan"} con ${p.id}: fuera, sin volver a mirar.`,
      ordenIds,
      { foco: p.id, choque: [p.inicio, p.fin] },
    );
  }
  const o = optimos(pedidos);
  const referencia = cercana(o.soluciones, sala);
  foto(
    "fin",
    sala.length < o.tamano
      ? `La regla acepta ${sala.length}: ${nombres(sala)}. Lo mejor posible es ${o.tamano}: ${nombres(referencia)}. Estos datos son un contraejemplo.`
      : `La regla acepta ${sala.length}, y ningún subconjunto tiene más. Aquí acierta, y eso no prueba que acierte siempre.`,
    ordenIds,
    { referencia },
  );
  return pasos;
}

export function trazarFin(
  pedidos: readonly Pedido[],
  preguntarEn: readonly number[] = [1, 3],
): PasoSala[] {
  const pasos: PasoSala[] = [];
  const orden = ordenarSala(pedidos, "fin");
  const ids = orden.map((p) => p.id);
  const sala: string[] = [];
  const fuera: string[] = [];
  let libre = -Infinity;
  const foto = (
    linea: string,
    texto: string,
    filas: readonly string[],
    extra: Partial<PasoSala> = {},
  ) =>
    pasos.push({
      linea,
      texto,
      orden: filas,
      sala: [...sala],
      fuera: [...fuera],
      libre,
      ...extra,
    });
  const inicial = pedidos.map((p) => p.id);
  foto("inicio", `${pedidosEn(pedidos.length)} sin ordenar.`, inicial);
  foto(
    "ordena",
    `Ordenados por hora de fin: ${nombres(ids)}. El primero es el que antes libera la sala.`,
    ids,
  );
  foto(
    "libre",
    "libre es la hora a la que la sala queda libre. Al empezar no hay nada, así que cualquier pedido cabe: vale −∞, menos que cualquier hora.",
    ids,
  );
  orden.forEach((p, k) => {
    const hora = libre === -Infinity ? "−∞" : String(libre);
    const cabe = p.inicio >= libre;
    if (preguntarEn.includes(k))
      foto(
        "mira",
        cabe
          ? `${p.inicio} ≥ ${hora}: ${p.id} cabe.`
          : `${p.inicio} es menor que ${hora}: ${p.id} empezaría con la sala ocupada.`,
        ids,
        {
          foco: p.id,
          pregunta: {
            texto: `${p.id} empieza a las ${p.inicio} y libre = ${hora}. ¿Lo acepta o lo rechaza?`,
            opciones: ["Acepta", "Rechaza"],
            respuesta: cabe ? "Acepta" : "Rechaza",
            pista: "Solo entra si empieza cuando la sala ya está libre.",
          },
        },
      );
    if (cabe) {
      sala.push(p.id);
      libre = p.fin;
      foto(
        "acepta",
        `${p.id} empieza a las ${p.inicio}, y la sala ya está libre: acepta. libre = ${libre}.`,
        ids,
        { foco: p.id },
      );
    } else {
      fuera.push(p.id);
      foto(
        "rechaza",
        `${p.id} empieza a las ${p.inicio}, antes de las ${libre}: rechaza.`,
        ids,
        { foco: p.id, choque: [p.inicio, Math.min(libre, p.fin)] },
      );
    }
  });
  const o = optimos(pedidos);
  foto(
    "fin",
    `Acepta ${nombres(sala)}: ${sala.length}. Se revisaron los ${o.revisados} subconjuntos, y ninguno tiene ${o.tamano + 1}.`,
    ids,
  );
  return pasos;
}

export function trazarResto(pedidos: readonly Pedido[]): PasoSala[] {
  const pasos: PasoSala[] = [];
  const orden = ordenarSala(pedidos, "fin");
  const ids = orden.map((p) => p.id);
  const sala: string[] = [];
  const fuera: string[] = [];
  let quedan = [...orden];
  const foto = (linea: string, texto: string, extra: Partial<PasoSala> = {}) =>
    pasos.push({
      linea,
      texto,
      orden: ids,
      sala: [...sala],
      fuera: [...fuera],
      ...extra,
    });
  foto(
    "inicio",
    `${pedidosEn(pedidos.length)}. Probando todos los subconjuntos, lo mejor son ${optimos(pedidos).tamano} reservas.`,
  );
  while (quedan.length > 0) {
    const a = quedan[0]!;
    const antes = optimos(quedan).tamano;
    sala.push(a.id);
    foto(
      "elige",
      `${a.id} es el que antes termina de los que quedan. El intercambio dice que elegirlo es seguro.`,
      { foco: a.id, cuenta: { antes, resto: antes - 1 } },
    );
    const siguen = quedan.filter((p) => p.id !== a.id && p.inicio >= a.fin);
    fuera.push(
      ...quedan
        .filter((p) => p.id !== a.id && p.inicio < a.fin)
        .map((p) => p.id),
    );
    quedan = siguen;
    const resto = optimos(quedan).tamano;
    foto(
      "resto",
      quedan.length === 0
        ? `No queda ningún pedido que empiece a las ${a.fin} o después. El problema se acabó.`
        : `Lo que queda es el mismo problema con ${pedidosEn(quedan.length)}, los que empiezan a las ${a.fin} o después. Su óptimo es ${resto}, y 1 + ${resto} = ${antes}.`,
      { foco: a.id, corte: a.fin, cuenta: { antes, resto } },
    );
  }
  foto(
    "fin",
    `Cada elección dejó un problema igual, más pequeño, y lo resuelto más la elección dio el óptimo: ${nombres(sala)}.`,
  );
  return pasos;
}

export interface PasoCanje extends PasoDeEscena {
  linea: string;
  g: readonly string[];
  s: readonly string[];
  salidos: readonly string[];
  fijos: number;
  a?: string;
  b?: string;
  c?: string;
  valida: boolean;
  hueco?: readonly [number, number];
  choque?: readonly [number, number];
}

export function solucionesPara(pedidos: readonly Pedido[], cuantas = 4) {
  const g = aplicarRegla(pedidos, "fin");
  const distinta = (s: readonly string[]) =>
    s.filter((x) => !g.includes(x)).length;
  return [...optimos(pedidos).soluciones]
    .sort((a, b) => distinta(b) - distinta(a))
    .slice(0, cuantas);
}

export function trazarCanje(
  pedidos: readonly Pedido[],
  inicial: readonly string[],
  modo: "uno" | "todos",
): PasoCanje[] {
  const pasos: PasoCanje[] = [];
  const g = aplicarRegla(pedidos, "fin");
  let s = enOrdenDeHora(pedidos, inicial);
  const salidos: string[] = [];
  let fijos = 0;
  let preguntado = false;
  const de = (id: string) => buscar(pedidos, id);
  const foto = (linea: string, texto: string, extra: Partial<PasoCanje> = {}) =>
    pasos.push({
      linea,
      texto,
      g,
      s: [...s],
      salidos: [...salidos],
      fijos,
      valida: compatibles(s.map(de)),
      ...extra,
    });
  foto(
    "inicio",
    modo === "uno"
      ? `S es una solución óptima cualquiera: ${nombres(s)}, ${pedidosEn(s.length)}. No hace falta saber cuál es, y elegir otra no cambia el argumento.`
      : `Inicio. No se ha elegido nada, y toda solución contiene los 0 elegidos. La frase es cierta para S = ${nombres(s)}.`,
  );
  for (let k = 0; k < g.length; k += 1) {
    const a = g[k]!;
    const b = s[k]!;
    if (a === b) {
      if (modo === "uno") {
        foto(
          "coincide",
          `Esta S ya empieza con ${a}, el que termina antes: no hay nada que cambiar. Elige otra S.`,
          { a, fijos: 1 },
        );
        return pasos;
      }
      fijos = k + 1;
      foto(
        "coincide",
        `La regla elige ${a}, y S ya lo tiene. Lleva ${fijos} de ${g.length} elegidos dentro.`,
        { a },
      );
      continue;
    }
    const A = de(a);
    const B = de(b);
    const c = s[k + 1];
    const siguiente = c === undefined ? {} : { c };
    const pregunta = !preguntado;
    preguntado = true;
    foto(
      "mira",
      `La regla elige ${a}, que termina a las ${A.fin}. El pedido de S en ese lugar es ${b}, que termina a las ${B.fin}. Llámalos a y b.`,
      {
        a,
        b,
        ...siguiente,
        ...(pregunta
          ? {
              pregunta: {
                texto: `Sale ${b} de S y entra ${a}. ¿Puede ${a} chocar con lo que sigue en S?`,
                opciones: ["Sí, a veces", "No, nunca"],
                respuesta: "No, nunca",
                pista: `Lo que sigue empieza cuando ${b} termina o después, y ${a} termina antes o a la vez.`,
              },
            }
          : {}),
      },
    );
    foto(
      "compara",
      `${k === 0 ? `${a} es el que termina antes de todos` : `${a} es el que termina antes de los que caben tras lo elegido`}, así que ${A.fin} ≤ ${B.fin}. ${c === undefined ? "Después de b no hay nada que pueda chocar." : `${c} empieza a las ${de(c).inicio}, cuando b ya terminó: no toca a a.`}`,
      { a, b, ...siguiente, hueco: [A.fin, B.fin] },
    );
    s = s.map((x) => (x === b ? a : x));
    salidos.push(b);
    fijos = k + 1;
    foto(
      "cambia",
      `Cambio hecho: S = ${nombres(s)}. Nada choca y sigue teniendo ${s.length}, así que sigue siendo óptima.`,
      { a, ...siguiente },
    );
    if (modo === "uno") {
      foto(
        "fin",
        `Partiendo de cualquier solución óptima se llega a una que empieza con ${a}. Elegir ${a} no cierra el camino al óptimo.`,
        { a },
      );
      return pasos;
    }
  }
  foto(
    "fin",
    `Salida. S es exactamente lo elegido: ${nombres(s)}. No queda ningún pedido compatible que agregar, y S nunca dejó de ser óptima. Lo elegido es óptimo.`,
  );
  return pasos;
}

export function trazarRota(
  pedidos: readonly Pedido[],
  regla: Exclude<ReglaSala, "fin">,
): PasoCanje[] {
  const pasos: PasoCanje[] = [];
  const a = aplicarRegla(pedidos, regla)[0]!;
  const A = buscar(pedidos, a);
  const candidatas = optimos(pedidos).soluciones.filter((s) => !s.includes(a));
  const frase = REGLAS_SALA[regla].frase;
  const g = [a];
  const base = { g, salidos: [] as string[], fijos: 0, valida: true };
  const de = (id: string) => buscar(pedidos, id);
  const sinA = (s: readonly string[]) => s.slice(1).map(de);
  const rota = candidatas.find((s) => sinA(s).some((p) => chocan(p, A)));
  const inicial = rota ?? candidatas[0];
  if (!inicial) {
    const s = optimos(pedidos).soluciones[0]!;
    pasos.push({
      ...base,
      linea: "inicio",
      texto: `${a} es ${frase}, y está en todas las soluciones óptimas: aquí no hay nada que cambiar. Prueba con otros datos.`,
      s,
      a,
    });
    return pasos;
  }
  const b = inicial[0]!;
  pasos.push({
    ...base,
    linea: "inicio",
    texto: `S = ${nombres(inicial)} es óptima. La regla «${frase}» elige ${a}, que no está en S.`,
    s: inicial,
    a,
  });
  const choca = sinA(inicial).find((p) => chocan(p, A));
  pasos.push({
    ...base,
    linea: "mira",
    texto: `El primer pedido de S es ${b}: le toca salir para que entre ${a}.`,
    s: inicial,
    a,
    b,
    ...(choca ? { c: choca.id } : {}),
    pregunta: {
      texto: `Si ${a} entra en lugar de ${b}, ¿S sigue siendo válida?`,
      opciones: ["Sí", "No"],
      respuesta: choca ? "No" : "Sí",
      pista: `Mira si ${a} se solapa con otro pedido de S.`,
    },
  });
  const s = inicial.map((x) => (x === b ? a : x));
  pasos.push({
    ...base,
    linea: "fin",
    texto: choca
      ? `${a} y ${choca.id} se solapan de ${Math.max(A.inicio, choca.inicio)} a ${Math.min(A.fin, choca.fin)}: S dejó de ser válida. El paso «nada choca» es justo lo que falla, y sin él no hay demostración.`
      : `Aquí el cambio no choca, lo que no demuestra la regla. Prueba con los datos que la tumban.`,
    s,
    salidos: [b],
    a,
    ...(choca ? { c: choca.id } : {}),
    valida: !choca,
    ...(choca
      ? {
          choque: [
            Math.max(A.inicio, choca.inicio),
            Math.min(A.fin, choca.fin),
          ] as const,
        }
      : {}),
  });
  return pasos;
}

export interface Bloque {
  clave: string;
  alto: number;
  rotulo: string;
  partido?: boolean;
}

export interface TorreVista {
  id: string;
  nombre: string;
  bloques: readonly Bloque[];
  intento?: Bloque;
  pie: string;
}

export interface PasoTorres extends PasoDeEscena {
  linea: string;
  tope: number;
  torres: readonly TorreVista[];
}

export interface EntradaTareas {
  horas: number;
  duraciones: readonly number[];
}

export const TAREAS: EntradaTareas = {
  horas: 10,
  duraciones: [4, 2, 7, 1, 3, 5],
};

export const textoTareas = (e: EntradaTareas) =>
  `${e.horas}: ${e.duraciones.join(", ")}`;

export type LecturaTareas =
  { ok: true; tareas: EntradaTareas } | { ok: false; error: string };

export function leerTareas(texto: string): LecturaTareas {
  const trozos = texto.split(":");
  if (trozos.length !== 2)
    return {
      ok: false,
      error: "Escribe las horas, dos puntos y las duraciones: 10: 4, 2, 7.",
    };
  const h = leerNumeros(trozos[0]!, {
    min: 1,
    max: 24,
    largoMin: 1,
    largoMax: 1,
  });
  if (!h.ok) return { ok: false, error: "Las horas son un entero de 1 a 24." };
  const d = leerNumeros(trozos[1]!, {
    min: 1,
    max: 24,
    largoMin: 2,
    largoMax: 8,
  });
  if (!d.ok) return d;
  return {
    ok: true,
    tareas: { horas: h.valores[0]!, duraciones: d.valores },
  };
}

const conClave = (e: EntradaTareas) =>
  e.duraciones.map((alto, k): Bloque => ({
    clave: `t${k}`,
    alto,
    rotulo: `${alto} h`,
  }));

const suma = (bloques: readonly Bloque[]) =>
  bloques.reduce((s, b) => s + b.alto, 0);

const tareasEn = (n: number) => `${n} ${n === 1 ? "tarea" : "tareas"}`;

export function trazarTareas(e: EntradaTareas): PasoTorres[] {
  const todas = conClave(e);
  const cortas = [...todas].sort((a, b) => a.alto - b.alto);
  const largas = [...todas].sort((a, b) => b.alto - a.alto);
  const pila: { c: Bloque[]; l: Bloque[] } = { c: [], l: [] };
  const vistas = (intentoC?: Bloque, intentoL?: Bloque): TorreVista[] => [
    {
      id: "cortas",
      nombre: "Las cortas primero",
      bloques: [...pila.c],
      pie: tareasEn(pila.c.length),
      ...(intentoC ? { intento: intentoC } : {}),
    },
    {
      id: "largas",
      nombre: "Las largas primero",
      bloques: [...pila.l],
      pie: tareasEn(pila.l.length),
      ...(intentoL ? { intento: intentoL } : {}),
    },
  ];
  const meter = (lista: Bloque[], b: Bloque) => {
    if (suma(lista) + b.alto > e.horas) return false;
    lista.push(b);
    return true;
  };
  const final = cortas.filter(
    (_, k) => suma(cortas.slice(0, k + 1)) <= e.horas,
  ).length;
  const opciones = [...new Set([final, final + 1, Math.max(1, final - 1)])];
  const pasos: PasoTorres[] = [
    {
      linea: "inicio",
      texto: `${tareasEn(e.duraciones.length)} y ${e.horas} horas. Se trata de terminar el mayor número, y no importa cuáles.`,
      tope: e.horas,
      torres: vistas(),
      pregunta: {
        texto: "Empezando por las más cortas, ¿cuántas tareas caben?",
        opciones: opciones.sort((a, b) => a - b).map(String),
        respuesta: String(final),
        pista:
          "Suma las duraciones de menor a mayor hasta pasarte de las horas.",
      },
    },
  ];
  cortas.forEach((c, k) => {
    const l = largas[k]!;
    const entraC = meter(pila.c, c);
    const entraL = meter(pila.l, l);
    pasos.push({
      linea: "mete",
      texto: `Cortas: ${entraC ? `entra la de ${c.alto} h` : `la de ${c.alto} h no cabe`}. Largas: ${entraL ? `entra la de ${l.alto} h` : `la de ${l.alto} h no cabe`}.`,
      tope: e.horas,
      torres: vistas(entraC ? undefined : c, entraL ? undefined : l),
    });
  });
  pasos.push({
    linea: "fin",
    texto: `Las cortas primero terminan ${tareasEn(pila.c.length)}; las largas primero, ${pila.l.length}. Cada hora que una tarea larga no gasta le deja sitio a otra.`,
    tope: e.horas,
    torres: vistas(),
  });
  return pasos;
}

export function trazarCanjeTareas(e: EntradaTareas): PasoTorres[] {
  const todas = conClave(e);
  const cortas = [...todas].sort((a, b) => a.alto - b.alto);
  const largas = [...todas].sort((a, b) => b.alto - a.alto);
  const s: Bloque[] = [];
  for (const b of largas) if (suma(s) + b.alto <= e.horas) s.push(b);
  const meta: Bloque[] = [];
  for (const b of cortas) if (suma(meta) + b.alto <= e.horas) meta.push(b);
  const vistas = (): TorreVista[] => [
    {
      id: "s",
      nombre: "Otra solución",
      bloques: [...s],
      pie: tareasEn(s.length),
    },
    {
      id: "meta",
      nombre: "Las cortas primero",
      bloques: meta,
      pie: tareasEn(meta.length),
    },
  ];
  const pasos: PasoTorres[] = [];
  const foto = (linea: string, texto: string) =>
    pasos.push({ linea, texto, tope: e.horas, torres: vistas() });
  foto(
    "inicio",
    `Parte de otra solución, con ${tareasEn(s.length)} y ${suma(s)} horas usadas. Si deja fuera una tarea más corta que alguna de las suyas, se pueden cambiar.`,
  );
  while (true) {
    const fuera = cortas.filter((b) => !s.includes(b));
    const larga = [...s].sort((a, b) => b.alto - a.alto)[0];
    const corta = fuera[0];
    if (!larga || !corta || corta.alto >= larga.alto) break;
    s[s.indexOf(larga)] = corta;
    foto(
      "cambia",
      `Sale la de ${larga.alto} h y entra la de ${corta.alto} h. Siguen siendo ${tareasEn(s.length)}, y las horas usadas bajan a ${suma(s)}.`,
    );
  }
  for (const b of cortas) {
    if (s.includes(b) || suma(s) + b.alto > e.horas) continue;
    s.push(b);
    foto(
      "agrega",
      `Las horas liberadas dejan sitio: entra la de ${b.alto} h. Ya son ${tareasEn(s.length)}.`,
    );
  }
  foto(
    "fin",
    `Ningún cambio perdió una tarea, y se llegó a las más cortas. Por eso ninguna solución termina más de ${tareasEn(s.length)}.`,
  );
  return pasos;
}

export const VIAJE = crearEntrada(9, [
  [5, 10],
  [3, 7],
  [4, 14],
  [7, 20],
]);

const coma = (v: number) => String(Math.round(v * 10) / 10).replace(".", ",");

const REGLAS_VIAJE: { regla: ReglaMochila; nombre: string; frase: string }[] = [
  { regla: "valor", nombre: "Valor", frase: "mayor valor primero" },
  {
    regla: "densidad",
    nombre: "Por kilo",
    frase: "mejor valor por kilo primero",
  },
  { regla: "ligero", nombre: "Ligero", frase: "menor peso primero" },
];

const bloquesDe = (e: Entrada, d: readonly number[]) =>
  d.map((k): Bloque => {
    const o = e.objetos[k]!;
    return { clave: `o${k}`, alto: o.peso, rotulo: String(o.valor) };
  });

export function partirObjetos(e: Entrada) {
  const orden = vorazOrden(e);
  let queda = e.W;
  let valor = 0;
  const bloques: Bloque[] = [];
  for (const k of orden) {
    if (queda === 0) break;
    const o = e.objetos[k]!;
    const kilos = Math.min(o.peso, queda);
    const parte = (o.valor * kilos) / o.peso;
    queda -= kilos;
    valor += parte;
    bloques.push({
      clave: `o${k}`,
      alto: kilos,
      rotulo: coma(parte),
      ...(kilos < o.peso ? { partido: true } : {}),
    });
  }
  return { bloques, valor };
}

const vorazOrden = (e: Entrada) =>
  e.objetos
    .map((_, k) => k)
    .sort(
      (a, b) =>
        e.objetos[b]!.valor * e.objetos[a]!.peso -
        e.objetos[a]!.valor * e.objetos[b]!.peso,
    );

export function trazarParecidos(e: Entrada): PasoTorres[] {
  const torres: TorreVista[] = REGLAS_VIAJE.map((r) => ({
    id: r.regla,
    nombre: r.nombre,
    bloques: [],
    pie: "·",
  }));
  const pasos: PasoTorres[] = [];
  const foto = (linea: string, texto: string, pregunta?: Pregunta) =>
    pasos.push({
      linea,
      texto,
      tope: e.W,
      torres: torres.map((t) => ({ ...t })),
      ...(pregunta ? { pregunta } : {}),
    });
  foto(
    "inicio",
    `Una mochila de ${e.W} kilos, y objetos enteros: o entran o no. La altura de cada bloque es su peso; el número, su valor.`,
  );
  let mejorRegla = 0;
  for (const r of REGLAS_VIAJE) {
    const d = vorazMochila(e, r.regla);
    const valor = valorDe(e, d);
    mejorRegla = Math.max(mejorRegla, valor);
    const t = torres.find((x) => x.id === r.regla)!;
    t.bloques = bloquesDe(e, d);
    t.pie = String(valor);
    foto(
      "regla",
      `Con ${r.frase}: valor ${valor}, y ${e.W - pesoDe(e, d)} de ${e.W} kilos sin usar.`,
    );
  }
  const exacto = reconstruir(e);
  const optimo = valorDe(e, exacto);
  foto("duda", `La mejor de las tres reglas llegó a ${mejorRegla}.`, {
    texto: `¿Hay alguna selección que valga más de ${mejorRegla}?`,
    opciones: ["Sí", "No"],
    respuesta: optimo > mejorRegla ? "Sí" : "No",
    pista: "Prueba pares de objetos que aprovechen todo el peso.",
  });
  torres.push({
    id: "exacta",
    nombre: "Óptimo",
    bloques: bloquesDe(e, exacto),
    pie: String(optimo),
  });
  foto(
    "exacta",
    optimo > mejorRegla
      ? `Lo mejor es ${optimo}, y ninguna regla llegó. Cambiar un objeto por otro no siempre cabe, así que el intercambio no sale.`
      : `Aquí alguna regla alcanzó el óptimo, ${optimo}. Con otros datos no pasa: ningún intercambio la respalda.`,
  );
  const partida = partirObjetos(e);
  torres.push({
    id: "partida",
    nombre: "Partido",
    bloques: partida.bloques,
    pie: coma(partida.valor),
  });
  foto(
    "parte",
    `Si se pudiera partir, como arroz a granel, tomar lo de mejor valor por kilo daría ${coma(partida.valor)}, sin kilos sobrantes. Ahí el intercambio sí sale: un poco de lo peor por el mismo peso de lo mejor.`,
  );
  return pasos;
}

const MONEDA_MAX = 25;
export const CANTIDAD_MAX = 60;

export type LecturaSistema =
  { ok: true; monedas: number[] } | { ok: false; error: string };

export type LecturaMonedas =
  | { ok: true; monedas: number[]; cantidad: number }
  | { ok: false; error: string };

export function leerSistema(texto: string): LecturaSistema {
  const l = leerNumeros(texto, {
    min: 1,
    max: MONEDA_MAX,
    largoMin: 2,
    largoMax: 6,
  });
  if (!l.ok) return l;
  const monedas = [...new Set(l.valores)].sort((a, b) => a - b);
  if (monedas.length < 2)
    return { ok: false, error: "Hacen falta al menos 2 monedas distintas." };
  if (monedas[0] !== 1)
    return {
      ok: false,
      error: "Incluye la moneda de 1, o habrá cantidades imposibles.",
    };
  return { ok: true, monedas };
}

export function leerMonedas(texto: string): LecturaMonedas {
  const trozos = texto.split(":");
  if (trozos.length !== 2)
    return {
      ok: false,
      error: "Escribe las monedas, dos puntos y la cantidad: 1, 7, 10: 14.",
    };
  const s = leerSistema(trozos[0]!);
  if (!s.ok) return s;
  const c = leerNumeros(trozos[1]!, {
    min: 1,
    max: CANTIDAD_MAX,
    largoMin: 1,
    largoMax: 1,
  });
  if (!c.ok)
    return {
      ok: false,
      error: `La cantidad es un entero de 1 a ${CANTIDAD_MAX}.`,
    };
  return { ok: true, monedas: s.monedas, cantidad: c.valores[0]! };
}

export function vorazMonedas(monedas: readonly number[], cantidad: number) {
  const mayores = [...monedas].sort((a, b) => b - a);
  const usadas: number[] = [];
  let resto = cantidad;
  while (resto > 0) {
    const m = mayores.find((x) => x <= resto)!;
    usadas.push(m);
    resto -= m;
  }
  return usadas;
}

export function tablaMonedas(monedas: readonly number[], limite: number) {
  const mejor = [0];
  for (let c = 1; c <= limite; c += 1)
    mejor[c] = Math.min(
      ...monedas.filter((m) => m <= c).map((m) => mejor[c - m]! + 1),
    );
  return mejor;
}

export function exactoMonedas(monedas: readonly number[], cantidad: number) {
  const mejor = tablaMonedas(monedas, cantidad);
  const mayores = [...monedas].sort((a, b) => b - a);
  const usadas: number[] = [];
  let c = cantidad;
  while (c > 0) {
    const m = mayores
      .filter((x) => x <= c && mejor[c - x]! + 1 === mejor[c])
      .at(-1)!;
    usadas.push(m);
    c -= m;
  }
  return usadas.sort((a, b) => b - a);
}

export function topeDe(monedas: readonly number[]) {
  const [x, y] = [...monedas].sort((a, b) => b - a);
  return x! + y!;
}

export function primeraDiferencia(monedas: readonly number[]) {
  const tope = topeDe(monedas);
  const mejor = tablaMonedas(monedas, tope);
  for (let c = 1; c <= tope; c += 1)
    if (vorazMonedas(monedas, c).length !== mejor[c]) return c;
  return undefined;
}

const monedasEn = (n: number) => `${n} ${n === 1 ? "moneda" : "monedas"}`;

export interface PasoCambio extends PasoDeEscena {
  linea: string;
  monedas: readonly number[];
  cantidad: number;
  deLaRegla: readonly number[];
  deLaTabla: readonly number[];
  voraz: number;
  exacta: boolean;
  resto: number;
}

export function trazarCambio(
  monedas: readonly number[],
  cantidad: number,
  preguntar: boolean,
): PasoCambio[] {
  const deLaRegla = vorazMonedas(monedas, cantidad);
  const deLaTabla = exactoMonedas(monedas, cantidad);
  const pasos: PasoCambio[] = [];
  let voraz = 0;
  let resto = cantidad;
  const foto = (
    linea: string,
    texto: string,
    extra: Partial<PasoCambio> = {},
  ) =>
    pasos.push({
      linea,
      texto,
      monedas,
      cantidad,
      deLaRegla,
      deLaTabla,
      voraz,
      exacta: false,
      resto,
      ...extra,
    });
  foto(
    "inicio",
    `Hay que pagar ${cantidad} con monedas de ${nombres(monedas.map(String))}. La regla: la moneda mayor que quepa.`,
  );
  for (const m of deLaRegla) {
    resto -= m;
    voraz += 1;
    foto(
      "toma",
      resto === 0
        ? `Una de ${m}, y queda pagado.`
        : `Una de ${m}. Faltan ${resto}.`,
    );
  }
  const mejora = deLaTabla.length < deLaRegla.length;
  if (preguntar)
    foto("duda", `La regla usó ${monedasEn(deLaRegla.length)}.`, {
      pregunta: {
        texto: `¿Se puede pagar ${cantidad} con menos de ${monedasEn(deLaRegla.length)}?`,
        opciones: ["Sí", "No"],
        respuesta: mejora ? "Sí" : "No",
        pista: "No empieces por la moneda mayor: prueba repetir una mediana.",
      },
    });
  foto(
    "exacta",
    mejora
      ? `Se puede con ${monedasEn(deLaTabla.length)}: ${deLaTabla.join(" + ")}. Tomar la mayor dejó un resto que solo se paga con piezas pequeñas.`
      : `Nadie paga con menos: ${monedasEn(deLaTabla.length)}. Aquí la regla acierta.`,
    { exacta: true },
  );
  return pasos;
}

export interface OpcionCelda {
  moneda: number;
  desde: number;
  total: number;
}

export interface PasoTabla extends PasoDeEscena {
  linea: string;
  monedas: readonly number[];
  tope: number;
  mejor: readonly number[];
  regla: readonly number[];
  hasta: number;
  foco?: number;
  opciones?: readonly OpcionCelda[];
  deLaRegla?: number;
  deLaTabla?: number;
  diferencia?: number;
}

export function trazarTabla(monedas: readonly number[]): PasoTabla[] {
  const tope = topeDe(monedas);
  const mejor = tablaMonedas(monedas, tope);
  const regla = mejor.map((_, c) => vorazMonedas(monedas, c).length);
  const diferencia = primeraDiferencia(monedas);
  const ultimo = diferencia ?? tope;
  const pasos: PasoTabla[] = [];
  const foto = (
    linea: string,
    texto: string,
    hasta: number,
    extra: Partial<PasoTabla> = {},
  ) =>
    pasos.push({ linea, texto, monedas, tope, mejor, regla, hasta, ...extra });
  const detalle = (c: number) => {
    const opciones = monedas
      .filter((m) => m <= c)
      .map((m) => ({ moneda: m, desde: c - m, total: mejor[c - m]! + 1 }));
    const deLaRegla = Math.max(...opciones.map((o) => o.moneda));
    const deLaTabla = opciones
      .filter((o) => o.total === mejor[c])
      .at(-1)!.moneda;
    return { foco: c, opciones, deLaRegla, deLaTabla };
  };
  foto(
    "inicio",
    `mejor[c] es el menor número de monedas para pagar c. Pagar 0 no pide ninguna. Con estas monedas basta revisar hasta ${tope}.`,
    0,
  );
  const seSuma = (c: number) =>
    !monedas.includes(c) && c !== diferencia && mejor[c] === mejor[c - 1]! + 1;
  let c = 1;
  while (c <= ultimo) {
    let fin = c;
    if (seSuma(c)) while (fin < ultimo && seSuma(fin + 1)) fin += 1;
    if (fin === diferencia) {
      foto(
        "mira",
        `Llega ${fin}: la tabla compara una opción por moneda.`,
        fin - 1,
        {
          ...detalle(fin),
          pregunta: {
            texto: `¿Cuánto vale mejor[${fin}]?`,
            opciones: [...new Set([mejor[fin]!, regla[fin]!])]
              .sort((a, b) => a - b)
              .map(String),
            respuesta: String(mejor[fin]!),
            pista: "Mira las opciones de abajo y quédate con la menor.",
          },
        },
      );
      foto(
        "celda",
        `mejor[${fin}] = ${mejor[fin]}, usando una de ${detalle(fin).deLaTabla}. La regla solo mira la de ${detalle(fin).deLaRegla} y usa ${regla[fin]}. Primera diferencia.`,
        fin,
        { ...detalle(fin), diferencia: fin },
      );
    } else
      foto(
        "celda",
        fin > c
          ? `De ${c} a ${fin}, cada cantidad pide una moneda de 1 más que la anterior. La regla coincide.`
          : `mejor[${fin}] = ${mejor[fin]}, y la regla usa ${regla[fin]}. Coinciden.`,
        fin,
        detalle(fin),
      );
    c = fin + 1;
  }
  const hasta = ultimo;
  foto(
    "fin",
    diferencia === undefined
      ? `La regla coincide en cada cantidad hasta ${tope}. Por el resultado de Kozen y Zaks, con este sistema sirve para toda cantidad.`
      : `${diferencia} es el menor contraejemplo: la regla da ${regla[diferencia]} y la tabla, ${mejor[diferencia]}.`,
    hasta,
    {
      ...detalle(hasta),
      ...(diferencia === undefined ? {} : { diferencia }),
    },
  );
  return pasos;
}

export interface FilaSala {
  n: number;
  regla: number;
  ordenados: number;
  todos: number;
}

function ordenarContando(a: readonly number[]) {
  let comparaciones = 0;
  const partir = (x: readonly number[]): number[] => {
    if (x.length < 2) return [...x];
    const mitad = x.length >> 1;
    const i = partir(x.slice(0, mitad));
    const d = partir(x.slice(mitad));
    const r: number[] = [];
    let p = 0;
    let q = 0;
    while (p < i.length && q < d.length) {
      comparaciones += 1;
      r.push(i[p]! <= d[q]! ? i[p++]! : d[q++]!);
    }
    return [...r, ...i.slice(p), ...d.slice(q)];
  };
  partir(a);
  return comparaciones;
}

function pedidosAlAzar(n: number): Pedido[] {
  let x = 20261101 + n;
  const azar = (tope: number) => {
    x = (x * 48271) % 2147483647;
    return x % tope;
  };
  return Array.from({ length: n }, (_, k) => {
    const inicio = azar(40);
    return { id: String(k), inicio, fin: inicio + 1 + azar(12) };
  });
}

function contarSubconjuntos(pedidos: readonly Pedido[]) {
  const n = pedidos.length;
  let comparaciones = 0;
  for (let mascara = 0; mascara < 2 ** n; mascara += 1) {
    const dentro = pedidos.filter((_, k) => mascara & (1 << k));
    comprobar: for (let i = 0; i < dentro.length; i += 1)
      for (let j = i + 1; j < dentro.length; j += 1) {
        comparaciones += 1;
        if (chocan(dentro[i]!, dentro[j]!)) break comprobar;
      }
    if (dentro.length < 2) comparaciones += 1;
  }
  return comparaciones;
}

export const N_MAX_MEDIDA = 18;

export function medirSala(nMax: number): FilaSala[] {
  const filas: FilaSala[] = [];
  for (let n = 2; n <= nMax; n += 2) {
    const pedidos = pedidosAlAzar(n);
    filas.push({
      n,
      regla: ordenarContando(pedidos.map((p) => p.fin)) + n,
      ordenados: n,
      todos: contarSubconjuntos(pedidos),
    });
  }
  return filas;
}

export interface PasoCosto extends PasoDeEscena {
  hasta: number;
}

export function pasosCostoSala(filas: readonly FilaSala[]): PasoCosto[] {
  const ultima = filas.at(-1)!;
  return [
    ...filas.map((f, k) => ({
      hasta: k + 1,
      texto: `Con ${f.n} pedidos: ${f.regla} comparaciones ordenando y ${f.ordenados} si ya llegan ordenados. Probar todo pide ${f.todos}.`,
    })),
    {
      hasta: filas.length,
      texto: `Con ${ultima.n} pedidos, probar todo cuesta ${Math.round(ultima.todos / ultima.regla)} veces más que la regla. Cada 2 pedidos más multiplican esa cuenta por unas 4.`,
    },
  ];
}
