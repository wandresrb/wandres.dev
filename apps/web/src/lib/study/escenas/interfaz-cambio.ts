import {
  SITIOS,
  medirPar,
  pedidoDe,
  sitiosATocar,
  sitiosDeUso,
  type Op,
  type Rep,
} from "./interfaz-y-costo";

interface Pregunta {
  enunciado: string;
  respuesta: string | number;
  opciones?: readonly { valor: string | number; etiqueta: string }[];
  pista: string;
}

interface Base {
  texto: string;
  predice?: Pregunta;
}

export interface CostoLinea {
  pedido: string;
  pasos: number;
}

export function costosDe(rep: Rep): CostoLinea[] {
  const lado = rep === "casilleros" ? "a" : "b";
  const ops: Op[] = [
    { op: "agregar", x: 1 },
    { op: "leer", i: 499 },
    { op: "quitar-primero" },
  ];
  return ops.map((op) => ({
    pedido: pedidoDe(op),
    pasos: medirPar(500, op)[lado],
  }));
}

export const PANTALLA = [
  "función mostrar_chat(almacén):",
  "    almacén.agregar(mensaje)",
  "    almacén.leer(499)",
  "    almacén.quitar_primero()",
];

export interface PasoCambiar extends Base {
  rep: Rep;
  directo: boolean;
  sitios: boolean;
  tocados?: number;
  nueva: boolean;
  lineas?: number;
}

export const LINEA_NUEVA = "    almacén.leer_ultimo()";

export function guionCambiar(): PasoCambiar[] {
  const base = {
    rep: "notas" as Rep,
    directo: false,
    sitios: false,
    nueva: false,
  };
  const con = { ...base, rep: "casilleros" as Rep };
  const directos = sitiosATocar(sitiosDeUso(true));
  return [
    {
      ...base,
      texto:
        "Vuelve el chat. La pantalla llama a tres operaciones de un almacén que usa notas, con 500 mensajes. Las barras son lo que cuesta cada llamada.",
    },
    {
      ...base,
      texto: "Ninguna. Pasas de notas a casilleros.",
      predice: {
        enunciado:
          "si cambias las notas por casilleros, ¿cuántas líneas de la pantalla debes cambiar?",
        respuesta: 0,
        opciones: [0, 1, 3].map((v) => ({ valor: v, etiqueta: String(v) })),
        pista:
          "La pantalla solo usa lo que promete la interfaz, y eso no cambió.",
      },
    },
    {
      ...con,
      lineas: 0,
      texto:
        "Cero líneas, y los costos se dieron vuelta. Cambia lo de dentro sin tocar lo de fuera: esa es la utilidad de separar las dos cosas.",
    },
    {
      ...con,
      sitios: true,
      tocados: 0,
      texto: `Ahora con un programa grande: ${SITIOS} lugares sacan el primer mensaje. Todos llaman a quitar_primero().`,
    },
    {
      ...con,
      sitios: true,
      tocados: 0,
      texto: `Cada lugar con mensajes[0] nombra el array, así que los ${directos} se rompen.`,
      predice: {
        enunciado:
          "si esos lugares usaran mensajes[0] en vez de quitar_primero(), ¿cuántos tocarías al dejar el array?",
        respuesta: directos,
        opciones: [0, 1, directos].map((v) => ({
          valor: v,
          etiqueta: String(v),
        })),
        pista: "mensajes[0] solo funciona si por dentro hay un array.",
      },
    },
    {
      ...con,
      sitios: true,
      directo: true,
      tocados: directos,
      texto:
        "Eso se llama filtrar la representación: el código de fuera ya conoce lo de dentro, y cambiar de opinión cuesta cien cambios en vez de uno.",
    },
    {
      ...con,
      texto:
        "Cambió la interfaz: hay una promesa más, y quien llama se entera.",
      predice: {
        enunciado: "si añades la operación leer_ultimo(), ¿qué cambió?",
        respuesta: "interfaz",
        opciones: [
          { valor: "representacion", etiqueta: "La representación" },
          { valor: "interfaz", etiqueta: "La interfaz" },
        ],
        pista: "¿Cambia cómo se guarda, o qué se puede pedir?",
      },
    },
    {
      ...con,
      nueva: true,
      lineas: 1,
      texto:
        "Cambia la representación: cambian los costos y quien llama no toca nada. Cambia la interfaz: se promete algo nuevo o se retira algo, y quien llama sí se entera.",
    },
    {
      ...con,
      nueva: true,
      lineas: 1,
      texto:
        "En Rust una interfaz se escribe con un trait, y en Java con una interface: una lista de operaciones sin implementación. Cuando le pidas una estructura a un agente de IA, pídele también la interfaz: es la parte que tendrás que mantener.",
    },
    {
      ...con,
      sitios: true,
      tocados: 0,
      texto:
        "Prueba tú: cambia de forma de guardar y activa el error, usar el array por dentro. Mira qué le pasa a cada lugar del programa.",
    },
  ];
}

export interface FilaFicha {
  pregunta: string;
  nombre: string;
  respuesta: string;
}

const PREGUNTAS = [
  ["¿Qué promete?", "la interfaz"],
  ["¿Cómo guarda los datos?", "la representación"],
  ["¿Qué regla mantiene?", "el invariante, el próximo tema"],
  ["¿Cuánto cuesta, y con qué condición?", "el costo"],
  ["¿Qué uso la hace la mejor, y cuál la rompe?", "el uso"],
] as const;

export function fichaDe(rep: Rep): FilaFicha[] {
  const costos = costosDe(rep);
  const leer = costos[1]!;
  const quitar = costos[2]!;
  const array = rep === "casilleros";
  const respuestas = [
    "leer(i), agregar(x), quitar_primero(), lo mismo en las dos formas",
    array
      ? "Casilleros seguidos, de tamaño fijo: un array"
      : "Notas sueltas, cada una con la dirección de la siguiente: una lista enlazada",
    array
      ? "Los valores van pegados, de la casilla 0 a la n − 1, sin huecos"
      : "Cada nota apunta a la siguiente, y la última a nada",
    `Peor caso con 500: ${leer.pedido} hace ${leer.pasos}, ${quitar.pedido} hace ${quitar.pasos}`,
    array
      ? "La mejor si lees por posición y escribes al final. La rompe trabajar cerca del inicio"
      : "La mejor si entras y sales por la cabeza. La rompe saltar a la posición i",
  ];
  return PREGUNTAS.map(([pregunta, nombre], k) => ({
    pregunta,
    nombre,
    respuesta: respuestas[k]!,
  }));
}

export interface PasoFicha extends Base {
  hasta: number;
  rep: Rep;
  frase?: string;
  fila?: number;
}

const OPCIONES_FICHA = PREGUNTAS.map(([p], k) => ({
  valor: k,
  etiqueta: `${k + 1}. ${p}`,
}));

export function guionFicha(): PasoFicha[] {
  const rep: Rep = "casilleros";
  const preguntar = (
    frase: string,
    respuesta: number,
    pista: string,
    texto: string,
  ): PasoFicha => ({
    hasta: 5,
    rep,
    frase,
    fila: respuesta,
    texto,
    predice: {
      enunciado: `«${frase}»: ¿qué pregunta responde esa frase?`,
      respuesta,
      opciones: OPCIONES_FICHA,
      pista,
    },
  });
  return [
    {
      hasta: 0,
      rep,
      texto:
        "Toda estructura de esta ruta se puede leer con las mismas cinco preguntas. Mira cómo se contestan para el array, que acabas de conocer.",
    },
    ...[1, 2, 3, 4, 5].map((hasta): PasoFicha => ({
      hasta,
      rep,
      fila: hasta - 1,
      texto: [
        "Primero, qué se puede pedir y qué se recibe. Es lo que usarías sin abrir la caja.",
        "Después, cómo se cumple por dentro.",
        "La regla que debe seguir siendo cierta después de cada operación. Si se rompe, las respuestas dejan de ser ciertas.",
        "Cuánto trabajo da cada operación, y bajo qué condición vale esa cuenta.",
        "Ninguna gana siempre, así que cada tema termina diciendo para qué sirve y qué uso la rompe.",
      ][hasta - 1]!,
    })),
    preguntar(
      "agregar_inicio cuesta O(n) en el peor caso",
      3,
      "Habla de trabajo, con su condición.",
      "Es la cuarta: un costo con su condición.",
    ),
    preguntar(
      "cada nota apunta a la siguiente, y la última a nada",
      2,
      "Es algo que debe seguir siendo cierto después de cada operación.",
      "Es la tercera: una regla que se mantiene.",
    ),
    preguntar(
      "una cola te deja pedir el primero que llegó",
      0,
      "Habla de lo que puedes pedir, no de cómo se guarda.",
      "Es la primera: una promesa. No dice nada de cómo se guarda.",
    ),
    {
      hasta: 5,
      rep,
      texto:
        "Cambia de forma y mira qué respuestas cambian. La primera no se mueve: es la misma interfaz. Vas a ver estas cinco preguntas en cada tema.",
    },
  ];
}
