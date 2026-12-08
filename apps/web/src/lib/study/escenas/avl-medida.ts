import { medirAltura } from "./arbol-busqueda";
import { Avl, type Plano } from "./avl";

const serie = (n: number) => Array.from({ length: n }, (_, i) => i);

function mezclar(v: number[], semilla: number) {
  let s = semilla;
  for (let i = v.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = Math.floor((s / 4294967296) * (i + 1));
    [v[i], v[j]] = [v[j]!, v[i]!];
  }
  return v;
}

const MEZCLAS = 20;

export function medirAvl(tamanos: readonly number[]) {
  const { ordenadas, azar } = medirAltura(tamanos);
  let peorRotaciones = 0;
  const construir = (claves: readonly number[]) => {
    const a = new Avl();
    for (const c of claves) {
      const antes = a.rotaciones;
      a.meterSolo(c);
      peorRotaciones = Math.max(peorRotaciones, a.rotaciones - antes);
    }
    return a;
  };
  const conOrdenada = tamanos.map((n) => construir(serie(n)).altura());
  let rotaciones = 0;
  const conAzar = tamanos.map((n) => {
    let suma = 0;
    for (let k = 0; k < MEZCLAS; k++) {
      const a = construir(mezclar(serie(n), k + 1));
      suma += a.altura();
      if (n === tamanos.at(-1)) rotaciones += a.rotaciones / n / MEZCLAS;
    }
    return Math.round((suma / MEZCLAS) * 10) / 10;
  });
  return {
    sinOrdenada: ordenadas,
    sinAzar: azar,
    conOrdenada,
    conAzar,
    peorRotaciones,
    rotacionesPorClave: Math.round(rotaciones * 100) / 100,
  };
}

function perfecto(lo: number, hi: number): Plano | null {
  if (lo > hi) return null;
  const m = (lo + hi) >> 1;
  return { clave: m, izq: perfecto(lo, m - 1), der: perfecto(m + 1, hi) };
}

export function medirReconstruir(n: number, cada: number) {
  const claves = serie(n);
  const sin = new Avl(claves, { equilibra: false });
  const rehecho = new Avl([], { equilibra: false });
  let recolocados = 0;
  let alturaPeor = 0;
  for (const c of claves) {
    rehecho.meterSolo(c);
    if ((c + 1) % cada) continue;
    alturaPeor = Math.max(alturaPeor, rehecho.altura());
    if (c + 1 === n) break;
    rehecho.plantar(perfecto(0, c)!);
    recolocados += c + 1;
  }
  return {
    nada: sin.visitas,
    reconstruir: rehecho.visitas + recolocados,
    avl: new Avl(claves).visitas,
    alturaPeor,
  };
}

interface Serie {
  nombre: string;
  valores: readonly number[];
  foco?: boolean;
}

export interface PasoMedida {
  texto: string;
  predice?:
    | {
        enunciado: string;
        respuesta: number;
        opciones: readonly { valor: number; etiqueta: string }[];
        pista: string;
      }
    | undefined;
  medida: {
    forma: "linea" | "barras";
    eje: readonly (number | string)[];
    ejeNombre: string;
    series: readonly Serie[];
  };
}

const miles = (v: number) => v.toLocaleString("es-CO");
const coma = (v: number) => String(v).replace(".", ",");

function guionReconstruir(): PasoMedida[] {
  const { nada, reconstruir, avl, alturaPeor } = medirReconstruir(1000, 100);
  const medida = (series: readonly Serie[]): PasoMedida["medida"] => ({
    forma: "barras",
    eje: ["nodos tocados"],
    ejeNombre: "insertar 1.000 claves que llegan ordenadas",
    series,
  });
  const sin = { nombre: "sin hacer nada", valores: [nada] };
  const reh = { nombre: "reconstruir cada 100", valores: [reconstruir] };
  const reg = { nombre: "una regla", valores: [avl], foco: true };
  return [
    {
      texto: `Sin hacer nada, cada clave baja por toda la lista: ${miles(nada)} nodos tocados en total.`,
      medida: medida([sin]),
    },
    {
      texto: `Reconstruir el árbol perfecto cada 100 claves baja a ${miles(reconstruir)}. Pero entre una reconstrucción y otra la lista vuelve a crecer: la altura llega a ${alturaPeor}.`,
      medida: medida([sin, reh]),
    },
    {
      texto: `Con una regla que se cuida en cada inserción: ${miles(avl)} nodos, y la altura nunca se escapa. Esa regla es lo que viene ahora.`,
      medida: medida([sin, reh, reg]),
    },
  ];
}

function guionAltura(): PasoMedida[] {
  const eje = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
  const m = medirAvl(eje);
  const cota = eje.map((n) => Math.round(1.44 * Math.log2(n) * 10) / 10);
  const fin = eje.length - 1;
  const medida = (series: readonly Serie[]): PasoMedida["medida"] => ({
    forma: "linea",
    eje,
    ejeNombre: "claves insertadas",
    series,
  });
  const sinOrden = { nombre: "sin balance, en orden", valores: m.sinOrdenada };
  const conOrden = {
    nombre: "AVL, en orden",
    valores: m.conOrdenada,
    foco: true,
  };
  const conAzar = { nombre: "AVL, al azar", valores: m.conAzar };
  return [
    {
      texto: `Árboles de verdad, con las claves de menor a mayor. Con 1.000 claves, sin balance la altura es ${m.sinOrdenada[fin]}. El AVL casi no se separa del suelo.`,
      medida: medida([sinOrden, conOrden]),
    },
    {
      texto: `Quita la línea que se escapa y acerca la vista. En orden, el AVL da ${m.conOrdenada[fin]}: las claves ordenadas ni siquiera son su peor caso.`,
      medida: medida([conOrden]),
    },
    {
      texto: `Con 1.000 claves mezcladas (media de ${MEZCLAS} mezclas): ${coma(m.sinAzar[fin]!)} sin balance y ${coma(m.conAzar[fin]!)} con AVL. También gana cuando el azar ayuda.`,
      medida: medida([
        conOrden,
        conAzar,
        { nombre: "sin balance, al azar", valores: m.sinAzar },
      ]),
      predice: {
        enunciado: "con 1.000 claves mezcladas, ¿cuál queda más bajo?",
        respuesta: 1,
        opciones: [
          { valor: 0, etiqueta: "Sin balance" },
          { valor: 1, etiqueta: "AVL" },
          { valor: 2, etiqueta: "Quedan iguales" },
        ],
        pista: "La regla no deja crecer un lado más que el otro.",
      },
    },
    {
      texto: `El techo: 1,44 log₂ n da ${coma(cota[fin]!)} con 1.000 claves, y ninguna medida lo toca. Cada clave costó ${coma(m.rotacionesPorClave)} rotaciones de media, y ninguna inserción pasó de ${m.peorRotaciones}.`,
      medida: medida([
        conOrden,
        conAzar,
        { nombre: "techo: 1,44 log₂ n", valores: cota },
      ]),
    },
  ];
}

export type CapituloMedida = "reconstruir" | "altura";

export const guionMedida = (c: CapituloMedida) =>
  c === "reconstruir" ? guionReconstruir() : guionAltura();
