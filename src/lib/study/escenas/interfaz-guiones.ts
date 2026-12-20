import {
  guionCambiar,
  guionFicha,
  type PasoCambiar,
  type PasoFicha,
} from "./interfaz-cambio";
import {
  CODIGO,
  M_CONJUNTO,
  Par,
  correrConjunto,
  ganador,
  medirConjuntos,
  medirPar,
  pedidoDe,
  type Clase,
  type FotoConjunto,
  type FotoPar,
  type Ganador,
  type Lado,
  type NombreConjunto,
  type Op,
  type OpConjunto,
  type Rep,
  type TicConjunto,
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

export const PUNTAJES = [12, 7, 31, 9];

export interface FilaMarcador {
  pedido: string;
  a: number;
  b: number;
  gana: Ganador;
  n: number;
}

export interface PasoPar extends Base {
  vista: "caja" | "par";
  secuencia: readonly number[];
  conPosiciones?: boolean;
  peticion?: string;
  respuesta?: string;
  clase?: Clase;
  foto: FotoPar;
  a?: Lado;
  b?: Lado;
  marcador: readonly FilaMarcador[];
  señala?: Rep;
  linea?: number;
}

export type CapituloPar = "promesa" | "carrera" | "libre";
export type Capitulo = CapituloPar | "conjunto" | "cambiar" | "ficha";

export const CAPITULOS_INTERFAZ: readonly Capitulo[] = [
  "promesa",
  "carrera",
  "conjunto",
  "cambiar",
  "ficha",
  "libre",
];

export const INTERFAZ = [
  "leer(i)  # la posición i",
  "contiene(x)  # ¿está x?",
  "agregar(x)  # al final",
  "agregar_inicio(x)  # al inicio",
  "quitar_primero()  # el de la 0",
];

const OPCIONES_GANA = [
  { valor: "casilleros", etiqueta: "Los casilleros" },
  { valor: "notas", etiqueta: "Las notas" },
  { valor: "empate", etiqueta: "Empatan" },
] as const;

function guionPromesa(): PasoPar[] {
  const par = new Par(PUNTAJES);
  const foto = par.foto();
  const caja = {
    vista: "caja" as const,
    foto,
    marcador: [],
    secuencia: PUNTAJES,
  };
  const pasos: PasoPar[] = [
    {
      ...caja,
      texto:
        "Un juego guarda los puntajes en el orden en que llegaron: 12, 7, 31, 9. A ti no te importa cómo los guarda. Solo quieres pedir cosas y recibir respuestas. Por eso aquí son una caja cerrada.",
    },
    {
      ...caja,
      conPosiciones: true,
      texto:
        "Cada puntaje ocupa una posición. En programación las posiciones se cuentan desde 0: el primero, 12, está en la posición 0.",
    },
    {
      ...caja,
      conPosiciones: true,
      texto: "En la 2. Así que «dame el tercero» se escribe leer(2).",
      predice: {
        enunciado: "¿en qué posición está el tercer puntaje?",
        respuesta: 2,
        opciones: [1, 2, 3].map((v) => ({ valor: v, etiqueta: String(v) })),
        pista: "Cuenta desde 0: el 12 está en la 0, el 7 en la 1…",
      },
    },
  ];
  const pedir = (op: Op, linea: number, texto: string) => {
    const r = par.ejecutar(op);
    pasos.push({
      ...caja,
      conPosiciones: true,
      foto: r.foto,
      secuencia: r.foto.celdas.flatMap((c) => (c ? [c.valor] : [])),
      peticion: pedidoDe(op),
      respuesta: r.a.respuesta,
      linea,
      texto,
    });
  };
  pedir(
    { op: "leer", i: 2 },
    0,
    "Le pides leer(2) y la caja responde 31. No ves qué hizo por dentro.",
  );
  pedir(
    { op: "contiene", x: 31 },
    1,
    "Preguntas si está el 31, con contiene(31). Responde que sí.",
  );
  pedir(
    { op: "agregar-inicio", x: 5 },
    3,
    "Agrega un 5 al inicio. Ahora el 5 ocupa la posición 0 y los demás subieron una.",
  );
  pedir(
    { op: "quitar-primero" },
    4,
    "Quita el primero: te devuelve el 5, y los puntajes vuelven a sus posiciones.",
  );
  pasos.push(
    {
      ...caja,
      conPosiciones: true,
      foto: par.foto(),
      texto:
        "Una colección donde cada valor ocupa una posición se llama secuencia. La lista de lo que puedes pedirle, a la derecha, con lo que promete cada cosa, se llama interfaz.",
    },
    {
      ...caja,
      conPosiciones: true,
      foto: par.foto(),
      texto: "Hay varias. Ábrela: la misma secuencia, guardada de dos formas.",
      predice: {
        enunciado:
          "¿una interfaz obliga a guardar los valores de una sola forma?",
        respuesta: "no",
        opciones: [
          { valor: "si", etiqueta: "Sí, solo hay una" },
          { valor: "no", etiqueta: "No, hay varias" },
        ],
        pista:
          "Mira lo que dice cada línea: qué pides y qué recibes. ¿Dice cómo se guarda?",
      },
    },
    {
      vista: "par",
      foto: par.foto(),
      marcador: [],
      secuencia: PUNTAJES,
      señala: "casilleros",
      texto:
        "A la izquierda, casilleros numerados y seguidos, uno pegado al otro. Esta forma se llama array.",
    },
    {
      vista: "par",
      foto: par.foto(),
      marcador: [],
      secuencia: PUNTAJES,
      señala: "notas",
      texto:
        "A la derecha, una búsqueda del tesoro: cada valor en una nota, en cualquier lugar del mapa, y cada nota dice dónde está la siguiente. Esta forma se llama lista enlazada. Cada nota es un nodo, y solo hace falta recordar la primera, la cabeza.",
    },
    {
      vista: "par",
      foto: par.foto(),
      marcador: [],
      secuencia: PUNTAJES,
      texto:
        "La manera concreta de guardar los valores se llama representación. La interfaz es lo que se promete; la representación, cómo se cumple.",
    },
  );
  return pasos;
}

const cifra = (v: number, unidad: string) =>
  `${v.toLocaleString("es")} ${v === 1 ? unidad : `${unidad}s`}`;

export function pasosDeOperacion(
  par: Par,
  op: Op,
  marcador: readonly FilaMarcador[],
  opciones: { predecir: boolean; pista?: string },
) {
  const foto = par.foto();
  const n = par.n;
  const r = par.ejecutar(op);
  const peticion = pedidoDe(op);
  const gana = ganador(r.a.pasos, r.b.pasos);
  const base = {
    vista: "par" as const,
    secuencia: [],
    peticion,
    clase: op.op,
    marcador,
  };
  const fila = { pedido: peticion, a: r.a.pasos, b: r.b.pasos, gana, n };
  const pasos: PasoPar[] = [];
  const inicio = {
    foto,
    a: { pasos: 0, listo: false },
    b: { pasos: 0, listo: false },
  };
  if (opciones.predecir)
    pasos.push({
      ...base,
      ...inicio,
      texto: "A contar. Cada paso de la barra es un paso de las dos.",
      predice: {
        enunciado: `con ${peticion}, ¿quién hace menos pasos?`,
        respuesta: gana,
        opciones: OPCIONES_GANA,
        pista:
          opciones.pista ??
          "Piensa qué tiene que hacer cada una para responder.",
      },
    });
  for (const t of r.pasos)
    pasos.push({ ...base, foto: t.foto, a: t.a, b: t.b, texto: t.texto });
  pasos.push({
    ...base,
    foto: r.foto,
    a: { pasos: r.a.pasos, listo: true },
    b: { pasos: r.b.pasos, listo: true },
    respuesta: r.a.respuesta,
    marcador: [...marcador, fila],
    texto: `Las dos responden ${r.a.respuesta}. Casilleros: ${cifra(r.a.pasos, "paso")}. Notas: ${cifra(r.b.pasos, "paso")}.`,
  });
  return { pasos, fila };
}

function guionCarrera(): PasoPar[] {
  const par = new Par(PUNTAJES);
  const preguntas: { op: Op; pista: string; cierre: string }[] = [
    {
      op: { op: "leer", i: 2 },
      pista:
        "Los casilleros van seguidos: la posición se calcula. Las notas solo dicen dónde está la siguiente.",
      cierre:
        "Las notas no pueden calcular nada: la única forma de llegar es seguirlas desde la primera.",
    },
    {
      op: { op: "contiene", x: 31 },
      pista:
        "Nadie sabe dónde está el 31 sin mirar. ¿Quién puede saltarse valores?",
      cierre:
        "Saber la posición no ayuda si no sabes cuál buscas: las dos miran uno por uno.",
    },
    {
      op: { op: "agregar-inicio", x: 5 },
      pista:
        "Entre dos casillas seguidas no cabe nada. ¿Y entre dos notas que están en cualquier parte?",
      cierre:
        "Los casilleros tuvieron que correr a todos. Las notas no movieron ni una.",
    },
    {
      op: { op: "quitar-primero" },
      pista:
        "Si se va el primero, ¿cuántos valores deben cambiar de lugar en cada una?",
      cierre:
        "El mismo intercambio, al revés: lo que cuesta poner al inicio cuesta quitar.",
    },
  ];
  let marcador: readonly FilaMarcador[] = [];
  const pasos: PasoPar[] = [
    {
      vista: "par",
      foto: par.foto(),
      secuencia: [],
      marcador,
      texto:
        "Haz la misma pregunta a las dos y cuenta. Un paso es una acción básica: ir a una casilla, mirar un valor, mover uno, seguir una nota.",
    },
  ];
  for (const q of preguntas) {
    const { pasos: nuevos, fila } = pasosDeOperacion(par, q.op, marcador, {
      predecir: true,
      pista: q.pista,
    });
    marcador = [...marcador, fila];
    const ultimo = nuevos.at(-1)!;
    nuevos[nuevos.length - 1] = {
      ...ultimo,
      texto: `${ultimo.texto} ${q.cierre}`,
    };
    pasos.push(...nuevos);
  }
  const quinientos = (op: Op): FilaMarcador => {
    const m = medirPar(500, op);
    return {
      pedido: pedidoDe(op),
      a: m.a,
      b: m.b,
      gana: ganador(m.a, m.b),
      n: 500,
    };
  };
  const filas = [
    quinientos({ op: "leer", i: 499 }),
    quinientos({ op: "quitar-primero" }),
  ];
  pasos.push({
    vista: "par",
    foto: par.foto(),
    secuencia: [],
    marcador: [...marcador, ...filas],
    texto: `Con 500 mensajes la diferencia ya no es de un par de pasos: ${filas[0]!.a} contra ${filas[0]!.b}, y luego ${filas[1]!.a} contra ${filas[1]!.b}. Cada una gana una y pierde otra. No hay una mejor: hay la que mejor se ajusta a lo que tu programa hace más veces.`,
  });
  return pasos;
}

function guionLibre(par: Par): PasoPar[] {
  return [
    {
      vista: "par",
      foto: par.foto(),
      secuencia: [],
      marcador: [],
      texto:
        "Las dos son tuyas. Elige una petición: antes de correrla, di quién hará menos pasos.",
    },
  ];
}

export const parNuevo = () => new Par(PUNTAJES);

export const guionPar = (c: CapituloPar, par = parNuevo()) =>
  c === "promesa"
    ? guionPromesa()
    : c === "carrera"
      ? guionCarrera()
      : guionLibre(par);

export const codigoPar = (clase: Clase) => CODIGO[clase];

export const VALORES_CONJUNTO = [12, 7, 31, 9, 20, 1];

export interface FilaConjunto {
  nombre: string;
  contiene: string;
  anadir: string;
  queda: string;
}

export interface PasoConjunto extends Base {
  foto: FotoConjunto;
  peticion?: string;
  miras: Partial<Record<NombreConjunto, TicConjunto>>;
  cuentas?: Record<NombreConjunto, number>;
  señala?: NombreConjunto;
  op?: OpConjunto;
  filas: number;
}

export const CODIGO_CONJUNTO: Record<OpConjunto, readonly string[]> = {
  contiene: [
    "# sin orden",
    "para cada v en a: si v = x: devolver sí",
    "# ordenado",
    "mientras quede tramo:",
    "    mira el del medio y descarta una mitad",
    "# con cajones",
    `c ← resto de x entre ${M_CONJUNTO}`,
    "mira solo el cajón c",
  ],
  anadir: [
    "# sin orden",
    "si no contiene(x): pon x al final",
    "# ordenado",
    "busca su sitio por mitades",
    "corre los mayores uno a la derecha",
    "escribe x",
    "# con cajones",
    `c ← resto de x entre ${M_CONJUNTO}`,
    "si no está en el cajón c: guárdalo ahí",
  ],
};

export function tablaConjuntos(): FilaConjunto[] {
  const m = medirConjuntos(1000);
  const hasta = (v: number) => `hasta ${v.toLocaleString("es")}`;
  const media = (v: number) => `${v.toLocaleString("es")} de media`;
  return [
    {
      nombre: "Sin orden",
      contiene: hasta(m.sinOrden.contiene),
      anadir: hasta(m.sinOrden.anadir),
      queda: "todo es recorrer",
    },
    {
      nombre: "Ordenado",
      contiene: hasta(m.ordenado.contiene),
      anadir: hasta(m.ordenado.anadir),
      queda: "leer es barato, escribir no",
    },
    {
      nombre: "Con cajones",
      contiene: media(m.hash.contiene),
      anadir: media(m.hash.anadir),
      queda: "casi siempre gana, sin orden",
    },
  ];
}

const VALOR_INICIAL = (): FotoConjunto => {
  const r = correrConjunto(
    {
      sinOrden: VALORES_CONJUNTO,
      ordenado: VALORES_CONJUNTO,
      hash: VALORES_CONJUNTO,
    },
    "contiene",
    VALORES_CONJUNTO[0]!,
  );
  return r.foto;
};

export function guionConjunto(): PasoConjunto[] {
  const foto = VALOR_INICIAL();
  const base = { foto, miras: {}, filas: 0 };
  const pasos: PasoConjunto[] = [
    {
      ...base,
      texto:
        "Otra interfaz. Un conjunto guarda valores sin repetirlos y promete tres cosas: añadir(x), contiene(x) y quitar(x). Estos seis puntajes están guardados de tres formas.",
    },
    {
      ...base,
      señala: "sinOrden",
      texto:
        "Primera forma: en un array, en el orden en que llegaron. Para saber si un valor está, hay que mirarlos.",
    },
    {
      ...base,
      señala: "ordenado",
      texto:
        "Segunda: en un array ordenado. Miras el del medio y sabes en qué mitad seguir, así que cada mirada descarta la mitad de lo que queda.",
    },
    {
      ...base,
      señala: "hash",
      texto: `Tercera: en ${M_CONJUNTO} cajones. El resto de dividir el valor entre ${M_CONJUNTO} dice cuál le toca: 20 entre ${M_CONJUNTO} deja resto 6, cajón 6. Esto se llama tabla hash, y tiene su propio tema más adelante.`,
    },
  ];
  const valores = {
    sinOrden: foto.sinOrden,
    ordenado: foto.ordenado.flatMap((v) => (v === null ? [] : [v])),
    hash: foto.hash.flat(),
  };
  const correr = (
    op: OpConjunto,
    x: number,
    p: {
      enunciado: string;
      respuesta: NombreConjunto;
      pista: string;
      cierre: string;
    },
  ) => {
    const r = correrConjunto(valores, op, x);
    const peticion = `${op === "contiene" ? "contiene" : "añadir"}(${x})`;
    pasos.push({
      foto,
      miras: {},
      filas: 0,
      op,
      peticion,
      cuentas: { sinOrden: 0, ordenado: 0, hash: 0 },
      texto: "Una mirada, una escritura o un movimiento: cada uno es un paso.",
      predice: {
        enunciado: p.enunciado,
        respuesta: p.respuesta,
        opciones: [
          { valor: "sinOrden", etiqueta: "Sin orden" },
          { valor: "ordenado", etiqueta: "Ordenado" },
          { valor: "hash", etiqueta: "Con cajones" },
        ],
        pista: p.pista,
      },
    });
    for (const t of r.pasos)
      pasos.push({
        foto: t.foto,
        miras: t.miras,
        cuentas: t.cuentas,
        texto: t.texto,
        op,
        peticion,
        filas: 0,
      });
    pasos.push({
      foto: r.foto,
      miras: {},
      cuentas: r.cuentas,
      op,
      peticion,
      filas: 0,
      texto: `Sin orden: ${r.cuentas.sinOrden} pasos. Ordenado: ${r.cuentas.ordenado}. Con cajones: ${r.cuentas.hash}. ${p.cierre}`,
    });
  };
  correr("contiene", 20, {
    enunciado: "con contiene(20), ¿quién hace menos pasos?",
    respuesta: "hash",
    pista: "¿Quién sabe dónde mirar antes de mirar nada?",
    cierre: "Misma respuesta, tres trabajos.",
  });
  correr("anadir", 4, {
    enunciado: "con añadir(4), ¿quién hace más pasos?",
    respuesta: "ordenado",
    pista: "Para escribir en su sitio hay que abrir un hueco.",
    cierre:
      "El que mejor lee es el que peor escribe: tiene que correr a los mayores.",
  });
  const tabla = tablaConjuntos();
  const m = medirConjuntos(1000);
  pasos.push(
    {
      foto,
      miras: {},
      filas: 0,
      texto:
        "Lo mismo con 1000 identificadores de usuario. Se corre de verdad.",
      predice: {
        enunciado:
          "con 1000 valores, ¿cuántas miradas necesita contiene en el array ordenado?",
        respuesta: m.ordenado.contiene,
        opciones: [m.ordenado.contiene, 500, 1000].map((v) => ({
          valor: v,
          etiqueta: `Unas ${v.toLocaleString("es")}`,
        })),
        pista: "Cada mirada deja la mitad: 1000, 500, 250, 125…",
      },
    },
    {
      foto,
      miras: {},
      filas: tabla.length,
      texto:
        "La interfaz es la misma en las tres filas. Un programa que use contiene no sabría cuál hay detrás, salvo por el reloj. Cada tema de esta ruta añade una fila a tablas como esta.",
    },
  );
  return pasos;
}

export type PasoInterfaz = PasoPar | PasoConjunto | PasoCambiar | PasoFicha;

export function guionInterfaz(c: Capitulo): readonly PasoInterfaz[] {
  switch (c) {
    case "conjunto":
      return guionConjunto();
    case "cambiar":
      return guionCambiar();
    case "ficha":
      return guionFicha();
    default:
      return guionPar(c);
  }
}
