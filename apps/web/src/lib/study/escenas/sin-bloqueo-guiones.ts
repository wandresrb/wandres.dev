import type { Pregunta } from "./crecimiento-tipos";
import { Maquina, contar, type Caso } from "./sin-bloqueo";
import { contador, pilaPush, pilaSana, pilaSola } from "./sin-bloqueo-casos";
import { codigoDe, fotografiar, type PasoCas } from "./sin-bloqueo-foto";

export type Toma =
  | { hilo: "A" | "B"; veces?: number; texto?: string }
  | { pregunta: Pregunta; texto?: string };

export function guion(
  caso: Caso,
  apertura: string,
  tomas: readonly Toma[],
): PasoCas[] {
  const m = new Maquina(caso);
  const ahora = () => ({ foto: fotografiar(m), codigo: codigoDe(m) });
  const pasos: PasoCas[] = [{ texto: apertura, ...ahora() }];
  for (const t of tomas) {
    if ("pregunta" in t) {
      pasos.push({
        texto: t.texto ?? "Da el paso y compruébalo.",
        predice: t.pregunta,
        ...ahora(),
      });
      continue;
    }
    const i = t.hilo === "A" ? 0 : 1;
    for (let k = 0; k < (t.veces ?? 1); k++) m.paso(i);
    pasos.push({ texto: t.texto ?? m.ultimo?.nota ?? "", ...ahora() });
  }
  return pasos;
}

export const reto = (enunciado: string, pista: string): Pregunta => ({
  enunciado,
  respuesta: "hecho",
  pista,
});

const opciones = (valores: readonly (string | number)[]) =>
  valores.map((v) => ({ valor: v, etiqueta: String(v) }));

const c = (m: Maquina) => m.mem.celdas["c"];

export function guionProblema(): PasoCas[] {
  const caso = contador("suelto");
  return [
    ...guion(
      caso,
      "Dos hilos: dos flujos de ejecución que corren a la vez, sobre la misma memoria. Cada uno hace sus cuentas en variables propias, sus registros, que el otro no ve. Lo único compartido es c, al centro.",
      [
        {
          hilo: "A",
          texto:
            "Sumar 1 a c parece una sola cosa, pero son tres. Primero, A copia c a su registro v.",
        },
        { hilo: "A", texto: "Segundo, suma en privado. c sigue en 0." },
        { hilo: "A", texto: "Tercero, escribe el resultado en c." },
        {
          pregunta: {
            enunciado: "A terminó y ahora le toca a B. ¿Qué leerá B en c?",
            respuesta: 1,
            opciones: opciones([0, 1, 2]),
            pista: "Mira la casilla c: lo que A escribió ya está ahí.",
          },
        },
        {
          hilo: "B",
          veces: 3,
          texto:
            "Uno detrás del otro, c llega a 2. Dos incrementos, dos sumas.",
        },
      ],
    ),
    {
      texto:
        "c vale 1: dos incrementos y una sola suma. Los dos leyeron el mismo número y el segundo pisó al primero. Se llama actualización perdida, y nadie recibió un error.",
      predice: reto(
        "ahora el planificador eres tú. Con los botones decides a qué hilo le toca. ¿Puedes hacer que c termine en 1?",
        "c llegó a 2. Prueba a que los dos lean antes de que ninguno escriba. Reinicia con Otra vez.",
      ),
      juego: {
        modos: [
          {
            id: "suelto",
            etiqueta: "",
            caso: () => contador("suelto"),
            meta: (m) => m.terminado() && c(m) === 1,
          },
        ],
      },
      codigo: caso.programas[0]!.codigo.map((texto) => ({ texto })),
    },
  ];
}

export function guionPila(): PasoCas[] {
  const caso = pilaPush("suelto");
  const m = new Maquina(caso);
  return [
    {
      texto:
        "Lo mismo pasa en una pila. Cada nodo guarda un valor y la dirección del siguiente. La cabeza apunta al de arriba. Para meter un valor: creas un nodo, lo enlazas a la cabeza y mueves la cabeza.",
      foto: fotografiar(m),
      codigo: codigoDe(m),
    },
    {
      texto:
        "Un nodo quedó fuera y nadie lo alcanza: se perdió un push, sin ningún error. Con una ejecución normal este cruce es raro. Por eso estos fallos aparecen una vez de cada millón y cuesta tanto encontrarlos.",
      predice: reto(
        "A mete 1 y B mete 2. ¿Puedes hacer que uno de los dos desaparezca de la pila?",
        "Los dos nodos están en la pila. Haz que A y B lean la misma cabeza antes de que ninguno la escriba.",
      ),
      juego: {
        modos: [
          {
            id: "suelto",
            etiqueta: "",
            caso: () => pilaPush("suelto"),
            meta: (x) => x.terminado() && !pilaSana(x, [3, 1, 2]).sana,
          },
        ],
      },
      codigo: caso.programas[0]!.codigo.map((texto) => ({ texto })),
    },
    {
      texto:
        "La raíz es que leer y escribir son dos pasos separados, y entre ellos otro hilo puede cambiar el dato. A esto se le llama condición de carrera.",
      codigo: caso.programas[0]!.codigo.map((texto, l) => ({
        texto,
        activa: l > 0,
      })),
    },
  ];
}

export function guionCandado(): PasoCas[] {
  const caso = contador("candado");
  const m = new Maquina(caso);
  const total = Object.values(contar(caso, (x) => String(c(x))).conteo).reduce(
    (a, b) => a + b,
    0,
  );
  return [
    {
      texto:
        "La solución de siempre es un candado, o mutex: un hilo lo toma, opera y lo suelta, y mientras tanto los demás esperan. Solo uno puede tenerlo.",
      foto: fotografiar(m),
      codigo: codigoDe(m),
    },
    {
      texto: `c vale 2, y no hay forma de evitarlo: las ${total} intercalaciones posibles dan 2. El candado hace exclusivo el tramo entero. Es sencillo y correcto.`,
      predice: reto(
        "intenta otra vez que los dos lean el mismo número. Lleva la carrera hasta el final.",
        "Termina los dos hilos.",
      ),
      juego: {
        modos: [
          {
            id: "candado",
            etiqueta: "",
            caso: () => contador("candado"),
            meta: (x) => x.terminado(),
          },
        ],
      },
      codigo: caso.programas[0]!.codigo.map((texto) => ({ texto })),
    },
    {
      texto:
        "Cuesta dos cosas. Si el hilo que lo tiene se detiene, porque el sistema lo sacó del procesador, todos esperan sin motivo. Y con muchos núcleos, el candado es un punto único por el que todos tienen que pasar.",
      codigo: caso.programas[0]!.codigo.map((texto, l) => ({
        texto,
        activa: l === 0,
      })),
    },
  ];
}

const CODIGO_CAS = [
  "CAS(dirección, esperado, nuevo):",
  "  si *dirección = esperado:",
  "    *dirección ← nuevo",
  "    devolver éxito",
  "  devolver fallo",
];

const conLinea = (...activas: number[]) =>
  CODIGO_CAS.map((texto, l) => ({ texto, activa: activas.includes(l) }));

export function guionCambio(): PasoCas[] {
  return [
    {
      texto:
        "c vale 5. Un hilo leyó ese 5 y quiere dejar 6, pero solo si nadie tocó c mientras tanto. Lleva dos números: el que espera encontrar y el que quiere escribir.",
      cambio: { memoria: 5, esperado: 5, nuevo: 6 },
      codigo: conLinea(0),
    },
    {
      texto:
        "Compara: en memoria hay 5, y esperaba 5. Coinciden, así que escribe 6.",
      cambio: { memoria: 6, esperado: 5, nuevo: 6, acierta: true },
      codigo: conLinea(1, 2, 3),
    },
    {
      texto: "Da el paso y compruébalo.",
      predice: {
        enunciado:
          "Otro hilo también leyó 5, antes de ese cambio, y pide lo mismo: si hay 5, escribe 6. ¿Se escribe?",
        respuesta: "no",
        opciones: [
          { valor: "si", etiqueta: "Sí, escribe 6" },
          { valor: "no", etiqueta: "No, no escribe" },
        ],
        pista: "Compara lo que espera con lo que hay ahora en memoria.",
      },
      cambio: { memoria: 6, esperado: 5, nuevo: 6 },
      codigo: conLinea(0),
    },
    {
      texto:
        "Esperaba 5 y hay 6: no coinciden, no escribe nada y devuelve fallo. Así el hilo se entera de que otro se le adelantó.",
      cambio: { memoria: 6, esperado: 5, nuevo: 6, acierta: false },
      codigo: conLinea(1, 4),
    },
    {
      texto:
        "Esta operación se llama compare-and-swap, CAS. El procesador la ejecuta entera, sin que otro núcleo pueda colarse entre comparar y escribir: por eso se dice que es atómica. Prueba tú con otros números.",
      cambio: { memoria: 6, esperado: 6, nuevo: 7, abierto: true },
      codigo: conLinea(0, 1, 2, 3, 4),
    },
  ];
}

export function guionReintento(): PasoCas[] {
  const caso = contador("cas", { inicio: 5 });
  return [
    ...guion(
      caso,
      "El ejemplo más pequeño: el contador, ahora con CAS. c vale 5. Cada hilo lee y luego intenta publicar v + 1. Si falla, vuelve a empezar.",
      [
        { hilo: "A" },
        { hilo: "B" },
        { hilo: "A" },
        {
          pregunta: {
            enunciado: "B leyó 5, pero c ya vale 6. ¿Qué devuelve su CAS?",
            respuesta: "fallo",
            opciones: [
              { valor: "exito", etiqueta: "Éxito" },
              { valor: "fallo", etiqueta: "Fallo" },
            ],
            pista: "CAS solo escribe si lo que hay es lo que esperaba.",
          },
        },
        { hilo: "B" },
        { hilo: "B", texto: "B lee otra vez. Ahora ve el 6 de A." },
        {
          hilo: "B",
          texto:
            "Esta vez nadie se adelantó: c vale 7. Ningún incremento se perdió.",
        },
      ],
    ),
    {
      texto:
        "Cada fallo de B ocurrió porque A avanzó. El patrón siempre es el mismo: lees, calculas en privado e intentas publicar. Si alguien se adelantó, repites. Lo que se tira es el cálculo privado, nunca el dato compartido.",
      predice: reto(
        "A incrementa dos veces y B una. ¿Puedes hacer que B falle dos veces?",
        "Todo terminó con menos de dos fallos. Haz que B lea, deja que A complete un incremento y entonces da el CAS de B.",
      ),
      juego: {
        modos: [
          {
            id: "cas",
            etiqueta: "",
            caso: () => contador("cas", { inicio: 5, vecesA: 2 }),
            meta: (m) => m.hilos[1]!.fallos >= 2,
          },
        ],
      },
      codigo: caso.programas[1]!.codigo.map((texto) => ({ texto })),
    },
  ];
}

export function guionTreiber(): PasoCas[] {
  return guion(
    pilaSola(),
    "Una lista enlazada con una cabeza atómica: la pila de Treiber, de R. K. Treiber, 1986. Primero, un hilo solo. Mira qué parte es privada.",
    [
      { hilo: "A", texto: "A crea su nodo. Nadie más conoce esa dirección." },
      { hilo: "A", texto: "A lee la cabeza y la guarda en c." },
      {
        hilo: "A",
        texto:
          "A enlaza su nodo. Escribe sin coordinar nada, porque hasta que el CAS tenga éxito ningún otro hilo puede verlo.",
      },
      {
        hilo: "A",
        texto:
          "Publicar es lo último y es un solo paso. Ese truco hace funcionar casi todas las estructuras sin bloqueo.",
      },
      { hilo: "A", texto: "Sacar es lo contrario. A lee la cabeza." },
      { hilo: "A", texto: "A lee el siguiente: será la nueva cabeza." },
      {
        hilo: "A",
        texto: "El CAS mueve la cabeza solo si sigue siendo la que A vio.",
      },
      {
        hilo: "A",
        texto:
          "El nodo ya no está en la pila. A se queda con su valor y libera la memoria.",
      },
    ],
  );
}

export function guionCarrera(): PasoCas[] {
  const caso = pilaPush("cas");
  return [
    ...guion(
      caso,
      "Vuelve al cruce que perdía un push, ahora con CAS. Los dos van a leer la misma cabeza.",
      [
        { hilo: "A" },
        { hilo: "B" },
        { hilo: "A" },
        { hilo: "A" },
        { hilo: "B" },
        { hilo: "B" },
        { hilo: "A", texto: "A publica primero: la cabeza pasa a su nodo." },
        {
          pregunta: {
            enunciado:
              "B también enlazó su nodo a @300. ¿Qué le pasa a su CAS?",
            respuesta: "falla",
            opciones: [
              { valor: "acierta", etiqueta: "Acierta y pisa a A" },
              { valor: "falla", etiqueta: "Falla" },
            ],
            pista: "B espera @300. Mira qué hay ahora en la cabeza.",
          },
        },
        {
          hilo: "B",
          texto:
            "Falla: la cabeza ya no es la que vio. Su nodo sigue privado y nada se rompió.",
        },
        { hilo: "B", texto: "B lee la cabeza nueva." },
        { hilo: "B", texto: "B enlaza su nodo a ella." },
        {
          hilo: "B",
          texto: "Y ahora sí publica. Los dos nodos están en la pila.",
        },
      ],
    ),
    {
      texto:
        "Ningún nodo se perdió. El orden entre los dos no está decidido de antemano, y da igual: cualquiera es un resultado válido.",
      predice: reto(
        "intenta perder un nodo, como antes. Haz que al menos un CAS falle y llega hasta el final.",
        "Terminó sin ningún fallo. Haz que los dos lean la misma cabeza antes de publicar.",
      ),
      juego: {
        modos: [
          {
            id: "cas",
            etiqueta: "",
            caso: () => pilaPush("cas"),
            meta: (m) =>
              m.terminado() && m.hilos[0]!.fallos + m.hilos[1]!.fallos > 0,
          },
        ],
      },
      codigo: caso.programas[0]!.codigo.map((texto) => ({ texto })),
    },
  ];
}
