import { ARBOL } from "./sucintas-guiones";
import {
  arbolDe,
  dato,
  lineas,
  num,
  type PasoS,
  type Tono,
} from "./sucintas-foto";
import { ArbolParentesis, type NodoArbol } from "./sucintas";

const ESCRIBIR = [
  "función escribir(nodo):",
  "    anotar 1",
  "    para cada hijo en nodo:",
  "        escribir(hijo)",
  "    anotar 0",
] as const;

export function guionArbol(): PasoS[] {
  const t = new ArbolParentesis(ARBOL);
  const pasos: PasoS[] = [
    {
      texto:
        "¿Cómo se guarda un árbol sin punteros? Recórrelo bajando primero por cada rama: al entrar en un nodo anotas 1, y al salir anotas 0. Nada más.",
      arbol: arbolDe(ARBOL, t, { escritos: 0, ficha: "a" }),
      codigo: lineas(ESCRIBIR, 0),
      datos: [dato("bits", 0)],
    },
  ];
  t.eventos.forEach((e, p) => {
    const entra = e.tipo === "entrar";
    const previo = t.eventos[p - 1];
    const paso: PasoS = {
      texto: entra
        ? `Entras en ${e.nodo}: anotas 1, como abrir un paréntesis.`
        : `Sales de ${e.nodo}: anotas 0, como cerrarlo.`,
      arbol: arbolDe(ARBOL, t, {
        escritos: p + 1,
        ficha: e.nodo,
        tonoNodo: (n) => (n === e.nodo ? "foco" : "normal"),
        tonoBit: (q) => (q === p ? "foco" : "normal"),
      }),
      codigo: lineas(ESCRIBIR, entra ? 1 : 4),
      datos: [dato("bits", p + 1, true), dato("nodo", e.nodo)],
    };
    if (p === 4) {
      paso.arbol = arbolDe(ARBOL, t, { escritos: p, ficha: previo!.nodo });
      paso.texto = "Terminaste con d. Vuelves a b, que ya no tiene más hijos.";
      paso.predice = {
        enunciado: "¿qué bit se anota ahora?",
        respuesta: 0,
        opciones: [
          { valor: 1, etiqueta: "1, porque entro en un nodo" },
          { valor: 0, etiqueta: "0, porque salgo de b" },
        ],
        pista: "b ya no tiene hijos por visitar: sales de él.",
      };
      pasos.push(paso, {
        ...paso,
        predice: undefined,
        texto: `Sales de ${e.nodo}: anotas 0. Sus paréntesis ya encierran a todos sus descendientes.`,
        arbol: arbolDe(ARBOL, t, {
          escritos: p + 1,
          ficha: e.nodo,
          tonoNodo: (n) => (n === e.nodo ? "foco" : "normal"),
          tonoBit: (q) => (q === p ? "foco" : "normal"),
        }),
      });
      return;
    }
    pasos.push(paso);
  });
  pasos.push(
    {
      texto:
        "Cada 1 tiene su 0, y los arcos nunca se cruzan: lo que abres dentro se cierra dentro. Por eso esta tira se llama secuencia de paréntesis balanceados.",
      arbol: arbolDe(ARBOL, t, { conArcos: true }),
      codigo: lineas(ESCRIBIR),
      datos: [dato("nodos", 4), dato("bits", 8, true)],
    },
    {
      texto:
        "Cuatro nodos, ocho bits: cada nodo entra una vez y sale una vez, así que son 2 bits por nodo. Los enlaces gastaban 128.",
      arbol: arbolDe(ARBOL, t, { conArcos: true }),
      filas: [
        { nombre: "Paréntesis", valor: 8, rotulo: "8 bits", foco: true },
        { nombre: "Punteros", valor: 512, rotulo: "512 bits" },
      ],
      titulo: "Este árbol",
      codigo: lineas(ESCRIBIR),
    },
  );
  return pasos;
}

const hoja = (nombre: string): NodoArbol => ({ nombre, hijos: [] });

export const ARBOL_GRANDE: NodoArbol = {
  nombre: "a",
  hijos: [
    { nombre: "b", hijos: [hoja("d"), { nombre: "e", hijos: [hoja("g")] }] },
    hoja("c"),
    { nombre: "f", hijos: [hoja("h")] },
  ],
};

const NAVEGAR = [
  "nombre(p) = nombres[rank(p)]",
  "posición(k) = select(k)",
  "prof(p) = 2 × rank(p + 1) − (p + 1)",
  "cierre(p): prof vuelve a prof(p) − 1",
  "padre(p): último 1 un nivel arriba",
  "hijos(p): p + 1 y tras cada cierre",
] as const;

export function guionNavegar(): PasoS[] {
  const t = new ArbolParentesis(ARBOL_GRANDE);
  const n = t.nombres.length;
  const base = { conArcos: true };
  const nodoPos = (nombre: string) => t.posicion(t.nombres.indexOf(nombre));
  const e = nodoPos("e");
  const cierreE = t.cierre(e).posicion;
  const padreE = t.padre(e);
  const hijosB = t.hijos(nodoPos("b"));
  const foto = (nombre: string) => {
    const p = nodoPos(nombre);
    const c = t.cierre(p).posicion;
    const padre = t.padre(p);
    const hijos = t.hijos(p);
    const padreNombre =
      padre.posicion === undefined ? undefined : t.nodoEn(padre.posicion);
    const nombresHijos = hijos.posiciones.map((q) => t.nodoEn(q));
    const tono = (v: string): Tono =>
      v === nombre
        ? "foco"
        : v === padreNombre || nombresHijos.includes(v)
          ? "normal"
          : "tenue";
    return {
      arbol: arbolDe(ARBOL_GRANDE, t, {
        ...base,
        arcosFoco: [p],
        tonoNodo: tono,
        tonoBit: (q) => (q === p || q === c ? "foco" : "normal"),
      }),
      datos: [
        dato("par", `${p} y ${c}`, true),
        dato("padre", padreNombre ?? "es la raíz"),
        dato("hijos", nombresHijos.join(", ") || "ninguno"),
      ],
      codigo: lineas(NAVEGAR, [3, 4, 5]),
    };
  };
  return [
    {
      texto: `Un árbol mayor: ${n} nodos, ${2 * n} bits. Un nodo es la posición de su 1. Los nombres se guardan aparte, en orden de entrada, y no cuentan punteros.`,
      arbol: arbolDe(ARBOL_GRANDE, t, base),
      codigo: lineas(NAVEGAR),
      datos: [dato("nodos", n), dato("bits", 2 * n), dato("punteros", 0)],
    },
    {
      texto: `¿Qué nodo abre la posición ${e}? Antes de ella hay ${t.r.rank(e)} unos, o sea ${t.r.rank(e)} nodos ya abiertos. rank(${e}) = ${t.r.rank(e)}: es el de esa casilla en la lista de nombres.`,
      arbol: arbolDe(ARBOL_GRANDE, t, {
        ...base,
        tonoNodo: (v) => (v === "e" ? "foco" : "normal"),
        tonoBit: (q) =>
          q === e ? "foco" : q < e && t.bits[q] ? "normal" : "tenue",
      }),
      codigo: lineas(NAVEGAR, 0),
      datos: [dato("rank", t.r.rank(e), true), dato("nombre", "e")],
    },
    {
      texto: `Y al revés: el nodo número ${t.nombres.indexOf("e")} está en select(${t.nombres.indexOf("e")}) = ${e}. Rank nombra una posición, select la encuentra.`,
      arbol: arbolDe(ARBOL_GRANDE, t, {
        ...base,
        tonoNodo: (v) => (v === "e" ? "foco" : "normal"),
        tonoBit: (q) => (q === e ? "foco" : "normal"),
      }),
      codigo: lineas(NAVEGAR, 1),
      datos: [dato("select", e, true)],
    },
    {
      texto: `El primer hijo es lo más fácil: justo después de abrir un nodo, si hay otro 1, ese es su hijo. Tras la ${e} viene un 1 en la ${e + 1}: g.`,
      arbol: arbolDe(ARBOL_GRANDE, t, {
        ...base,
        tonoNodo: (v) => (v === "g" ? "foco" : v === "e" ? "normal" : "tenue"),
        tonoBit: (q) => (q === e || q === e + 1 ? "foco" : "normal"),
      }),
      codigo: lineas(NAVEGAR, 5),
      datos: [dato("hijo de e", "g", true)],
    },
    {
      texto: `Para hallar dónde se cierra un nodo, sigue la profundidad: cada 1 baja un nivel y cada 0 sube, y las dos se cuentan con rank. El nodo e abre en profundidad ${t.exceso(e)}.`,
      arbol: arbolDe(ARBOL_GRANDE, t, {
        ...base,
        arcosFoco: [],
        tonoNodo: (v) => (v === "e" ? "foco" : "tenue"),
        tonoBit: (q) => (q === e ? "foco" : q > e ? "normal" : "tenue"),
      }),
      codigo: lineas(NAVEGAR, [2, 3]),
      datos: [dato("profundidad", t.exceso(e), true)],
      predice: {
        enunciado: `¿en qué posición se cierra e, donde la profundidad vuelve a ${t.exceso(e) - 1}?`,
        respuesta: cierreE,
        opciones: [cierreE - 1, cierreE, cierreE + 1].map((v) => ({
          valor: v,
          etiqueta: String(v),
        })),
        pista: `Desde la ${e}: el 1 de g baja, el 0 de g sube, y el siguiente 0 es el de e.`,
      },
    },
    {
      texto: `Se cierra en la ${cierreE}, tras mirar ${t.cierre(e).mirados} bits. Esta búsqueda de equilibrio también se hace en tiempo constante, con otro resumen del mismo estilo.`,
      arbol: arbolDe(ARBOL_GRANDE, t, {
        ...base,
        arcosFoco: [e],
        tonoNodo: (v) => (v === "e" || v === "g" ? "foco" : "tenue"),
        tonoBit: (q) => (q >= e && q <= cierreE ? "foco" : "normal"),
      }),
      codigo: lineas(NAVEGAR, 3),
      datos: [
        dato("cierre", cierreE, true),
        dato("subárbol", `${(cierreE - e + 1) / 2} nodos`),
      ],
    },
    {
      texto: `El padre es el último 1 antes, un nivel más arriba: ${t.nodoEn(padreE.posicion!)}, en la ${padreE.posicion}. Sin punteros de vuelta: los paréntesis ya lo dicen.`,
      arbol: arbolDe(ARBOL_GRANDE, t, {
        ...base,
        arcosFoco: [padreE.posicion!],
        tonoNodo: (v) => (v === "b" ? "foco" : v === "e" ? "normal" : "tenue"),
        tonoBit: (q) => (q === padreE.posicion ? "foco" : "normal"),
      }),
      codigo: lineas(NAVEGAR, 4),
      datos: [dato("padre de e", "b", true)],
    },
    {
      texto: `Para todos los hijos: el primero, y tras cada cierre, el siguiente si hay un 1. b tiene ${hijosB.posiciones.length}: ${hijosB.posiciones.map((q) => t.nodoEn(q)).join(" y ")}.`,
      arbol: arbolDe(ARBOL_GRANDE, t, {
        ...base,
        arcosFoco: hijosB.posiciones,
        tonoNodo: (v) =>
          v === "b" ? "foco" : v === "d" || v === "e" ? "normal" : "tenue",
      }),
      codigo: lineas(NAVEGAR, 5),
      datos: [dato("hijos de b", "d, e", true)],
    },
    {
      texto:
        "Tu turno: toca un nodo. Se enciende su par, y padre e hijos salen de rank y select.",
      etiqueta: "Seguir",
      toque: {
        inicial: t.nombres.indexOf("b"),
        aplicar: (k) => foto(t.nombres[k]!),
      },
      codigo: lineas(NAVEGAR, [3, 4, 5]),
    },
    {
      texto: `Punteros de 8 bytes contra este árbol: ${num(n * 128)} bits contra ${2 * n}. Con mil millones de nodos, los 16 GB pasan a 250 MB, y unos pocos más para los resúmenes.`,
      filas: [
        { nombre: "Punteros", valor: 16_000, rotulo: "16 GB" },
        { nombre: "Paréntesis", valor: 250, rotulo: "250 MB", foco: true },
      ],
      titulo: "Mil millones de nodos",
      codigo: lineas(NAVEGAR),
      pie: "Los paréntesis guardan el orden de los hijos. Para distinguir izquierdo de derecho en un árbol binario hay una codificación hermana, también de 2n bits.",
      datos: [
        dato(`${n} nodos, punteros`, `${num(n * 128)} bits`),
        dato("paréntesis", `${2 * n} bits`, true),
      ],
    },
  ];
}
